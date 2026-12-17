// Freelance Platform Comparison Calculator — Upwork vs Fiverr vs direct. Live 2026-11-17.
// Side-by-side comparison plus the annual view. The sibling
// freelance-platform-fee-calculator.js covers ONE order on ONE platform
// (Upwork vs Fiverr, plus the price to charge to keep a target); this tool
// adds the third route (direct, bank or card) and annualises all three.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  upworkFee   = value x 10/100. Upwork freelancer service fee is 0-15%
//                per contract, set per contract and locked for its life;
//                10% is the planning default (see sibling calculator).
//  upworkKeep  = value - upworkFee.
//  fiverrFee   = value x 20/100. Fiverr seller fee is a flat 20% of every
//                order, including extras and tips — you keep 80%.
//  fiverrKeep  = value - fiverrFee.
//  directBankFee  = 0. Direct payment has no platform fee.
//  directBankKeep = value.
//  directCardFee  = value x 2.9/100 + 0.30, ONCE PER PAYMENT (Stripe's
//                standard US card rate, 2.9% + $0.30 per successful card
//                charge). This is the file's one card-fee definition:
//                the card fee is charged per payment, so the annual card
//                fee is ordersPerYear x (2.9% x order value + $0.30).
//  directCardKeep = value - directCardFee.
//  difference  = upworkKeep - fiverrKeep (positive = Upwork pays more).
//  annualBilling     = value x ordersPerYear.
//  annual*Keep/Fee  = the same rate applied to annualBilling, except the
//                annual card fee, which is ordersPerYear x directCardFee
//                (the $0.30 is per payment, not per year).
//  annualDifference  = annualUpworkKeep - annualFiverrKeep.
//  Check case $1,000 order, 60 orders a year (annual billing $60,000):
//  Upwork fee $100, keep $900; Fiverr fee $200, keep $800; direct bank
//  fee $0, keep $1,000; direct card fee $29.30 (1000 x 2.9% + 0.30),
//  keep $970.70. Annual: Upwork keep $54,000, Fiverr keep $48,000,
//  direct bank $60,000, direct card $58,242 (60000 - 60 x 29.30 =
//  60000 - 1758). Upwork-vs-Fiverr annual difference $6,000.
// Withdrawal fees are deliberately NOT in the maths: Fiverr charges about
// $1 per PayPal withdrawal and about $3 per bank transfer, and Upwork's
// withdrawal fee varies by method. They are small flat charges per
// withdrawal, covered in the cost section below.

import { diyToolPage } from './template.js';

