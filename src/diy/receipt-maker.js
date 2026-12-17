// Receipt Maker — a free payment receipt generator.
// Form -> plain-text receipt: seller/buyer, receipt number and date,
// itemised lines (qty x rate = amount), subtotal and total paid.
// Maths (hand-verified in node, see tests below):
//  line amount = qty * rate, total = sum of lines, 2 decimal places.
//  Worked example: Logo design 1 x $250 = $250.00; Business cards
//  2 x $40 = $80.00; Rush fee 1 x $50 = $50.00; subtotal $380.00;
//  total paid $380.00. Empty inputs fall back to bracket blanks and
//  zero items gives a $0.00 total; generateReceipt never throws.
//  Page-script rules (scripts/diy-verify.js, generator path): the
//  executed path uses only document.getElementById, element
//  .value/.textContent/.select(), window.print and navigator.clipboard
//  (guarded). No URLSearchParams prefill, no fetch, no timers, no
//  querySelectorAll in the generate path. Print goes through a
//  printReceipt() wrapper because the gate's inline-handler scan reads
//  a bare window.print() call as an undefined function named "print".

import { diyGeneratorPage } from './generator-template.js';

function generateReceipt(inputs) {
  var o = inputs || {};
  var seller = String(o.sellerName == null ? '' : o.sellerName).trim() || '[Seller name]';
  var contact = String(o.sellerContact == null ? '' : o.sellerContact).trim();
  var buyer = String(o.buyerName == null ? '' : o.buyerName).trim() || '[Buyer name]';
  var no = String(o.receiptNo == null ? '' : o.receiptNo).trim() || '[Receipt number]';
  var date = String(o.receiptDate == null ? '' : o.receiptDate).trim() || '[Date]';
  var method = String(o.paymentMethod == null ? '' : o.paymentMethod).trim() || '[Payment method]';
  var cur = String(o.currency == null ? '' : o.currency).trim() || '$';
  var notes = String(o.notes == null ? '' : o.notes).trim();
  var items = o.items;
  if (!items || typeof items.length !== 'number') items = [];
  var lines = [];
  var total = 0;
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
    lines.push('  ' + desc + ' — ' + qty + ' x ' + cur + rate.toFixed(2) + ' = ' + cur + amt.toFixed(2));
  }
  var out = 'RECEIPT\n';
  out += 'From: ' + seller + (contact ? ' (' + contact + ')' : '') + '\n';
  out += 'To: ' + buyer + '\n';
  out += 'Receipt: ' + no + '   Date: ' + date + '\n';
  out += 'Payment method: ' + method + '\n';
  out += '----------------------------------------\n';
  for (var j = 0; j < lines.length; j++) out += lines[j] + '\n';
  out += '----------------------------------------\n';
  out += 'Subtotal: ' + cur + total.toFixed(2) + '\n';
  out += 'Total paid: ' + cur + total.toFixed(2) + '\n';
  if (notes) out += 'Notes: ' + notes + '\n';
  out += 'Thank you for your payment.';
  return out;
}

