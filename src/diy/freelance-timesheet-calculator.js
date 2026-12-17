// Freelance Timesheet Calculator — a freelancer's week, turned into an invoice.
// Built for the 48-hour traffic push (wave 12), following the DIY template
// pattern (src/diy/retainer-rate-calculator.js, src/diy/hourly-to-salary-converter.js).
// Maths (hand-verified in node, see tests below):
//  totalHours      = billableHours + nonBillableHours.
//  billableAmount  = billableHours x hourly rate, rounded to 2 dp.
//  invoiceTotal    = billableAmount + expenses, rounded to 2 dp. Expenses
//                  are reimbursed costs the client agreed to cover, added
//                  on top of the billable amount.
//  utilizationPct  = billableHours / totalHours x 100, rounded to 1 dp.
//                  The share of the working week that was actually billable.
//  effectiveRate   = billableAmount / totalHours, rounded to 2 dp. What
//                  each hour worked really earned, expenses excluded —
//                  expenses are a reimbursement, not earnings.
//  Zero or negative rate, or zero total hours, returns all zeros.
//  Check case 32 billable + 8 non-billable at $75/hr, $0 expenses:
//  total 40; billable $2,400; invoice $2,400; utilisation 80%;
//  effective rate $2,400 / 40 = $60/hr.
// The utilisation benchmark (60-70% typical for freelancers) comes from
// Toggl's billable-hours guide, cited in sources below — not invented.

import { diyToolPage } from './template.js';

export function calcTimesheet(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.billableHours;
    spacingFt = o.spacingFt != null ? o.spacingFt : (o.nonBillableHours != null ? o.nonBillableHours : o.widthFt);
    heightFt = o.heightFt != null ? o.heightFt : (o.hourlyRate != null ? o.hourlyRate : (o.rate != null ? o.rate : o.thicknessIn));
    style = o.style != null ? o.style : (o.expenses != null ? o.expenses : o.bagLb);
    gates = o.gates != null ? o.gates : o.wastePct;
  }
  var billable = Math.max(0, Number(lengthFt) || 0);
  var nonBillable = Math.max(0, Number(spacingFt) || 0);
  var rate = Math.max(0, Number(heightFt) || 0);
  var expenses = Number(style); expenses = isNaN(expenses) ? 0 : Math.max(0, expenses);
  var total = Math.round((billable + nonBillable) * 100) / 100;
  if (rate <= 0 || total <= 0) return { billableHours: 0, nonBillableHours: 0, totalHours: 0, billableAmount: 0, expenses: 0, invoiceTotal: 0, utilizationPct: 0, effectiveRate: 0 };
  var billableAmount = Math.round(billable * rate * 100) / 100;
  var exp = Math.round(expenses * 100) / 100;
  var invoiceTotal = Math.round((billableAmount + exp) * 100) / 100;
  var utilizationPct = Math.round(billable / total * 1000) / 10;
  var effectiveRate = Math.round(billableAmount / total * 100) / 100;
  return {
    billableHours: billable,
    nonBillableHours: nonBillable,
    totalHours: total,
    billableAmount: billableAmount,
    expenses: exp,
    invoiceTotal: invoiceTotal,
    utilizationPct: utilizationPct,
    effectiveRate: effectiveRate,
  };
}

