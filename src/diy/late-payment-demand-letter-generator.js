// Late Payment Demand Letter Generator — form -> plain-text demand letter.
// Pure generator: generateDemandLetter(inputs) takes the form values and
// returns a demand for payment letter as plain text. Fill-in blanks use
// [BRACKETS]; there are no double-underscore tokens anywhere, so the
// rendered page passes the gate's placeholder check. Empty inputs fall
// back to bracket blanks; the function never throws.
// Maths (hand-verified in node, see tests below):
//  late fee = invoice amount x late fee % per month; total owed =
//  invoice amount + late fee. Worked example: $2,400 x 1.5% = $36;
//  total $2,400 + $36 = $2,436. Empty inputs give bracket fallbacks
//  and no throw.
//  Page-script rules (scripts/diy-verify.js, generator path): the
//  executed path uses only document.getElementById, element
//  .value/.textContent/.select(), window.print and navigator.clipboard
//  (guarded). No URLSearchParams prefill, no fetch, no timers, no
//  querySelectorAll in the generate path. Print goes through a
//  printDemandLetter() wrapper because the gate's inline-handler scan
//  reads a bare window.print() call as an undefined function named "print".

import { diyGeneratorPage } from './generator-template.js';

export function generateDemandLetter(inputs) {
  var o = inputs || {};
  function blank(v, fb) {
    var s = String(v == null ? '' : v).trim();
    return s ? s : fb;
  }
  function money(cur, n) {
    var a = Math.abs(n);
    var s = (Math.round(a * 100 + 1e-9) / 100).toFixed(2);
    var parts = s.split('.');
    var ip = parts[0];
    var grouped = '';
    while (ip.length > 3) { grouped = ',' + ip.slice(-3) + grouped; ip = ip.slice(0, -3); }
    grouped = ip + grouped;
    var out = cur + grouped;
    if (parts[1] !== '00') out += '.' + parts[1];
    return out;
  }
  var creditorName = blank(o.creditorName, '[Creditor Name]');
  var creditorAddress = blank(o.creditorAddress, '[Creditor Address]');
  var debtorName = blank(o.debtorName, '[Debtor Name]');
  var debtorAddress = blank(o.debtorAddress, '[Debtor Address]');
  var invoiceNumber = blank(o.invoiceNumber, '[Invoice Number]');
  var dueDate = blank(o.invoiceDueDate, '[Due Date]');
  var deadline = blank(o.paymentDeadline, '[Payment Deadline]');
  var currency = String(o.currency == null ? '' : o.currency).trim() || '$';
  var amountNum = parseFloat(o.invoiceAmount);
  var hasAmount = !isNaN(amountNum) && amountNum >= 0;
  if (hasAmount && amountNum>1e12) return 'Check the invoice amount.';
  if (hasAmount) amountNum = Math.round(amountNum * 100 + 1e-9) / 100;
  var amountStr = hasAmount ? money(currency, amountNum) : '[Invoice Amount]';
  var feeType = String(o.lateFeeType == null ? '' : o.lateFeeType).trim().toLowerCase();
  if (feeType !== 'fixed') feeType = 'percent';
  var feeVal = parseFloat(o.lateFeeValue);
  var hasFeeVal = !isNaN(feeVal) && feeVal >= 0;
  if (hasFeeVal && (feeVal>1e12 || (hasAmount && feeType==='percent' && amountNum * feeVal>1e14)))
    return 'Check the late fee.';
  var feeNum = NaN;
  var feeStr = '[Late Fee]';
  if (feeType === 'percent' && hasFeeVal) {
    if (hasAmount) {
      feeNum = Math.round(amountNum * feeVal + 1e-9) / 100;
      feeStr = money(currency, feeNum) + ' (' + String(o.lateFeeValue).trim() + '% per month)';
    } else {
      feeStr = String(o.lateFeeValue).trim() + '% per month';
    }
  } else if (feeType === 'fixed' && hasFeeVal) {
    feeNum = Math.round(feeVal * 100 + 1e-9) / 100;
    feeStr = money(currency, feeNum);
  }
  var totalStr = '[Total Amount Owed]';
  if (hasAmount && !isNaN(feeNum)) totalStr = money(currency, amountNum + feeNum);
  var lines = [];
  lines.push('DEMAND FOR PAYMENT — OVERDUE INVOICE');
  lines.push('');
  lines.push('From:');
  lines.push(creditorName);
  lines.push(creditorAddress);
  lines.push('');
  lines.push('To:');
  lines.push(debtorName);
  lines.push(debtorAddress);
  lines.push('');
  lines.push('Re: Overdue invoice ' + invoiceNumber);
  lines.push('');
  lines.push('Dear ' + debtorName + ',');
  lines.push('');
  lines.push('Invoice ' + invoiceNumber + ' for ' + amountStr + ' was due on ' + dueDate + ' and is now overdue. A late fee of ' + feeStr + ' applies to the unpaid amount, bringing the total amount owed to ' + totalStr + '.');
  lines.push('');
  lines.push('I am writing to demand payment of ' + totalStr + ' in full by ' + deadline + '. Please pay by bank transfer or another method we have agreed, and send confirmation once the payment is made.');
  lines.push('');
  lines.push('If payment is not received by ' + deadline + ', I may take further action to recover the amount owed, which may include sending the account to a collection agency or taking legal steps. I would rather settle this without that, so please contact me straight away if you disagree with the amount or need to discuss payment.');
  lines.push('');
  lines.push('Yours sincerely,');
  lines.push('');
  lines.push(creditorName);
  lines.push(creditorAddress);
  lines.push('Date: [Date]');
  return lines.join('\n');
}

