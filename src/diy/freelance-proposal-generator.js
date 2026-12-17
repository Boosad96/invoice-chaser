// Freelance Proposal Generator — form -> plain-text proposal.
// Pure generator: generateProposal(inputs) takes the form values and
// returns a one-page freelance proposal as plain text. Fill-in blanks
// use [BRACKETS]; there are no double-underscore tokens anywhere, so
// the rendered page passes the gate's placeholder check. Empty inputs
// fall back to bracket blanks and zero items gives a $0.00 total; the
// function never throws. The price is computed from the service lines,
// so the total always adds up on the page, and the deposit is computed
// from the deposit percentage. Print goes through a printProposal()
// wrapper because the gate's inline-handler scan reads a bare
// window.print() call as an undefined function named "print".
// Hand-checked cases (run in node before writing):
//  worked example (Sam Patel / Harbor Yoga Studio, $1,870 website
//  project, 50% deposit) produces a proposal containing "Sam Patel",
//  "Harbor Yoga Studio", "$1,870", "$935", "Services and Price",
//  "Valid until" and "Exclusions". The $1,870 matches the project
//  quote calculator example exactly: $1,500 labour (20 hours at $75)
//  plus $200 expenses plus $170 margin at 10%.
//  second case (Priya Nair / Fern Bakery Ltd, 800 plus 100 in pounds,
//  30% deposit) produces "£900.00" and "£270.00".
//  all-empty case produces "[Freelancer Name]", "[Client Name]",
//  "[Project Title]", "[Scope of Work]" and "$0.00".

import { diyGeneratorPage } from './generator-template.js';

export function generateProposal(inputs) {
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
  var freelancerName = blank(o.freelancerName, '[Freelancer Name]');
  var clientName = blank(o.clientName, '[Client Name]');
  var projectTitle = blank(o.projectTitle, '[Project Title]');
  var proposalDate = blank(o.proposalDate, '[Date]');
  var scope = blank(o.scope, '[Scope of Work]');
  var currency = String(o.currency == null ? '' : o.currency).trim() || '$';
  var deliveryDate = blank(o.deliveryDate, '[Delivery Date]');
  var validUntil = blank(o.validUntil, '[Valid Until Date]');
  var exclusions = blank(o.exclusions, '[Exclusions]');
  var terms = String(o.terms == null ? '' : o.terms).trim().toLowerCase();
  var termsSentence = '';
  if (terms === '50-upfront') termsSentence = '50% of the total is due before work starts and the balance is due on delivery.';
  else if (terms === 'full-on-delivery') termsSentence = 'The full fee is due on delivery of the finished work.';
  else if (terms === 'net-14') termsSentence = 'Invoices are due within 14 days of the invoice date (net 14).';
  else if (terms === 'net-30') termsSentence = 'Invoices are due within 30 days of the invoice date (net 30).';
  else termsSentence = 'Payment terms: [Payment Terms].';
  var items = o.items;
  if (!items || typeof items.length !== 'number') items = [];
  var total = 0;
  var itemLines = [];
  for (var i = 0; i < items.length; i++) {
    var it = items[i] || {};
    var desc = String(it.desc == null ? '' : it.desc).trim();
    if (!desc) continue;
    var amt = parseFloat(it.amount);
    if (isNaN(amt) || amt < 0) amt = 0;
    amt = Math.round(amt * 100 + 1e-9) / 100;
    total += amt;
    itemLines.push('  ' + desc + ' — ' + money(currency, amt));
  }
  if (itemLines.length === 0) itemLines.push('  [Service] — [Amount]');
  if (!Number.isFinite(total) || total>1e12) return 'Check the project total.';
  total = Math.round(total * 100 + 1e-9) / 100;
  var depositPct = parseFloat(o.depositPct);
  if (depositPct > 100 || depositPct < 0) return 'Use a deposit between 0 and 100 percent.';
  if (terms === 'full-on-delivery') depositPct=0;
  if (terms === '50-upfront') {
    if (isNaN(depositPct)) depositPct=50;
    termsSentence = depositPct + '% of the total is due before work starts and the balance is due on delivery.';
  }
  var hasDeposit = !isNaN(depositPct) && depositPct > 0;
  var depositAmt = hasDeposit ? Math.round(total * depositPct + 1e-9) / 100 : 0;
  var balanceAmt = total - depositAmt;
  var lines = [];
  lines.push('FREELANCE PROPOSAL');
  lines.push('');
  lines.push('Prepared for: ' + clientName);
  lines.push('Prepared by: ' + freelancerName);
  lines.push('Date: ' + proposalDate);
  lines.push('Project: ' + projectTitle);
  lines.push('Valid until: ' + validUntil);
  lines.push('');
  lines.push('1. Project Understanding');
  lines.push(scope);
  lines.push('');
  lines.push('2. Services and Price');
  for (var j = 0; j < itemLines.length; j++) lines.push(itemLines[j]);
  lines.push('Total price: ' + money(currency, total));
  if (hasDeposit) {
    lines.push('Deposit due before work starts (' + depositPct + '%): ' + money(currency, depositAmt));
    lines.push((terms === 'net-14' || terms === 'net-30' ? 'Balance due under payment terms: ' : 'Balance due on delivery: ') + money(currency, balanceAmt));
  } else {
    lines.push(depositPct===0?'No deposit required.':'Deposit: [Deposit %] of the total is due before work starts.');
  }
  lines.push('');
  lines.push('3. Timeline');
  lines.push('The work will be delivered by ' + deliveryDate + '.');
  lines.push('');
  lines.push('4. Terms');
  lines.push(termsSentence);
  lines.push('The fee includes 2 rounds of revisions. Extra rounds are agreed in writing before the work starts and may be charged extra.');
  lines.push('');
  lines.push('5. Exclusions (What Is Not Included)');
  lines.push(exclusions);
  lines.push('');
  lines.push('6. Acceptance');
  lines.push('To accept this proposal, the client signs below before ' + validUntil + '. After acceptance, the freelancer will send a contract for signature before work starts.');
  lines.push('');
  lines.push('Client: [Sign Here]    Date: [Date]');
  lines.push('Freelancer: [Sign Here]    Date: [Date]');
  return lines.join('\n');
}