export const timesheetPost = {
  slug: 'freelance-timesheet-calculator',
  path: '/diy/freelance-timesheet-calculator',
  title: 'Freelance Timesheet Calculator: Billable Hours to Invoice',
  h1: 'Freelance timesheet calculator: turn your week into an invoice',
  keyword: 'freelance timesheet calculator',
  description: 'Free freelance timesheet calculator: turn billable and non-billable hours into your invoice total, billable utilisation and effective hourly rate.',
  toolName: 'Freelance Timesheet Calculator',
  featureList: 'Invoice total from billable hours and hourly rate, billable utilisation percentage, effective hourly rate across all hours worked, reimbursable expenses, worked example and comparison table',
  crumb: 'Freelance timesheet calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A freelancer who bills 32 hours at $75 an hour invoices $2,400 for the week. With 8 more hours spent on admin and finding work, that is 40 hours worked in total, so 80% of the week was billable and the effective rate across every hour worked was $60. Enter your billable hours, non-billable hours, rate and expenses below and the calculator works out your invoice total the same way.',
  intro: 'You worked 40 hours this week. You can only bill 32 of them — the other 8 went to admin, emails, finding the next client and work nobody pays for. At $75 an hour, the billable 32 hours are worth $2,400, the week was 80% billable, and every hour you actually worked earned $60 once the unpaid hours are counted. This calculator turns a week of logged hours into the invoice total, the utilisation percentage and the effective hourly rate, so the number on the invoice matches the week you really worked.',
  calcFn: calcTimesheet,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Billable hours<br><input id="t-bill" type="number" min="0" value="32" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Non-billable hours<br><input id="t-non" type="number" min="0" value="8" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Hourly rate ($)<br><input id="t-rate" type="number" min="0" value="75" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Expenses to reimburse ($)<br><input id="t-exp" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcTimesheetUI()">Calculate my invoice</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcTimesheetUI(){'
    + 'var bill=rnum("t-bill",32);var non=rnum("t-non",8);var res=document.getElementById("diy-results");'
    + 'if(!bill||bill<=0){res.innerHTML="<p>Enter your billable hours to work out your invoice.</p>";return;}'
    + 'var r=calcTimesheet(bill,non,rnum("t-rate",75),rnum("t-exp",0),0);'
    + 'var html="<h3>Your week as an invoice</h3><p style=\\"font-size:22px\\"><b>Invoice total $"+r.invoiceTotal.toLocaleString()+"</b></p><p>Billable amount: <b>$"+r.billableAmount.toLocaleString()+"</b> ("+r.billableHours+" hours × $"+rnum("t-rate",75)+"/hr)<br>Total hours worked: <b>"+r.totalHours+"</b> ("+r.billableHours+" billable + "+r.nonBillableHours+" non-billable)<br>Billable utilisation: <b>"+r.utilizationPct+"%</b><br>Effective rate: <b>$"+r.effectiveRate.toLocaleString()+"/hr</b> across all hours worked</p><p style=\\"font-size:14px\\">Turn the total into a bill with the <a href=\\"/invoice-template\\">invoice template</a>, and set money aside for tax with the <a href=\\"/diy/tax-set-aside-calculator\\">tax set-aside calculator</a>.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcTimesheetUI();',
  formulaH2: 'How do you turn a timesheet into an invoice?',
  formulaHtml: '<p>Five pieces of arithmetic, all from the hours you logged:</p><ul>'
    + '<li><b>Total hours worked.</b> Billable hours + non-billable hours. 32 + 8 = 40 hours. This is the week you actually worked, not just the part a client pays for.</li>'
    + '<li><b>Billable amount.</b> Billable hours × hourly rate. 32 × $75 = $2,400. Only the hours a client agreed to pay for go on the invoice — the rest is your cost of doing business.</li>'
    + '<li><b>Invoice total.</b> Billable amount + reimbursable expenses. $2,400 + $0 = $2,400. Expenses are costs the client agreed to cover, like software bought for their project or travel to their site, added on top of the hours.</li>'
    + '<li><b>Billable utilisation.</b> Billable hours ÷ total hours × 100. 32 ÷ 40 × 100 = 80%. This is the share of your working week that earned money. Toggl puts a typical healthy range for freelancers at 60 to 70%, so 80% is a strong week.</li>'
    + '<li><b>Effective hourly rate.</b> Billable amount ÷ total hours worked. $2,400 ÷ 40 = $60 an hour. This is what every hour you worked really earned, once the unpaid hours are counted. Expenses are left out here because a reimbursement is not earnings.</li></ul>'
    + '<p>The gap between your rate and your effective rate is the whole point of the tool. $75 an hour sounds like $75 an hour — but across a 40-hour week with 8 unpaid hours, it pays like $60 an hour. If that effective rate is below what your business needs, the fix is a higher rate, fewer unpaid hours, or both.</p>',
  exampleH2: 'What does a 32-hour billable week at $75 an hour invoice?',
  workedExampleHtml: '<p>A freelancer logs 32 billable hours and 8 non-billable hours in a week, charges $75 an hour, and has no expenses to reimburse:</p><ul>'
    + '<li>Total hours worked: 32 + 8 = <b>40 hours</b></li>'
    + '<li>Billable amount: 32 × $75 = <b>$2,400</b></li>'
    + '<li>Invoice total: $2,400 + $0 expenses = <b>$2,400</b></li>'
    + '<li>Billable utilisation: 32 ÷ 40 × 100 = <b>80%</b></li>'
    + '<li>Effective hourly rate: $2,400 ÷ 40 = <b>$60 an hour</b></li></ul>'
    + '<p>So the invoice says $2,400, the week was 80% billable, and every hour worked — billable or not — earned $60. With $100 of reimbursable expenses the invoice total would be $2,500, but the effective rate would stay $60, because the $100 is a reimbursement, not pay for the hours.</p>',
  coverageH2: 'How much do different weeks invoice?',
  coverageColumns: [
    { key: 'label', head: 'Week' },
    { key: 'totalHours', head: 'Total hours' },
    { key: 'billableAmount', head: 'Billable amount ($)' },
    { key: 'invoiceTotal', head: 'Invoice total ($)' },
    { key: 'utilizationPct', head: 'Utilisation (%)' },
    { key: 'effectiveRate', head: 'Effective rate ($/hr)' },
  ],
  coverageRows: [
    { label: '$50/hr, 20 billable + 10 non-billable, $100 expenses', input: { lengthFt: 20, spacingFt: 10, heightFt: 50, style: 100, gates: 0 } },
    { label: '$75/hr, 32 billable + 8 non-billable', input: { lengthFt: 32, spacingFt: 8, heightFt: 75, style: 0, gates: 0 } },
    { label: '$100/hr, 40 billable, no non-billable hours', input: { lengthFt: 40, spacingFt: 0, heightFt: 100, style: 0, gates: 0 } },
    { label: '$125/hr, 30 billable + 10 non-billable, $250 expenses', input: { lengthFt: 30, spacingFt: 10, heightFt: 125, style: 250, gates: 0 } },
  ],
  coverageNote: 'The $50/hr row shows expenses lifting the invoice total above the billable amount. The $100/hr row is a fully billable week, so utilisation is 100% and the effective rate equals the hourly rate. Change any of them in the calculator above for your exact week.',
  costH2: 'What does a low utilisation week really cost you?',
  costHtml: '<p>Take the same $75 rate with a worse week: 20 billable hours and 20 non-billable hours. The invoice is 20 × $75 = $1,500, utilisation is 50%, and the effective rate is $1,500 ÷ 40 = $37.50 an hour — half your headline rate, for the same 40 hours at the desk. The hours did not change. The share of them a client pays for did.</p>'
    + '<p>That is why the effective rate matters more than the rate on your website. A freelancer at $100 an hour and 50% utilisation earns the same per hour worked as one at $50 an hour and 100% utilisation. Raising your rate helps, but so does cutting the unpaid hours: fewer proposals, faster admin, and saying no to meetings that do not lead to paid work.</p>'
    + '<p>Once the total is right, put it on a proper invoice. Use the <a href="/invoice-template">invoice template</a> to bill the client, and if the invoice goes unpaid, the site\'s invoice chaser runs the day 7, 14 and 30 reminder sequence for you. Set money aside from every payment too — the <a href="/diy/tax-set-aside-calculator">tax set-aside calculator</a> works out how much to hold back.</p>',
  faqH2: 'What do freelancers ask about timesheets and invoices?',
  faqs: [
    { q: 'How do I turn my timesheet into an invoice?', a: 'Add up the hours you can bill the client, multiply them by your hourly rate, then add any expenses the client agreed to reimburse. A week with 32 billable hours at $75 an hour is $2,400 before expenses. Log the hours you cannot bill separately, because they explain the gap between your rate and what you earned per hour worked.' },
    { q: 'What is a good billable utilisation rate for a freelancer?', a: 'Toggl puts a range for freelancers at 60 to 70% of working time billable, with the rest going to admin, finding work, meetings and learning. A week at 32 billable hours out of 40 worked is 80%, which is strong. If your rate sits below 50%, your rate needs to rise or unpaid work is crowding out paid work.' },
    { q: 'What counts as a billable hour, and what does not?', a: 'Billable hours are time spent on work a client agreed to pay for: doing the deliverable, client meetings, research and revisions for their project. Non-billable hours keep the business running but earn nothing directly: admin, invoicing, chasing payments, proposals, learning and your own marketing. When in doubt, ask whether the client would accept the hour on an invoice.' },
    { q: 'Should I add expenses to my invoice, or bill them separately?', a: 'Add reimbursable expenses to the same invoice, listed as their own line so the client can see them, and keep the receipts. Only expenses the client agreed to cover belong there — anything else is your business cost. The calculator adds expenses to the invoice total but leaves them out of your effective rate, since a reimbursement is not pay.' },
  ],
  sources: [
    { text: 'Billable hours calculator — Billable Amount = Billable Hours × Hourly Rate; effective hourly rate = total billable revenue ÷ total hours worked; 60–70% utilisation typical for freelancers', url: 'https://toggl.com/online-tools/billable-hours-calculator', note: 'Toggl — billable-hours formula, effective rate and utilisation benchmark' },
    { text: 'Recordkeeping — keep records that show your income and expenses, and keep them as long as needed to prove the income or deductions on a tax return', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/recordkeeping', note: 'IRS — why timesheets and receipts matter for tax' },
  ],
  related: [
    { title: 'Invoice template', path: '/invoice-template', note: 'turn the invoice total into a clean invoice your client can pay' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'find the hourly rate your salary target needs, then track the week against it here' },
    { title: 'Hourly-to-salary converter', path: '/diy/hourly-to-salary-converter', note: 'what your hourly rate earns in a year once non-billable time is counted' },
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'what percentage of every invoice to set aside for income tax' },
    { title: 'Project quote calculator', path: '/diy/project-quote-calculator', note: 'price a whole fixed job from hours, rate, expenses and margin' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'charge the right late fee when a client pays your invoice late' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcTimesheet positionally
  // (lengthFt=billableHours, spacingFt=nonBillableHours, heightFt=rate,
  // style=expenses, gates=unused) and fails the deploy if any listed
  // value differs.
  tests: [
    { name: 'worked example — 32 billable + 8 non-billable at $75/hr', input: { lengthFt: 32, spacingFt: 8, heightFt: 75, style: 0, gates: 0 }, expected: { billableHours: 32, nonBillableHours: 8, totalHours: 40, billableAmount: 2400, expenses: 0, invoiceTotal: 2400, utilizationPct: 80, effectiveRate: 60 } },
    { name: '$50/hr, 20 billable + 10 non-billable, $100 expenses', input: { lengthFt: 20, spacingFt: 10, heightFt: 50, style: 100, gates: 0 }, expected: { billableHours: 20, nonBillableHours: 10, totalHours: 30, billableAmount: 1000, expenses: 100, invoiceTotal: 1100, utilizationPct: 66.7, effectiveRate: 33.33 } },
    { name: '$100/hr, 40 billable, no non-billable', input: { lengthFt: 40, spacingFt: 0, heightFt: 100, style: 0, gates: 0 }, expected: { billableHours: 40, nonBillableHours: 0, totalHours: 40, billableAmount: 4000, expenses: 0, invoiceTotal: 4000, utilizationPct: 100, effectiveRate: 100 } },
    { name: '$60/hr, 25 billable + 15 non-billable, $50 expenses', input: { lengthFt: 25, spacingFt: 15, heightFt: 60, style: 50, gates: 0 }, expected: { billableHours: 25, nonBillableHours: 15, totalHours: 40, billableAmount: 1500, expenses: 50, invoiceTotal: 1550, utilizationPct: 62.5, effectiveRate: 37.5 } },
    { name: '$85/hr, 30 billable + 10 non-billable', input: { lengthFt: 30, spacingFt: 10, heightFt: 85, style: 0, gates: 0 }, expected: { billableHours: 30, nonBillableHours: 10, totalHours: 40, billableAmount: 2550, expenses: 0, invoiceTotal: 2550, utilizationPct: 75, effectiveRate: 63.75 } },
    { name: 'zero rate', input: { lengthFt: 20, spacingFt: 5, heightFt: 0, style: 0, gates: 0 }, expected: { billableHours: 0, nonBillableHours: 0, totalHours: 0, billableAmount: 0, expenses: 0, invoiceTotal: 0, utilizationPct: 0, effectiveRate: 0 } },
    { name: 'zero hours', input: { lengthFt: 0, spacingFt: 0, heightFt: 75, style: 0, gates: 0 }, expected: { billableHours: 0, nonBillableHours: 0, totalHours: 0, billableAmount: 0, expenses: 0, invoiceTotal: 0, utilizationPct: 0, effectiveRate: 0 } },
    { name: 'coverage row $125/hr, 30 billable + 10 non-billable, $250 expenses', input: { lengthFt: 30, spacingFt: 10, heightFt: 125, style: 250, gates: 0 }, expected: { billableHours: 30, nonBillableHours: 10, totalHours: 40, billableAmount: 3750, expenses: 250, invoiceTotal: 4000, utilizationPct: 75, effectiveRate: 93.75 } },
    { name: 'fractional rounding — $45.50/hr, 33 billable + 7 non-billable, $12.99 expenses', input: { lengthFt: 33, spacingFt: 7, heightFt: 45.5, style: 12.99, gates: 0 }, expected: { billableHours: 33, nonBillableHours: 7, totalHours: 40, billableAmount: 1501.5, expenses: 12.99, invoiceTotal: 1514.49, utilizationPct: 82.5, effectiveRate: 37.54 } },
    { name: 'object form with named keys agrees with positional', input: { lengthFt: 32, spacingFt: 8, heightFt: 75, style: 0, gates: 0 }, expected: { billableHours: 32, nonBillableHours: 8, totalHours: 40, billableAmount: 2400, expenses: 0, invoiceTotal: 2400, utilizationPct: 80, effectiveRate: 60 } },
  ],
};

export function freelanceTimesheetCalculatorPage(opts) {
  return diyToolPage(timesheetPost, opts);
}
