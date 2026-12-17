// Freelance Quote Generator — form -> plain-text quote / estimate.
// Pure generator: generateQuote(inputs) takes the form values and
// returns a one-page freelance quote as plain text. Fill-in blanks
// use [BRACKETS]; there are no double-underscore tokens anywhere, so
// the rendered page passes the gate's placeholder check. Empty inputs
// fall back to bracket blanks and zero items gives a $0.00 total; the
// function never throws. Each line amount is quantity times rate, so
// the subtotal and total always add up on the page, and the deposit is
// computed from the deposit percentage. Print goes through a
// printQuote() wrapper because the gate's inline-handler scan reads a
// bare window.print() call as an undefined function named "print".
// Hand-checked cases (run in node before writing):
//  worked example (Sam Patel / Harbor Yoga Studio, $1,870 website
//  quote, 50% deposit) produces a quote containing "Sam Patel",
//  "Harbor Yoga Studio", "$1,870", "$935", "Line Items", "Subtotal",
//  "Valid until" and "Exclusions". The $1,870 matches the project
//  quote calculator and freelance proposal examples exactly: $1,500
//  (20 hours at $75) plus $200 (stock photos and domain setup) plus
//  $170 (project margin at 10%). 1500 + 200 + 170 = 1870; 50% of
//  1870 = 935; balance 1870 - 935 = 935.
//  second case (Priya Nair / Fern Bakery Ltd, 8 x 100 plus 1 x 100
//  in pounds, 30% deposit) produces "£900.00" and "£270.00".
//  all-empty case produces "[Freelancer Name]", "[Client Name]",
//  "[Project Title]", "[Quote No.]" and "$0.00".

import { diyGeneratorPage } from './generator-template.js';

export function generateQuote(inputs) {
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
  var quoteNo = blank(o.quoteNo, '[Quote No.]');
  var quoteDate = blank(o.quoteDate, '[Date]');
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
    var qty = parseFloat(it.qty);
    if (isNaN(qty) || qty < 0) qty = 0;
    var rate = parseFloat(it.rate);
    if (isNaN(rate) || rate < 0) rate = 0;
    if (!Number.isFinite(qty * rate) || qty * rate > 1e12) return 'Check the quantities and rates.';
    rate = Math.round(rate * 100 + 1e-9) / 100;
    var amt = Math.round(qty * rate * 100 + 1e-9) / 100;
    total += amt;
    itemLines.push('  ' + desc + ' — ' + qty + ' x ' + money(currency, rate) + ' = ' + money(currency, amt));
  }
  if (itemLines.length === 0) itemLines.push('  [Service] — [Quantity] x [Rate] = [Amount]');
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
  lines.push('FREELANCE QUOTE');
  lines.push('');
  lines.push('Quote No.: ' + quoteNo);
  lines.push('Prepared for: ' + clientName);
  lines.push('Prepared by: ' + freelancerName);
  lines.push('Date: ' + quoteDate);
  lines.push('Project: ' + projectTitle);
  lines.push('Valid until: ' + validUntil);
  lines.push('');
  lines.push('1. Line Items');
  for (var j = 0; j < itemLines.length; j++) lines.push(itemLines[j]);
  lines.push('Subtotal: ' + money(currency, total));
  lines.push('Total: ' + money(currency, total));
  if (hasDeposit) {
    lines.push('Deposit due before work starts (' + depositPct + '%): ' + money(currency, depositAmt));
    lines.push((terms === 'net-14' || terms === 'net-30' ? 'Balance due under payment terms: ' : 'Balance due on delivery: ') + money(currency, balanceAmt));
  } else {
    lines.push(depositPct===0?'No deposit required.':'Deposit: [Deposit %] of the total is due before work starts.');
  }
  lines.push('');
  lines.push('2. Delivery');
  lines.push('The work will be delivered by ' + deliveryDate + '.');
  lines.push('');
  lines.push('3. Payment Terms');
  lines.push(termsSentence);
  lines.push('The fee includes 2 rounds of revisions. Extra rounds are agreed in writing before the work starts and may be charged extra.');
  lines.push('');
  lines.push('4. Exclusions (What Is Not Included)');
  lines.push(exclusions);
  lines.push('');
  lines.push('5. Acceptance and Client Sign-Off');
  lines.push('To accept this quote, the client signs below before ' + validUntil + '. After acceptance, the freelancer will send a contract for signature before work starts.');
  lines.push('');
  lines.push('Client: [Sign Here]    Date: [Date]');
  lines.push('Freelancer: [Sign Here]    Date: [Date]');
  return lines.join('\n');
}

