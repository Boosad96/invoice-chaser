// Freelance Platform Fee Calculator — Upwork vs Fiverr take-home pay. Live 2026-11-17.
// Built for the 2-day traffic challenge, following the DIY template pattern.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  upworkFee   = value x upworkPct/100. Upwork freelancer service fee is
//                0-15% per contract, set per contract and locked for its
//                life; 10% is the planning default, from Upwork's own
//                worked example ($20 target at 10% -> $22.22 billed).
//  upworkKeep  = value - upworkFee.
//  fiverrFee   = value x fiverrPct/100. Fiverr seller fee is a flat 20% of
//                every order, including extras and tips — you keep 80%.
//  fiverrKeep  = value - fiverrFee.
//  difference  = upworkKeep - fiverrKeep (positive = Upwork pays more).
//  upworkList  = value / (1 - upworkPct/100), 2 dp — the price to charge so
//                you still keep the target after the fee.
//  fiverrList  = value / (1 - fiverrPct/100), 2 dp.
//  Check case $1,000 order, Upwork 10%, Fiverr 20%: Upwork fee $100, keep
//  $900; Fiverr fee $200, keep $800; difference $100 per $1,000; to still
//  keep $1,000 charge $1,111.11 on Upwork and $1,250.00 on Fiverr.
//  Annualised on $60,000 billing: Upwork fees $6,000 vs Fiverr $12,000 —
//  a $6,000 a year difference.
// Withdrawal fees are deliberately NOT in the maths: Fiverr charges about
// $1 per PayPal withdrawal and about $3 per bank transfer, and Upwork's
// withdrawal fee varies by method. They are small flat charges per
// withdrawal, covered in the cost section below.

import { diyToolPage } from './template.js';

export function calcFee(value, upworkPct, fiverrPct, style, gates) {
  if (value && typeof value === 'object') {
    var o = value;
    value = o.value != null ? o.value : o.lengthFt;
    upworkPct = o.upworkPct != null ? o.upworkPct : (o.widthFt != null ? o.widthFt : o.spacingFt);
    fiverrPct = o.fiverrPct != null ? o.fiverrPct : (o.thicknessIn != null ? o.thicknessIn : o.heightFt);
    style = o.style != null ? o.style : o.bagLb;
    gates = o.gates != null ? o.gates : o.wastePct;
  }
  var val = Math.round(Math.max(0, Number(value) || 0) * 100 + 1e-9) / 100;
  var up = Number(upworkPct); up = isNaN(up) ? 10 : Math.min(15, Math.max(0, up));
  var fv = Number(fiverrPct); fv = isNaN(fv) ? 20 : Math.min(30, Math.max(0, fv));
  if (val <= 0) return { value: 0, upworkFee: 0, upworkKeep: 0, fiverrFee: 0, fiverrKeep: 0, difference: 0, upworkList: 0, fiverrList: 0 };
  var upworkFee = Math.round(1e-9 + val * up / 100 * 100) / 100;
  var upworkKeep = Math.round((val - upworkFee) * 100) / 100;
  var fiverrFee = Math.round(1e-9 + val * fv / 100 * 100) / 100;
  var fiverrKeep = Math.round((val - fiverrFee) * 100) / 100;
  var difference = Math.round((upworkKeep - fiverrKeep) * 100) / 100;
  var upworkList = Math.round(val / (1 - up / 100) * 100) / 100;
  var fiverrList = Math.round(val / (1 - fv / 100) * 100) / 100;
  return { value: val, upworkFee: upworkFee, upworkKeep: upworkKeep, fiverrFee: fiverrFee, fiverrKeep: fiverrKeep, difference: difference, upworkList: upworkList, fiverrList: fiverrList };
}

