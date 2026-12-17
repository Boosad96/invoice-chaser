// Freelance Contract Generator — form -> plain-text contract.
// Pure generator: generateContract(inputs) takes the form values and
// returns a 10-clause freelance contract as plain text. Fill-in blanks
// use [BRACKETS]; there are no double-underscore tokens anywhere, so the
// rendered page passes the gate's placeholder check. Empty inputs fall
// back to bracket blanks or sensible defaults; the function never throws.
// Hand-checked cases (run in node before writing):
//  worked example (Maya Chen / Bluebird Coffee Co., $75 hourly, 50%
//  deposit, net 14, 1.5% late fee) produces a contract containing
//  "Maya Chen", "Bluebird Coffee Co.", "$75", "1.5%", "50%",
//  "Scope of Work" and "Late Fee".
//  fixed-fee case ($120 fixed, net 30, 2% late fee, 25% deposit)
//  produces "$120", "fixed fee", "net 30", "2%" and "25%".
//  all-empty case produces "[Freelancer Name]", "[Client Name]",
//  "[Project Title]", "[Scope of Work]", "[Rate]" and "[Start Date]".

import { diyGeneratorPage } from './generator-template.js';

export function generateContract(inputs) {
  var o = inputs || {};
  function blank(v, fb) {
    var s = String(v == null ? '' : v).trim();
    return s ? s : fb;
  }
  var freelancerName = blank(o.freelancerName, '[Freelancer Name]');
  var freelancerAddress = blank(o.freelancerAddress, '[Freelancer Address]');
  var clientName = blank(o.clientName, '[Client Name]');
  var clientAddress = blank(o.clientAddress, '[Client Address]');
  var projectTitle = blank(o.projectTitle, '[Project Title]');
  var scope = blank(o.scope, '[Scope of Work]');
  var rate = String(o.rate == null ? '' : o.rate).trim();
  var rateType = String(o.rateType == null ? '' : o.rateType).trim().toLowerCase();
  if (rateType !== 'fixed') rateType = 'hourly';
  var currency = String(o.currency == null ? '' : o.currency).trim() || '$';
  var rateStr = rate ? currency + rate : '[Rate]';
  var rateSentence = rateType === 'fixed'
    ? 'Freelancer will charge a fixed fee of ' + rateStr + ' for the project.'
    : 'Freelancer will charge ' + rateStr + ' per hour.';
  var deposit = String(o.depositPct == null ? '' : o.depositPct).trim();
  var paymentTerms = String(o.paymentTerms == null ? '' : o.paymentTerms).trim().toLowerCase();
  if (deposit && (!/^\d+(?:\.\d+)?$/.test(deposit) || Number(deposit)>100))
    return 'Use a deposit between 0 and 100 percent.';
  if (paymentTerms === 'on-completion') deposit='0';
  if (paymentTerms === '50-upfront' && !deposit) deposit='50';
  var depositStr = deposit ? deposit + '%' : '[Deposit %]';
  var termsSentence = '';
  if (paymentTerms === 'on-completion') termsSentence = 'The full fee is due on completion of the work.';
  else if (paymentTerms === '50-upfront') termsSentence = 'Any remaining balance is due on completion.';
  else if (paymentTerms === 'net-14') termsSentence = 'Invoices are due within 14 days of the invoice date (net 14).';
  else if (paymentTerms === 'net-30') termsSentence = 'Invoices are due within 30 days of the invoice date (net 30).';
  else termsSentence = 'Payment terms: [Payment Terms].';
  var lateFee = String(o.lateFeePct == null ? '' : o.lateFeePct).trim();
  var lateFeeStr = lateFee ? lateFee + '%' : '[Late Fee %]';
  var startDate = blank(o.startDate, '[Start Date]');
  var endDate = blank(o.endDate, '[End Date]');
  var lines = [];
  lines.push('FREELANCE CONTRACT');
  lines.push('');
  lines.push('Project: ' + projectTitle);
  lines.push('');
  lines.push('1. Parties');
  lines.push('This agreement is between ' + freelancerName + ' ("Freelancer"), based at ' + freelancerAddress + ', and ' + clientName + ' ("Client"), based at ' + clientAddress + '.');
  lines.push('');
  lines.push('2. Scope of Work');
  lines.push('Freelancer will provide the following work: ' + scope);
  lines.push('Any work outside this scope needs a written agreement and may be charged extra.');
  lines.push('');
  lines.push('3. Payment Terms');
  lines.push(rateSentence);
  lines.push(deposit && Number(deposit)===0 ? 'No deposit required.' : 'Client will pay a deposit of ' + depositStr + ' of the total fee before work starts.');
  lines.push(termsSentence);
  lines.push('Payment is due by bank transfer or another method agreed by both sides.');
  lines.push('');
  lines.push('4. Late Fee');
  lines.push('If an invoice is overdue, Freelancer may charge a late fee of ' + lateFeeStr + ' per month on the unpaid amount, but only if the late fee was agreed in advance as part of this contract. The late fee applies to the unpaid balance only, never to earlier fees.');
  lines.push('');
  lines.push('5. Term and Termination');
  lines.push('This agreement starts on ' + startDate + ' and ends on ' + endDate + ', or when the work is complete, whichever is later. Either side may end this agreement with 14 days written notice. If the Client ends the agreement early, Freelancer is paid for all work done up to the end of the notice period.');
  lines.push('');
  lines.push('6. Revisions');
  lines.push('The fee includes 2 rounds of revisions. Extra rounds are charged at the rate above and agreed in writing before the work starts.');
  lines.push('');
  lines.push('7. Ownership and IP');
  lines.push('Freelancer owns the work until the Client has paid in full. Once paid in full, the Client owns the final delivered work. Freelancer may show the work in a portfolio unless the Client asks otherwise in writing.');
  lines.push('');
  lines.push('8. Confidentiality');
  lines.push('Each side will keep the other side\'s confidential information private and will not share it with anyone else without written permission, except where the law requires disclosure.');
  lines.push('');
  lines.push('9. Liability Limit');
  lines.push('Freelancer\'s total liability under this agreement is limited to the total fees paid by the Client under this agreement. Neither side is liable for indirect or consequential losses.');
  lines.push('');
  lines.push('10. Governing Law');
  lines.push('This agreement is governed by the laws of [State]. Any dispute will be settled in the courts of [State].');
  lines.push('');
  lines.push('Signed:');
  lines.push('');
  lines.push('Freelancer: [Sign Here]    Date: [Date]');
  lines.push('Client: [Sign Here]    Date: [Date]');
  return lines.join('\n');
}

