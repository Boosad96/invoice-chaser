// Hourly-to-Salary Converter — freelance hourly rate to annual salary.
// Live 2026-11-17. Built for the 2-day traffic challenge, following the
// DIY template pattern. This tool is the INVERSE of the Freelance Rate
// Calculator (src/diy/freelance-rate-calculator.js): that tool turns a
// W-2 salary into the hourly rate that replaces it; this one turns the
// hourly rate you charge into the annual revenue — and the employee
// salary — it really equals. Same billable-hours method, same figures.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  billableHours = hours/week x weeks/year x utilization/100. Default
//                40 x 48 x 60% = 1,152. Utilization is the share of
//                working time that is actually billable — meetings, admin,
//                sales and learning eat the rest.
//  annualRevenue = hourly rate x billableHours.
//  monthly       = annualRevenue / 12, nearest dollar.
//  weekly        = hourly rate x billable hours per week
//                = rate x hours/week x utilization/100, nearest dollar.
//                Per WORKING week: weekly x weeks/year = annual.
//  equivSalary   = annualRevenue / (1.25 + 0.153 x 0.9235 x 1.25).
//                The reverse of the rate calculator: $1 of salary costs
//                an employer $1.25 with 25% benefits, and the
//                self-employment tax allowance is 15.3% x 92.35% x 1.25
//                = 0.17662, so $1 of salary needs $1.42662 of revenue.
//                86400 / 1.426619375 = 60,562.9 -> $60,563.
//  Check case $75/hour, 40 hrs, 48 wks, 60% util: billable hours 1,152;
//  annual $86,400; monthly $7,200; weekly $1,800; equivalent salary
//  $60,563.

import { diyToolPage } from './template.js';

export function calcSalary(hourlyRate, hoursPerWeek, weeksPerYear, utilizationPct) {
  if (hourlyRate && typeof hourlyRate === 'object') {
    var o = hourlyRate;
    hourlyRate = o.hourlyRate != null ? o.hourlyRate : o.lengthFt;
    hoursPerWeek = o.hoursPerWeek != null ? o.hoursPerWeek : (o.widthFt != null ? o.widthFt : o.spacingFt);
    weeksPerYear = o.weeksPerYear != null ? o.weeksPerYear : (o.thicknessIn != null ? o.thicknessIn : o.heightFt);
    utilizationPct = o.utilizationPct != null ? o.utilizationPct : (o.bagLb != null ? o.bagLb : o.style);
  }
  var rate = Math.max(0, Number(hourlyRate) || 0);
  var hpw = Number(hoursPerWeek); hpw = isNaN(hpw) ? 40 : Math.min(168, Math.max(0, hpw));
  var wpy = Number(weeksPerYear); wpy = isNaN(wpy) ? 48 : Math.min(52, Math.max(0, wpy));
  var util = Number(utilizationPct); util = isNaN(util) ? 60 : Math.min(100, Math.max(0, util));
  if (rate <= 0 || hpw <= 0 || wpy <= 0 || util <= 0) return { hourlyRate: rate, billableHours: 0, annualRevenue: 0, monthly: 0, weekly: 0, equivSalary: 0 };
  var billableHours = Math.round(hpw * wpy * util / 100);
  var annualRevenue = Math.round(rate * billableHours);
  var monthly = Math.round(annualRevenue / 12);
  var weekly = Math.round(rate * hpw * util / 100);
  var equivSalary = Math.round(annualRevenue / (1.25 + 0.153 * 0.9235 * 1.25));
  return { hourlyRate: rate, billableHours: billableHours, annualRevenue: annualRevenue, monthly: monthly, weekly: weekly, equivSalary: equivSalary };
}