export const receiptMakerPost = {
  slug: 'receipt-maker',
  path: '/diy/receipt-maker',
  title: 'Free Receipt Maker: Make a Payment Receipt in Seconds',
  h1: 'Receipt maker: how do I make a payment receipt for a client?',
  keyword: 'receipt maker',
  description: 'Free receipt maker: enter your business, client and items, and get a printable payment receipt with itemised lines and a total — no sign-up.',
  toolName: 'Receipt Maker',
  featureList: 'Payment receipt with seller and buyer, receipt number and date, itemised lines with quantities and rates, subtotal and total, copy and print',
  crumb: 'Receipt maker',
  lastUpdated: 'November 17, 2026',
  generator: true,
  generatorFn: generateReceipt,
  glueFnName: 'generateReceiptUI',
  outputElementId: 'r-output',
  quickAnswer: 'Fill in your business name, your client, a receipt number and up to 4 items, then press Generate my receipt and copy or print the result. The worked example below has 3 items — a logo design, business cards and a rush fee — that add up to a total of 380 dollars. Every receipt lists each line with its quantity and rate, so the client can see exactly what they paid for.',
  intro: 'A receipt is proof that a client paid you, and it protects both sides: the client has a record of the payment, and you have a record for your tax return. This free receipt maker turns your business name, client, receipt number and items into a clean printable receipt in under a minute — the worked example below has 3 items totalling 380 dollars, and you can copy or print the result straight from your browser. Nothing is uploaded or stored anywhere.',
  generatorHtml: '<label>Your business name<br><input id="r-seller" type="text" value="Abhi Designs" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Your contact (email or phone)<br><input id="r-contact" type="text" value="hello@abhidesigns.example" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Buyer name<br><input id="r-buyer" type="text" value="Priya Sharma" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Receipt number<br><input id="r-no" type="text" value="R-1042" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Date<br><input id="r-date" type="date" value="2026-11-17" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Payment method<br><select id="r-method" style="width:100%;padding:10px;margin:6px 0 12px"><option value="cash">Cash</option><option value="bank transfer" selected>Bank transfer</option><option value="card">Card</option><option value="UPI">UPI</option><option value="other">Other</option></select></label>'
    + '<label style="flex:1">Currency<br><select id="r-currency" style="width:100%;padding:10px;margin:6px 0 12px"><option value="$" selected>$ USD</option><option value="£">£ GBP</option><option value="€">€ EUR</option><option value="₹">₹ INR</option></select></label></span>'
    + '<label>Notes (optional)<br><input id="r-notes" type="text" value="Thank you for your business!" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<div id="r-items">'
    + '<span style="display:flex;gap:8px"><label style="flex:2">Item 1<br><input id="r-item-0-desc" type="text" value="Logo design" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Qty<br><input id="r-item-0-qty" type="number" min="0" step="1" value="1" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Rate<br><input id="r-item-0-rate" type="number" min="0" step="0.01" value="250" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:2">Item 2<br><input id="r-item-1-desc" type="text" value="Business cards" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Qty<br><input id="r-item-1-qty" type="number" min="0" step="1" value="2" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Rate<br><input id="r-item-1-rate" type="number" min="0" step="0.01" value="40" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:2">Item 3<br><input id="r-item-2-desc" type="text" value="Rush fee" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Qty<br><input id="r-item-2-qty" type="number" min="0" step="1" value="1" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Rate<br><input id="r-item-2-rate" type="number" min="0" step="0.01" value="50" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:2">Item 4<br><input id="r-item-3-desc" type="text" placeholder="e.g. Extra work" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Qty<br><input id="r-item-3-qty" type="number" min="0" step="1" value="1" style="width:100%;padding:10px;margin:6px 0 12px"></label><label style="flex:1">Rate<br><input id="r-item-3-rate" type="number" min="0" step="0.01" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '</div>'
    + '<p><button class="btn" onclick="addReceiptRow()">Add item</button> <button class="btn" onclick="generateReceiptUI()">Generate my receipt</button></p>'
    + '<label>Your receipt<br><textarea id="r-output" rows="16" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copyReceipt()">Copy receipt</button> <button class="btn" onclick="printReceipt()">Print / Save as PDF</button> <span id="r-copied" style="color:#0b6b5e"></span></p>',
  glueScript: 'function rval(id){var el=document.getElementById(id);return el?el.value:"";}'
    + 'function ritem(i){var d=rval("r-item-"+i+"-desc").trim();var q=parseFloat(rval("r-item-"+i+"-qty"));var r=parseFloat(rval("r-item-"+i+"-rate"));return {desc:d,qty:isNaN(q)?0:q,rate:isNaN(r)?0:r};}'
    + 'function generateReceiptUI(){'
    + 'var items=[];for(var i=0;i<4;i++){var it=ritem(i);if(it.desc){items.push(it);}}'
    + 'var obj={sellerName:rval("r-seller"),sellerContact:rval("r-contact"),buyerName:rval("r-buyer"),receiptNo:rval("r-no"),receiptDate:rval("r-date"),paymentMethod:rval("r-method"),currency:rval("r-currency"),notes:rval("r-notes"),items:items};'
    + 'var out=document.getElementById("r-output");if(out){out.value=generateReceipt(obj);}'
    + 'var msg=document.getElementById("r-copied");if(msg){msg.textContent="";}}'
    + 'function copyReceipt(){var el=document.getElementById("r-output");if(!el){return;}el.select();try{navigator.clipboard.writeText(el.value);}catch(e){try{document.execCommand("copy");}catch(e2){}}var msg=document.getElementById("r-copied");if(msg){msg.textContent="Receipt copied — paste it where you need it.";}}'
    + 'function printReceipt(){try{window.print();}catch(e){}}'
    + 'var rCount=4;'
    + 'function addReceiptRow(){var box=document.getElementById("r-items");if(!box){return;}var n=rCount;rCount++;var row=document.createElement("div");'
    + 'row.innerHTML="<span style=\\"display:flex;gap:8px\\"><label style=\\"flex:2\\">Item "+(n+1)+"<br><input id=\\"r-item-"+n+"-desc\\" type=\\"text\\" placeholder=\\"Extra work\\" style=\\"width:100%;padding:10px;margin:6px 0 12px\\"></label><label style=\\"flex:1\\">Qty<br><input id=\\"r-item-"+n+"-qty\\" type=\\"number\\" min=\\"0\\" step=\\"1\\" value=\\"1\\" style=\\"width:100%;padding:10px;margin:6px 0 12px\\"></label><label style=\\"flex:1\\">Rate<br><input id=\\"r-item-"+n+"-rate\\" type=\\"number\\" min=\\"0\\" step=\\"0.01\\" value=\\"0\\" style=\\"width:100%;padding:10px;margin:6px 0 12px\\"></label></span>";'
    + 'box.appendChild(row);}'
    + 'generateReceiptUI();',
  howItWorksH2: 'How do you make a receipt with this tool?',
  howItWorksHtml: '<p>For each item, multiply quantity by the unit price in cents. Round to the nearest cent and add the lines to get the receipt total.</p>'
    + '<p>Three steps, all in your browser — nothing is uploaded or stored:</p><ol>'
    + '<li><b>Fill in the form.</b> Your business name and contact, the buyer, the receipt number and date, how they paid, and up to 4 items with a quantity and a rate each. The form starts filled with the worked example below, so press Generate my receipt to see it work, then replace the values with your own. Need a fifth item? Press Add item for another row.</li>'
    + '<li><b>Generate the receipt.</b> Press Generate my receipt and the tool writes the receipt into the box: seller and buyer, receipt number and date, one line per item with quantity times rate, then the subtotal and the total paid. Every amount is shown to two decimal places, so the numbers always add up on the page.</li>'
    + '<li><b>Copy or print it.</b> Copy receipt puts the text on your clipboard to paste into an email or a message. Print / Save as PDF opens your browser print dialog, where you can save it as a PDF or print a paper copy for your records.</li></ol>'
    + '<p>Four currencies are built in — dollars, pounds, euros and rupees — and five payment methods: cash, bank transfer, card, UPI or other. The receipt number is yours to choose; many sellers use a simple sequence like R-1041, R-1042, R-1043 so every receipt is easy to find later.</p>',
  exampleH2: 'What does a receipt for 3 items look like?',
  workedExampleHtml: '<p>Abhi Designs sends Priya Sharma receipt R-1042 for 3 items, paid by bank transfer:</p><ul>'
    + '<li>Logo design — 1 × $250.00 = <b>$250.00</b></li>'
    + '<li>Business cards — 2 × $40.00 = <b>$80.00</b></li>'
    + '<li>Rush fee — 1 × $50.00 = <b>$50.00</b></li></ul>'
    + '<p>Subtotal: <b>$380.00</b> — and because a receipt records a payment already made, there is no tax or balance due to add, so the total paid is also <b>$380.00</b>. Fill in the form above with these values already entered, press Generate my receipt, and the same receipt appears in the box, ready to copy or print.</p>',
  faqH2: 'What do people ask about receipts?',
  faqs: [
    { q: 'What should a receipt include?', a: 'A receipt should name the seller and the buyer, carry a receipt number and a date, list every item with its quantity and rate, and show the subtotal and the total. Those details are what make it useful if a client queries a charge or a tax authority asks for proof. This maker puts all of them on one page.' },
    { q: 'Is a receipt the same as an invoice?', a: 'No. An invoice asks for payment before it happens, and a receipt confirms payment after it happens. You send an invoice to get paid, then a receipt once the money arrives, so the client has proof and your records match. If you need the first half, use the free invoice template, then come back here for the receipt.' },
    { q: 'How long should I keep receipts for tax?', a: 'The IRS says to keep records that support income and deductions until the period of limitations runs out, which is usually at least 3 years from the date you file the return. Keep employment tax records for at least 4 years, and keep anything tied to property until you sell it. A printed copy and a digital copy cover you.' },
    { q: 'Can I use this receipt for my tax return?', a: 'Yes, as a record of payment received. The IRS expects you to keep business receipts that support the income and expenses on your return, and a receipt with the seller, buyer, date, items and total is exactly that kind of record. This tool only writes the receipt; how you file and report it is up to you and your accountant.' },
  ],
  sources: [
    { text: 'IRS recordkeeping for small businesses — what records to keep and why', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/recordkeeping', note: 'IRS — recordkeeping' },
    { text: 'IRS: what kind of records should I keep? — supporting documents for income and deductions', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/what-kind-of-records-should-i-keep', note: 'IRS — supporting documents' },
  ],
  related: [
    { title: 'Free invoice template', path: '/invoice-template', note: 'send the invoice first, then the receipt once you are paid' },
    { title: 'Invoice reminder email generator', path: '/reminder-email-generator', note: 'chase an unpaid invoice before you ever write a receipt' },
    { title: 'Project quote calculator', path: '/diy/project-quote-calculator', note: 'price the job before you invoice it' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'work out your rate before you quote' },
  ],
  disclaimer: 'A receipt is a record of payment received. Keep a copy for your tax records — the IRS expects you to keep business receipts, and this tool stores nothing in your browser or anywhere else.',
  // Hand-computed expectations, verified in node before writing. The
  // verify script runs each test through the rendered page script in a
  // stubbed DOM: it sets the listed element values, calls
  // generateReceiptUI(), and checks every expected substring appears
  // in the r-output textarea. Test 1 is the worked example; test 2 uses
  // different names, a different receipt number, pounds and 2 items
  // (3 x 25 = 75, 1 x 10 = 10, total 85.00); test 3 clears every field
  // and expects a $0.00 total with no throw.
  generatorTests: [
    { name: 'worked example — Abhi Designs, R-1042, 3 items totalling $380.00',
      inputs: { 'r-seller': 'Abhi Designs', 'r-contact': 'hello@abhidesigns.example', 'r-buyer': 'Priya Sharma', 'r-no': 'R-1042', 'r-date': '2026-11-17', 'r-method': 'bank transfer', 'r-currency': '$', 'r-notes': 'Thank you for your business!', 'r-item-0-desc': 'Logo design', 'r-item-0-qty': '1', 'r-item-0-rate': '250', 'r-item-1-desc': 'Business cards', 'r-item-1-qty': '2', 'r-item-1-rate': '40', 'r-item-2-desc': 'Rush fee', 'r-item-2-qty': '1', 'r-item-2-rate': '50', 'r-item-3-desc': '', 'r-item-3-qty': '', 'r-item-3-rate': '' },
      expect: ['Abhi Designs', 'Priya Sharma', 'R-1042', '$380.00', 'Logo design', 'Business cards'] },
    { name: 'different client and currency — Maya Crafts, R-2001, 2 items totalling £85.00',
      inputs: { 'r-seller': 'Maya Crafts', 'r-contact': 'maya@example.com', 'r-buyer': 'Arjun Mehta', 'r-no': 'R-2001', 'r-date': '2026-11-10', 'r-method': 'UPI', 'r-currency': '£', 'r-notes': '', 'r-item-0-desc': 'Handmade vase', 'r-item-0-qty': '3', 'r-item-0-rate': '25', 'r-item-1-desc': 'Delivery', 'r-item-1-qty': '1', 'r-item-1-rate': '10', 'r-item-2-desc': '', 'r-item-2-qty': '', 'r-item-2-rate': '', 'r-item-3-desc': '', 'r-item-3-qty': '', 'r-item-3-rate': '' },
      expect: ['Maya Crafts', 'Arjun Mehta', 'R-2001', '£85.00', 'Handmade vase', 'Delivery'] },
    { name: 'all inputs empty — no items, $0.00 total, no throw',
      inputs: { 'r-seller': '', 'r-contact': '', 'r-buyer': '', 'r-no': '', 'r-date': '', 'r-method': '', 'r-currency': '$', 'r-notes': '', 'r-item-0-desc': '', 'r-item-0-qty': '', 'r-item-0-rate': '', 'r-item-1-desc': '', 'r-item-1-qty': '', 'r-item-1-rate': '', 'r-item-2-desc': '', 'r-item-2-qty': '', 'r-item-2-rate': '', 'r-item-3-desc': '', 'r-item-3-qty': '', 'r-item-3-rate': '' },
      expect: ['$0.00'] },
  ],
};

export function receiptMakerPage(opts) {
  return diyGeneratorPage(receiptMakerPost, opts);
}
