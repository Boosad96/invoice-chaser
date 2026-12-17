// ChatGPT plugin — "Late Payment Chaser" MCP server.
// Streamable HTTP, JSON-RPC 2.0, stateless (no Mcp-Session-Id management).
// Hand-rolled in plain JS: no npm SDK, no new dependencies.
//
// The four tools are pure computation and text generation. They read the
// site's own verified data and templates and store nothing, log nothing,
// and call nothing external:
//   - latefee.calculate / latefee.check_state_cap read US_STATE_CAPS from
//     src/pages.js (the single source of truth — never a retyped copy) and
//     mirror the /us-late-fee-calculator page's maths exactly.
//   - invoice.draft_reminder_email reuses the day 7 / 14 / 30 templates
//     from /reminder-email-generator (src/pages.js, genDay).
//   - invoice.draft_demand_letter calls generateDemandLetter() from
//     src/diy/late-payment-demand-letter-generator.js unchanged.
// Nothing here sells anything: the plugin is a free front door to the
// site's free tools. No digital goods, subscriptions or ads inside it.

import { US_STATE_CAPS } from './pages.js';
import { generateDemandLetter } from './diy/late-payment-demand-letter-generator.js';
import { addDays } from './email.js';

// Domain-verification challenge token for the Plugin Directory submission.
// OpenAI gives you this token in the Platform dashboard; paste it here and
// redeploy, and it is served at /.well-known/openai-apps-challenge.
// While it is empty, that URL returns 404 (nothing to leak, nothing fake).
export const OPENAI_APPS_CHALLENGE_TOKEN = '';

const PROTOCOL_VERSION = '2025-06-18';
const SERVER_NAME = 'paychaser-late-fee';
const SERVER_VERSION = '1.0.0';

const CALC_DISCLAIMER = 'This calculator does the arithmetic only — it is not legal or financial advice. A late fee can usually only be charged if it was in your agreed terms before the work started, and many states cap the rate, so check the limits where you and your client are.';
const LETTER_DISCLAIMER = 'Template only — not legal advice. Have a local lawyer review it before you rely on it, because the rules for late fees and debt collection differ by state and country.';

// ---- shared helpers (mirror the page scripts) ----

// Page's umoney(): "$" + 2 decimals.
function money2(n) {
  return '$' + Number(n).toFixed(2);
}

