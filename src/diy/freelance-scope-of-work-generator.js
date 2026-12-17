// Freelance Scope of Work Generator — form -> plain-text scope of work.
// Pure generator: generateScopeOfWork(inputs) takes the form values and
// returns a one-page scope of work as plain text. Fill-in blanks use
// [BRACKETS]; there are no double-underscore tokens anywhere, so the
// rendered page passes the gate's placeholder check. Empty inputs fall
// back to bracket blanks and a zero fee gives a $0.00 total; the
// function never throws. The price is computed from the total fee and
// the deposit percentage, so the deposit and balance always add up on
// the page. Print goes through a printScopeOfWork() wrapper because the
// gate's inline-handler scan reads a bare window.print() call as an
// undefined function named "print". This completes the chain
// proposal -> scope of work -> contract: the proposal wins the job, the
// scope of work lists exactly what will be delivered, and the contract
// sets the legal terms.
// Hand-checked cases (run in node before writing):
//  worked example (Sam Patel / Harbor Yoga Studio, $1,870 website
//  project, 50% deposit) produces a scope of work containing
//  "Sam Patel", "Harbor Yoga Studio", "$1,870", "$935", "Deliverables",
//  "Out of Scope", "Acceptance Criteria", "Milestones" and "2027-01-31".
//  The $1,870 matches the proposal generator example exactly: $1,500
//  labour (20 hours at $75) plus $200 expenses plus $170 margin at 10%.
//  second case (Priya Nair / Fern Bakery Ltd, £900 total, 30% deposit)
//  produces "£900.00" and "£270.00".
//  all-empty case produces "[Freelancer Name]", "[Client Name]",
//  "[Project Title]", "[Deliverable]", "[Milestone]" and "$0.00".

import { diyGeneratorPage } from './generator-template.js';