export const salaryPost = {
  slug: 'hourly-to-salary-converter',
  path: '/diy/hourly-to-salary-converter',
  title: 'Free Hourly to Salary Converter: Rate to Annual Pay',
  h1: 'Hourly to salary converter: what salary does your hourly rate really earn?',
  keyword: 'hourly to salary converter',
  description: 'Free hourly to salary converter: turn your freelance hourly rate into annual, monthly and weekly revenue, plus the employee salary it really equals.',
  toolName: 'Hourly-to-Salary Converter',
  featureList: 'Annual revenue from hourly rate and billable hours, monthly and weekly revenue, equivalent employee salary, billable hours from utilization',
  crumb: 'Hourly-to-salary converter',
  quickAnswer: 'At $75 an hour, 40 hours a week, 48 weeks a year and 60% billable time, you bill 1,152 hours and earn $86,400 a year — $7,200 a month and $1,800 a week. That gross revenue is roughly equal to a $60,563 employee salary once benefits and self-employment tax are counted. Try your own rate below.',
  intro: 'You know your hourly rate. What you do not know is what it adds up to — because you do not bill every hour you work. Meetings, admin, finding clients and unpaid time off eat a third or more of the working year, and the money left still has to cover the benefits and self-employment tax an employer used to pay. This converter is the inverse of the freelance rate calculator: that tool turns a salary into the rate you must charge, and this one turns the rate you charge into the salary it really equals.',
  calcFn: calcSalary,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Hourly rate ($)<br><input id="r-rate" type="number" min="0" value="75" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Billable hours per week<br><input id="r-hours" type="number" min="0" max="168" value="40" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Working weeks per year<br><input id="r-weeks" type="number" min="0" max="52" value="48" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Utilization (% billable)<br><input id="r-util" type="number" min="1" max="100" value="60" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcSalaryUI()">Convert my rate</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcSalaryUI(){'
    + 'var rate=rnum("r-rate",75);var res=document.getElementById("diy-results");'
    + 'if(!rate||rate<=0){res.innerHTML="<p>Enter your hourly rate to convert it to a salary.</p>";return;}'
    + 'var r=calcSalary(rate,rnum("r-hours",40),rnum("r-weeks",48),rnum("r-util",60));'
    + 'var html="<h3>Your hourly rate as a salary</h3><p style=\\"font-size:22px\\"><b>$"+r.annualRevenue.toLocaleString()+" a year</b></p><p>Monthly revenue: <b>$"+r.monthly.toLocaleString()+"</b><br>Weekly revenue: <b>$"+r.weekly.toLocaleString()+"</b><br>Billable hours a year: <b>"+r.billableHours.toLocaleString()+"</b></p><p>Equivalent employee salary: <b>$"+r.equivSalary.toLocaleString()+"</b> — the W-2 salary whose employer cost (salary + 25% benefits + self-employment tax allowance) equals your gross revenue.</p><p style=\\"font-size:14px\\">Gross revenue, before income tax and business costs — see the <a href=\\"/diy/tax-set-aside-calculator\\">tax set-aside calculator</a>. Charging too little? Work out the rate you should be on with the <a href=\\"/diy/freelance-rate-calculator\\">freelance rate calculator</a>.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcSalaryUI();',
  formulaH2: 'How do you turn an hourly rate into a salary?',
  formulaHtml: '<p>Four pieces of arithmetic, all from the rate you charge:</p><ul>'
    + '<li><b>Billable hours.</b> Hours per week × weeks per year × utilization — the share of working time that is actually billable. 40 × 48 × 60% = 1,152 hours. Meetings, admin, finding clients and holidays are not billable.</li>'
    + '<li><b>Annual gross revenue.</b> Hourly rate × billable hours. $75 × 1,152 = $86,400. This is gross revenue, before income tax and business costs — not take-home pay.</li>'
    + '<li><b>Monthly and weekly revenue.</b> Monthly is annual ÷ 12: $86,400 ÷ 12 = $7,200. Weekly is rate × billable hours per week: $75 × 24 = $1,800. Weekly is per working week, so $1,800 × 48 working weeks = $86,400.</li>'
    + '<li><b>Equivalent employee salary.</b> The reverse of the <a href="/diy/freelance-rate-calculator">freelance rate calculator</a>: $1 of salary costs an employer $1.25 with 25% benefits, plus the self-employment tax allowance of 0.153 × 0.9235 × 1.25 = $0.17662, so $1 of salary needs $1.42662 of freelance revenue. $86,400 ÷ 1.42662 ≈ $60,563.</li></ul>'
    + '<p>The naive figure — rate × 2,080 working hours — is the trap this converter exists to avoid. $75 × 2,080 = $156,000, but you never bill 2,080 hours. The honest figure is rate × the hours you actually bill.</p>',
  exampleH2: 'What does $75 an hour earn in a year?',
  workedExampleHtml: '<p>$75 an hour, 40 hours a week, 48 working weeks a year, 60% billable time:</p><ul>'
    + '<li>Billable hours: 40 × 48 × 60% = <b>1,152 hours</b></li>'
    + '<li>Annual gross revenue: $75 × 1,152 = <b>$86,400</b></li>'
    + '<li>Monthly revenue: $86,400 ÷ 12 = <b>$7,200</b></li>'
    + '<li>Weekly revenue: $75 × 24 billable hours = <b>$1,800</b></li>'
    + '<li>Equivalent employee salary: $86,400 ÷ 1.42662 ≈ <b>$60,563</b></li></ul>'
    + '<p>So $75 an hour at 60% utilization is an $86,400-a-year business, equal to about a $60,563 employee salary — not the $156,000 that $75 × 2,080 would suggest. The gap is the 928 hours a year you work but never bill.</p>',
  coverageH2: 'How much does each hourly rate earn a year?',
  coverageColumns: [
    { key: 'label', head: 'Hourly rate' },
    { key: 'billableHours', head: 'Billable hours' },
    { key: 'annualRevenue', head: 'Annual revenue' },
    { key: 'monthly', head: 'Monthly revenue' },
    { key: 'weekly', head: 'Weekly revenue' },
    { key: 'equivSalary', head: 'Equivalent salary' },
  ],
  coverageRows: [
    { label: '$50 an hour', input: { lengthFt: 50, spacingFt: 40, heightFt: 48, style: 60 } },
    { label: '$75 an hour', input: { lengthFt: 75, spacingFt: 40, heightFt: 48, style: 60 } },
    { label: '$100 an hour', input: { lengthFt: 100, spacingFt: 40, heightFt: 48, style: 60 } },
    { label: '$125 an hour', input: { lengthFt: 125, spacingFt: 40, heightFt: 48, style: 60 } },
    { label: '$150 an hour', input: { lengthFt: 150, spacingFt: 40, heightFt: 48, style: 60 } },
  ],
  coverageNote: 'All rows: 40 hours a week, 48 weeks a year, 60% billable time. Change any of them in the calculator above for your exact figures.',
  costH2: 'What does your hourly rate not cover?',
  costHtml: '<p>The $86,400 in the example is gross revenue, not take-home pay. Out of it comes income tax — use the tax set-aside calculator to work out what percentage of every payment to hold back — plus the business costs a salary used to hide: health insurance bought on your own, retirement with no employer match, software and tools, and unpaid sick days and holidays.</p>'
    + '<p>It also has to stretch across the gaps: the weeks with no work while you find the next client, and the hours spent selling, invoicing and chasing payments that nobody bills for. If the equivalent salary looks low next to the rate, that is the honest picture — the rate has to carry everything the salary split across an employer and a payslip.</p>'
    + '<p>If the number is not enough, do not just work more hours — the utilization ceiling is real. Work out what you should be charging with the <a href="/diy/freelance-rate-calculator">freelance rate calculator</a> instead: it starts from the salary you want and gives you the rate that actually replaces it.</p>',
  faqH2: 'What do freelancers ask about hourly rates and salary?',
  faqs: [
    { q: 'Why is my annual pay less than my hourly rate times 2,080?', a: 'A full-time year is 2,080 working hours, but you only bill a share of them — meetings, admin, finding clients and holidays are not billable. At 60% utilization you bill 1,152 hours, not 2,080. Multiply your rate by billable hours, not working hours, and the yearly total drops by 40% — that gap is the whole point of this converter.' },
    { q: 'What is a good utilization rate for a freelancer?', a: 'Most freelancers bill 50–70% of their working time — the rest goes to finding work, admin, invoicing and learning. This calculator defaults to 60%, a realistic middle for someone with steady clients. New freelancers often start near 40–50% while they build a pipeline, and even busy ones rarely sustain above 80% for long.' },
    { q: 'Is the equivalent salary the same as what I take home?', a: 'No. It is the W-2 salary whose total employer cost — salary, 25% benefits and the self-employment tax allowance — equals your gross revenue. Income tax is in neither number, and your revenue still has to cover business costs, unpaid time off and gaps between clients. Use the tax set-aside calculator to work out what to hold back.' },
    { q: 'Should I use this converter or the freelance rate calculator?', a: 'They answer opposite questions. This converter starts from the rate you already charge and works out what you earn in a year. The freelance rate calculator starts from the salary you want to replace and works out the rate to charge. Set your price with that one, then check what it earns here.' },
  ],
  sources: [
    { text: 'Self-employment tax — 15.3% (12.4% Social Security + 2.9% Medicare) on 92.35% of net earnings', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes', note: 'IRS — the rate and the 92.35% rule behind the equivalent-salary factor' },
    { text: 'Topic 554, Self-Employment Tax — who pays it and how it is figured', url: 'https://www.irs.gov/taxtopics/tc554', note: 'IRS — self-employment tax basics' },
    { text: 'Estimated taxes — freelancers pay tax quarterly, four times a year', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/estimated-taxes', note: 'IRS — quarterly estimated payments' },
  ],
  related: [
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'the companion tool — start from the salary you want to replace and work out the hourly rate you must charge' },
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'the other half of the maths — what percentage of every payment to set aside for income tax' },
    { title: 'Freelance platform fee calculator', path: '/diy/freelance-platform-fee-calculator', note: 'what Upwork and Fiverr take from every order, and what to charge to still keep your target' },
    { title: 'Project quote calculator', path: '/diy/project-quote-calculator', note: 'turn your rate into a fixed project price your client can say yes to' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'charge the right late fee when a client pays your invoice late' },
    { title: 'Invoice template', path: '/invoice-template', note: 'bill clients with a clean invoice once the rate is set' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcSalary positionally
  // (hourlyRate, hoursPerWeek, weeksPerYear, utilizationPct)
  // and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — $75, 40h, 48w, 60%', input: { lengthFt: 75, spacingFt: 40, heightFt: 48, style: 60 }, expected: { billableHours: 1152, annualRevenue: 86400, monthly: 7200, weekly: 1800, equivSalary: 60563 } },
    { name: '$50 rate', input: { lengthFt: 50, spacingFt: 40, heightFt: 48, style: 60 }, expected: { billableHours: 1152, annualRevenue: 57600, monthly: 4800, weekly: 1200, equivSalary: 40375 } },
    { name: '$100 rate', input: { lengthFt: 100, spacingFt: 40, heightFt: 48, style: 60 }, expected: { billableHours: 1152, annualRevenue: 115200, monthly: 9600, weekly: 2400, equivSalary: 80750 } },
    { name: '$75 at 80% utilization', input: { lengthFt: 75, spacingFt: 40, heightFt: 48, style: 80 }, expected: { billableHours: 1536, annualRevenue: 115200, monthly: 9600, weekly: 2400, equivSalary: 80750 } },
    { name: '$100, 30h, 50w, 70%', input: { lengthFt: 100, spacingFt: 30, heightFt: 50, style: 70 }, expected: { billableHours: 1050, annualRevenue: 105000, monthly: 8750, weekly: 2100, equivSalary: 73601 } },
    { name: 'zero rate', input: { lengthFt: 0, spacingFt: 40, heightFt: 48, style: 60 }, expected: { billableHours: 0, annualRevenue: 0, monthly: 0, weekly: 0, equivSalary: 0 } },
    { name: 'coverage row $125', input: { lengthFt: 125, spacingFt: 40, heightFt: 48, style: 60 }, expected: { billableHours: 1152, annualRevenue: 144000, monthly: 12000, weekly: 3000, equivSalary: 100938 } },
    { name: 'coverage row $150', input: { lengthFt: 150, spacingFt: 40, heightFt: 48, style: 60 }, expected: { billableHours: 1152, annualRevenue: 172800, monthly: 14400, weekly: 3600, equivSalary: 121126 } },
  ],
};

export function hourlyToSalaryConverterPage(opts) {
  return diyToolPage(salaryPost, opts);
}