export const freelanceContractGeneratorPost = {
  slug: 'freelance-contract-generator',
  path: '/diy/freelance-contract-generator',
  generator: true,
  title: 'Freelance Contract Generator: Free Template for Freelancers',
  h1: 'Freelance contract generator: write a simple freelance contract in minutes',
  keyword: 'freelance contract',
  description: 'Free freelance contract generator: fill in your names, rate and payment terms and get a contract with 10 standard clauses — copy it or print it to PDF.',
  toolName: 'Freelance Contract Generator',
  featureList: 'Freelance contract with 10 standard clauses, parties, scope, payment terms, late fee, term, revisions, ownership, confidentiality, liability limit, governing law, copy or print to PDF',
  crumb: 'Freelance contract generator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A freelance contract needs 10 clauses to be useful: who the parties are, the scope, the rate, the payment terms, a late fee, the term, revisions, ownership, confidentiality and a liability limit. Fill in the form below with your names, your rate and your payment terms, and this generator writes the whole contract for you in plain text, ready to copy or print.',
  intro: 'This free freelance contract generator turns your names, rate and payment terms into a plain-text contract with 10 standard clauses — parties, scope of work, payment terms, late fee, term and termination, revisions, ownership and IP, confidentiality, liability limit and governing law. The worked example below uses Maya Chen, a freelance brand designer charging $75 per hour, and Bluebird Coffee Co., with a 50% deposit, net 14 payment and a 1.5% monthly late fee. Fill in the form, generate the contract, copy it or print it to PDF, then have a local lawyer review it before you rely on it.',
  generatorHtml: '<label>Your name (freelancer)<br><input id="c-freelancer" type="text" value="Maya Chen" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Your address<br><input id="c-freelancer-addr" type="text" value="Portland, Oregon" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Client name<br><input id="c-client" type="text" value="Bluebird Coffee Co." style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Client address<br><input id="c-client-addr" type="text" value="Portland, Oregon" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Project title<br><input id="c-project" type="text" value="Cafe rebrand — logo, menu and packaging" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Scope of work<br><textarea id="c-scope" rows="3" style="width:100%;padding:10px;margin:6px 0 12px">Logo design, menu design and packaging design for the Bluebird Coffee Co. cafe rebrand, including two rounds of revisions.</textarea></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Rate<br><span style="display:flex;gap:8px"><select id="c-currency" style="padding:10px"><option value="$" selected>$ USD</option><option value="£">£ GBP</option><option value="€">€ EUR</option><option value="₹">₹ INR</option></select>'
    + '<input id="c-rate" aria-label="Rate or flat fee" type="text" value="75" style="flex:1;padding:10px;margin:0"></span></label>'
    + '<label style="flex:1">Rate type<br><select id="c-rate-type" style="width:100%;padding:10px;margin:6px 0 12px"><option value="hourly" selected>Per hour</option><option value="fixed">Fixed fee</option></select></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Payment terms<br><select id="c-payment" style="width:100%;padding:10px;margin:6px 0 12px"><option value="on-completion">On completion</option><option value="50-upfront">Selected deposit, balance on completion</option><option value="net-14" selected>Net 14 — due 14 days after invoice</option><option value="net-30">Net 30 — due 30 days after invoice</option></select></label>'
    + '<label style="flex:1">Late fee (% per month)<br><input id="c-late-fee" type="text" value="1.5" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Deposit (%)<br><input id="c-deposit" type="text" value="50" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Start date<br><input id="c-start" type="date" value="2026-12-01" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">End date<br><input id="c-end" type="date" value="2027-02-28" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="generateContractUI()">Generate my contract</button> <button class="btn" onclick="copyContract()">Copy contract</button> <button class="btn" onclick="printContract()">Print / Save as PDF</button></p>'
    + '<label>Your contract<br><textarea id="c-output" rows="20" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p id="c-copied" style="color:#0b6b5e"></p>',
  generatorFn: generateContract,
  glueScript: 'function cval(id){var el=document.getElementById(id);return el?el.value.trim():"";}'
    + 'function generateContractUI(){'
    + 'var inputs={freelancerName:cval("c-freelancer"),freelancerAddress:cval("c-freelancer-addr"),clientName:cval("c-client"),clientAddress:cval("c-client-addr"),projectTitle:cval("c-project"),scope:cval("c-scope"),rate:cval("c-rate"),rateType:cval("c-rate-type"),currency:cval("c-currency"),paymentTerms:cval("c-payment"),lateFeePct:cval("c-late-fee"),depositPct:cval("c-deposit"),startDate:cval("c-start"),endDate:cval("c-end")};'
    + 'var out=document.getElementById("c-output");out.value=generateContract(inputs);}'
    + 'function copyContract(){var el=document.getElementById("c-output");try{el.select();}catch(e){}try{navigator.clipboard.writeText(el.value);document.getElementById("c-copied").textContent="Contract copied — paste it into your document.";}catch(e){try{document.execCommand("copy");}catch(e2){}}}'
    + 'function printContract(){try{window.print();}catch(e){}}'
    + 'generateContractUI();',
  glueFnName: 'generateContractUI',
  outputElementId: 'c-output',
  generatorTests: [
    { name: 'worked example — Maya Chen, Bluebird Coffee Co., $75 hourly, 50% deposit, net 14, 1.5% late fee', inputs: { 'c-freelancer': 'Maya Chen', 'c-freelancer-addr': 'Portland, Oregon', 'c-client': 'Bluebird Coffee Co.', 'c-client-addr': 'Portland, Oregon', 'c-project': 'Cafe rebrand — logo, menu and packaging', 'c-scope': 'Logo design, menu design and packaging design for the Bluebird Coffee Co. cafe rebrand, including two rounds of revisions.', 'c-rate': '75', 'c-rate-type': 'hourly', 'c-currency': '$', 'c-payment': 'net-14', 'c-late-fee': '1.5', 'c-deposit': '50', 'c-start': '2026-12-01', 'c-end': '2027-02-28' }, expect: ['Maya Chen', 'Bluebird Coffee Co.', '$75', '1.5%', 'Scope of Work', 'Late Fee', '50%'] },
    { name: 'fixed fee — Jordan Lee, Fern Bakery Ltd, $120 fixed, net 30, 2% late fee, 25% deposit', inputs: { 'c-freelancer': 'Jordan Lee', 'c-freelancer-addr': 'Austin, Texas', 'c-client': 'Fern Bakery Ltd', 'c-client-addr': 'Austin, Texas', 'c-project': 'Website redesign', 'c-scope': 'Homepage and online ordering pages', 'c-rate': '120', 'c-rate-type': 'fixed', 'c-currency': '$', 'c-payment': 'net-30', 'c-late-fee': '2', 'c-deposit': '25', 'c-start': '2027-01-05', 'c-end': '2027-03-31' }, expect: ['Jordan Lee', 'Fern Bakery Ltd', '$120', '2%', 'net 30', '25%', 'fixed fee'] },
    { name: 'all inputs empty — bracket fallbacks, no throw', inputs: { 'c-freelancer': '', 'c-freelancer-addr': '', 'c-client': '', 'c-client-addr': '', 'c-project': '', 'c-scope': '', 'c-rate': '', 'c-rate-type': '', 'c-currency': '', 'c-payment': '', 'c-late-fee': '', 'c-deposit': '', 'c-start': '', 'c-end': '' }, expect: ['[Freelancer Name]', '[Client Name]', '[Project Title]', '[Scope of Work]', '[Rate]', '[Start Date]'] },
  ],
  howItWorksH2: 'How does the freelance contract generator work?',
  howItWorksHtml: '<p>An hourly fee equals the agreed rate times the hours worked. For a fixed fee, use the agreed project total. Choosing payment on completion removes the deposit.</p>'
    + '<p>Four steps, from blank form to signed contract:</p><ol>'
    + '<li><b>Fill in the two sides.</b> Your name and address as the freelancer, and the client name and address. These become the Parties clause, so spell names exactly as they appear on invoices.</li>'
    + '<li><b>Describe the work and the rate.</b> A one-line project title, a plain description of the scope, your rate and whether it is hourly or a fixed fee, plus the currency.</li>'
    + '<li><b>Set the money terms.</b> Pick the payment terms, the deposit percentage and the late fee per month. The late fee clause says the fee applies only if agreed in advance.</li>'
    + '<li><b>Generate, copy and print.</b> Press "Generate my contract", read it through, then copy it into a document or print it to PDF. Both sides sign it, and a local lawyer reviews it before you rely on it.</li></ol>'
    + '<p>The generator writes 10 standard clauses: parties, scope of work, payment terms, late fee, term and termination, revisions, ownership and IP, confidentiality, liability limit and governing law. It is a starting template, not legal advice — the rules differ by state and country.</p>',
  exampleH2: 'What does a $75 per hour contract with a 50% deposit look like?',
  workedExampleHtml: '<p>Maya Chen, a freelance brand designer, is rebranding Bluebird Coffee Co. — logo, menu and packaging — at $75 per hour, with a 50% deposit, net 14 payment terms and a late fee of 1.5% per month. The work runs from 2026-12-01 to 2027-02-28. Fill in the form above with those same values and the generator produces this contract:</p><ul>'
    + '<li><b>Parties:</b> Maya Chen and Bluebird Coffee Co.</li>'
    + '<li><b>Scope of Work:</b> logo, menu and packaging design for the cafe rebrand, including two rounds of revisions</li>'
    + '<li><b>Payment Terms:</b> $75 per hour, 50% deposit before work starts, invoices due within 14 days (net 14)</li>'
    + '<li><b>Late Fee:</b> 1.5% per month on the unpaid amount, only if agreed in advance</li>'
    + '<li><b>Term:</b> 2026-12-01 to 2027-02-28, ending early needs 14 days written notice</li></ul>'
    + '<p>The full contract also covers revisions, ownership and IP, confidentiality, a liability limit and governing law — 10 clauses in total. Change any value in the form and press "Generate my contract" to see your own version.</p>',
  faqs: [
    { q: 'Do I need a contract for freelance work?', a: 'Yes, because a written contract turns a handshake into something both sides can point to when memories differ. It records the scope, the rate, the payment terms and who owns the work, so a disagreement about any of those has a written answer. Without one, you are arguing from memory, and memory rarely agrees.' },
    { q: 'What should a freelance contract include?', a: 'At minimum, name both parties, describe the work, state the rate, set the payment terms, and say who owns the finished work. Add a late fee agreed in advance, a term with an end date, how many revisions are included, and a limit on liability. The generator above writes all ten clauses for you.' },
    { q: 'Can I charge a late fee without a contract?', a: 'A late fee is much harder to enforce if it was never agreed in advance, so put the fee in the contract before work starts, not on the overdue invoice. This generator includes your late fee and says it applies only if agreed in advance. Check the rules where you and your client are, because some places cap late fees.' },
    { q: 'Is this contract legally binding?', a: 'A contract is only enforceable if both sides agree to it, and this generator produces a plain template, not legal advice. The rules differ by state and country, so a clause that is fine in one place may not hold in another. Have a local lawyer review the contract before you rely on it, especially for large or long projects.' },
  ],
  sources: [
    { text: 'HoneyBook freelance contract template — what a freelance contract should include and how to write one', url: 'https://www.honeybook.com/freelance-consulting-contract-template', note: 'HoneyBook — freelance contract template' },
    { text: 'IRS guidance — independent contractor, self-employed or employee, and how the classification is decided', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/independent-contractor-self-employed-or-employee', note: 'IRS — worker classification guidance' },
  ],
  related: [
    { title: 'Free invoice template', path: '/invoice-template', note: 'invoice the work once the contract is signed' },
    { title: 'Invoice reminder email generator', path: '/reminder-email-generator', note: 'chase the invoice if the contract terms are not met' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'work out the hourly rate to put in the contract' },
    { title: 'Project quote calculator', path: '/diy/project-quote-calculator', note: 'price the fixed fee before you write it into the contract' },
    { title: 'Retainer rate calculator', path: '/diy/retainer-rate-calculator', note: 'price monthly retainer work the same way' },
  ],
  disclaimer: 'Template only — not legal advice. A contract is only enforceable if both sides agree to it, and the rules differ by state and country, so have a local lawyer review it before you rely on it.',
};

export function freelanceContractGeneratorPage(opts) {
  return diyGeneratorPage(freelanceContractGeneratorPost, opts);
}
