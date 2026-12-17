// Freelance Rate Calculator — W-2 salary to freelance hourly rate. Live 2026-11-17.
// Built for the 2-day traffic challenge, following the DIY template pattern.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  benefits    = salary x benefitsPct/100. Default 25% — the usual employer
//                cost of health insurance, retirement match and paid time
//                off on top of salary. Editable: 0-100%.
//  seAllowance = 15.3% x 92.35% x (salary + benefits). The IRS charges
//                self-employment tax (12.4% Social Security + 2.9% Medicare
//                = 15.3%) on 92.35% of net self-employment earnings. This is
//                an allowance for the tax, not the tax itself — income tax
//                is separate and varies by state and bracket.
//  annualNeed  = salary + benefits + seAllowance + business costs.
//  billableHours = hours/week x weeks/year x utilization/100. Default
//                40 x 48 x 60% = 1,152. Utilization is the share of working
//                time that is actually billable — meetings, admin, sales and
//                learning eat the rest.
//  hourly      = annualNeed / billableHours (2 dp).
//  dayRate     = annualNeed / billableHours x 8, nearest dollar.
//  monthly     = annualNeed / 12, nearest dollar.
//  Check case $60,000 salary, 25% benefits, 40 hrs, 48 wks, 60% util,
//  $0 costs: benefits $15,000; base $75,000; SE allowance
//  0.153 x 0.9235 x 75000 = $10,597.16 -> $10,597; annual need $85,597;
//  billable hours 1,152; hourly $74.30; day rate $594; monthly $7,133.

import { diyToolPage } from './template.js';

export function calcRate(salary, benefitsPct, hoursPerWeek, weeksPerYear, utilizationPct, businessCosts) {
  if (salary && typeof salary === 'object') {
    var o = salary;
    salary = o.salary != null ? o.salary : o.lengthFt;
    benefitsPct = o.benefitsPct != null ? o.benefitsPct : (o.widthFt != null ? o.widthFt : o.spacingFt);
    hoursPerWeek = o.hoursPerWeek != null ? o.hoursPerWeek : (o.thicknessIn != null ? o.thicknessIn : o.heightFt);
    weeksPerYear = o.weeksPerYear != null ? o.weeksPerYear : (o.bagLb != null ? o.bagLb : o.style);
    utilizationPct = o.utilizationPct != null ? o.utilizationPct : (o.wastePct != null ? o.wastePct : o.gates);
    businessCosts = o.businessCosts != null ? o.businessCosts : 0;
  }
  var sal = Math.max(0, Number(salary) || 0);
  var bp = Number(benefitsPct); bp = isNaN(bp) ? 25 : Math.min(100, Math.max(0, bp));
  var hpw = Number(hoursPerWeek); hpw = isNaN(hpw) ? 40 : Math.min(168, Math.max(0, hpw));
  var wpy = Number(weeksPerYear); wpy = isNaN(wpy) ? 48 : Math.min(52, Math.max(0, wpy));
  var util = Number(utilizationPct); util = isNaN(util) ? 60 : Math.min(100, Math.max(0, util));
  var costs = Math.max(0, Number(businessCosts) || 0);
  if (sal <= 0 || hpw <= 0 || wpy <= 0 || util <= 0) return { salary: sal, benefits: 0, seAllowance: 0, annualNeed: 0, billableHours: 0, hourly: 0, dayRate: 0, monthly: 0 };
  var benefits = Math.round(sal * bp / 100);
  var base = sal + benefits;
  var seAllowance = Math.round(0.153 * 0.9235 * base);
  var annualNeed = base + seAllowance + Math.round(costs);
  var billableHours = Math.round(hpw * wpy * util / 100);
  if (billableHours <= 0) return { salary: sal, benefits: benefits, seAllowance: seAllowance, annualNeed: annualNeed, billableHours: 0, hourly: 0, dayRate: 0, monthly: 0 };
  var hourly = Math.round(annualNeed / billableHours * 100) / 100;
  var dayRate = Math.round(annualNeed / billableHours * 8);
  var monthly = Math.round(annualNeed / 12);
  return { salary: sal, benefits: benefits, seAllowance: seAllowance, annualNeed: annualNeed, billableHours: billableHours, hourly: hourly, dayRate: dayRate, monthly: monthly };
}