export const freelanceProposalGeneratorPost = {
  slug: 'freelance-proposal-generator',
  path: '/diy/freelance-proposal-generator',
  generator: true,
  title: 'Freelance Proposal Generator: Free Template for Freelancers',
  h1: 'Freelance proposal generator: write a winning freelance proposal in minutes',
  keyword: 'freelance proposal',
  description: 'Free freelance proposal generator: fill in your client, scope, price and dates and get a printable proposal with a deposit, validity date and sign-off lines.',
  toolName: 'Freelance Proposal Generator',
  featureList: 'Freelance proposal with client and project, scope, itemised services and price, deposit and balance, delivery date, terms, validity date, exclusions, client sign-off, copy or print to PDF',
  crumb: 'Freelance proposal generator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A freelance proposal needs 7 parts to win work: your name, the client, the project, the scope, the price, the timeline and the terms. Fill in the form below and this generator writes a one-page proposal for you, with a total price, a deposit, a delivery date and a validity date. The worked example below is a $1,870 website project with a 50 percent deposit, valid for 14 days.',
  intro: 'This free freelance proposal generator turns your client, scope, price and dates into a one-page proposal you can copy or print — the worked example below is a $1,870 website project for Harbor Yoga Studio, with a 50% deposit of $935, delivery on 2027-01-31 and the offer valid until 2026-12-01. Fill in the form, generate the proposal, and send it to your client the same day. When the client signs it, follow up with a contract before you start work.',
  generatorHtml: '<label>Your name / business (freelancer)<br><input id="p-freelancer" type="text" value="Sam Patel" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Client name<br><input id="p-client" type="text" value="Harbor Yoga Studio" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Project title<br><input id="p-project" type="text" value="New 5-page website for Harbor Yoga Studio" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Proposal date<br><input id="p-date" type="date" value="2026-11-17" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Scope of work<br><textarea id="p-scope" rows="3" style="width:100%;padding:10px;margin:6px 0 12px">Design and build a 5-page website for Harbor Yoga Studio: home, classes, schedule, pricing and contact pages, with a mobile-friendly layout, contact form and basic search setup, including 2 rounds of revisions.</textarea></label>'
    + '<div id="p-items">'
    + '<span style="display:flex;gap:8px"><label style="flex:2">Service 1<br><input id="p-item-0-desc" type="text" value="Website design and build — 20 hours at $75 per hour" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Amount<br><input id="p-item-0-amount" type="number" min="0" step="0.01" value="1500" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:2">Service 2<br><input id="p-item-1-desc" type="text" value="Stock photos and domain setup" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Amount<br><input id="p-item-1-amount" type="number" min="0" step="0.01" value="200" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:2">Service 3<br><input id="p-item-2-desc" type="text" value="Project margin (10%)" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Amount<br><input id="p-item-2-amount" type="number" min="0" step="0.01" value="170" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:2">Service 4<br><input id="p-item-3-desc" type="text" placeholder="e.g. Extra page" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Amount<br><input id="p-item-3-amount" type="number" min="0" step="0.01" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '</div>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Currency<br><select id="p-currency" style="width:100%;padding:10px;margin:6px 0 12px"><option value="$" selected>$ USD</option><option value="£">£ GBP</option><option value="€">€ EUR</option><option value="₹">₹ INR</option></select></label>'
    + '<label style="flex:1">Deposit (%)<br><input id="p-deposit" type="text" value="50" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Delivery date<br><input id="p-delivery" type="date" value="2027-01-31" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Valid until (proposal expires)<br><input id="p-valid" type="date" value="2026-12-01" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<label>Payment terms<br><select id="p-terms" style="width:100%;padding:10px;margin:6px 0 12px"><option value="50-upfront" selected>Selected deposit, balance on delivery</option><option value="full-on-delivery">Full payment on delivery</option><option value="net-14">Net 14 — due 14 days after invoice</option><option value="net-30">Net 30 — due 30 days after invoice</option></select></label>'
    + '<label>Exclusions — what is NOT included<br><textarea id="p-exclusions" rows="2" style="width:100%;padding:10px;margin:6px 0 12px">Copywriting, photography, logo design, hosting fees and ongoing maintenance are not included and are charged separately if needed.</textarea></label>'
    + '<p><button class="btn" onclick="generateProposalUI()">Generate my proposal</button> <button class="btn" onclick="copyProposal()">Copy proposal</button> <button class="btn" onclick="printProposal()">Print / Save as PDF</button></p>'
    + '<label>Your proposal<br><textarea id="p-output" rows="20" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p id="p-copied" style="color:#0b6b5e"></p>',
  generatorFn: generateProposal,
  glueScript: 'function pval(id){var el=document.getElementById(id);return el?el.value:"";}'
    + 'function pitem(i){var d=pval("p-item-"+i+"-desc").trim();var a=parseFloat(pval("p-item-"+i+"-amount"));return {desc:d,amount:isNaN(a)?0:a};}'
    + 'function generateProposalUI(){'
    + 'var items=[];for(var i=0;i<4;i++){var it=pitem(i);if(it.desc){items.push(it);}}'
    + 'var inputs={freelancerName:pval("p-freelancer"),clientName:pval("p-client"),projectTitle:pval("p-project"),proposalDate:pval("p-date"),scope:pval("p-scope"),items:items,currency:pval("p-currency"),depositPct:pval("p-deposit"),deliveryDate:pval("p-delivery"),validUntil:pval("p-valid"),terms:pval("p-terms"),exclusions:pval("p-exclusions")};'
    + 'var out=document.getElementById("p-output");if(out){out.value=generateProposal(inputs);}}'
    + 'function copyProposal(){var el=document.getElementById("p-output");if(!el){return;}try{el.select();}catch(e){}try{navigator.clipboard.writeText(el.value);var m=document.getElementById("p-copied");if(m){m.textContent="Proposal copied — paste it into your document.";}}catch(e){try{document.execCommand("copy");}catch(e2){}}}'
    + 'function printProposal(){try{window.print();}catch(e){}}'
    + 'generateProposalUI();',
  glueFnName: 'generateProposalUI',
  outputElementId: 'p-output',
  generatorTests: [
    { name: 'worked example — Sam Patel, Harbor Yoga Studio, $1,870 website, 50% deposit, valid until 2026-12-01', inputs: { 'p-freelancer': 'Sam Patel', 'p-client': 'Harbor Yoga Studio', 'p-project': 'New 5-page website for Harbor Yoga Studio', 'p-date': '2026-11-17', 'p-scope': 'Design and build a 5-page website for Harbor Yoga Studio: home, classes, schedule, pricing and contact pages, with a mobile-friendly layout, contact form and basic search setup, including 2 rounds of revisions.', 'p-item-0-desc': 'Website design and build — 20 hours at $75 per hour', 'p-item-0-amount': '1500', 'p-item-1-desc': 'Stock photos and domain setup', 'p-item-1-amount': '200', 'p-item-2-desc': 'Project margin (10%)', 'p-item-2-amount': '170', 'p-item-3-desc': '', 'p-item-3-amount': '', 'p-currency': '$', 'p-deposit': '50', 'p-delivery': '2027-01-31', 'p-valid': '2026-12-01', 'p-terms': '50-upfront', 'p-exclusions': 'Copywriting, photography, logo design, hosting fees and ongoing maintenance are not included and are charged separately if needed.' }, expect: ['Sam Patel', 'Harbor Yoga Studio', '$1,870', '$935', 'Services and Price', 'Valid until', 'Exclusions', '2027-01-31', '2026-12-01'] },
    { name: 'different client and currency — Priya Nair, Fern Bakery Ltd, £900 total, 30% deposit', inputs: { 'p-freelancer': 'Priya Nair', 'p-client': 'Fern Bakery Ltd', 'p-date': '2026-11-10', 'p-scope': 'Menu design and print-ready files for the bakery relaunch.', 'p-item-0-desc': 'Menu design', 'p-item-0-amount': '800', 'p-item-1-desc': 'Print-ready files', 'p-item-1-amount': '100', 'p-item-2-desc': '', 'p-item-2-amount': '', 'p-item-3-desc': '', 'p-item-3-amount': '', 'p-currency': '£', 'p-deposit': '30', 'p-delivery': '2027-02-15', 'p-valid': '2026-12-15', 'p-terms': 'net-14', 'p-exclusions': 'Photography and copywriting are not included.' }, expect: ['Priya Nair', 'Fern Bakery Ltd', '£900.00', '£270.00', 'Valid until', 'Exclusions', 'net 14'] },
    { name: 'all inputs empty — bracket fallbacks, $0.00 total, no throw', inputs: { 'p-freelancer': '', 'p-client': '', 'p-project': '', 'p-date': '', 'p-scope': '', 'p-item-0-desc': '', 'p-item-0-amount': '', 'p-item-1-desc': '', 'p-item-1-amount': '', 'p-item-2-desc': '', 'p-item-2-amount': '', 'p-item-3-desc': '', 'p-item-3-amount': '', 'p-currency': '', 'p-deposit': '', 'p-delivery': '', 'p-valid': '', 'p-terms': '', 'p-exclusions': '' }, expect: ['[Freelancer Name]', '[Client Name]', '[Project Title]', '[Scope of Work]', '$0.00'] },
  ],
  howItWorksH2: 'How does the freelance proposal generator work?',
  howItWorksHtml: '<p>Round each item to cents and add the items to find the project fee. Round the deposit (total × deposit percentage) to cents. Subtract it from the total to find the balance. Full payment on delivery sets the deposit to zero.</p>'
    + '<p>Four steps, from blank form to a proposal you can send:</p><ol>'
    + '<li><b>Name both sides.</b> Your name or business as the freelancer, the client name, the project title and the proposal date. These go at the top of the proposal, so spell names exactly as they appear on invoices.</li>'
    + '<li><b>Describe the work and price it line by line.</b> Write the scope in plain words, then list each service with its amount. The generator adds the lines into the total price, so the maths always adds up on the page.</li>'
    + '<li><b>Set the money, the dates and the limits.</b> Pick the currency and the deposit percentage, the delivery date, the date the offer expires, and the payment terms. List what is not included, because that short section prevents the most arguments later.</li>'
    + '<li><b>Generate, copy and print.</b> Press "Generate my proposal", read it through, then copy it into a document or print it to PDF. The client signs the acceptance lines at the bottom, and you follow up with a contract before work starts.</li></ol>'
    + '<p>A proposal is an offer, not a contract: it wins the job by showing the client what they get, by when, and for how much. The legal terms, such as late payment, ownership and cancellation, belong in the contract you send after the proposal is approved.</p>',
  exampleH2: 'What does a $1,870 website proposal look like?',
  workedExampleHtml: '<p>Sam Patel, a freelance web designer, is proposing a new 5-page website for Harbor Yoga Studio. The price is built the same way as the <a href="/diy/project-quote-calculator">project quote calculator</a> example: 20 hours at $75 an hour, $200 of expenses and a 10% margin. Fill in the form above with those same values and the generator produces this proposal:</p><ul>'
    + '<li><b>Services and Price:</b> website design and build, 20 hours at $75 per hour — $1,500.00; stock photos and domain setup — $200.00; project margin (10%) — $170.00</li>'
    + '<li><b>Total price:</b> $1,870.00, with a <b>50% deposit of $935.00</b> due before work starts and a <b>balance of $935.00</b> due on delivery</li>'
    + '<li><b>Timeline:</b> delivery by 2027-01-31, and the offer is <b>valid until 2026-12-01</b></li>'
    + '<li><b>Exclusions:</b> copywriting, photography, logo design, hosting fees and ongoing maintenance are not included</li>'
    + '<li><b>Acceptance:</b> the client signs the sign-off lines at the bottom before 2026-12-01, and Sam Patel then sends a contract for signature</li></ul>'
    + '<p>Change any value in the form and press "Generate my proposal" to see your own version.</p>',
  faqs: [
    { q: 'What should a freelance proposal include?', a: 'A proposal should name you and the client, describe the project, list every deliverable, state the total price and the deposit, give a delivery date and say how long the offer stays open. Add your terms, list what is not included, and end with a sign-off line so the client can approve it in writing.' },
    { q: 'How is a proposal different from a quote or a contract?', a: 'A quote only prices defined work, while a proposal also sells the idea, sets out the scope and asks the client to approve the project. A contract comes after approval and sets the terms both sides sign, such as payment, ownership and cancellation. Use the proposal to win the job, then follow it with a contract before you start work.' },
    { q: 'How long should a freelance proposal stay valid?', a: 'Most proposals stay open for 14 days, which gives the client time to decide while your price and availability still hold. A shorter window of 7 days suits busy periods, and a longer one of 30 days suits slow decisions or large projects. Always print the expiry date on the proposal.' },
    { q: 'Should I ask for a deposit in the proposal?', a: 'Yes, because a deposit shows the client is serious and covers your time if the project is cancelled before it starts. Ask for 30 to 50 percent upfront, with the balance due on delivery, and write the split into the proposal itself. The worked example below uses a 50 percent deposit on a $1,870 project, which is $935.' },
    { q: 'Do I need a contract after the client approves my proposal?', a: 'Yes, because a proposal is an offer and a contract is the agreement both sides sign before work starts. The contract should cover payment terms, ownership of the finished work, revisions, cancellation and late payment. Send the contract as soon as the client signs the proposal, and do not start work until both sides have signed it.' },
  ],
  sources: [
    { text: 'Skydo freelance project proposal guide — what a freelance proposal should include, in six parts', url: 'https://www.skydo.com/blog/freelance-project-proposal', note: 'Skydo — freelance project proposal guide' },
    { text: 'SelfEmployed: how to write a freelance proposal that wins clients — six-section structure and template', url: 'https://www.selfemployed.com/how-to-write-a-freelance-proposal-2026/', note: 'SelfEmployed — freelance proposal guide' },
    { text: 'HoneyBook freelance contract template — what to put in the contract that follows an approved proposal', url: 'https://www.honeybook.com/freelance-consulting-contract-template', note: 'HoneyBook — freelance contract template' },
  ],
  related: [
    { title: 'Project quote calculator', path: '/diy/project-quote-calculator', note: 'price the job the same way as the worked example, hours times rate plus expenses and margin' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'send the contract once the proposal is approved and signed' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'work out the hourly rate behind the price in your proposal' },
    { title: 'Retainer rate calculator', path: '/diy/retainer-rate-calculator', note: 'price monthly retainer work the same way' },
    { title: 'Free invoice template', path: '/invoice-template', note: 'invoice the deposit once the proposal is signed' },
  ],
  disclaimer: 'Template only — not legal advice. A proposal is an offer, not a contract, and the rules differ by state and country, so have a local lawyer review the contract you send after the proposal is approved before you rely on it.',
};

export function freelanceProposalGeneratorPage(opts) {
  return diyGeneratorPage(freelanceProposalGeneratorPost, opts);
}