// Demand-letter generator's money(): thousands separators, drops ".00".
function moneyGrouped(n) {
  const a = Math.abs(n);
  const s = (Math.round(a * 100) / 100).toFixed(2);
  const parts = s.split('.');
  let ip = parts[0];
  let grouped = '';
  while (ip.length > 3) { grouped = ',' + ip.slice(-3) + grouped; ip = ip.slice(0, -3); }
  grouped = ip + grouped;
  let out = '$' + grouped;
  if (parts[1] !== '00') out += '.' + parts[1];
  return out;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function findState(input) {
  const s = String(input == null ? '' : input).trim().toLowerCase();
  if (!s) return null;
  return US_STATE_CAPS.find((row) => row.code.toLowerCase() === s || row.state.toLowerCase() === s) || null;
}

function validDateStr(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z'));
}

// ---- fee maths: byte-for-byte the /us-late-fee-calculator page (calcLateUS) ----
// Defaults: rate 1.5%/mo, flat $0, grace 0 days, method "daily" (pro-rated).
//   chargeable = max(0, daysOverdue - grace)
//   intDaily   = amount * (rate/100) * (chargeable/30)
//   monthsStarted = chargeable > 0 ? ceil(chargeable/30) : 0
//   intMonthly = amount * (rate/100) * monthsStarted
//   flatFee    = chargeable > 0 ? flat : 0
//   interest   = method === "monthly" ? intMonthly : intDaily
//   totalDue   = amount + interest + flatFee
// Cap check (page's uShowCap): rate*12 > cap warns the excess may not be
// enforced; rate > 2%/mo warns it is unusual.
function calculateFee(row, amount, daysOverdue, rate, flat, grace, method) {
  const chargeable = Math.max(0, daysOverdue - grace);
  const intDaily = amount * (rate / 100) * (chargeable / 30);
  const monthsStarted = chargeable > 0 ? Math.ceil(chargeable / 30) : 0;
  const intMonthly = amount * (rate / 100) * monthsStarted;
  const flatFee = chargeable > 0 ? flat : 0;
  const interest = method === 'monthly' ? intMonthly : intDaily;
  const lateCharges = interest + flatFee;
  const totalDue = amount + lateCharges;
  const warnings = [];
  if (row.cap != null) {
    if (rate * 12 > row.cap) {
      warnings.push('Your rate of ' + rate + '%/mo (' + (rate * 12).toFixed(1) + '%/yr) is above this cap — a court may not enforce the excess.');
    }
  }
  if (rate > 2) warnings.push('Above 2%/mo is unusual and may be unenforceable in some states.');
  return {
    state: row.state,
    state_code: row.code,
    invoice_amount_usd: round2(amount),
    days_overdue: daysOverdue,
    chargeable_days: chargeable,
    grace_days: grace,
    monthly_rate_percent: rate,
    method,
    interest_pro_rated_daily_usd: round2(intDaily),
    interest_per_month_started_usd: round2(intMonthly),
    months_started: monthsStarted,
    flat_fee_usd: round2(flatFee),
    late_charges_usd: round2(lateCharges),
    total_due_usd: round2(totalDue),
    cap_percent_per_year: row.cap,
    statutory_rate_percent_per_year: row.statutory,
    cap_note: row.note,
    verified_status: row.status,
    warnings,
    disclaimer: CALC_DISCLAIMER,
  };
}

function feeText(r) {
  const lines = [
    'Late fee for ' + r.state + ' (' + r.state_code + ') — ' + money2(r.invoice_amount_usd) + ' invoice, ' + r.days_overdue + ' days overdue.',
    'Rate: ' + r.monthly_rate_percent + '%/month. Method: ' + (r.method === 'monthly' ? 'per month started' : 'pro-rated daily') + '.',
    'Interest (pro-rated daily): ' + money2(r.interest_pro_rated_daily_usd) + '. Interest (per month started, ' + r.months_started + ' month(s)): ' + money2(r.interest_per_month_started_usd) + '. Flat fee: ' + money2(r.flat_fee_usd) + '.',
    'Late charges: ' + money2(r.late_charges_usd) + '. Total now due: ' + money2(r.total_due_usd) + '.',
    'State cap: max contract rate ' + (r.cap_percent_per_year == null ? '— (no verified cap; the agreed rate governs, subject to general interest limits)' : r.cap_percent_per_year + '%/yr') + '. Statutory rate (no term agreed): ' + (r.statutory_rate_percent_per_year == null ? '—' : r.statutory_rate_percent_per_year + '%/yr') + '.',
    'Note: ' + r.cap_note,
  ];
  for (const w of r.warnings) lines.push('Warning: ' + w);
  lines.push(r.disclaimer);
  return lines.join('\n');
}

function capText(row) {
  const lines = [
    row.state + ' (' + row.code + ')',
    'Max contract rate: ' + (row.cap == null ? 'no cap — the agreed rate governs, subject to general interest limits' : row.cap + '%/yr') + '.',
    'Statutory rate (no term agreed): ' + (row.statutory == null ? 'no fixed rate' : row.statutory + '%/yr') + '.',
    'Note: ' + row.note,
    'Verified status: ' + row.status + '.',
    CALC_DISCLAIMER,
  ];
  return lines.join('\n');
}

// ---- reminder email: the day 7 / 14 / 30 templates from
// /reminder-email-generator, verbatim (src/pages.js, genDay) ----
const REMINDER_DAYS = { friendly: 7, reminder: 14, firm: 30 };

function draftReminderEmail(args) {
  const biz = String(args.business_name == null ? '' : args.business_name).trim() || 'Your Business';
  const client = String(args.client_name == null ? '' : args.client_name).trim() || 'there';
  const invRef = args.invoice_number ? 'invoice ' + String(args.invoice_number).trim() : 'your invoice';
  const amtStr = moneyGrouped(args.invoice_amount_usd);
  const due = args.due_date;
  const link = String(args.payment_link == null ? '' : args.payment_link).trim();
  const stage = args.stage || 'friendly';
  let subject;
  let text;
  if (stage === 'friendly') {
    subject = 'Friendly reminder: ' + invRef + ' for ' + amtStr + ' due ' + due;
    text = 'Hi ' + client + ',\n\nJust a friendly reminder that ' + invRef + ' for ' + amtStr + ' was due on ' + due + '.\n\nIf you have already sent payment, please ignore this note — and thank you. If not, you can settle it here:' + (link ? ' ' + link : '') + '\n\nThanks so much,\n' + biz;
  } else if (stage === 'reminder') {
    subject = 'Follow-up: ' + invRef + ' for ' + amtStr + ' is now overdue';
    text = 'Hi ' + client + ',\n\nI am following up on ' + invRef + ' for ' + amtStr + ', which was due on ' + due + ' and is now overdue.\n\nCould you let me know when payment will be sent? If there is an issue with the invoice, I would rather fix it now than chase it later.' + (link ? '\n\nYou can pay here: ' + link : '') + '\n\nThanks,\n' + biz;
  } else {
    subject = 'Final notice: ' + invRef + ' for ' + amtStr + ' — action needed';
    text = 'Hi ' + client + ',\n\nThis is a final reminder about ' + invRef + ' for ' + amtStr + ', due on ' + due + '.\n\nPlease arrange payment within 7 days, or reply with a date you will pay by. If I do not hear from you, I will have to pause further work and consider next steps.' + (link ? '\n\nPayment link: ' + link : '') + '\n\nRegards,\n' + biz;
  }
  return {
    subject,
    body: text,
    stage,
    day: REMINDER_DAYS[stage],
    client_name: client,
    business_name: biz,
    invoice_number: args.invoice_number || null,
    invoice_amount_usd: round2(args.invoice_amount_usd),
    due_date: due,
    days_overdue: args.days_overdue == null ? null : args.days_overdue,
  };
}

// ---- demand letter: generateDemandLetter() unchanged, inputs mapped ----
// The generator's own maths: percent fee = amount x rate/100 for one month;
// total owed = amount + fee. Worked example on the site: $2,400 x 1.5% =
// $36, total $2,436.
// payment_deadline is optional: if omitted it defaults to due date + 14
// days (stated in the output so nobody mistakes it for an agreed date).
function draftDemandLetter(args) {
  const rate = args.monthly_rate_percent == null ? 1.5 : args.monthly_rate_percent;
  const deadline = args.payment_deadline || addDays(args.due_date, 14);
  const letter = generateDemandLetter({
    creditorName: args.business_name,
    creditorAddress: args.business_address || '',
    debtorName: args.client_name,
    debtorAddress: args.client_address || '',
    invoiceNumber: args.invoice_number,
    invoiceDueDate: args.due_date,
    paymentDeadline: deadline,
    currency: '$',
    invoiceAmount: args.invoice_amount_usd,
    lateFeeType: 'percent',
    lateFeeValue: rate,
  });
  const fee = round2(args.invoice_amount_usd * rate / 100);
  return {
    letter,
    total_owed_usd: round2(args.invoice_amount_usd + fee),
    late_fee_usd: fee,
    monthly_rate_percent: rate,
    payment_deadline: deadline,
    payment_deadline_derived: !args.payment_deadline,
    client_name: args.client_name,
    business_name: args.business_name,
    invoice_number: args.invoice_number,
    invoice_amount_usd: round2(args.invoice_amount_usd),
    due_date: args.due_date,
    disclaimer: LETTER_DISCLAIMER,
  };
}

// ---- tool definitions ----

const ANNOTATIONS = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };

const TOOLS = [
  {
    name: 'latefee.calculate',
    description: 'Use this when a freelancer or small business wants the late fee on an overdue US invoice, with the state cap checked. Do not use it for non-US invoices, for legal advice, or when the invoice is not yet overdue — it only does the arithmetic.',
    inputSchema: {
      type: 'object',
      properties: {
        state: { type: 'string', description: 'US state name (e.g. Texas) or 2-letter code (e.g. TX).' },
        invoice_amount_usd: { type: 'number', description: 'Unpaid invoice amount in USD, above zero.' },
        days_overdue: { type: 'integer', description: 'Days past the due date (0 or more).' },
        monthly_rate_percent: { type: 'number', description: 'Late fee rate in percent per month from the agreed payment terms. Defaults to 1.5, the most common term.' },
        flat_fee_usd: { type: 'number', description: 'Optional flat late fee in USD, added once if the invoice is past its grace period. Defaults to 0.' },
        grace_days: { type: 'integer', description: 'Optional grace days after the due date before the fee starts. Defaults to 0.' },
        method: { type: 'string', enum: ['daily', 'monthly'], description: 'How interest is charged: daily = pro-rated (monthly rate / 30 x days late); monthly = a full month for any part of a month. Defaults to daily.' },
      },
      required: ['state', 'invoice_amount_usd', 'days_overdue'],
      additionalProperties: false,
    },
    annotations: ANNOTATIONS,
  },
  {
    name: 'latefee.check_state_cap',
    description: 'Use this when someone asks what late fee a US state allows on a business invoice, or what rate applies when no rate was agreed. Do not use it for non-US places, or as legal advice — caps are general information from state statutes, not a ruling on any contract.',
    inputSchema: {
      type: 'object',
      properties: {
        state: { type: 'string', description: 'US state name (e.g. California) or 2-letter code (e.g. CA).' },
      },
      required: ['state'],
      additionalProperties: false,
    },
    annotations: ANNOTATIONS,
  },
  {
    name: 'invoice.draft_reminder_email',
    description: 'Use this when a freelancer needs a ready-to-send reminder email for an overdue invoice — day 7 polite nudge (friendly), day 14 follow-up (reminder), or day 30 final notice (firm). Do not use it to send email (this tool only drafts the text), or for invoices that are not overdue.',
    inputSchema: {
      type: 'object',
      properties: {
        client_name: { type: 'string', description: 'Client name, as on the invoice.' },
        business_name: { type: 'string', description: 'Your business name, as it should sign the email.' },
        invoice_number: { type: 'string', description: 'Invoice number, e.g. INV-1042.' },
        invoice_amount_usd: { type: 'number', description: 'Unpaid invoice amount in USD, above zero.' },
        due_date: { type: 'string', description: 'Original due date, YYYY-MM-DD.' },
        days_overdue: { type: 'integer', description: 'Days past the due date (0 or more). Included for context; the stage picks the template.' },
        stage: { type: 'string', enum: ['friendly', 'reminder', 'firm'], description: 'friendly = day 7 polite nudge; reminder = day 14 firmer follow-up; firm = day 30 final notice. Defaults to friendly.' },
        payment_link: { type: 'string', description: 'Optional single payment link to include in the email.' },
      },
      required: ['invoice_amount_usd', 'due_date'],
      additionalProperties: false,
    },
    annotations: ANNOTATIONS,
  },
  {
    name: 'invoice.draft_demand_letter',
    description: 'Use this when a polite reminder has gone unanswered and a formal written demand for payment is needed. Do not use it as legal advice or a court filing — it is a template letter, and a local lawyer should review it before it is relied on.',
    inputSchema: {
      type: 'object',
      properties: {
        client_name: { type: 'string', description: 'Debtor (client) name.' },
        business_name: { type: 'string', description: 'Creditor (your business) name.' },
        invoice_number: { type: 'string', description: 'Invoice number, e.g. INV-1042.' },
        invoice_amount_usd: { type: 'number', description: 'Unpaid invoice amount in USD, above zero.' },
        due_date: { type: 'string', description: 'Original due date, YYYY-MM-DD.' },
        monthly_rate_percent: { type: 'number', description: 'Late fee rate in percent per month. Defaults to 1.5, the most common term.' },
        payment_deadline: { type: 'string', description: 'Final date for payment, YYYY-MM-DD. Defaults to the due date + 14 days.' },
        business_address: { type: 'string', description: 'Optional creditor address for the letterhead.' },
        client_address: { type: 'string', description: 'Optional debtor address for the letterhead.' },
      },
      required: ['client_name', 'business_name', 'invoice_number', 'invoice_amount_usd', 'due_date'],
      additionalProperties: false,
    },
    annotations: ANNOTATIONS,
  },
];