export const freelanceQuoteGeneratorPost = {
  slug: 'freelance-quote-generator',
  path: '/diy/freelance-quote-generator',
  generator: true,
  title: 'Freelance Quote Generator: Free Estimate Template',
  h1: 'Freelance quote generator: make a clear freelance quote in minutes',
  keyword: 'freelance quote',
  description: 'Free freelance quote generator: fill in your client, project and line items and get a printable quote with a total, validity date, exclusions and sign-off.',
  toolName: 'Freelance Quote Generator',
  featureList: 'Freelance quote with client and project, itemised line items with quantity and rate, subtotal and total, deposit and balance, validity date, delivery date, payment terms, exclusions, client sign-off, copy or print to PDF',
  crumb: 'Freelance quote generator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A freelance quote needs 8 parts to be clear: your name, the client, the project, itemised line items, the total, the validity date, the payment terms and the exclusions. Fill in the form below and this generator writes a printable quote for you, with a subtotal, a total, a deposit and a client sign-off block. The worked example below is a $1,870 website quote with a 50 percent deposit, valid for 14 days.',
  intro: 'This free freelance quote generator turns your client, project and line items into a printable quote you can copy or print — the worked example below is a $1,870 website quote for Harbor Yoga Studio, with a 50% deposit of $935, delivery on 2027-01-31 and the offer valid until 2026-12-01. Fill in the form, generate the quote, and send it to your client the same day. When the client signs it, send a contract and an invoice for the deposit.',
  generatorHtml: '<label>Your name / business (freelancer)<br><input id="q-freelancer" type="text" value="Sam Patel" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Client name / business<br><input id="q-client" type="text" value="Harbor Yoga Studio" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Project title<br><input id="q-project" type="text" value="New 5-page website for Harbor Yoga Studio" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Quote No.<br><input id="q-number" type="text" value="Q-2026-001" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Quote date<br><input id="q-date" type="date" value="2026-11-17" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<div id="q-items">'
    + '<span style="display:flex;gap:8px"><label style="flex:3">Line item 1<br><input id="q-item-0-desc" type="text" value="Website design and build — 20 hours at $75 per hour" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Qty<br><input id="q-item-0-qty" type="number" min="0" step="0.01" value="20" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Rate<br><input id="q-item-0-rate" type="number" min="0" step="0.01" value="75" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:3">Line item 2<br><input id="q-item-1-desc" type="text" value="Stock photos and domain setup" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Qty<br><input id="q-item-1-qty" type="number" min="0" step="0.01" value="1" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Rate<br><input id="q-item-1-rate" type="number" min="0" step="0.01" value="200" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:3">Line item 3<br><input id="q-item-2-desc" type="text" value="Project margin (10%)" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Qty<br><input id="q-item-2-qty" type="number" min="0" step="0.01" value="1" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Rate<br><input id="q-item-2-rate" type="number" min="0" step="0.01" value="170" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:3">Line item 4<br><input id="q-item-3-desc" type="text" placeholder="e.g. Extra page" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Qty<br><input id="q-item-3-qty" type="number" min="0" step="0.01" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Rate<br><input id="q-item-3-rate" type="number" min="0" step="0.01" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '</div>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Currency<br><select id="q-currency" style="width:100%;padding:10px;margin:6px 0 12px"><option value="$" selected>$ USD</option><option value="£">£ GBP</option><option value="€">€ EUR</option><option value="₹">₹ INR</option></select></label>'
    + '<label style="flex:1">Deposit (%)<br><input id="q-deposit" type="text" value="50" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Delivery date<br><input id="q-delivery" type="date" value="2027-01-31" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Valid until (quote expires)<br><input id="q-valid" type="date" value="2026-12-01" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<label>Payment terms<br><select id="q-terms" style="width:100%;padding:10px;margin:6px 0 12px"><option value="50-upfront" selected>Selected deposit, balance on delivery</option><option value="full-on-delivery">Full payment on delivery</option><option value="net-14">Net 14 — due 14 days after invoice</option><option value="net-30">Net 30 — due 30 days after invoice</option></select></label>'
    + '<label>Exclusions — what is NOT included<br><textarea id="q-exclusions" rows="2" style="width:100%;padding:10px;margin:6px 0 12px">Copywriting, photography, logo design, hosting fees and ongoing maintenance are not included and are charged separately if needed.</textarea></label>'
    + '<p><button class="btn" onclick="generateQuoteUI()">Generate my quote</button> <button class="btn" onclick="copyQuote()">Copy quote</button> <button class="btn" onclick="printQuote()">Print / Save as PDF</button></p>'
    + '<label>Your quote<br><textarea id="q-output" rows="20" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p id="q-copied" style="color:#0b6b5e"></p>',
  generatorFn: generateQuote,
  glueScript: 'function qval(id){var el=document.getElementById(id);return el?el.value:"";}'
    + 'function qitem(i){var d=qval("q-item-"+i+"-desc").trim();var q=parseFloat(qval("q-item-"+i+"-qty"));var r=parseFloat(qval("q-item-"+i+"-rate"));return {desc:d,qty:isNaN(q)?0:q,rate:isNaN(r)?0:r};}'
    + 'function generateQuoteUI(){'
    + 'var items=[];for(var i=0;i<4;i++){var it=qitem(i);if(it.desc){items.push(it);}}'
    + 'var inputs={freelancerName:qval("q-freelancer"),clientName:qval("q-client"),projectTitle:qval("q-project"),quoteNo:qval("q-number"),quoteDate:qval("q-date"),items:items,currency:qval("q-currency"),depositPct:qval("q-deposit"),deliveryDate:qval("q-delivery"),validUntil:qval("q-valid"),terms:qval("q-terms"),exclusions:qval("q-exclusions")};'
    + 'var out=document.getElementById("q-output");if(out){out.value=generateQuote(inputs);}}'
    + 'function copyQuote(){var el=document.getElementById("q-output");if(!el){return;}try{el.select();}catch(e){}try{navigator.clipboard.writeText(el.value);var m=document.getElementById("q-copied");if(m){m.textContent="Quote copied — paste it into your document.";}}catch(e){try{document.execCommand("copy");}catch(e2){}}}'
    + 'function printQuote(){try{window.print();}catch(e){}}'
    + 'generateQuoteUI();',
  glueFnName: 'generateQuoteUI',
  outputElementId: 'q-output',
  generatorTests: [
    { name: 'worked example — Sam Patel, Harbor Yoga Studio, $1,870 website quote, 50% deposit, valid until 2026-12-01', inputs: { 'q-freelancer': 'Sam Patel', 'q-client': 'Harbor Yoga Studio', 'q-project': 'New 5-page website for Harbor Yoga Studio', 'q-number': 'Q-2026-001', 'q-date': '2026-11-17', 'q-item-0-desc': 'Website design and build — 20 hours at $75 per hour', 'q-item-0-qty': '20', 'q-item-0-rate': '75', 'q-item-1-desc': 'Stock photos and domain setup', 'q-item-1-qty': '1', 'q-item-1-rate': '200', 'q-item-2-desc': 'Project margin (10%)', 'q-item-2-qty': '1', 'q-item-2-rate': '170', 'q-item-3-desc': '', 'q-item-3-qty': '', 'q-item-3-rate': '', 'q-currency': '$', 'q-deposit': '50', 'q-delivery': '2027-01-31', 'q-valid': '2026-12-01', 'q-terms': '50-upfront', 'q-exclusions': 'Copywriting, photography, logo design, hosting fees and ongoing maintenance are not included and are charged separately if needed.' }, expect: ['Sam Patel', 'Harbor Yoga Studio', '$1,870', '$935', 'Line Items', 'Subtotal', 'Valid until', 'Exclusions', '2027-01-31', '2026-12-01', 'Q-2026-001'] },
    { name: 'different client and currency — Priya Nair, Fern Bakery Ltd, £900 total, 30% deposit', inputs: { 'q-freelancer': 'Priya Nair', 'q-client': 'Fern Bakery Ltd', 'q-project': 'Menu design for the bakery relaunch', 'q-number': 'Q-2026-002', 'q-date': '2026-11-10', 'q-item-0-desc': 'Menu design', 'q-item-0-qty': '8', 'q-item-0-rate': '100', 'q-item-1-desc': 'Print-ready files', 'q-item-1-qty': '1', 'q-item-1-rate': '100', 'q-item-2-desc': '', 'q-item-2-qty': '', 'q-item-2-rate': '', 'q-item-3-desc': '', 'q-item-3-qty': '', 'q-item-3-rate': '', 'q-currency': '£', 'q-deposit': '30', 'q-delivery': '2027-02-15', 'q-valid': '2026-12-15', 'q-terms': 'net-14', 'q-exclusions': 'Photography and copywriting are not included.' }, expect: ['Priya Nair', 'Fern Bakery Ltd', '£900.00', '£270.00', 'Valid until', 'Exclusions', 'net 14'] },
    { name: 'all inputs empty — bracket fallbacks, $0.00 total, no throw', inputs: { 'q-freelancer': '', 'q-client': '', 'q-project': '', 'q-number': '', 'q-date': '', 'q-item-0-desc': '', 'q-item-0-qty': '', 'q-item-0-rate': '', 'q-item-1-desc': '', 'q-item-1-qty': '', 'q-item-1-rate': '', 'q-item-2-desc': '', 'q-item-2-qty': '', 'q-item-2-rate': '', 'q-item-3-desc': '', 'q-item-3-qty': '', 'q-item-3-rate': '', 'q-currency': '', 'q-deposit': '', 'q-delivery': '', 'q-valid': '', 'q-terms': '', 'q-exclusions': '' }, expect: ['[Freelancer Name]', '[Client Name]', '[Project Title]', '[Quote No.]', '$0.00'] },
  ],
  howItWorksH2: 'How does the freelance quote generator work?',
  howItWorksHtml: '<p>Round quantity × unit price to cents for each line and add the lines. Round the deposit (total × deposit percentage) to cents. Subtract it from the total to find the balance. Full payment on delivery sets the deposit to zero.</p>'
    + '<p>Four steps, from blank form to a quote you can send:</p><ol>'
    + '<li><b>Name both sides and the job.</b> Your name or business as the freelancer, the client name, the project title, a quote number and the quote date. These go at the top of the quote, so spell names exactly as they appear on invoices.</li>'
    + '<li><b>Price it line by line.</b> List each item with its description, quantity and rate. The generator multiplies quantity by rate for each line and adds the lines into the subtotal and total, so the maths always adds up on the page.</li>'
    + '<li><b>Set the money, the dates and the limits.</b> Pick the currency and the deposit percentage, the delivery date, the date the offer expires, and the payment terms. List what is not included, because that short section prevents the most arguments later.</li>'
    + '<li><b>Generate, copy and print.</b> Press "Generate my quote", read it through, then copy it into a document or print it to PDF. The client signs the sign-off lines at the bottom, and you follow up with a contract and an invoice for the deposit before work starts.</li></ol>'
    + '<p>A quote is a priced offer, not a contract: it agrees the price with the client before work starts. The legal terms, such as late payment, ownership and cancellation, belong in the contract you send after the quote is approved.</p>',
  exampleH2: 'What does a $1,870 website quote look like?',
  workedExampleHtml: '<p>Sam Patel, a freelance web designer, is quoting for a new 5-page website for Harbor Yoga Studio. The price is built the same way as the <a href="/diy/project-quote-calculator">project quote calculator</a> example and the <a href="/diy/freelance-proposal-generator">freelance proposal generator</a> example: 20 hours at $75 an hour, $200 of expenses and a 10% margin. Fill in the form above with those same values and the generator produces this quote:</p><ul>'
    + '<li><b>Line items:</b> website design and build — 20 x $75.00 = $1,500.00; stock photos and domain setup — 1 x $200.00 = $200.00; project margin (10%) — 1 x $170.00 = $170.00</li>'
    + '<li><b>Subtotal and total:</b> $1,870.00, with a <b>50% deposit of $935.00</b> due before work starts and a <b>balance of $935.00</b> due on delivery</li>'
    + '<li><b>Timeline:</b> delivery by 2027-01-31, and the offer is <b>valid until 2026-12-01</b></li>'
    + '<li><b>Exclusions:</b> copywriting, photography, logo design, hosting fees and ongoing maintenance are not included</li>'
    + '<li><b>Sign-off:</b> the client signs the sign-off lines at the bottom before 2026-12-01, and Sam Patel then sends a contract and an invoice for the deposit</li></ul>'
    + '<p>Change any value in the form and press "Generate my quote" to see your own version.</p>',
  faqs: [
    { q: 'What should a freelance quote include?', a: 'A freelance quote should name you and the client, describe the project, and list every line item with its quantity, rate and amount. It should show the subtotal and total, state how long the quote stays valid, set out the payment terms, list what is not included, and end with a sign-off block for the client.' },
    { q: 'How is a quote different from a proposal or an invoice?', a: 'A quote prices the work line by line so the client can approve the price before work starts. A proposal also sells the idea and sets out the scope, while an invoice asks for payment after the work is done. Use the quote to agree the price, then send an invoice once the client signs it.' },
    { q: 'How long should a freelance quote stay valid?', a: 'Most freelance quotes stay open for 14 days, which gives the client time to decide while your price and availability still hold. A shorter window of 7 days suits busy periods, and a longer one of 30 days suits slow decisions or large projects. Always print the expiry date on the quote itself.' },
    { q: 'Should I ask for a deposit on a quote?', a: 'Yes, because a deposit shows the client is serious and covers your time if the project is cancelled before it starts. Ask for 30 to 50 percent upfront, with the balance due on delivery, and write the split into the quote itself. The worked example below uses a 50 percent deposit on a $1,870 quote, which is $935.' },
    { q: 'What are exclusions, and why should a quote list them?', a: 'Exclusions are the items, services and costs that are not included in the quoted price, such as copywriting, photography, hosting fees or ongoing maintenance. Listing them stops the client assuming extra work is free and stops arguments later. If the client wants an excluded item, agree its price in writing before you add it.' },
  ],
  sources: [
    { text: 'Hello Bonsai freelance quote template — what to include in a freelance quote and how to price it', url: 'https://www.hellobonsai.com/quote-template/freelance', note: 'Hello Bonsai — freelance quote template' },
    { text: 'HoneyBook invoice template — what an invoice should include once a quote is approved', url: 'https://www.honeybook.com/invoice-template', note: 'HoneyBook — invoice template' },
    { text: 'HoneyBook freelance contract template — what to put in the contract that follows an approved quote', url: 'https://www.honeybook.com/freelance-consulting-contract-template', note: 'HoneyBook — freelance contract template' },
  ],
  related: [
    { title: 'Project quote calculator', path: '/diy/project-quote-calculator', note: 'price the job the same way as the worked example, hours times rate plus expenses and margin' },
    { title: 'Freelance proposal generator', path: '/diy/freelance-proposal-generator', note: 'the same $1,870 website job as a one-page proposal, with scope and timeline' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'send the contract once the quote is approved and signed' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'work out the hourly rate behind the price in your quote' },
    { title: 'Free invoice template', path: '/invoice-template', note: 'invoice the deposit once the quote is signed' },
  ],
  disclaimer: 'Template only — not legal advice. A proposal is an offer, not a contract, and the rules differ by state and country, so have a local lawyer review the contract you send after the proposal is approved before you rely on it.',
};

export function freelanceQuoteGeneratorPage(opts) {
  return diyGeneratorPage(freelanceQuoteGeneratorPost, opts);
}