export function calcCompare(value, ordersPerYear, directCard, style, gates) {
  if (value && typeof value === 'object') {
    var o = value;
    value = o.value != null ? o.value : o.lengthFt;
    ordersPerYear = o.ordersPerYear != null ? o.ordersPerYear : (o.orders != null ? o.orders : (o.widthFt != null ? o.widthFt : o.spacingFt));
    directCard = o.directCard != null ? o.directCard : (o.card != null ? o.card : (o.directMethod != null ? o.directMethod : (o.thicknessIn != null ? o.thicknessIn : o.heightFt)));
    style = o.style != null ? o.style : o.bagLb;
    gates = o.gates != null ? o.gates : o.wastePct;
  }
  var val = Math.round(Math.max(0, Number(value) || 0) * 100 + 1e-9) / 100;
  var orders = Number(ordersPerYear); orders = isNaN(orders) ? 60 : Math.min(520, Math.max(0, orders));
  var isCard = directCard === 'card' || directCard === 'stripe' || directCard === true || directCard === 1 || directCard === '1';
  if (val <= 0) return { value: 0, ordersPerYear: 0, directCard: isCard ? 1 : 0, upworkFee: 0, upworkKeep: 0, fiverrFee: 0, fiverrKeep: 0, directBankFee: 0, directBankKeep: 0, directCardFee: 0, directCardKeep: 0, difference: 0, annualBilling: 0, annualUpworkFee: 0, annualUpworkKeep: 0, annualFiverrFee: 0, annualFiverrKeep: 0, annualDirectBankFee: 0, annualDirectBankKeep: 0, annualDirectCardFee: 0, annualDirectCardKeep: 0, annualDifference: 0 };
  var upworkFee = Math.round(1e-9 + val * 10 / 100 * 100) / 100;
  var upworkKeep = Math.round((val - upworkFee) * 100) / 100;
  var fiverrFee = Math.round(1e-9 + val * 20 / 100 * 100) / 100;
  var fiverrKeep = Math.round((val - fiverrFee) * 100) / 100;
  var directBankFee = 0;
  var directBankKeep = val;
  var directCardFee = Math.round(val * 2.9 + 30 + 1e-9) / 100;
  var directCardKeep = Math.round((val - directCardFee) * 100) / 100;
  var difference = Math.round((upworkKeep - fiverrKeep) * 100) / 100;
  var annualBilling = Math.round(val * orders * 100) / 100;
  var annualUpworkFee = Math.round(orders * upworkFee * 100) / 100;
  var annualUpworkKeep = Math.round((annualBilling - annualUpworkFee) * 100) / 100;
  var annualFiverrFee = Math.round(orders * fiverrFee * 100) / 100;
  var annualFiverrKeep = Math.round((annualBilling - annualFiverrFee) * 100) / 100;
  var annualDirectBankFee = 0;
  var annualDirectBankKeep = annualBilling;
  var annualDirectCardFee = Math.round(orders * directCardFee * 100) / 100;
  var annualDirectCardKeep = Math.round((annualBilling - annualDirectCardFee) * 100) / 100;
  var annualDifference = Math.round((annualUpworkKeep - annualFiverrKeep) * 100) / 100;
  return { value: val, ordersPerYear: orders, directCard: isCard ? 1 : 0, upworkFee: upworkFee, upworkKeep: upworkKeep, fiverrFee: fiverrFee, fiverrKeep: fiverrKeep, directBankFee: directBankFee, directBankKeep: directBankKeep, directCardFee: directCardFee, directCardKeep: directCardKeep, difference: difference, annualBilling: annualBilling, annualUpworkFee: annualUpworkFee, annualUpworkKeep: annualUpworkKeep, annualFiverrFee: annualFiverrFee, annualFiverrKeep: annualFiverrKeep, annualDirectBankFee: annualDirectBankFee, annualDirectBankKeep: annualDirectBankKeep, annualDirectCardFee: annualDirectCardFee, annualDirectCardKeep: annualDirectCardKeep, annualDifference: annualDifference };
}