export const ratePost = {
  slug: 'freelance-rate-calculator',
  path: '/diy/freelance-rate-calculator',
  title: 'Free Freelance Rate Calculator: W-2 Salary to Hourly Rate',
  h1: 'Freelance rate calculator: what hourly rate should you charge to match your W-2 salary?',
  keyword: 'freelance rate calculator',
  description: 'Free freelance rate calculator: turn your W-2 salary into an hourly rate with benefits, self-employment tax and billable hours, plus day rate and monthly goal.',
  toolName: 'Freelance Rate Calculator',
  featureList: 'Hourly rate from W-2 salary, benefits and self-employment tax allowance, billable hours from utilization, day rate, monthly income target',
  crumb: 'Freelance rate calculator',
  quickAnswer: 'A $60,000 salary with 25% benefits needs $85,597 a year as a freelancer once you add the self-employment tax allowance. At 40 hours a week, 48 weeks a year and 60% billable time — 1,152 billable hours — that is about $74 an hour, $594 a day and $7,133 a month. Try your salary below.',
  intro: 'Your salary is not your rate. A $60,000 W-2 job quietly pays about $15,000 in benefits — health insurance, retirement match, paid time off — and as a freelancer you pay the full 15.3% self-employment tax your employer used to split with you, on top of income tax. This calculator turns your salary into the hourly rate that actually replaces it, using your billable hours, not your working hours.',
  calcFn: calcRate,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Current annual salary ($)<br><input id="r-salary" type="number" min="0" value="60000" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Benefits (% of salary)<br><input id="r-benefits" type="number" min="0" max="100" value="25" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Billable hours per week<br><input id="r-hours" type="number" min="0" max="168" value="40" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Working weeks per year<br><input id="r-weeks" type="number" min="0" max="52" value="48" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Utilization (% billable)<br><input id="r-util" type="number" min="1" max="100" value="60" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Extra business costs ($/year)<br><input id="r-costs" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcRateUI()">Calculate my rate</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcRateUI(){'
    + 'var sal=rnum("r-salary",60000);var res=document.getElementById("diy-results");'
    + 'if(!sal||sal<=0){res.innerHTML="<p>Enter your current annual salary to calculate your rate.</p>";return;}'
    + 'var r=calcRate(sal,rnum("r-benefits",25),rnum("r-hours",40),rnum("r-weeks",48),rnum("r-util",60),rnum("r-costs",0));'
    + 'var html="<h3>Your freelance rate</h3><p style=\\"font-size:22px\\"><b>$"+r.hourly.toFixed(2)+" per hour</b></p><p>Day rate (8 hours): <b>$"+r.dayRate.toLocaleString()+"</b><br>Monthly target: <b>$"+r.monthly.toLocaleString()+"</b><br>Annual need: <b>$"+r.annualNeed.toLocaleString()+"</b></p><p>How the annual need is built:<br>Salary: $"+r.salary.toLocaleString()+"<br>Benefits: $"+r.benefits.toLocaleString()+"<br>Self-employment tax allowance: $"+r.seAllowance.toLocaleString()+"<br>Billable hours a year: <b>"+r.billableHours.toLocaleString()+"</b></p><p style=\\"font-size:14px\\">This covers benefits and self-employment tax. Set aside for income tax separately — see the <a href=\\"/diy/tax-set-aside-calculator\\">tax set-aside calculator</a>.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcRateUI();',
  formulaH2: 'How do you turn a salary into a freelance hourly rate?',
  formulaHtml: '<p>Five pieces of arithmetic, all from your current job:</p><ul>'
    + '<li><b>Benefits.</b> Your employer pays about 25% on top of your salary — health insurance, retirement match, paid time off. $60,000 × 25% = $15,000. Change the percentage if you know your real benefits cost.</li>'
    + '<li><b>Self-employment tax allowance.</b> The IRS charges 15.3% self-employment tax (12.4% Social Security + 2.9% Medicare) on 92.35% of net self-employment earnings. 0.153 × 0.9235 × $75,000 = $10,597. This is an allowance for the tax, not the tax itself.</li>'
    + '<li><b>Annual need.</b> Salary + benefits + self-employment tax allowance + any extra business costs. $60,000 + $15,000 + $10,597 = $85,597.</li>'
    + '<li><b>Billable hours.</b> Hours per week × weeks per year × utilization — the share of working time that is actually billable. 40 × 48 × 60% = 1,152 hours. Meetings, admin, finding clients and holidays are not billable.</li>'
    + '<li><b>Hourly rate.</b> Annual need ÷ billable hours. $85,597 ÷ 1,152 = $74.30 an hour. Day rate is hourly × 8; monthly target is annual need ÷ 12.</li></ul>'
    + '<p>Income tax is deliberately not in this number: it varies by state, filing status and bracket, so no single figure fits everyone. Work it out separately with the <a href="/diy/tax-set-aside-calculator">tax set-aside calculator</a> and add it to the rate if you want an after-tax target.</p>',
  exampleH2: 'What hourly rate replaces a $60,000 salary?',
  workedExampleHtml: '<p>A $60,000 W-2 salary, 25% benefits, 40 hours a week, 48 working weeks a year, 60% billable time, no extra business costs:</p><ul>'
    + '<li>Benefits: $60,000 × 25% = <b>$15,000</b></li>'
    + '<li>Self-employment tax allowance: 0.153 × 0.9235 × $75,000 = <b>$10,597</b></li>'
    + '<li>Annual need: $60,000 + $15,000 + $10,597 = <b>$85,597</b></li>'
    + '<li>Billable hours: 40 × 48 × 60% = <b>1,152 hours</b></li>'
    + '<li>Hourly rate: $85,597 ÷ 1,152 = <b>$74.30 an hour</b></li>'
    + '<li>Day rate: $74.30 × 8 = <b>$594</b> — monthly target: $85,597 ÷ 12 = <b>$7,133</b></li></ul>'
    + '<p>That is the rate that replaces the salary. Charge $28.85 an hour — the salary divided by 2,080 working hours — and you would earn about $33,000 a year from 1,152 billable hours, before tax. The gap is benefits, self-employment tax and the hours you work but never bill.</p>',
  coverageH2: 'What hourly rate should I charge at my salary?',
  coverageColumns: [
    { key: 'label', head: 'W-2 salary' },
    { key: 'annualNeed', head: 'Annual need' },
    { key: 'billableHours', head: 'Billable hours' },
    { key: 'hourly', head: 'Hourly rate' },
    { key: 'dayRate', head: 'Day rate' },
    { key: 'monthly', head: 'Monthly target' },
  ],
  coverageRows: [
    { label: '$40,000 salary', input: { lengthFt: 40000, spacingFt: 25, heightFt: 40, style: 48, gates: 60, businessCosts: 0 } },
    { label: '$60,000 salary', input: { lengthFt: 60000, spacingFt: 25, heightFt: 40, style: 48, gates: 60, businessCosts: 0 } },
    { label: '$80,000 salary', input: { lengthFt: 80000, spacingFt: 25, heightFt: 40, style: 48, gates: 60, businessCosts: 0 } },
    { label: '$100,000 salary', input: { lengthFt: 100000, spacingFt: 25, heightFt: 40, style: 48, gates: 60, businessCosts: 0 } },
    { label: '$120,000 salary', input: { lengthFt: 120000, spacingFt: 25, heightFt: 40, style: 48, gates: 60, businessCosts: 0 } },
  ],
  coverageNote: 'All rows: 25% benefits, 40 hours a week, 48 weeks a year, 60% billable time, $0 extra business costs. Change any of them in the calculator above for your exact rate.',
  costH2: 'What does going freelance really cost?',
  costHtml: '<p>The $85,597 in the example is the cost of replacing a $60,000 salary — not the cost of running the business. On top of it, budget for the things a salary used to hide: health insurance bought on your own (often more than the employer group rate), retirement contributions with no employer match, unpaid sick days and holidays, and the software and tools you now pay for yourself.</p>'
    + '<p>What the calculator does not cover: income tax (varies by state and bracket — use the tax set-aside calculator), the months with no work while you build a client list, and the time you spend selling, invoicing and chasing payments. The rate it gives you is a floor, not a ceiling: it is the minimum that keeps you whole, before profit.</p>'
    + '<p>If the rate looks high, it is not the calculator being generous — it is the salary being incomplete. A $60,000 salary is really a $75,000 cost to the employer, and the freelancer pays the tax the employer used to split. That is why the honest rate for a $60,000 job is $74.30 an hour, not $28.85.</p>',
  faqs: [
    { q: 'Why is my freelance rate higher than my salary divided by 2,080?', a: 'A salary covers 2,080 working hours, but you only bill a fraction of them — meetings, admin, finding clients and unpaid time off all eat into it. Your employer also pays about 25% on top of your salary in benefits, and you pay the full 15.3% self-employment tax yourself. Divide by billable hours, not working hours, and the rate jumps.' },
    { q: 'What is a good utilization rate for a freelancer?', a: 'Most freelancers bill 50–70% of their working time — the rest goes to finding work, admin, invoicing and learning. This calculator defaults to 60%, a realistic middle for someone with steady clients. New freelancers often start near 40–50% while they build a pipeline, and even busy ones rarely sustain above 80% for long.' },
    { q: 'Does this calculator include income tax?', a: 'No — it covers the costs that replace your salary: benefits, the self-employment tax allowance and your business costs. Income tax is separate and varies by state, filing status and bracket, so no single number fits everyone. Use the tax set-aside calculator on this site to work out what percentage of every payment to hold back for income tax.' },
    { q: 'Should I charge a day rate instead of an hourly rate?', a: 'A day rate is just your hourly rate times eight, so the maths is the same — the choice is about how clients buy. Day rates suit project work where the hours are fuzzy, because they stop clients watching the clock and stop you undercharging for fast work. Hourly rates suit open-ended support and retainers, where the scope is unknown.' },
  ],
  sources: [
    { text: 'Self-employment tax — 15.3% (12.4% Social Security + 2.9% Medicare) on 92.35% of net earnings', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes', note: 'IRS — the rate and the 92.35% rule' },
    { text: 'Topic 554, Self-Employment Tax — who pays it and how it is figured', url: 'https://www.irs.gov/taxtopics/tc554', note: 'IRS — self-employment tax basics' },
    { text: 'Estimated taxes — freelancers pay tax quarterly, four times a year', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/estimated-taxes', note: 'IRS — quarterly estimated payments' },
  ],
  related: [
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'the other half of the maths — what percentage of every payment to set aside for income tax' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'charge the right late fee when a client pays your invoice late' },
    { title: 'Invoice template', path: '/invoice-template', note: 'bill clients with a clean invoice once the rate is set' },
    { title: 'Reminder email generator', path: '/reminder-email-generator', note: 'chase late payments with the day 7/14/30 reminder sequence' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list of live calculators' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcRate positionally
  // (salary, benefitsPct, hoursPerWeek, weeksPerYear, utilizationPct)
  // and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — $60k, 25%, 40h, 48w, 60%', input: { lengthFt: 60000, spacingFt: 25, heightFt: 40, style: 48, gates: 60 }, expected: { benefits: 15000, seAllowance: 10597, annualNeed: 85597, billableHours: 1152, hourly: 74.3, dayRate: 594, monthly: 7133 } },
    { name: '$40k salary', input: { lengthFt: 40000, spacingFt: 25, heightFt: 40, style: 48, gates: 60 }, expected: { benefits: 10000, seAllowance: 7065, annualNeed: 57065, billableHours: 1152, hourly: 49.54, dayRate: 396, monthly: 4755 } },
    { name: '$100k salary', input: { lengthFt: 100000, spacingFt: 25, heightFt: 40, style: 48, gates: 60 }, expected: { benefits: 25000, seAllowance: 17662, annualNeed: 142662, billableHours: 1152, hourly: 123.84, dayRate: 991, monthly: 11889 } },
    { name: '$80k at 80% utilization', input: { lengthFt: 80000, spacingFt: 25, heightFt: 40, style: 48, gates: 80 }, expected: { benefits: 20000, seAllowance: 14130, annualNeed: 114130, billableHours: 1536, hourly: 74.3, dayRate: 594, monthly: 9511 } },
    { name: 'zero salary', input: { lengthFt: 0, spacingFt: 25, heightFt: 40, style: 48, gates: 60 }, expected: { annualNeed: 0, billableHours: 0, hourly: 0, dayRate: 0, monthly: 0 } },
    { name: 'coverage row $80k', input: { lengthFt: 80000, spacingFt: 25, heightFt: 40, style: 48, gates: 60 }, expected: { annualNeed: 114130, billableHours: 1152, hourly: 99.07, dayRate: 793, monthly: 9511 } },
    { name: 'coverage row $120k', input: { lengthFt: 120000, spacingFt: 25, heightFt: 40, style: 48, gates: 60 }, expected: { annualNeed: 171194, billableHours: 1152, hourly: 148.61, dayRate: 1189, monthly: 14266 } },
  ],
};

export function freelanceRateCalculatorPage(opts) {
  return diyToolPage(ratePost, opts);
}