export const feePost = {
  slug: 'freelance-platform-fee-calculator',
  path: '/diy/freelance-platform-fee-calculator',
  title: 'Free Freelance Platform Fee Calculator: Upwork vs Fiverr',
  h1: 'Freelance platform fee calculator: how much do Upwork and Fiverr take?',
  keyword: 'freelance platform fee calculator',
  description: 'Free freelance platform fee calculator: compare Upwork vs Fiverr take-home pay on any order, see the fee gap, and price your work to keep your target.',
  toolName: 'Freelance Platform Fee Calculator',
  featureList: 'Upwork vs Fiverr take-home pay, platform fee comparison, price to charge to keep your target, annual fee difference',
  crumb: 'Freelance platform fee calculator',
  quickAnswer: 'On a $1,000 order at Upwork\'s 10% fee you keep $900, while Fiverr\'s flat 20% leaves you $800 — a $100 difference on every $1,000. To still keep $1,000 you would need to charge $1,111 on Upwork and $1,250 on Fiverr. Enter your order value below to see your own take-home pay.',
  intro: 'Upwork takes 0–15% of every contract and Fiverr takes a flat 20% of every order — so the same $1,000 job pays you $900 on Upwork at a 10% fee and $800 on Fiverr, a $100 gap before you even start. This calculator compares the two platforms side by side on any order value, shows what you keep from each, and works out the price to charge so the fee comes out of the client\'s payment, not your pocket.',
  calcFn: calcFee,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Contract / order value ($)<br><input id="f-value" type="number" min="0" value="1000" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Upwork fee (%)<br><input id="f-upwork" type="number" min="0" max="15" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Fiverr fee (%)<br><input id="f-fiverr" type="number" min="0" max="30" value="20" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcFeeUI()">Compare Upwork vs Fiverr</button></p>',
  glueScript: 'function fnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcFeeUI(){'
    + 'var val=fnum("f-value",1000);var res=document.getElementById("diy-results");'
    + 'if(!val||val<=0){res.innerHTML="<p>Enter your contract or order value to compare the platforms.</p>";return;}'
    + 'var r=calcFee(val,fnum("f-upwork",10),fnum("f-fiverr",20));'
    + 'var html="<h3>Your take-home pay</h3><p style=\\"font-size:22px\\">Upwork: <b>$"+r.upworkKeep.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+"</b> &nbsp;·&nbsp; Fiverr: <b>$"+r.fiverrKeep.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+"</b></p><p>Upwork fee: $"+r.upworkFee.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+"<br>Fiverr fee: $"+r.fiverrFee.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+"<br>Difference: <b>$"+r.difference.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+" more on Upwork</b></p><p>To still keep $"+r.value.toLocaleString()+" after the fee, charge:<br>Upwork: <b>$"+r.upworkList.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+"</b><br>Fiverr: <b>$"+r.fiverrList.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+"</b></p><p style=\\"font-size:14px\\">Fees only — withdrawal charges and tax are separate. Set aside for tax with the <a href=\\"/diy/tax-set-aside-calculator\\">tax set-aside calculator</a>.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcFeeUI();',
  formulaH2: 'How do you work out what Upwork and Fiverr take?',
  formulaHtml: '<p>Two fees, one subtraction each, then a division to price around them:</p><ul>'
    + '<li><b>Upwork fee.</b> Contract value × Upwork fee %. Upwork sets the fee per contract between 0% and 15% and locks it for the life of that contract — 10% is the usual planning figure. $1,000 × 10% = $100.</li>'
    + '<li><b>Upwork take-home.</b> Contract value − Upwork fee. $1,000 − $100 = $900.</li>'
    + '<li><b>Fiverr fee.</b> Order value × 20%. Fiverr charges a flat 20% of every order, including gig extras and tips, at every seller level. $1,000 × 20% = $200.</li>'
    + '<li><b>Fiverr take-home.</b> Order value − Fiverr fee. $1,000 − $200 = $800.</li>'
    + '<li><b>Difference.</b> Upwork take-home − Fiverr take-home. $900 − $800 = $100 more on Upwork per $1,000 order.</li>'
    + '<li><b>Price to keep your target.</b> Target ÷ (1 − fee %). $1,000 ÷ 0.90 = $1,111.11 on Upwork; $1,000 ÷ 0.80 = $1,250.00 on Fiverr. Quote the gross price and the fee comes out of the client\'s payment, not your pocket.</li></ul>'
    + '<p>Withdrawal fees are not in this maths: they are small flat charges per withdrawal, not a percentage of the order, and they vary by method. They are covered in the cost section below.</p>',
  exampleH2: 'What do you keep from a $1,000 order on Upwork vs Fiverr?',
  workedExampleHtml: '<p>A $1,000 order, Upwork at its 10% planning fee, Fiverr at its flat 20%:</p><ul>'
    + '<li>Upwork fee: $1,000 × 10% = <b>$100</b> — you keep <b>$900</b></li>'
    + '<li>Fiverr fee: $1,000 × 20% = <b>$200</b> — you keep <b>$800</b></li>'
    + '<li>Difference: $900 − $800 = <b>$100 more on Upwork per $1,000</b></li>'
    + '<li>To still keep $1,000: charge <b>$1,111.11</b> on Upwork ($1,000 ÷ 0.90) and <b>$1,250.00</b> on Fiverr ($1,000 ÷ 0.80)</li>'
    + '<li>Annualised: on $60,000 of billing a year, Upwork fees are <b>$6,000</b> and Fiverr fees are <b>$12,000</b> — a <b>$6,000 a year</b> difference on the same work</li></ul>'
    + '<p>The gap is the whole story: the same client, the same work, the same $1,000 — and the platform choice alone decides whether $100 of it reaches you. Over a year of steady work that $100 per $1,000 becomes thousands.</p>',
  coverageH2: 'How much do you keep at different order values?',
  coverageColumns: [
    { key: 'label', head: 'Order value' },
    { key: 'upworkFee', head: 'Upwork fee (10%)' },
    { key: 'upworkKeep', head: 'You keep (Upwork)' },
    { key: 'fiverrFee', head: 'Fiverr fee (20%)' },
    { key: 'fiverrKeep', head: 'You keep (Fiverr)' },
    { key: 'difference', head: 'Difference' },
    { key: 'upworkList', head: 'Charge on Upwork to keep target' },
    { key: 'fiverrList', head: 'Charge on Fiverr to keep target' },
  ],
  coverageRows: [
    { label: '$250 order', input: { lengthFt: 250, spacingFt: 10, heightFt: 20, style: 0, gates: 0 } },
    { label: '$1,000 order', input: { lengthFt: 1000, spacingFt: 10, heightFt: 20, style: 0, gates: 0 } },
    { label: '$5,000 order', input: { lengthFt: 5000, spacingFt: 10, heightFt: 20, style: 0, gates: 0 } },
  ],
  coverageNote: 'All rows: Upwork 10% fee, Fiverr 20% fee. Change either percentage in the calculator above for your exact contract — Upwork fees run 0–15% per contract.',
  costH2: 'What else does each platform cost beyond the fee?',
  costHtml: '<p>The percentage fee is the big cost, but it is not the only one. Fiverr charges about $1 per PayPal withdrawal and about $3 per bank transfer, and Upwork charges a withdrawal fee that varies by the method you pick — check the fee shown before you confirm, because both platforms change them. On a $1,000 order the $100 fee gap dwarfs a $1–$3 withdrawal charge, so choose the platform on the percentage first and the withdrawal method second.</p>'
    + '<p>Upwork also has costs the fee percentage hides: the Connects you spend to win work, and a Freelancer Plus membership if you pay for one. Fiverr holds cleared funds for 14 days (7 days for Top Rated sellers) before you can withdraw them at all. Neither platform\'s client-side fee comes out of your pocket — the buyer pays Fiverr\'s service fee at checkout, and the client pays Upwork\'s marketplace fee — but both shape what a client is willing to pay you.</p>'
    + '<p>And the fee is tax-deductible: platform fees are an ordinary business expense, so the money you lose to Upwork or Fiverr reduces your taxable income. What the calculator cannot do is set aside the tax on what you keep — run the result through the <a href="/diy/tax-set-aside-calculator">tax set-aside calculator</a> before you spend it.</p>',
  faqs: [
    { q: 'Why does Fiverr take more than Upwork on the same order?', a: 'Fiverr charges every seller a flat 20% of the order value, while Upwork sets a per-contract fee between 0% and 15% — 10% is the usual planning figure. On a $1,000 order that is $200 to Fiverr against $100 to Upwork at 10%, so you keep $100 more on Upwork. The gap grows with every order you take.' },
    { q: 'Should I raise my prices to cover the platform fee?', a: 'Yes — that is what the charge-to-keep-your-target line is for. Divide your target by one minus the fee: $1,000 divided by 0.90 is $1,111.11 on Upwork, and $1,000 divided by 0.80 is $1,250 on Fiverr. Quote that gross price, not your net target, and the fee comes out of the client\'s payment, not your pocket.' },
    { q: 'Do withdrawal fees change which platform is cheaper?', a: 'No — they are flat charges per withdrawal, not a percentage of the order. Fiverr charges about $1 per PayPal withdrawal and about $3 per bank transfer, and Upwork charges a fee that varies by withdrawal method. On a $1,000 order the $100 fee gap dwarfs a $1–$3 withdrawal charge, so pick the platform on the fee percentage first.' },
    { q: 'Is Upwork always cheaper than Fiverr?', a: 'Not always. Upwork\'s fee is set per contract between 0% and 15%, so a 15% Upwork contract keeps $850 against Fiverr\'s $800 on $1,000, while a 0% contract keeps the full $1,000. Check the fee shown on your contract before you accept it, and run both percentages through the calculator above.' },
  ],
  sources: [
    { text: 'Upwork freelancer fees in 2026: 0% to 15% per contract, with the 10% worked example ($20 target at 10% → $22.22 billed)', url: 'https://billable.dev/blog/upwork-freelancer-fees', note: 'Upwork fee range and the 10% worked example, checked against Upwork\'s help centre' },
    { text: 'Fiverr fees for sellers: flat 20% of every order — "you earn 80% of the purchase amount" — plus withdrawal fees by method', url: 'https://freelanceatlas.com/fiverr-fees-for-sellers/', note: 'Fiverr flat 20% seller fee and withdrawal fees' },
    { text: 'Upwork fees in 2026: variable freelancer service fee of 0% to 15%, shown before you apply and locked per contract', url: 'https://beingguru.com/upwork-fees-in-2026-why-the-same-job-can-cost-you-0-or-15/', note: 'Upwork variable 0–15% fee, shown before you accept' },
  ],
  related: [
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'work out the hourly rate that replaces your salary, then compare what each platform leaves of it' },
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'what percentage of every payment to set aside for self-employment and income tax' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'charge the right late fee when a client pays your invoice late' },
    { title: 'Invoice template', path: '/invoice-template', note: 'bill clients with a clean invoice once the rate is set' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcFee positionally
  // (value, upworkPct, fiverrPct, style, gates)
  // and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — $1,000, Upwork 10%, Fiverr 20%', input: { lengthFt: 1000, spacingFt: 10, heightFt: 20, style: 0, gates: 0 }, expected: { upworkFee: 100, upworkKeep: 900, fiverrFee: 200, fiverrKeep: 800, difference: 100, upworkList: 1111.11, fiverrList: 1250 } },
    { name: '$250 order', input: { lengthFt: 250, spacingFt: 10, heightFt: 20, style: 0, gates: 0 }, expected: { upworkFee: 25, upworkKeep: 225, fiverrFee: 50, fiverrKeep: 200, difference: 25, upworkList: 277.78, fiverrList: 312.5 } },
    { name: '$5,000 order', input: { lengthFt: 5000, spacingFt: 10, heightFt: 20, style: 0, gates: 0 }, expected: { upworkFee: 500, upworkKeep: 4500, fiverrFee: 1000, fiverrKeep: 4000, difference: 500, upworkList: 5555.56, fiverrList: 6250 } },
    { name: '$2,000 at Upwork 15%, Fiverr 30%', input: { lengthFt: 2000, spacingFt: 15, heightFt: 30, style: 0, gates: 0 }, expected: { upworkFee: 300, upworkKeep: 1700, fiverrFee: 600, fiverrKeep: 1400, difference: 300, upworkList: 2352.94, fiverrList: 2857.14 } },
    { name: '$60,000 annualised billing', input: { lengthFt: 60000, spacingFt: 10, heightFt: 20, style: 0, gates: 0 }, expected: { upworkFee: 6000, upworkKeep: 54000, fiverrFee: 12000, fiverrKeep: 48000, difference: 6000, upworkList: 66666.67, fiverrList: 75000 } },
    { name: 'Upwork 0% fee edge', input: { lengthFt: 1000, spacingFt: 0, heightFt: 20, style: 0, gates: 0 }, expected: { upworkFee: 0, upworkKeep: 1000, fiverrFee: 200, fiverrKeep: 800, difference: 200, upworkList: 1000, fiverrList: 1250 } },
    { name: 'zero order value', input: { lengthFt: 0, spacingFt: 10, heightFt: 20, style: 0, gates: 0 }, expected: { value: 0, upworkFee: 0, upworkKeep: 0, fiverrFee: 0, fiverrKeep: 0, difference: 0, upworkList: 0, fiverrList: 0 } },
  ],
};

export function freelancePlatformFeeCalculatorPage(opts) {
  return diyToolPage(feePost, opts);
}