export const comparePost = {
  slug: 'freelance-platform-comparison-calculator',
  path: '/diy/freelance-platform-comparison-calculator',
  title: 'Freelance Platform Comparison Calculator: Upwork vs Fiverr',
  h1: 'Freelance platform comparison calculator: Upwork vs Fiverr vs direct',
  keyword: 'freelance platform comparison calculator',
  description: 'Compare Upwork, Fiverr and direct take-home pay on any order, see the fee on each route, and work out the annual gap over a year of billing.',
  toolName: 'Freelance Platform Comparison Calculator',
  featureList: 'Upwork vs Fiverr vs direct take-home pay, platform fee comparison, direct card vs bank transfer, annual fee difference',
  crumb: 'Freelance platform comparison calculator',
  quickAnswer: 'On a $1000 order you keep $900 on Upwork, $800 on Fiverr and $1000 direct by bank transfer. Direct by card keeps less once Stripe takes its cut, so the cheapest route depends on how the client pays. Over a year at $60000 of billing, Upwork keeps $54000, Fiverr keeps $48000 and direct by bank keeps the full $60000.',
  intro: 'The same $1000 job pays you $900 on Upwork at its 10% planning fee, $800 on Fiverr at its flat 20%, and the full $1000 direct by bank transfer — a $200 spread before you even start. This calculator puts all three routes side by side on any order value, shows the fee on each, and annualises the result so you can see what the platform choice costs over a year of steady work.',
  calcFn: calcCompare,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Order value ($)<br><input id="f-value" type="number" min="0" value="1000" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Orders per year<br><input id="f-orders" type="number" min="0" max="520" value="60" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Direct payment method<br><select id="f-direct" style="width:100%;padding:10px;margin:6px 0 12px"><option value="bank">Bank transfer ($0 fees)</option><option value="card">Card via Stripe (2.9% + $0.30)</option></select></label></span>'
    + '<p><button class="btn" onclick="calcCompareUI()">Compare all three routes</button></p>',
  glueScript: 'function fnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcCompareUI(){'
    + 'var val=fnum("f-value",1000);var orders=fnum("f-orders",60);var card=document.getElementById("f-direct").value==="card"?1:0;var res=document.getElementById("diy-results");'
    + 'if(!val||val<=0){res.innerHTML="<p>Enter your order value to compare Upwork, Fiverr and direct payment.</p>";return;}'
    + 'var r=calcCompare(val,orders,card);'
    + 'var directKeep=card?r.directCardKeep:r.directBankKeep;var directFee=card?r.directCardFee:r.directBankFee;var directLabel=card?"Direct (card via Stripe)":"Direct (bank transfer)";var annualDirectKeep=card?r.annualDirectCardKeep:r.annualDirectBankKeep;var annualDirectFee=card?r.annualDirectCardFee:r.annualDirectBankFee;'
    + 'var html="<h3>Your take-home pay per order</h3><p style=\\"font-size:22px\\">Upwork: <b>$"+r.upworkKeep.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+"</b> &nbsp;·&nbsp; Fiverr: <b>$"+r.fiverrKeep.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+"</b> &nbsp;·&nbsp; "+directLabel+": <b>$"+directKeep.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+"</b></p><p>Upwork fee: $"+r.upworkFee.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+"<br>Fiverr fee: $"+r.fiverrFee.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+"<br>"+directLabel+" fee: $"+directFee.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+"<br>Upwork pays <b>$"+r.difference.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+" more than Fiverr</b> per order</p><h3>Over a year</h3><p>Annual billing: <b>$"+r.annualBilling.toLocaleString()+"</b> ("+r.ordersPerYear+" orders)<br>Upwork keeps: <b>$"+r.annualUpworkKeep.toLocaleString()+"</b><br>Fiverr keeps: <b>$"+r.annualFiverrKeep.toLocaleString()+"</b><br>"+directLabel+" keeps: <b>$"+annualDirectKeep.toLocaleString()+"</b><br>Upwork vs Fiverr annual difference: <b>$"+r.annualDifference.toLocaleString()+"</b></p><p style=\\"font-size:14px\\">Card fee is 2.9% + $0.30 per payment, so the annual card cost is "+r.ordersPerYear+" payments times the per-order card fee ($"+annualDirectFee.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+" a year if you take card). Fees only — withdrawal charges and tax are separate. Set aside for tax with the <a href=\\"/diy/tax-set-aside-calculator\\">tax set-aside calculator</a>.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcCompareUI();',
  formulaH2: 'How do Upwork, Fiverr and direct payments compare?',
  formulaHtml: '<p>Three routes, one subtraction each, then the same maths on a year of billing:</p><ul>'
    + '<li><b>Upwork.</b> Order value × 10%. Upwork sets the fee per contract between 0% and 15% and locks it for the life of that contract — 10% is the usual planning figure. $1,000 × 10% = $100 fee, so you keep $900.</li>'
    + '<li><b>Fiverr.</b> Order value × 20%. Fiverr charges a flat 20% of every order, including gig extras and tips, at every seller level. $1,000 × 20% = $200 fee, so you keep $800.</li>'
    + '<li><b>Direct by bank transfer.</b> No platform fee and no processing fee, so you keep the whole order: $1,000 on a $1,000 order. You have to find the client yourself, and you chase the payment yourself.</li>'
    + '<li><b>Direct by card via Stripe.</b> Card fee = order value × 2.9% + $0.30, charged once per payment. $1,000 × 2.9% + $0.30 = $29.30, so you keep $970.70. There is no platform fee on top of that.</li>'
    + '<li><b>Annual view.</b> Annual billing = order value × orders per year. The platform fees scale with billing, but the card fee scales per payment: annual card fee = orders per year × per-order card fee. With 60 orders of $1,000, annual billing is $60,000 and the annual card fee is 60 × $29.30 = $1,758.</li>'
    + '<li><b>Annual difference.</b> Annual Upwork take-home − annual Fiverr take-home. $54,000 − $48,000 = $6,000 a year on the same work.</li></ul>'
    + '<p>Withdrawal fees are not in this maths: they are small flat charges per withdrawal, not a percentage of the order, and they vary by method. They are covered in the cost section below.</p>',
  exampleH2: 'What do you keep from a $1,000 order on each route?',
  workedExampleHtml: '<p>A $1,000 order, 60 orders a year — so $60,000 of annual billing. Card fee definition: Stripe charges 2.9% + $0.30 once per payment, so the annual card fee is 60 payments × $29.30 = $1,758.</p><ul>'
    + '<li>Upwork fee: $1,000 × 10% = <b>$100</b> — you keep <b>$900</b> per order</li>'
    + '<li>Fiverr fee: $1,000 × 20% = <b>$200</b> — you keep <b>$800</b> per order</li>'
    + '<li>Direct by bank transfer: <b>$0</b> fee — you keep <b>$1,000</b> per order</li>'
    + '<li>Direct by card via Stripe: $1,000 × 2.9% + $0.30 = <b>$29.30</b> fee — you keep <b>$970.70</b> per order</li>'
    + '<li>Annual billing $60,000: Upwork keeps <b>$54,000</b>, Fiverr keeps <b>$48,000</b>, direct by bank keeps <b>$60,000</b>, direct by card keeps <b>$58,242</b></li>'
    + '<li>Annual difference: $54,000 − $48,000 = <b>$6,000 a year more on Upwork than Fiverr</b>, and $60,000 − $54,000 = <b>$6,000 a year more direct by bank than Upwork</b></li></ul>'
    + '<p>The platform is the most expensive line on the invoice: direct by bank keeps $200 more per $1,000 order than Fiverr, and even direct by card keeps $170.70 more than Fiverr. The question is not which route pays best — it is whether the platform brings you $200 of work per $1,000 that you would not find yourself.</p>',
  coverageH2: 'How much do you keep at different order values?',
  coverageColumns: [
    { key: 'label', head: 'Order value' },
    { key: 'upworkKeep', head: 'You keep (Upwork)' },
    { key: 'fiverrKeep', head: 'You keep (Fiverr)' },
    { key: 'directBankKeep', head: 'You keep (direct, bank)' },
    { key: 'directCardKeep', head: 'You keep (direct, card)' },
    { key: 'annualUpworkKeep', head: 'Annual keep (Upwork)' },
    { key: 'annualFiverrKeep', head: 'Annual keep (Fiverr)' },
    { key: 'annualDifference', head: 'Annual difference (Upwork vs Fiverr)' },
  ],
  coverageRows: [
    { label: '$250 order, 60 a year', input: { lengthFt: 250, spacingFt: 60, heightFt: 0, style: 0, gates: 0 } },
    { label: '$1,000 order, 60 a year', input: { lengthFt: 1000, spacingFt: 60, heightFt: 0, style: 0, gates: 0 } },
    { label: '$5,000 order, 60 a year', input: { lengthFt: 5000, spacingFt: 60, heightFt: 0, style: 0, gates: 0 } },
  ],
  coverageNote: 'All rows: Upwork 10% fee, Fiverr 20% fee, direct card 2.9% + $0.30 per payment, 60 orders a year. Change the order value and orders per year in the calculator above for your own work.',
  costH2: 'What else should you weigh besides the fee?',
  costHtml: '<p>The fee is the biggest cost, but it is not the whole deal. Upwork and Fiverr bring you clients you would have to find yourself, and direct work means finding clients, sending invoices and chasing late payment on your own — which is why the <a href="/diy/freelance-platform-fee-calculator">freelance platform fee calculator</a> is worth running alongside this one when you price a job. Fiverr holds cleared funds for 14 days (7 days for Top Rated sellers) before you can withdraw them at all.</p>'
    + '<p>Withdrawal fees sit on top of the percentage: Fiverr charges about $1 per PayPal withdrawal and about $3 per bank transfer, and Upwork charges a withdrawal fee that varies by the method you pick. On a $1,000 order the $100 fee gap between Upwork and Fiverr dwarfs a $1–$3 withdrawal charge, so choose the route on the percentage first and the withdrawal method second.</p>'
    + '<p>And the fee is tax-deductible: platform fees and card processing fees are ordinary business expenses, so the money you lose to Upwork, Fiverr or Stripe reduces your taxable income. What the calculator cannot do is set aside the tax on what you keep — run the result through the <a href="/diy/tax-set-aside-calculator">tax set-aside calculator</a> before you spend it.</p>',
  faqH2: 'What do freelancers ask before choosing a platform?',
  faqs: [
    { q: 'Why is direct payment cheaper than Upwork and Fiverr?', a: 'Direct payment carries no platform fee, so the whole order value reaches you before any payment processing. Upwork takes 10% at the usual planning rate and Fiverr takes a flat 20%, so on a $1,000 order you lose $100 to Upwork and $200 to Fiverr. The trade-off is that you must find the client yourself and chase payment.' },
    { q: 'Is direct by card still cheaper than Fiverr?', a: 'Yes, on a $1,000 order. Stripe charges 2.9% plus $0.30 per card payment, which is $29.30, so you keep $970.70 direct by card against $800 on Fiverr — $170.70 more. The card fee is small because it is a processing charge, not a marketplace fee, and it stays well below Fiverr flat 20%.' },
    { q: 'How much does the platform choice cost over a year?', a: 'On $60,000 of annual billing you keep $54,000 on Upwork, $48,000 on Fiverr, $60,000 direct by bank and $58,242 direct by card. That is a $6,000 annual gap between Upwork and Fiverr, and a $12,000 gap between Fiverr and direct by bank. Enter your own orders per year above to see your gap.' },
    { q: 'When is Upwork or Fiverr still worth the fee?', a: 'When the platform brings work you would not find yourself. A $1,000 order on Fiverr that you would never have landed direct still pays you $800, while a direct order you never win pays nothing. Compare the fee against the cost of finding clients yourself, then keep the route that leaves the most money after that cost.' },
  ],
  sources: [
    { text: 'Upwork freelancer fees in 2026: 0% to 15% per contract, with the 10% worked example ($20 target at 10% → $22.22 billed)', url: 'https://billable.dev/blog/upwork-freelancer-fees', note: 'Upwork fee range and the 10% worked example, checked against Upwork\'s help centre (Upwork\'s own help pages return 403 to curl, so this 200-verified write-up is cited)' },
    { text: 'Fiverr fees for sellers: flat 20% of every order — you keep 80% — plus withdrawal fees by method', url: 'https://freelanceatlas.com/fiverr-fees-for-sellers/', note: 'Fiverr flat 20% seller fee and withdrawal fees (Fiverr\'s own help pages return 403 to curl, so this 200-verified write-up is cited)' },
    { text: 'Stripe pricing: 2.9% + 30¢ per successful card charge in the US', url: 'https://stripe.com/pricing', note: 'Stripe standard US card rate, verified HTTP 200' },
  ],
  related: [
    { title: 'Freelance platform fee calculator', path: '/diy/freelance-platform-fee-calculator', note: 'the single-order Upwork vs Fiverr calculator — work out the price to charge to keep your target' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'work out the hourly rate that replaces your salary, then compare what each platform leaves of it' },
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'what percentage of every payment to set aside for self-employment and income tax' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'a contract for direct clients, so you can take the no-fee route with paperwork in place' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcCompare positionally
  // (value, ordersPerYear, directCard, style, gates)
  // and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — $1,000, 60 orders, bank', input: { lengthFt: 1000, spacingFt: 60, heightFt: 0, style: 0, gates: 0 }, expected: { upworkFee: 100, upworkKeep: 900, fiverrFee: 200, fiverrKeep: 800, directBankFee: 0, directBankKeep: 1000, directCardFee: 29.3, directCardKeep: 970.7, difference: 100, annualBilling: 60000, annualUpworkKeep: 54000, annualFiverrKeep: 48000, annualDirectBankKeep: 60000, annualDirectCardFee: 1758, annualDirectCardKeep: 58242, annualDifference: 6000 } },
    { name: '$250 order, 60 orders', input: { lengthFt: 250, spacingFt: 60, heightFt: 0, style: 0, gates: 0 }, expected: { upworkFee: 25, upworkKeep: 225, fiverrFee: 50, fiverrKeep: 200, directBankKeep: 250, directCardFee: 7.55, directCardKeep: 242.45, difference: 25, annualBilling: 15000, annualUpworkKeep: 13500, annualFiverrKeep: 12000, annualDirectCardFee: 453, annualDirectCardKeep: 14547, annualDifference: 1500 } },
    { name: '$5,000 order, 60 orders', input: { lengthFt: 5000, spacingFt: 60, heightFt: 0, style: 0, gates: 0 }, expected: { upworkFee: 500, upworkKeep: 4500, fiverrFee: 1000, fiverrKeep: 4000, directBankKeep: 5000, directCardFee: 145.3, directCardKeep: 4854.7, difference: 500, annualBilling: 300000, annualUpworkKeep: 270000, annualFiverrKeep: 240000, annualDirectCardFee: 8718, annualDirectCardKeep: 291282, annualDifference: 30000 } },
    { name: '$2,000 order, 12 orders, card', input: { lengthFt: 2000, spacingFt: 12, heightFt: 1, style: 0, gates: 0 }, expected: { directCard: 1, upworkFee: 200, upworkKeep: 1800, fiverrFee: 400, fiverrKeep: 1600, directCardFee: 58.3, directCardKeep: 1941.7, difference: 200, annualBilling: 24000, annualUpworkKeep: 21600, annualFiverrKeep: 19200, annualDirectCardFee: 699.6, annualDirectCardKeep: 23300.4, annualDifference: 2400 } },
    { name: '$500 order, 52 orders', input: { lengthFt: 500, spacingFt: 52, heightFt: 0, style: 0, gates: 0 }, expected: { upworkFee: 50, upworkKeep: 450, fiverrFee: 100, fiverrKeep: 400, directCardFee: 14.8, directCardKeep: 485.2, difference: 50, annualBilling: 26000, annualUpworkKeep: 23400, annualFiverrKeep: 20800, annualDirectCardFee: 769.6, annualDirectCardKeep: 25230.4, annualDifference: 2600 } },
    { name: 'zero order value', input: { lengthFt: 0, spacingFt: 60, heightFt: 0, style: 0, gates: 0 }, expected: { value: 0, ordersPerYear: 0, upworkFee: 0, upworkKeep: 0, fiverrFee: 0, fiverrKeep: 0, directBankFee: 0, directBankKeep: 0, directCardFee: 0, directCardKeep: 0, difference: 0, annualBilling: 0, annualUpworkKeep: 0, annualFiverrKeep: 0, annualDirectCardKeep: 0, annualDifference: 0 } },
  ],
};

export function freelancePlatformComparisonCalculatorPage(opts) {
  return diyToolPage(comparePost, opts);
}