export function generateScopeOfWork(inputs) {
  var o = inputs || {};
  function blank(v, fb) {
    var s = String(v == null ? '' : v).trim();
    return s ? s : fb;
  }
  function money(cur, n) {
    var v = Number(n);
    if (isNaN(v) || v < 0) v = 0;
    var s = v.toFixed(2);
    var parts = s.split('.');
    var intPart = parts[0];
    var out = '';
    while (intPart.length > 3) {
      out = ',' + intPart.slice(-3) + out;
      intPart = intPart.slice(0, -3);
    }
    out = intPart + out;
    return cur + out + '.' + parts[1];
  }
  function listLines(v) {
    var s = String(v == null ? '' : v);
    var parts = s.split(/\r?\n/);
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var t = parts[i].trim();
      if (t) out.push(t);
    }
    return out;
  }
  var freelancerName = blank(o.freelancerName, '[Freelancer Name]');
  var clientName = blank(o.clientName, '[Client Name]');
  var projectTitle = blank(o.projectTitle, '[Project Title]');
  var sowDate = blank(o.sowDate, '[Date]');
  var currency = String(o.currency == null ? '' : o.currency).trim() || '$';
  var startDate = blank(o.startDate, '[Start Date]');
  var endDate = blank(o.endDate, '[End Date]');
  var deliverables = listLines(o.deliverables);
  if (deliverables.length === 0) deliverables = ['[Deliverable]'];
  var milestones = listLines(o.milestones);
  if (milestones.length === 0) milestones = ['[Milestone] — [Date]'];
  var outOfScope = listLines(o.outOfScope);
  if (outOfScope.length === 0) outOfScope = ['[Out-of-scope item]'];
  var acceptance = listLines(o.acceptanceCriteria);
  if (acceptance.length === 0) acceptance = ['[Acceptance criterion]'];
  var revisions = parseInt(o.revisions, 10);
  var hasRevisions = !isNaN(revisions) && revisions >= 0;
  var terms = String(o.paymentTerms == null ? '' : o.paymentTerms).trim().toLowerCase();
  var termsSentence = '';
  if (terms === '50-upfront') termsSentence = '50% of the total is due before work starts and the balance is due on delivery.';
  else if (terms === 'full-on-delivery') termsSentence = 'The full fee is due on delivery of the finished work.';
  else if (terms === 'net-14') termsSentence = 'Invoices are due within 14 days of the invoice date (net 14).';
  else if (terms === 'net-30') termsSentence = 'Invoices are due within 30 days of the invoice date (net 30).';
  else termsSentence = 'Payment terms: [Payment Terms].';
  var totalFee = parseFloat(o.totalFee);
  if (isNaN(totalFee) || totalFee < 0) totalFee = 0;
  if (!Number.isFinite(totalFee) || totalFee>1e12) return 'Check the project total.';
  totalFee = Math.round(totalFee * 100 + 1e-9) / 100;
  var depositPct = parseFloat(o.depositPct);
  if (depositPct > 100 || depositPct < 0) return 'Use a deposit between 0 and 100 percent.';
  if (terms === 'full-on-delivery') depositPct=0;
  if (terms === '50-upfront') {
    if (isNaN(depositPct)) depositPct=50;
    termsSentence = depositPct + '% of the total is due before work starts and the balance is due on delivery.';
  }
  var hasDeposit = !isNaN(depositPct) && depositPct > 0;
  var depositAmt = hasDeposit ? Math.round(totalFee * depositPct + 1e-9) / 100 : 0;
  var balanceAmt = totalFee - depositAmt;
  var lines = [];
  lines.push('SCOPE OF WORK');
  lines.push('');
  lines.push('Project: ' + projectTitle);
  lines.push('Prepared for: ' + clientName);
  lines.push('Prepared by: ' + freelancerName);
  lines.push('Date: ' + sowDate);
  lines.push('');
  lines.push('1. Parties');
  lines.push('This scope of work is between ' + freelancerName + ' ("Freelancer") and ' + clientName + ' ("Client") for the project "' + projectTitle + '".');
  lines.push('');
  lines.push('2. Project Overview');
  lines.push('Freelancer will complete the project "' + projectTitle + '" for Client, starting on ' + startDate + ' and finishing by ' + endDate + '.');
  lines.push('');
  lines.push('3. Deliverables');
  lines.push('Freelancer will deliver the following:');
  for (var i = 0; i < deliverables.length; i++) lines.push((i + 1) + '. ' + deliverables[i]);
  lines.push('');
  lines.push('4. Milestones and Timeline');
  lines.push('The work runs from ' + startDate + ' to ' + endDate + '. Milestones:');
  for (var j = 0; j < milestones.length; j++) lines.push((j + 1) + '. ' + milestones[j]);
  lines.push('');
  lines.push('5. Out of Scope (What Is Not Included)');
  lines.push('The following are not included and are charged separately if needed:');
  for (var k = 0; k < outOfScope.length; k++) lines.push('- ' + outOfScope[k]);
  lines.push('');
  lines.push('6. Acceptance Criteria');
  lines.push('The work is accepted when:');
  for (var m = 0; m < acceptance.length; m++) lines.push((m + 1) + '. ' + acceptance[m]);
  if (hasRevisions) lines.push('The fee includes ' + revisions + ' rounds of revisions. Extra rounds are agreed in writing before the work starts and may be charged extra.');
  else lines.push('The fee includes [Number of revision rounds] rounds of revisions. Extra rounds are agreed in writing before the work starts and may be charged extra.');
  lines.push('');
  lines.push('7. Payment Terms');
  lines.push('Total fee: ' + money(currency, totalFee));
  if (hasDeposit) {
    lines.push('Deposit due before work starts (' + depositPct + '%): ' + money(currency, depositAmt));
    lines.push((terms === 'net-14' || terms === 'net-30' ? 'Balance due under payment terms: ' : 'Balance due on delivery: ') + money(currency, balanceAmt));
  } else {
    lines.push(depositPct===0?'No deposit required.':'Deposit: [Deposit %] of the total is due before work starts.');
  }
  lines.push(termsSentence);
  lines.push('');
  lines.push('8. Changes');
  lines.push('Any work outside this scope needs a written change order, with a price agreed before the work starts. The timeline moves by the extra days the change adds.');
  lines.push('');
  lines.push('9. Acceptance');
  lines.push('By signing below, both sides agree to this scope of work. Attach this document to the contract before work starts.');
  lines.push('');
  lines.push('Client: [Sign Here]    Date: [Date]');
  lines.push('Freelancer: [Sign Here]    Date: [Date]');
  return lines.join('\n');
}