// ---- argument validation ----

function badArgs(id, message) {
  return rpcError(id, -32602, message);
}

function needNumber(args, field, opts = {}) {
  const v = args[field];
  if (typeof v !== 'number' || !isFinite(v)) return field + ' must be a number.';
  if (opts.min != null && v < opts.min) return field + ' must be ' + opts.min + ' or more.';
  if (opts.gt != null && !(v > opts.gt)) return field + ' must be above ' + opts.gt + '.';
  return null;
}

function needInt(args, field, opts = {}) {
  const v = args[field];
  if (!Number.isInteger(v)) return field + ' must be a whole number.';
  if (opts.min != null && v < opts.min) return field + ' must be ' + opts.min + ' or more.';
  return null;
}

function needState(args) {
  const row = findState(args.state);
  if (!row) return { error: 'Unknown US state: "' + String(args.state == null ? '' : args.state) + '". Use a state name (e.g. Texas) or 2-letter code (e.g. TX).' };
  return { row };
}

function needDate(args, field) {
  if (!validDateStr(args[field])) return field + ' must be a date in YYYY-MM-DD format.';
  return null;
}

// ---- tools/call dispatch ----

function callTool(name, args) {
  // Returns { ok, structured, text } or { error } (message string).
  if (name === 'latefee.calculate') {
    const st = needState(args);
    if (st.error) return { error: st.error };
    let e = needNumber(args, 'invoice_amount_usd', { gt: 0 });
    if (e) return { error: e };
    e = needInt(args, 'days_overdue', { min: 0 });
    if (e) return { error: e };
    const rate = args.monthly_rate_percent == null ? 1.5 : args.monthly_rate_percent;
    e = needNumber({ monthly_rate_percent: rate }, 'monthly_rate_percent', { min: 0 });
    if (e) return { error: e };
    const flat = args.flat_fee_usd == null ? 0 : args.flat_fee_usd;
    e = needNumber({ flat_fee_usd: flat }, 'flat_fee_usd', { min: 0 });
    if (e) return { error: e };
    const grace = args.grace_days == null ? 0 : args.grace_days;
    e = needInt({ grace_days: grace }, 'grace_days', { min: 0 });
    if (e) return { error: e };
    const method = args.method == null ? 'daily' : args.method;
    if (method !== 'daily' && method !== 'monthly') return { error: 'method must be "daily" or "monthly".' };
    const r = calculateFee(st.row, args.invoice_amount_usd, args.days_overdue, rate, flat, grace, method);
    return { ok: true, structured: r, text: feeText(r) };
  }

  if (name === 'latefee.check_state_cap') {
    const st = needState(args);
    if (st.error) return { error: st.error };
    const row = st.row;
    const structured = {
      state: row.state,
      state_code: row.code,
      cap_percent_per_year: row.cap,
      statutory_rate_percent_per_year: row.statutory,
      cap_note: row.note,
      verified_status: row.status,
      disclaimer: CALC_DISCLAIMER,
    };
    return { ok: true, structured, text: capText(row) };
  }

  if (name === 'invoice.draft_reminder_email') {
    let e = needNumber(args, 'invoice_amount_usd', { gt: 0 });
    if (e) return { error: e };
    e = needDate(args, 'due_date');
    if (e) return { error: e };
    if (args.days_overdue != null) {
      e = needInt(args, 'days_overdue', { min: 0 });
      if (e) return { error: e };
    }
    const stage = args.stage == null ? 'friendly' : args.stage;
    if (!REMINDER_DAYS[stage]) return { error: 'stage must be "friendly", "reminder" or "firm".' };
    const r = draftReminderEmail({ ...args, stage });
    const text = 'Subject: ' + r.subject + '\n\n' + r.body;
    return { ok: true, structured: r, text };
  }

  if (name === 'invoice.draft_demand_letter') {
    for (const f of ['client_name', 'business_name', 'invoice_number']) {
      if (typeof args[f] !== 'string' || !args[f].trim()) return { error: f + ' is required.' };
    }
    let e = needNumber(args, 'invoice_amount_usd', { gt: 0 });
    if (e) return { error: e };
    e = needDate(args, 'due_date');
    if (e) return { error: e };
    if (args.monthly_rate_percent != null) {
      e = needNumber(args, 'monthly_rate_percent', { min: 0 });
      if (e) return { error: e };
    }
    if (args.payment_deadline != null) {
      e = needDate(args, 'payment_deadline');
      if (e) return { error: e };
    }
    const r = draftDemandLetter(args);
    return { ok: true, structured: r, text: r.letter };
  }

  return { error: 'Unknown tool: ' + name };
}

