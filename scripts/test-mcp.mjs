// Local test for the MCP server (src/mcp.js) — no deploy, no network.
// Drives handleMcpRequest with real Request objects and prints raw output.
// Run: node scripts/test-mcp.mjs   (exit 0 = all checks pass)
import { handleMcpRequest, openaiAppsChallengeResponse } from '../src/mcp.js';

let failures = 0;
function check(name, cond, detail = '') {
  console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (cond ? '' : '  -- ' + detail));
  if (!cond) failures++;
}

async function post(body, rawBody) {
  const req = new Request('https://paychaserhq.com/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: rawBody !== undefined ? rawBody : JSON.stringify(body),
  });
  const res = await handleMcpRequest(req, 'POST');
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* leave null */ }
  return { status: res.status, headers: res.headers, text, json };
}

async function call(method, params, id = 1) {
  return post({ jsonrpc: '2.0', id, method, params });
}

// 1. initialize
{
  const r = await call('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
  check('initialize returns 2025-06-18 + serverInfo', r.json?.result?.protocolVersion === '2025-06-18'
    && r.json?.result?.serverInfo?.name === 'paychaser-late-fee'
    && r.json?.result?.serverInfo?.version === '1.0.0'
    && r.json?.result?.capabilities?.tools !== undefined, JSON.stringify(r.json));
  check('initialize is application/json', (r.headers.get('content-type') || '').includes('application/json'));
}

// 2. notifications/initialized -> 202 empty
{
  const req = new Request('https://paychaserhq.com/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) });
  const res = await handleMcpRequest(req, 'POST');
  check('notifications/initialized -> 202 empty', res.status === 202 && (await res.text()) === '', 'status ' + res.status);
}

// 3. ping
{
  const r = await call('ping', {});
  check('ping returns empty result', r.json?.result && Object.keys(r.json.result).length === 0, JSON.stringify(r.json));
}

// 4. tools/list — exactly 4 tools, descriptions start "Use this when", annotations set
{
  const r = await call('tools/list', {});
  const tools = r.json?.result?.tools || [];
  check('tools/list returns 4 tools', tools.length === 4, 'got ' + tools.length);
  const names = tools.map((t) => t.name).sort();
  check('tool names', JSON.stringify(names) === JSON.stringify(['invoice.draft_demand_letter', 'invoice.draft_reminder_email', 'latefee.calculate', 'latefee.check_state_cap']), names.join(','));
  check('all descriptions start "Use this when"', tools.every((t) => t.description.startsWith('Use this when')), tools.map((t) => t.name + ': ' + t.description.slice(0, 30)).join(' | '));
  check('all annotations readOnly/destructive/openWorld', tools.every((t) => t.annotations?.readOnlyHint === true && t.annotations?.destructiveHint === false && t.annotations?.openWorldHint === false));
}

// 5. latefee.calculate — Texas, $2,000, 30 days, default 1.5%/mo
// Page maths: intDaily = 2000*0.015*(30/30) = $30; intMonthly = 2000*0.015*1 = $30; total due $2,030.
// Texas cap 10%/yr; 1.5%/mo = 18%/yr > cap, so the page's above-cap warning must appear.
{
  const r = await call('tools/call', { name: 'latefee.calculate', arguments: { state: 'Texas', invoice_amount_usd: 2000, days_overdue: 30 } });
  const s = r.json?.result?.structuredContent;
  check('calculate TX $2000 30d: late charges $30', s?.late_charges_usd === 30, JSON.stringify(s));
  check('calculate TX $2000 30d: total due $2030', s?.total_due_usd === 2030, JSON.stringify(s));
  check('calculate TX: cap 10, statutory 6', s?.cap_percent_per_year === 10 && s?.statutory_rate_percent_per_year === 6, JSON.stringify(s));
  check('calculate TX: above-cap warning present', Array.isArray(s?.warnings) && s.warnings.some((w) => w.includes('above this cap')), JSON.stringify(s?.warnings));
  // Page's umoney() has no thousands separator: "$2030.00", not "$2,030.00".
  check('calculate TX: text mentions $30.00 and $2030.00', r.json?.result?.content?.[0]?.text?.includes('$30.00') && r.json.result.content[0].text.includes('$2030.00'));
  check('calculate TX: disclaimer present', (r.json?.result?.content?.[0]?.text || '').includes('not legal or financial advice'));
}

// 6. latefee.calculate — monthly method + explicit rate (CA, $2,400, 40 days, 1.5%)
// Page example: $2,400 at 1.5%/mo, 40 days: daily $48, monthly $72.
{
  const r = await call('tools/call', { name: 'latefee.calculate', arguments: { state: 'CA', invoice_amount_usd: 2400, days_overdue: 40, monthly_rate_percent: 1.5, method: 'monthly' } });
  const s = r.json?.result?.structuredContent;
  check('calculate CA monthly: daily $48, monthly $72, charges $72', s?.interest_pro_rated_daily_usd === 48 && s?.interest_per_month_started_usd === 72 && s?.late_charges_usd === 72, JSON.stringify(s));
  check('calculate CA: cap null, statutory 10', s?.cap_percent_per_year === null && s?.statutory_rate_percent_per_year === 10, JSON.stringify(s));
}

// 7. latefee.check_state_cap — California and Texas exactly as in the source table
{
  const ca = await call('tools/call', { name: 'latefee.check_state_cap', arguments: { state: 'California' } }, 7);
  const cas = ca.json?.result?.structuredContent;
  check('check_state_cap CA: cap null, statutory 10, verified', cas?.cap_percent_per_year === null && cas?.statutory_rate_percent_per_year === 10 && cas?.verified_status === 'verified', JSON.stringify(cas));
  check('check_state_cap CA: note matches source', cas?.cap_note === 'No late-fee cap; usury does not reach late charges on overdue invoices for goods sold on credit.', JSON.stringify(cas?.cap_note));
  const tx = await call('tools/call', { name: 'latefee.check_state_cap', arguments: { state: 'TX' } }, 8);
  const txs = tx.json?.result?.structuredContent;
  check('check_state_cap TX: cap 10, statutory 6, verified', txs?.cap_percent_per_year === 10 && txs?.statutory_rate_percent_per_year === 6 && txs?.verified_status === 'verified', JSON.stringify(txs));
  check('check_state_cap TX: note matches source', txs?.cap_note === 'No cap on flat late fees; interest limited to 10%/yr unless a written agreement adopts the optional Chapter 303 ceiling (18% for business credit).', JSON.stringify(txs?.cap_note));
}

// 8. invoice.draft_reminder_email — friendly (day 7), template wording from the site
{
  const r = await call('tools/call', { name: 'invoice.draft_reminder_email', arguments: { client_name: 'Priya Sharma', business_name: 'Abhi Designs', invoice_number: 'INV-1042', invoice_amount_usd: 2400, due_date: '2026-10-17', days_overdue: 7, stage: 'friendly' } });
  const s = r.json?.result?.structuredContent;
  check('reminder friendly: day 7', s?.day === 7 && s?.stage === 'friendly', JSON.stringify(s));
  check('reminder friendly: subject matches site template', s?.subject === 'Friendly reminder: invoice INV-1042 for $2,400 due 2026-10-17', JSON.stringify(s?.subject));
  check('reminder friendly: body has names + polite wording', s?.body?.includes('Hi Priya Sharma,') && s?.body?.includes('Just a friendly reminder') && s?.body?.includes('Thanks so much,\nAbhi Designs'), (s?.body || '').slice(0, 200));
}

// 9. invoice.draft_reminder_email — firm (day 30)
{
  const r = await call('tools/call', { name: 'invoice.draft_reminder_email', arguments: { client_name: 'Priya Sharma', business_name: 'Abhi Designs', invoice_number: 'INV-1042', invoice_amount_usd: 2400, due_date: '2026-10-17', days_overdue: 30, stage: 'firm' } });
  const s = r.json?.result?.structuredContent;
  check('reminder firm: day 30 + final-notice subject', s?.day === 30 && s?.subject === 'Final notice: invoice INV-1042 for $2,400 — action needed', JSON.stringify(s?.subject));
  check('reminder firm: body asks payment within 7 days', s?.body?.includes('Please arrange payment within 7 days'), (s?.body || '').slice(0, 200));
}

// 10. invoice.draft_demand_letter — site worked example: Abhi Designs / Fern Bakery Ltd / INV-1042 / $2,400 / 1.5% / deadline 2026-11-30
{
  const r = await call('tools/call', { name: 'invoice.draft_demand_letter', arguments: { client_name: 'Fern Bakery Ltd', business_name: 'Abhi Designs', invoice_number: 'INV-1042', invoice_amount_usd: 2400, due_date: '2026-10-17', payment_deadline: '2026-11-30' } });
  const s = r.json?.result?.structuredContent;
  check('demand letter: total owed $2436, fee $36', s?.total_owed_usd === 2436 && s?.late_fee_usd === 36, JSON.stringify(s));
  check('demand letter: text has names, invoice, amounts, deadline', s?.letter?.includes('Fern Bakery Ltd') && s?.letter?.includes('Abhi Designs') && s?.letter?.includes('INV-1042') && s?.letter?.includes('$2,400') && s?.letter?.includes('$36') && s?.letter?.includes('$2,436') && s?.letter?.includes('2026-11-30'), (s?.letter || '').slice(0, 300));
  check('demand letter: disclaimer present', (s?.letter || '').includes('DEMAND FOR PAYMENT') && s?.disclaimer?.includes('not legal advice'));
}

// 11. demand letter — derived deadline (due + 14 days)
{
  const r = await call('tools/call', { name: 'invoice.draft_demand_letter', arguments: { client_name: 'Fern Bakery Ltd', business_name: 'Abhi Designs', invoice_number: 'INV-1042', invoice_amount_usd: 2400, due_date: '2026-10-17' } });
  const s = r.json?.result?.structuredContent;
  check('demand letter: no deadline given -> due + 14 days, flagged derived', s?.payment_deadline === '2026-10-31' && s?.payment_deadline_derived === true, JSON.stringify(s?.payment_deadline));
}

// 12. error handling
{
  const r = await call('bogus/method', {});
  check('unknown method -> -32601', r.json?.error?.code === -32601, JSON.stringify(r.json));
  const bad = await post(null, '{not json');
  check('malformed JSON -> -32700', bad.json?.error?.code === -32700, JSON.stringify(bad.json));
  const inv = await post({ jsonrpc: '2.0', id: 9 });
  check('missing method -> -32600', inv.json?.error?.code === -32600, JSON.stringify(inv.json));
  const unk = await call('tools/call', { name: 'nope.nope', arguments: {} });
  check('unknown tool -> -32602', unk.json?.error?.code === -32602, JSON.stringify(unk.json));
  const badState = await call('tools/call', { name: 'latefee.check_state_cap', arguments: { state: 'Narnia' } });
  check('unknown state -> -32602 with message', badState.json?.error?.code === -32602 && badState.json.error.message.includes('Unknown US state'), JSON.stringify(badState.json));
  const badAmt = await call('tools/call', { name: 'latefee.calculate', arguments: { state: 'TX', invoice_amount_usd: -5, days_overdue: 30 } });
  check('negative amount -> -32602', badAmt.json?.error?.code === -32602, JSON.stringify(badAmt.json));
  const badStage = await call('tools/call', { name: 'invoice.draft_reminder_email', arguments: { invoice_amount_usd: 100, due_date: '2026-10-17', stage: 'angry' } });
  check('bad stage -> -32602', badStage.json?.error?.code === -32602, JSON.stringify(badStage.json));
}

// 13. challenge endpoint: empty token -> 404
{
  const res = openaiAppsChallengeResponse();
  check('challenge endpoint with empty token -> 404', res.status === 404, 'status ' + res.status);
}

console.log('\n' + (failures === 0 ? 'ALL CHECKS PASSED' : failures + ' CHECK(S) FAILED'));
process.exit(failures === 0 ? 0 : 1);