export const freelanceScopeOfWorkGeneratorPost = {
  slug: 'freelance-scope-of-work-generator',
  path: '/diy/freelance-scope-of-work-generator',
  generator: true,
  title: 'Freelance Scope of Work Generator: Free SOW Template',
  h1: 'Freelance scope of work generator: write a clear scope of work in minutes',
  keyword: 'freelance scope of work',
  description: 'Free freelance scope of work generator: list deliverables, milestones, out-of-scope items and payment terms, and get an SOW to attach to your contract.',
  toolName: 'Freelance Scope of Work Generator',
  featureList: 'Freelance scope of work with client and project, numbered deliverables, milestones and timeline, out-of-scope items, acceptance criteria, revision rounds, total fee with deposit and balance, payment terms, change order, sign-off lines, copy or print to PDF',
  crumb: 'Freelance scope of work generator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A scope of work lists exactly what you will deliver, when each part is due, and what is not included, so the client cannot ask for extra work for free. It has 7 parts: the parties, the project, the deliverables, the milestones, the out-of-scope items, the acceptance criteria and the payment terms. Fill in the form below and this generator writes the whole document for you, ready to copy or print.',
  intro: 'This free freelance scope of work generator turns your client, project, deliverables and dates into a one-page scope of work you can copy or print — the worked example below is a $1,870 website project for Harbor Yoga Studio, with 5 deliverables, 3 milestones, a 50% deposit of $935 and delivery on 2027-01-31. Fill in the form, generate the document, and attach it to your contract before work starts. When the client signs it, both sides have the same list of what done means.',
  generatorHtml: '<label>Your name / business (freelancer)<br><input id="s-freelancer" type="text" value="Sam Patel" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Client name<br><input id="s-client" type="text" value="Harbor Yoga Studio" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Project title<br><input id="s-project" type="text" value="New 5-page website for Harbor Yoga Studio" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Date<br><input id="s-date" type="date" value="2026-11-17" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Deliverables — one per line<br><textarea id="s-deliverables" rows="5" style="width:100%;padding:10px;margin:6px 0 12px">Home page design and build\nClasses page design and build\nSchedule page design and build\nPricing page design and build\nContact page with contact form and basic search setup</textarea></label>'
    + '<label>Milestones and dates — one per line<br><textarea id="s-milestones" rows="3" style="width:100%;padding:10px;margin:6px 0 12px">Design mockups approved — 2026-12-15\nWebsite built and tested — 2027-01-20\nFinal delivery and launch — 2027-01-31</textarea></label>'
    + '<label>Out of scope — what is NOT included, one item per line<br><textarea id="s-outofscope" rows="2" style="width:100%;padding:10px;margin:6px 0 12px">Copywriting, photography, logo design, hosting fees and ongoing maintenance are not included and are charged separately if needed.</textarea></label>'
    + '<label>Acceptance criteria — one per line<br><textarea id="s-acceptance" rows="2" style="width:100%;padding:10px;margin:6px 0 12px">Client reviews each milestone within 5 business days of delivery\nDeliverables with no written response within that period are counted as accepted</textarea></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Revision rounds included<br><input id="s-revisions" type="number" min="0" step="1" value="2" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Total fee<br><span style="display:flex;gap:8px"><select id="s-currency" style="padding:10px"><option value="$" selected>$ USD</option><option value="£">£ GBP</option><option value="€">€ EUR</option><option value="₹">₹ INR</option></select>'
    + '<input id="s-fee" aria-label="Project fee" type="number" min="0" step="0.01" value="1870" style="flex:1;padding:10px;margin:0"></span></label>'
    + '<label style="flex:1">Deposit (%)<br><input id="s-deposit" type="text" value="50" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<label>Payment terms<br><select id="s-terms" style="width:100%;padding:10px;margin:6px 0 12px"><option value="50-upfront" selected>Selected deposit, balance on delivery</option><option value="full-on-delivery">Full payment on delivery</option><option value="net-14">Net 14 — due 14 days after invoice</option><option value="net-30">Net 30 — due 30 days after invoice</option></select></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Start date<br><input id="s-start" type="date" value="2026-12-01" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">End date<br><input id="s-end" type="date" value="2027-01-31" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="generateScopeOfWorkUI()">Generate my scope of work</button> <button class="btn" onclick="copyScopeOfWork()">Copy scope of work</button> <button class="btn" onclick="printScopeOfWork()">Print / Save as PDF</button></p>'
    + '<label>Your scope of work<br><textarea id="s-output" rows="24" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p id="s-copied" style="color:#0b6b5e"></p>',
  generatorFn: generateScopeOfWork,
  glueScript: 'function sval(id){var el=document.getElementById(id);return el?el.value:"";}'
    + 'function generateScopeOfWorkUI(){'
    + 'var inputs={freelancerName:sval("s-freelancer"),clientName:sval("s-client"),projectTitle:sval("s-project"),sowDate:sval("s-date"),deliverables:sval("s-deliverables"),milestones:sval("s-milestones"),outOfScope:sval("s-outofscope"),acceptanceCriteria:sval("s-acceptance"),revisions:sval("s-revisions"),totalFee:sval("s-fee"),currency:sval("s-currency"),depositPct:sval("s-deposit"),paymentTerms:sval("s-terms"),startDate:sval("s-start"),endDate:sval("s-end")};'
    + 'var out=document.getElementById("s-output");if(out){out.value=generateScopeOfWork(inputs);}}'
    + 'function copyScopeOfWork(){var el=document.getElementById("s-output");if(!el){return;}try{el.select();}catch(e){}try{navigator.clipboard.writeText(el.value);var m=document.getElementById("s-copied");if(m){m.textContent="Scope of work copied — paste it into your document.";}}catch(e){try{document.execCommand("copy");}catch(e2){}}}'
    + 'function printScopeOfWork(){try{window.print();}catch(e){}}'
    + 'generateScopeOfWorkUI();',
  glueFnName: 'generateScopeOfWorkUI',
  outputElementId: 's-output',
  generatorTests: [
    { name: 'worked example — Sam Patel, Harbor Yoga Studio, $1,870 website, 50% deposit, 3 milestones', inputs: { 's-freelancer': 'Sam Patel', 's-client': 'Harbor Yoga Studio', 's-project': 'New 5-page website for Harbor Yoga Studio', 's-date': '2026-11-17', 's-deliverables': 'Home page design and build\nClasses page design and build\nSchedule page design and build\nPricing page design and build\nContact page with contact form and basic search setup', 's-milestones': 'Design mockups approved — 2026-12-15\nWebsite built and tested — 2027-01-20\nFinal delivery and launch — 2027-01-31', 's-outofscope': 'Copywriting, photography, logo design, hosting fees and ongoing maintenance are not included and are charged separately if needed.', 's-acceptance': 'Client reviews each milestone within 5 business days of delivery\nDeliverables with no written response within that period are counted as accepted', 's-revisions': '2', 's-fee': '1870', 's-currency': '$', 's-deposit': '50', 's-terms': '50-upfront', 's-start': '2026-12-01', 's-end': '2027-01-31' }, expect: ['Sam Patel', 'Harbor Yoga Studio', '$1,870', '$935', 'Deliverables', 'Out of Scope', 'Acceptance Criteria', 'Milestones', '2027-01-31', '2 rounds of revisions'] },
    { name: 'different client and currency — Priya Nair, Fern Bakery Ltd, £900 total, 30% deposit, net 14', inputs: { 's-freelancer': 'Priya Nair', 's-client': 'Fern Bakery Ltd', 's-project': 'Menu design and print-ready files', 's-date': '2026-11-10', 's-deliverables': 'Menu design\nPrint-ready files', 's-milestones': 'First draft — 2027-01-15\nFinal files delivered — 2027-02-15', 's-outofscope': 'Photography and copywriting are not included.', 's-acceptance': 'Client reviews each draft within 5 business days of delivery', 's-revisions': '1', 's-fee': '900', 's-currency': '£', 's-deposit': '30', 's-terms': 'net-14', 's-start': '2027-01-05', 's-end': '2027-02-15' }, expect: ['Priya Nair', 'Fern Bakery Ltd', '£900.00', '£270.00', 'Out of Scope', 'net 14', '1 rounds of revisions'] },
    { name: 'all inputs empty — bracket fallbacks, $0.00 total, no throw', inputs: { 's-freelancer': '', 's-client': '', 's-project': '', 's-date': '', 's-deliverables': '', 's-milestones': '', 's-outofscope': '', 's-acceptance': '', 's-revisions': '', 's-fee': '', 's-currency': '', 's-deposit': '', 's-terms': '', 's-start': '', 's-end': '' }, expect: ['[Freelancer Name]', '[Client Name]', '[Project Title]', '[Deliverable]', '[Milestone]', '[Out-of-scope item]', '[Acceptance criterion]', '$0.00'] },
  ],
  howItWorksH2: 'How does the freelance scope of work generator work?',
  howItWorksHtml: '<p>Round the project fee to cents. Round the deposit (total × deposit percentage) to cents. Subtract it from the total to find the balance. Full payment on delivery sets the deposit to zero.</p>'
    + '<p>Four steps, from blank form to a scope of work you can attach to your contract:</p><ol>'
    + '<li><b>Name both sides and the project.</b> Your name or business as the freelancer, the client name, the project title and the date. These go at the top of the document, so spell names exactly as they appear on invoices.</li>'
    + '<li><b>List the deliverables and the milestones, one per line.</b> Write every deliverable as a countable item, then break the timeline into milestones with dates. The generator numbers both lists, so the client can point to item 3 or milestone 2 when they ask what is done.</li>'
    + '<li><b>Draw the line around the work.</b> List what is not included, say how the client accepts the work, how many revision rounds are included, and set the total fee, the deposit and the payment terms. The deposit and the balance are worked out from the fee, so the maths always adds up on the page.</li>'
    + '<li><b>Generate, copy and print.</b> Press "Generate my scope of work", read it through, then copy it into a document or print it to PDF. Both sides sign the acceptance lines at the bottom, and the document is attached to the contract.</li></ol>'
    + '<p>A scope of work sits between the proposal and the contract: the <a href="/diy/freelance-proposal-generator">freelance proposal generator</a> wins the job, this generator lists exactly what will be delivered, and the <a href="/diy/freelance-contract-generator">freelance contract generator</a> sets the legal terms both sides sign.</p>',
  exampleH2: 'What does a $1,870 scope of work for a website look like?',
  workedExampleHtml: '<p>Sam Patel, a freelance web designer, is building a new 5-page website for Harbor Yoga Studio — the same $1,870 project as the <a href="/diy/freelance-proposal-generator">freelance proposal generator</a> example: 20 hours at $75 an hour, $200 of expenses and a 10% margin. Fill in the form above with those same values and the generator produces this scope of work:</p><ul>'
    + '<li><b>Deliverables:</b> 5 pages — home, classes, schedule, pricing and contact, with a contact form and basic search setup</li>'
    + '<li><b>Milestones:</b> design mockups approved by 2026-12-15, website built and tested by 2027-01-20, final delivery and launch on 2027-01-31</li>'
    + '<li><b>Total fee:</b> $1,870.00, with a <b>50% deposit of $935.00</b> due before work starts and a <b>balance of $935.00</b> due on delivery</li>'
    + '<li><b>Out of Scope:</b> copywriting, photography, logo design, hosting fees and ongoing maintenance are not included</li>'
    + '<li><b>Acceptance Criteria:</b> the client reviews each milestone within 5 business days, and silence within that period counts as accepted; the fee includes 2 rounds of revisions</li></ul>'
    + '<p>Change any value in the form and press "Generate my scope of work" to see your own version, then attach it to the <a href="/diy/freelance-contract-generator">freelance contract generator</a> output before both sides sign.</p>',
  faqs: [
    { q: 'What is a scope of work, and how is it different from a contract?', a: 'A scope of work describes one project: the deliverables, the milestones, what is not included, how acceptance works and what it costs. A contract covers the relationship instead: payment terms, ownership, confidentiality, cancellation and late payment. The two documents work together, so attach the scope of work to the contract and have the client sign both before work starts.' },
    { q: 'What should a scope of work include?', a: 'At minimum, name both sides and the project, list every deliverable as a countable item, set milestone dates, and state the total fee and the deposit. Then list what is not included, say how the client accepts the work and how many revisions are included, and end with sign-off lines. The generator above writes all nine sections for you.' },
    { q: 'How do I stop scope creep with a scope of work?', a: 'Write deliverables as countable items, so five pages cannot grow into eight without a new agreement. List the likely extras in the out-of-scope section, and add one sentence saying work outside the scope needs a written change order with a price before it starts. When the client asks for more, point to that sentence and quote the extra work separately.' },
    { q: 'Do I need a lawyer to write a scope of work?', a: 'No, a scope of work is a working document, not a legal filing: it records what you agreed to deliver, by when, and for how much. But it is not legal advice, and it does not replace a contract. Attach it to a contract, have a local lawyer review that contract, and get the client to sign both documents.' },
  ],
  sources: [
    { text: 'SelfEmployed: how to write a scope of work for freelancers — what to include, how to structure it, and where it sits next to your contract', url: 'https://www.selfemployed.com/write-scope-of-work-freelancers/', note: 'SelfEmployed — scope of work guide for freelancers' },
    { text: 'SelfEmployed: what is a scope of work and how to write one — the essential parts, step by step', url: 'https://www.selfemployed.com/what-is-a-scope-of-work-and-how-to-write-one/', note: 'SelfEmployed — what is a scope of work' },
    { text: 'HoneyBook freelance contract template — what to put in the contract that follows an approved scope of work', url: 'https://www.honeybook.com/freelance-consulting-contract-template', note: 'HoneyBook — freelance contract template' },
  ],
  related: [
    { title: 'Freelance proposal generator', path: '/diy/freelance-proposal-generator', note: 'write the proposal first — the scope of work comes after the client says yes' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'attach the scope of work to the contract and have both signed' },
    { title: 'Project quote calculator', path: '/diy/project-quote-calculator', note: 'price the job the same way as the worked example, hours times rate plus expenses and margin' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'work out the hourly rate behind the fee in your scope of work' },
    { title: 'Free invoice template', path: '/invoice-template', note: 'invoice the deposit once the scope of work is signed' },
  ],
  disclaimer: 'Template only — not legal advice. This scope of work is a working document, not a contract, and it does not replace one. Have a local lawyer review the contract you attach it to before you rely on it, and consult a lawyer if you are unsure about any term.',
};

export function freelanceScopeOfWorkGeneratorPage(opts) {
  return diyGeneratorPage(freelanceScopeOfWorkGeneratorPost, opts);
}