// ---- JSON-RPC 2.0 plumbing ----

function rpcJson(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
  });
}

function rpcResult(id, result, extraHeaders = {}) {
  return rpcJson({ jsonrpc: '2.0', id, result }, 200, extraHeaders);
}

function rpcError(id, code, message, extraHeaders = {}) {
  return rpcJson({ jsonrpc: '2.0', id, error: { code, message } }, 200, extraHeaders);
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Mcp-Session-Id',
};

export async function handleMcpRequest(request, method) {
  if (method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (method !== 'POST') {
    return rpcJson(
      { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'MCP uses POST with a JSON-RPC 2.0 body.' } },
      405, CORS,
    );
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return rpcError(null, -32700, 'Parse error: request body is not valid JSON.', CORS);
  }
  if (Array.isArray(body)) return rpcError(null, -32600, 'Invalid Request: batch requests are not supported.', CORS);
  if (!body || typeof body !== 'object' || typeof body.method !== 'string') {
    return rpcError(null, -32600, 'Invalid Request: expected a JSON-RPC 2.0 object with a method.', CORS);
  }
  const id = body.id === undefined ? null : body.id;
  // Notifications carry no id and get no response body (HTTP 202).
  if (body.id === undefined) return new Response(null, { status: 202, headers: CORS });

  switch (body.method) {
    case 'initialize':
      return rpcResult(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
      }, CORS);
    case 'ping':
      return rpcResult(id, {}, CORS);
    case 'tools/list':
      return rpcResult(id, { tools: TOOLS }, CORS);
    case 'tools/call': {
      const params = body.params && typeof body.params === 'object' ? body.params : {};
      if (typeof params.name !== 'string' || !params.name) {
        return rpcError(id, -32602, 'Invalid params: tools/call needs a tool name.', CORS);
      }
      const args = params.arguments && typeof params.arguments === 'object' ? params.arguments : {};
      const out = callTool(params.name, args);
      if (out.error) return rpcError(id, -32602, out.error, CORS);
      return rpcResult(id, {
        content: [{ type: 'text', text: out.text }],
        structuredContent: out.structured,
      }, CORS);
    }
    default:
      return rpcError(id, -32601, 'Method not found: ' + body.method, CORS);
  }
}

// Domain verification for the Plugin Directory submission.
// OpenAI's challenge token is served as plain text at
// /.well-known/openai-apps-challenge. While OPENAI_APPS_CHALLENGE_TOKEN is
// empty, this returns 404.
export function openaiAppsChallengeResponse() {
  if (!OPENAI_APPS_CHALLENGE_TOKEN) {
    return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain' } });
  }
  return new Response(OPENAI_APPS_CHALLENGE_TOKEN + '\n', { headers: { 'Content-Type': 'text/plain' } });
}
