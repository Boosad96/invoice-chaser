// 1099 vs W-2 Take-Home Calculator — is a 1099 offer worth more than a
// W-2 salary at the same gross? Live pattern follows
// src/diy/retainer-rate-calculator.js. Tax figures match
// src/diy/freelance-rate-calculator.js: 15.3% self-employment tax on
// 92.35% of net earnings; 7.65% employee FICA; 25% benefits as the
// planning figure.
// Maths (hand-verified in node, see tests below):
//  w2Cash         = gross - 7.65% x gross (employee FICA: 6.2% Social
//                   Security + 1.45% Medicare), rounded to 2 dp.
//  w2TotalValue   = gross + gross x benefitsPct/100, rounded to 2 dp.
//  seTax          = 15.3% x 92.35% x (gross - expenses)
//                   = 0.1412955 x (gross - expenses), rounded to 2 dp.
//  take1099       = gross - expenses - seTax, rounded to 2 dp.
//  equivalent1099 = w2TotalValue / (1 - 0.1412955)
//                   = w2TotalValue / 0.8587045, rounded to 2 dp.
//  shortfall      = w2TotalValue - take1099, rounded to 2 dp.
//  Zero or negative gross returns all zeros. Benefits percent clamps to
//  0-100. Expenses clamp to 0-gross (never negative net).
//  Check case $60,000 gross, 25% benefits, $0 expenses:
//  w2Cash $55,410; w2TotalValue $75,000; seTax $8,477.73;
//  take1099 $51,522.27; equivalent1099 $87,340.87; shortfall $23,477.73.
// Income tax is EXCLUDED from both sides — same bracket assumption,
// federal/state income tax applies on top of both. The deductible half
// of self-employment tax reduces income tax but is not counted here
// because income tax is excluded. The Social Security wage-base cap
// ($184,500 for 2026) is also ignored: above it the W-2 side keeps a
// little more and the 1099 side pays a little less SE tax, so the
// comparison is slightly conservative at very high pay.

import { diyToolPage } from './template.js';

export function calc1099(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.gross;
    spacingFt = o.spacingFt != null ? o.spacingFt : (o.widthFt != null ? o.widthFt : o.benefitsPct);
    heightFt = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : o.expenses);
    style = o.style != null ? o.style : (o.bagLb != null ? o.bagLb : o.unused1);
    gates = o.gates != null ? o.gates : (o.wastePct != null ? o.wastePct : o.unused2);
  }
  var gross = Math.max(0, Number(lengthFt) || 0);
  var benefitsPct = Number(spacingFt); benefitsPct = isNaN(benefitsPct) ? 25 : Math.max(0, Math.min(100, benefitsPct));
  var expenses = Number(heightFt); expenses = isNaN(expenses) ? 0 : Math.max(0, Math.min(gross, expenses));
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  if (gross <= 0) return { w2Cash: 0, w2TotalValue: 0, seTax: 0, take1099: 0, equivalent1099: 0, shortfall: 0 };
  var w2Cash = r2(gross - 0.0765 * gross);
  var w2TotalValue = r2(gross + gross * benefitsPct / 100);
  var seTax = r2(0.1412955 * (gross - expenses));
  var take1099 = r2(gross - expenses - seTax);
  var equivalent1099 = r2(w2TotalValue / 0.8587045);
  var shortfall = r2(w2TotalValue - take1099);
  return {
    w2Cash: w2Cash,
    w2TotalValue: w2TotalValue,
    seTax: seTax,
    take1099: take1099,
    equivalent1099: equivalent1099,
    shortfall: shortfall,
  };
}