export const latePaymentDemandLetterGeneratorPost = {
  slug: 'late-payment-demand-letter-generator',
  path: '/diy/late-payment-demand-letter-generator',
  generator: true,
  title: 'Late Payment Demand Letter Generator: Free Template',
  h1: 'Late payment demand letter generator: how do I write a demand letter for an overdue invoice?',
  keyword: 'late payment demand letter',
  description: 'Free late payment demand letter generator: enter the invoice, amount and late fee to get a demand letter with the total owed and a deadline — copy or print it.',
  toolName: 'Late Payment Demand Letter Generator',
  featureList: 'Demand letter with creditor and debtor, invoice number and due date, invoice amount, late fee, total owed, payment deadline, what happens next, signature block, copy or print to PDF',
  crumb: 'Late payment demand letter generator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A late payment demand letter is a written request asking a client to pay an overdue invoice by a set date, stating the invoice amount, the late fee and the total owed. Fill in the form below with your names, invoice number, amount and deadline, and this generator writes the whole letter for you in about 1 minute, ready to copy or print.',
  intro: 'This free late payment demand letter generator turns your invoice details into a plain-text demand letter in about 1 minute — creditor and debtor names, invoice number, amount, due date, late fee and payment deadline, with the total owed worked out for you. The worked example below uses Abhi Designs chasing Fern Bakery Ltd for invoice INV-1042: $2,400 due on 2026-10-17, a late fee of 1.5% per month adding $36, a total owed of $2,436 and a payment deadline of 2026-11-30. Fill in the form, generate the letter, copy it or print it to PDF, then have a local lawyer review it before you rely on it.',
  generatorHtml: '<label>Your name (creditor)<br><input id="d-creditor" type="text" value="Abhi Designs" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Your address<br><input id="d-creditor-addr" type="text" value="Portland, Oregon" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Debtor name<br><input id="d-debtor" type="text" value="Fern Bakery Ltd" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Debtor address<br><input id="d-debtor-addr" type="text" value="Austin, Texas" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Invoice number<br><input id="d-invoice" type="text" value="INV-1042" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Invoice amount<br><span style="display:flex;gap:8px"><select id="d-currency" style="padding:10px"><option value="$" selected>$ USD</option><option value="£">£ GBP</option><option value="€">€ EUR</option><option value="₹">₹ INR</option></select>'
    + '<input id="d-amount" aria-label="Amount due" type="text" value="2400" style="flex:1;padding:10px;margin:0"></span></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Invoice due date<br><input id="d-due" type="date" value="2026-10-17" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Payment deadline<br><input id="d-deadline" type="date" value="2026-11-30" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Late fee type<br><select id="d-late-fee-type" style="width:100%;padding:10px;margin:6px 0 12px"><option value="percent" selected>% per month</option><option value="fixed">Fixed amount</option></select></label>'
    + '<label style="flex:1">Late fee (% per month, or fixed amount)<br><input id="d-late-fee" type="text" value="1.5" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="generateDemandLetterUI()">Generate my demand letter</button> <button class="btn" onclick="copyDemandLetter()">Copy letter</button> <button class="btn" onclick="printDemandLetter()">Print / Save as PDF</button></p>'
    + '<label>Your demand letter<br><textarea id="d-output" rows="20" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p id="d-copied" style="color:#0b6b5e"></p>',
  generatorFn: generateDemandLetter,
  glueScript: 'function dval(id){var el=document.getElementById(id);return el?el.value.trim():"";}'
    + 'function generateDemandLetterUI(){'
    + 'var inputs={creditorName:dval("d-creditor"),creditorAddress:dval("d-creditor-addr"),debtorName:dval("d-debtor"),debtorAddress:dval("d-debtor-addr"),invoiceNumber:dval("d-invoice"),invoiceAmount:dval("d-amount"),invoiceDueDate:dval("d-due"),lateFeeType:dval("d-late-fee-type"),lateFeeValue:dval("d-late-fee"),paymentDeadline:dval("d-deadline"),currency:dval("d-currency")};'
    + 'var out=document.getElementById("d-output");out.value=generateDemandLetter(inputs);}'
    + 'function copyDemandLetter(){var el=document.getElementById("d-output");try{el.select();}catch(e){}try{navigator.clipboard.writeText(el.value);document.getElementById("d-copied").textContent="Demand letter copied — paste it into your document.";}catch(e){try{document.execCommand("copy");}catch(e2){}}}'
    + 'function printDemandLetter(){try{window.print();}catch(e){}}'
    + 'generateDemandLetterUI();',
  glueFnName: 'generateDemandLetterUI',
  outputElementId: 'd-output',
  generatorTests: [
    { name: 'worked example — Abhi Designs, Fern Bakery Ltd, INV-1042, $2,400, 1.5% late fee, deadline 2026-11-30', inputs: { 'd-creditor': 'Abhi Designs', 'd-creditor-addr': 'Portland, Oregon', 'd-debtor': 'Fern Bakery Ltd', 'd-debtor-addr': 'Austin, Texas', 'd-invoice': 'INV-1042', 'd-amount': '2400', 'd-due': '2026-10-17', 'd-late-fee-type': 'percent', 'd-late-fee': '1.5', 'd-deadline': '2026-11-30', 'd-currency': '$' }, expect: ['Abhi Designs', 'Fern Bakery Ltd', 'INV-1042', '$2,400', '$36', '$2,436', '2026-11-30'] },
    { name: 'different values — Maya Crafts, Arjun Mehta, INV-2001, £850, 2% late fee, deadline 2026-11-20', inputs: { 'd-creditor': 'Maya Crafts', 'd-creditor-addr': 'Bristol, England', 'd-debtor': 'Arjun Mehta', 'd-debtor-addr': 'London, England', 'd-invoice': 'INV-2001', 'd-amount': '850', 'd-due': '2026-10-01', 'd-late-fee-type': 'percent', 'd-late-fee': '2', 'd-deadline': '2026-11-20', 'd-currency': '£' }, expect: ['Maya Crafts', 'Arjun Mehta', 'INV-2001', '£850', '£17', '£867', '2026-11-20'] },
    { name: 'all inputs empty — bracket fallbacks, no throw', inputs: { 'd-creditor': '', 'd-creditor-addr': '', 'd-debtor': '', 'd-debtor-addr': '', 'd-invoice': '', 'd-amount': '', 'd-due': '', 'd-late-fee-type': '', 'd-late-fee': '', 'd-deadline': '', 'd-currency': '' }, expect: ['[Creditor Name]', '[Invoice Number]', '[Debtor Name]', '[Total Amount Owed]'] },
  ],
  howItWorksH2: 'How does the late payment demand letter generator work?',
  howItWorksHtml: '<p>Total due = invoice balance + one fixed fee or one month of percentage interest. Round each amount to cents before adding. Check your agreement before including a fee.</p>'
    + '<p>Four steps, from blank form to a letter you can send:</p><ol>'
    + '<li><b>Fill in the two sides.</b> Your name and address as the creditor, and the debtor name and address. These go at the top of the letter, so spell names exactly as they appear on the invoice.</li>'
    + '<li><b>Describe the overdue invoice.</b> The invoice number, the amount, the original due date and the currency. The worked example below is already filled in, so press Generate my demand letter to see it work, then replace the values with your own.</li>'
    + '<li><b>Set the late fee and the deadline.</b> Pick a percentage per month or a fixed amount, and give the final date for payment. The generator works out the fee and the total owed for you.</li>'
    + '<li><b>Generate, copy and print.</b> Press "Generate my demand letter", read it through, then copy it into a document or print it to PDF. Send it by a method you can prove — email with a read receipt or recorded delivery — and keep a copy.</li></ol>'
    + '<p>The letter states the invoice, the amount, the late fee and the total owed, demands payment by your deadline, and says in plain generic wording what may happen next if the deadline passes. It is a template, not legal advice — the rules for late fees and debt collection differ by state and country.</p>',
  exampleH2: 'What does a demand letter for a $2,400 invoice look like?',
  workedExampleHtml: '<p>Abhi Designs is chasing Fern Bakery Ltd for invoice INV-1042: $2,400 for design work, due on 2026-10-17 and still unpaid. The late fee is 1.5% per month, which adds $36, so the total owed is $2,436, and the letter demands payment in full by 2026-11-30. Fill in the form above with those same values and the generator produces this letter:</p><ul>'
    + '<li><b>From:</b> Abhi Designs, Portland, Oregon — <b>To:</b> Fern Bakery Ltd, Austin, Texas</li>'
    + '<li><b>Invoice:</b> INV-1042 for $2,400, due 2026-10-17, now overdue</li>'
    + '<li><b>Late fee:</b> $36 (1.5% per month) — <b>Total owed:</b> $2,436</li>'
    + '<li><b>Demand:</b> pay $2,436 in full by 2026-11-30, or further action may follow</li></ul>'
    + '<p>Change any value in the form — a different amount, a fixed late fee instead of a percentage, another currency — and press "Generate my demand letter" to see your own version.</p>',
  faqH2: 'What do people ask about demand letters?',
  faqs: [
    { q: 'When should I send a late payment demand letter?', a: 'Send one after a polite reminder has gone unanswered and the invoice is past its due date, usually 7 to 14 days after the first reminder. A demand letter is firmer than a reminder: it states the exact amount owed, adds any late fee, and sets a final payment deadline. Keep a copy of everything you send.' },
    { q: 'What should a demand letter include?', a: 'Name both sides with their addresses, then give the invoice number, the invoice amount, the due date and the late fee. State the total amount owed and a clear payment deadline, and say what happens next if the deadline passes, in plain generic wording. End with your name and address, and keep a copy of the letter for your records.' },
    { q: 'Can I charge a late fee on an overdue invoice?', a: 'Only charge a late fee that was agreed in advance, in your contract or payment terms, so check what the client agreed to before you add one. This generator works out the fee from a percentage per month or a fixed amount and adds it to the invoice amount. Some places cap late fees, so check the local rules first.' },
    { q: 'Is a demand letter the same as legal action?', a: 'No. A demand letter is a written request for payment, not a court filing, and many overdue invoices are settled after one is sent. It warns the other side that you may take further action, such as collection or legal steps, if the deadline passes. Have a local lawyer review the letter before you rely on it.' },
  ],
  sources: [
    { text: 'CFPB — debt collection: know your rights and how collection works', url: 'https://www.consumerfinance.gov/consumer-tools/debt-collection/', note: 'CFPB — debt collection' },
    { text: 'LawDepot demand for payment letter — free template and what to include', url: 'https://www.lawdepot.com/contracts/demand-letter/?loc=US', note: 'LawDepot — demand for payment letter' },
  ],
  related: [
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'work out the late fee to put in the letter' },
    { title: 'Invoice reminder email generator', path: '/reminder-email-generator', note: 'send a reminder before the demand letter' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'put the late fee in the contract first' },
    { title: 'Free invoice template', path: '/invoice-template', note: 'the invoice the letter is chasing' },
  ],
  disclaimer: 'Template only — not legal advice. Have a local lawyer review it before you rely on it, because the rules for late fees and debt collection differ by state and country.',
};

export function latePaymentDemandLetterGeneratorPage(opts) {
  return diyGeneratorPage(latePaymentDemandLetterGeneratorPost, opts);
}