export const vsW2Post = {
  slug: '1099-vs-w2-calculator',
  path: '/diy/1099-vs-w2-calculator',
  title: '1099 vs W-2 Take-Home Calculator: Compare Pay the Right Way',
  h1: '1099 vs W-2 calculator: is a 1099 job worth more than a W-2 salary?',
  keyword: '1099 vs W-2 calculator',
  description: 'Free 1099 vs W-2 calculator: compare take-home pay after FICA and self-employment tax, see what 1099 gross matches your W-2 package, and find the gap.',
  toolName: '1099 vs W-2 Take-Home Calculator',
  featureList: 'W-2 take-home pay after FICA, W-2 total compensation value with benefits, 1099 take-home pay after self-employment tax, equivalent 1099 gross to match a W-2 package, shortfall between the two, worked example and comparison table',
  crumb: '1099 vs W-2 calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'On a 60000 dollar offer with 25 percent benefits and no expenses, the W-2 job is worth 75000 dollars in total pay while the same gross as a 1099 contractor leaves 51522 dollars after self-employment tax. That is a gap of 23478 dollars, so the 1099 gross would need to be about 87341 dollars to match the W-2 package. Enter your offer below and the calculator works out both sides for you.',
  intro: 'A $60,000 job offer is worth about $75,000 as a W-2 employee once you add 25% in benefits, but the same $60,000 as a 1099 contractor leaves only $51,522 after self-employment tax — a gap of $23,478. This calculator compares both sides of the same offer: your W-2 cash after FICA and the value of your benefits, against your 1099 take-home after self-employment tax and business expenses, and tells you the 1099 gross that would match the W-2 package. Income tax is left out of both sides, because it applies on top of either result in the same bracket.',
  calcFn: calc1099,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Annual gross pay ($)<br><input id="r-gross" type="number" min="0" value="60000" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">W-2 benefits (% of salary)<br><input id="r-benefits" type="number" min="0" max="100" value="25" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Annual business expenses — 1099 side ($)<br><input id="r-expenses" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calc1099UI()">Compare 1099 vs W-2</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calc1099UI(){'
    + 'var gross=rnum("r-gross",60000);var res=document.getElementById("diy-results");'
    + 'if(!gross||gross<=0){res.innerHTML="<p>Enter your annual gross pay to compare 1099 vs W-2.</p>";return;}'
    + 'var r=calc1099(gross,rnum("r-benefits",25),rnum("r-expenses",0),0,0);'
    + 'var html="<h3>Your comparison</h3><p style=\\"font-size:22px\\"><b>Matching 1099 gross: $"+r.equivalent1099.toLocaleString()+"</b></p><p>W-2 cash after FICA: <b>$"+r.w2Cash.toLocaleString()+"</b><br>W-2 total value (salary + benefits): <b>$"+r.w2TotalValue.toLocaleString()+"</b><br>Self-employment tax on the 1099 side: <b>$"+r.seTax.toLocaleString()+"</b><br>1099 take-home pay: <b>$"+r.take1099.toLocaleString()+"</b><br>Shortfall at the same gross: <b>$"+r.shortfall.toLocaleString()+"</b></p><p style=\\"font-size:14px\\">Income tax is not in these numbers — it applies on top of both sides. The 1099 gross above is what you would need to earn to match the W-2 package, before income tax.</p>";'
    + 'res.innerHTML=html;}'
    + 'calc1099UI();',
  formulaH2: 'How do you compare 1099 take-home pay with a W-2 salary?',
  formulaHtml: '<p>Six pieces of arithmetic, all from the same gross pay:</p><ul>'
    + '<li><b>W-2 cash after FICA.</b> Gross − 7.65% × gross. The employee pays 6.2% Social Security + 1.45% Medicare, and the employer pays the same again. $60,000 − $4,590 = $55,410. This is the cash that lands in your bank account, before income tax.</li>'
    + '<li><b>W-2 total value.</b> Gross + gross × benefits ÷ 100. Benefits — health insurance, retirement match, paid time off — cost the employer about 25% on top of salary, and that is the usual planning figure. $60,000 + $15,000 = $75,000. This is the number the 1099 side has to beat, not the salary alone.</li>'
    + '<li><b>Self-employment tax.</b> 15.3% × 92.35% × (gross − expenses). The IRS charges 15.3% self-employment tax (12.4% Social Security + 2.9% Medicare) on 92.35% of net earnings — that is 0.1412955 × (gross − expenses). $60,000 with no expenses: 0.1412955 × $60,000 = $8,477.73. Business expenses lower it, because the tax is charged on net earnings after expenses.</li>'
    + '<li><b>1099 take-home pay.</b> Gross − expenses − self-employment tax. $60,000 − $0 − $8,477.73 = $51,522.27. This is what the contractor keeps, before income tax — and out of it they still have to buy their own health insurance, retirement and paid time off.</li>'
    + '<li><b>Equivalent 1099 gross.</b> W-2 total value ÷ (1 − 0.1412955) = W-2 total value ÷ 0.8587045. $75,000 ÷ 0.8587045 = $87,340.87. This is the 1099 gross that leaves you with exactly the W-2 package after self-employment tax, at the same expenses.</li>'
    + '<li><b>Shortfall.</b> W-2 total value − 1099 take-home pay. $75,000 − $51,522.27 = $23,477.73. This is how far the same gross falls short of the W-2 package when you switch to 1099.</li></ul>'
    + '<p>Income tax is deliberately not in any of these numbers: it applies on top of both sides, in the same bracket, so it does not change which side wins. One thing to know — you can deduct half of your self-employment tax when working out your income tax, which lowers the income tax a little, but it is not counted here because income tax is excluded. The Social Security wage-base cap ($184,500 for 2026) is also ignored, so at very high pay the comparison is slightly conservative on both sides.</p>',
  exampleH2: 'What does a $60,000 offer look like as 1099 vs W-2?',
  workedExampleHtml: '<p>A $60,000 offer, 25% benefits, $0 business expenses:</p><ul>'
    + '<li>W-2 cash after FICA: $60,000 − 7.65% × $60,000 = $60,000 − $4,590 = <b>$55,410</b></li>'
    + '<li>W-2 total value: $60,000 + 25% × $60,000 = $60,000 + $15,000 = <b>$75,000</b></li>'
    + '<li>Self-employment tax: 0.1412955 × $60,000 = <b>$8,477.73</b></li>'
    + '<li>1099 take-home pay: $60,000 − $0 − $8,477.73 = <b>$51,522.27</b></li>'
    + '<li>Equivalent 1099 gross: $75,000 ÷ 0.8587045 = <b>$87,340.87</b></li>'
    + '<li>Shortfall: $75,000 − $51,522.27 = <b>$23,477.73</b></li></ul>'
    + '<p>At the same $60,000 gross, the W-2 package is worth $23,478 more than the 1099 take-home — because the employer pays half the payroll tax and adds $15,000 of benefits. To come out even as a 1099 contractor you would need to earn about $87,341, roughly 46% above the salary. That is why a 1099 offer that only matches the W-2 salary is not a match at all.</p>',
  coverageH2: 'How much 1099 pay do you need to match different W-2 salaries?',
  coverageColumns: [
    { key: 'label', head: 'W-2 salary' },
    { key: 'w2Cash', head: 'W-2 cash after FICA ($)' },
    { key: 'w2TotalValue', head: 'W-2 total value ($)' },
    { key: 'seTax', head: 'SE tax on 1099 side ($)' },
    { key: 'take1099', head: '1099 take-home ($)' },
    { key: 'equivalent1099', head: 'Matching 1099 gross ($)' },
    { key: 'shortfall', head: 'Shortfall ($)' },
  ],
  coverageRows: [
    { label: '$40,000 salary', input: { lengthFt: 40000, spacingFt: 25, heightFt: 0, style: 0, gates: 0 } },
    { label: '$60,000 salary', input: { lengthFt: 60000, spacingFt: 25, heightFt: 0, style: 0, gates: 0 } },
    { label: '$80,000 salary', input: { lengthFt: 80000, spacingFt: 25, heightFt: 0, style: 0, gates: 0 } },
    { label: '$100,000 salary', input: { lengthFt: 100000, spacingFt: 25, heightFt: 0, style: 0, gates: 0 } },
  ],
  coverageNote: 'All rows: 25% benefits, $0 business expenses. Change any of them in the calculator above for your exact comparison.',
  costH2: 'What does the gap between 1099 and W-2 pay mean in practice?',
  costHtml: '<p>The $23,478 gap on a $60,000 offer is not abstract — it is the cost of the things a W-2 job used to include. As a 1099 contractor you buy your own health insurance, usually at a higher price than an employer group plan, you fund your own retirement with no employer match, and every sick day or holiday is a day you are not paid. Those three alone can eat most of the gap before you have spent anything else.</p>'
    + '<p>That is why the matching 1099 gross is about $87,341 on a $60,000 salary: it covers the self-employment tax and replaces the $15,000 of benefits. If the 1099 offer is below that number, you are taking a pay cut even though the gross looks the same — or even higher. Run the calculator with your real benefits percentage and your real expenses before you accept, and price your own insurance and retirement into the decision, not just the headline rate.</p>'
    + '<p>Expenses help, but they do not close the gap by themselves. On $80,000 gross with $2,000 of business expenses, the self-employment tax falls to $11,021 and take-home rises to $66,979 — still $29,021 short of the $96,000 W-2 package at 20% benefits. Deductible expenses are worth claiming, but the gap is mostly benefits and payroll tax, and only a higher gross closes it.</p>',
  faqs: [
    { q: 'Is a 1099 job better than a W-2 job at the same pay?', a: 'It depends on the total package, not the headline pay. At the same gross, a W-2 job wins because the employer pays half your payroll tax and adds benefits worth about 25% of salary. A 1099 role only wins when the gross is high enough to cover self-employment tax, your insurance and retirement, and the paid time off you lose.' },
    { q: 'Do I pay income tax on top of these numbers?', a: 'Yes, on both sides. This calculator compares only payroll-style taxes: FICA for W-2 employees and self-employment tax for 1099 contractors. Federal and state income tax applies on top of either result, in the same bracket, so it does not change which side wins. The deductible half of self-employment tax lowers your income tax, but it is not counted here.' },
    { q: 'How much more should a 1099 rate be than a W-2 salary?', a: 'A common rule is 25 to 40% more, and this calculator shows why. On a $60,000 W-2 package worth $75,000 with benefits, the matching 1099 gross is about $87,341 — roughly 46% above the salary. The exact uplift depends on your benefits and expenses, so run your own numbers above instead of trusting a rule of thumb.' },
    { q: 'Can business expenses make 1099 work better?', a: 'Yes, because every dollar of deductible expenses lowers the income hit by self-employment tax. On $80,000 gross with $2,000 of expenses, the tax falls to $11,021 and take-home rises to $66,979. Keep receipts and track mileage, software, phone and home-office costs, since expenses you forget are tax you pay for no reason.' },
  ],
  sources: [
    { text: 'Self-employment tax — 15.3% (12.4% Social Security + 2.9% Medicare) on 92.35% of net earnings', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes', note: 'IRS — the rate and the 92.35% rule' },
    { text: 'Social Security and Medicare withholding rates — 6.2% + 1.45% for the employee, 7.65% total FICA', url: 'https://www.irs.gov/taxtopics/tc751', note: 'IRS Topic 751 — the employee FICA rates and the 2026 wage base' },
    { text: 'Topic 554, Self-Employment Tax — who pays it and how it is figured', url: 'https://www.irs.gov/taxtopics/tc554', note: 'IRS — self-employment tax basics' },
  ],
  related: [
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'turn your W-2 salary into the hourly rate that actually replaces it' },
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'what percentage of every 1099 payment to set aside for income tax' },
    { title: 'Freelance platform fee calculator', path: '/diy/freelance-platform-fee-calculator', note: 'what Upwork and Fiverr take from the fee — and what to charge to still keep your target' },
    { title: 'Project quote calculator', path: '/diy/project-quote-calculator', note: 'price a whole one-off job — hours times rate plus expenses, margin and contingency' },
    { title: 'Retainer rate calculator', path: '/diy/retainer-rate-calculator', note: 'price a monthly retainer from your hourly rate, hours and discount' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calc1099 positionally
  // (lengthFt=gross, spacingFt=benefitsPct, heightFt=expenses,
  // style=unused, gates=unused) and fails the deploy if any listed
  // value differs.
  tests: [
    { name: 'worked example — $60k, 25%, $0 expenses', input: { lengthFt: 60000, spacingFt: 25, heightFt: 0, style: 0, gates: 0 }, expected: { w2Cash: 55410, w2TotalValue: 75000, seTax: 8477.73, take1099: 51522.27, equivalent1099: 87340.87, shortfall: 23477.73 } },
    { name: '$80k, 20% benefits, $2,000 expenses', input: { lengthFt: 80000, spacingFt: 20, heightFt: 2000, style: 0, gates: 0 }, expected: { w2Cash: 73880, w2TotalValue: 96000, seTax: 11021.05, take1099: 66978.95, equivalent1099: 111796.32, shortfall: 29021.05 } },
    { name: 'coverage row $40k', input: { lengthFt: 40000, spacingFt: 25, heightFt: 0, style: 0, gates: 0 }, expected: { w2Cash: 36940, w2TotalValue: 50000, seTax: 5651.82, take1099: 34348.18, equivalent1099: 58227.25, shortfall: 15651.82 } },
    { name: 'coverage row $100k', input: { lengthFt: 100000, spacingFt: 25, heightFt: 0, style: 0, gates: 0 }, expected: { w2Cash: 92350, w2TotalValue: 125000, seTax: 14129.55, take1099: 85870.45, equivalent1099: 145568.12, shortfall: 39129.55 } },
    { name: 'zero gross', input: { lengthFt: 0, spacingFt: 25, heightFt: 0, style: 0, gates: 0 }, expected: { w2Cash: 0, w2TotalValue: 0, seTax: 0, take1099: 0, equivalent1099: 0, shortfall: 0 } },
    { name: 'negative gross', input: { lengthFt: -5000, spacingFt: 25, heightFt: 0, style: 0, gates: 0 }, expected: { w2Cash: 0, w2TotalValue: 0, seTax: 0, take1099: 0, equivalent1099: 0, shortfall: 0 } },
    { name: 'expenses clamp at gross — $50k, 10%, $60,000 expenses', input: { lengthFt: 50000, spacingFt: 10, heightFt: 60000, style: 0, gates: 0 }, expected: { w2Cash: 46175, w2TotalValue: 55000, seTax: 0, take1099: 0, equivalent1099: 64049.97, shortfall: 55000 } },
    { name: 'fractional rounding — $62,345, 22.5%, $1,234.56 expenses', input: { lengthFt: 62345, spacingFt: 22.5, heightFt: 1234.56, style: 0, gates: 0 }, expected: { w2Cash: 57575.61, w2TotalValue: 76372.63, seTax: 8634.63, take1099: 52475.81, equivalent1099: 88939.36, shortfall: 23896.82 } },
  ],
};

export function vsW2CalculatorPage(opts) {
  return diyToolPage(vsW2Post, opts);
}
