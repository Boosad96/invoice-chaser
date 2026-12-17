// Project Quote Calculator — what to charge for a whole freelance job.
// Live pattern follows src/diy/paint-calculator.js.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  labour      = hours x hourly rate.
//  subtotal    = labour + expenses.
//  margin      = subtotal x marginPct / 100. Default marginPct is 10.
//  contingency = subtotal x contingencyPct / 100. Default contingencyPct is 0.
//  quote       = round(labour + expenses + margin + contingency) to the
//                nearest dollar.
//  Zero or negative hours, or a zero or negative rate, returns all zeros:
//  a job with no hours is not a quote.
//  Check case 20 hours x $75/hr, $200 expenses, 10% margin, 0% contingency:
//  labour $1,500; subtotal $1,700; margin $170; contingency $0;
//  quote $1,870.
// This prices a WHOLE project (hours x rate + expenses + margin). It is
// distinct from the freelance rate calculator, which derives an hourly
// rate from a salary — use that one first to find your rate, then this
// one to quote the job.

import { diyToolPage } from './template.js';

export function calcQuote(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : (o.hours != null ? o.hours : o.hoursWorked);
    spacingFt = o.spacingFt != null ? o.spacingFt : (o.hourlyRate != null ? o.hourlyRate : (o.rate != null ? o.rate : o.ratePerHour));
    heightFt = o.heightFt != null ? o.heightFt : (o.expenses != null ? o.expenses : o.costs);
    style = o.style != null ? o.style : (o.marginPct != null ? o.marginPct : o.margin);
    gates = o.gates != null ? o.gates : (o.contingencyPct != null ? o.contingencyPct : o.contingency);
  }
  var hours = Math.max(0, Number(lengthFt) || 0);
  var rate = Math.max(0, Number(spacingFt) || 0);
  var expenses = Math.max(0, Number(heightFt) || 0);
  var marginPct = Number(style); marginPct = isNaN(marginPct) ? 10 : Math.max(0, marginPct);
  var contingencyPct = Number(gates); contingencyPct = isNaN(contingencyPct) ? 0 : Math.max(0, contingencyPct);
  if (hours <= 0 || rate <= 0) return { labour: 0, subtotal: 0, margin: 0, contingency: 0, quote: 0 };
  var cents = function (x) { return Math.round(x * 100 + 1e-9); };
  var labour = cents(hours * rate);
  var subtotal = labour + cents(expenses);
  var margin = cents(subtotal / 100 * marginPct / 100);
  var contingency = cents(subtotal / 100 * contingencyPct / 100);
  var quote = Math.round((subtotal + margin + contingency) / 100);
  return {
    labour: labour / 100,
    subtotal: subtotal / 100,
    margin: margin / 100,
    contingency: contingency / 100,
    quote: quote,
  };
}

export const projectQuotePost = {
  slug: 'project-quote-calculator',
  path: '/diy/project-quote-calculator',
  title: 'Free Project Quote Calculator: Price Freelance Jobs Right',
  h1: 'Project quote calculator: what should I charge for this job?',
  keyword: 'project quote calculator',
  description: 'Free project quote calculator: price a freelance job from hours, hourly rate, expenses, margin and contingency — with a worked example and a quote you can send.',
  toolName: 'Project Quote Calculator',
  featureList: 'Project quote from hours and hourly rate, expenses, markup and contingency, labour and subtotal breakdown, quote rounded to the nearest dollar, worked example and comparison table',
  crumb: 'Project quote calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 20-hour job at $75 an hour with $200 of expenses quotes at $1,870 once you add a 10% margin. That is $1,500 of labour plus $200 of expenses plus $170 of margin, with no contingency added. Enter your hours, rate and expenses below and the calculator builds the same quote for your job.',
  intro: 'A project quote is your hours times your hourly rate, plus the expenses the job itself creates, plus a margin for profit and a contingency for surprises. A 20-hour job at $75 an hour with $200 of expenses quotes at $1,870 with a 10% margin — $1,500 of labour, $200 of expenses and $170 of margin. This calculator prices a whole project from those five numbers; it is different from the freelance rate calculator, which works the other way round and derives your hourly rate from a salary.',
  calcFn: calcQuote,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Hours<br><input id="q-hours" type="number" min="0" value="20" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Hourly rate ($)<br><input id="q-rate" type="number" min="0" value="75" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Expenses ($)<br><input id="q-expenses" type="number" min="0" value="200" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Markup on cost (%)<br><input id="q-margin" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Contingency (%)<br><input id="q-contingency" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcQuoteUI()">Calculate my quote</button></p>',
  glueScript: 'function qnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcQuoteUI(){'
    + 'var hrs=qnum("q-hours",20);var rate=qnum("q-rate",75);var res=document.getElementById("diy-results");'
    + 'if(!hrs||hrs<=0||!rate||rate<=0){res.innerHTML="<p>Enter your hours and hourly rate to calculate your quote.</p>";return;}'
    + 'var r=calcQuote(hrs,rate,qnum("q-expenses",200),qnum("q-margin",10),qnum("q-contingency",0));'
    + 'var html="<h3>Your quote</h3><p style=\\"font-size:22px\\"><b>Quote $"+r.quote.toLocaleString()+"</b></p><p>Labour: <b>$"+r.labour.toLocaleString()+"</b> ("+hrs+" hours × $"+rate+"/hr)<br>Expenses: <b>$"+qnum("q-expenses",200).toLocaleString()+"</b><br>Subtotal: <b>$"+r.subtotal.toLocaleString()+"</b><br>Margin ("+qnum("q-margin",10)+"%): <b>$"+r.margin.toLocaleString()+"</b><br>Contingency ("+qnum("q-contingency",0)+"%): <b>$"+r.contingency.toLocaleString()+"</b></p><p style=\\"font-size:14px\\">The quote is rounded to the nearest dollar. Send it with the deliverables and the number of revisions in writing, so the price and the scope match.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcQuoteUI();',
  formulaH2: 'How do you calculate a project quote?',
  formulaHtml: '<p>The profit allowance is a markup based on cost. A 10% markup on $100 gives a price of $110 and a profit margin of about 9.09% of the sale. Round each line to cents before rounding the final quote to whole dollars.</p><ul>'
    + '<li><b>Labour.</b> Hours × hourly rate. 20 hours × $75 an hour = $1,500. Count every hour the job takes, including meetings, revisions and handover — not just the hours spent producing.</li>'
    + '<li><b>Subtotal.</b> Labour + expenses. $1,500 + $200 of expenses = $1,700. Expenses are the costs the job itself creates: stock photos, fonts, travel, subcontractors, software you buy for this client.</li>'
    + '<li><b>Markup on cost.</b> Subtotal × margin % ÷ 100. $1,700 × 10% = $170. The markup is a profit allowance. The calculator defaults to 10%, a typical US starting margin for a straightforward job.</li>'
    + '<li><b>Contingency.</b> Subtotal × contingency % ÷ 100. $1,700 × 0% = $0. The contingency covers the extra round of revisions or the missing asset nobody mentioned. The default is 0%; 5% is a typical US default for a defined job, 10% for work with unknowns.</li>'
    + '<li><b>Quote.</b> Labour + expenses + margin + contingency, rounded to the nearest dollar. $1,500 + $200 + $170 + $0 = $1,870.</li></ul>'
    + '<p>Margin and contingency are both taken on the subtotal, not on each other, so the order you add them in does not change the total. If the job goes smoothly, the contingency is simply profit you kept.</p>',
  exampleH2: 'What should a 20-hour job at $75 an hour cost?',
  workedExampleHtml: '<p>A 20-hour job at $75 an hour, $200 of expenses, 10% margin, 0% contingency:</p><ul>'
    + '<li>Labour: 20 × $75 = <b>$1,500</b></li>'
    + '<li>Subtotal: $1,500 + $200 = <b>$1,700</b></li>'
    + '<li>Margin: $1,700 × 10% = <b>$170</b></li>'
    + '<li>Contingency: $1,700 × 0% = <b>$0</b></li>'
    + '<li>Quote: $1,500 + $200 + $170 + $0 = <b>$1,870</b></li></ul>'
    + '<p>Without the margin the quote would be $1,700 — the job would pay your time and your expenses and leave nothing for the business. That is why the margin is a separate line, not a number folded silently into the rate: the client sees a fair price, and you can see what the job actually earns you.</p>',
  coverageH2: 'How much should different sizes of freelance project cost?',
  coverageColumns: [
    { key: 'label', head: 'Project' },
    { key: 'labour', head: 'Labour ($)' },
    { key: 'subtotal', head: 'Subtotal ($)' },
    { key: 'margin', head: 'Markup ($)' },
    { key: 'contingency', head: 'Contingency ($)' },
    { key: 'quote', head: 'Quote ($)' },
  ],
  coverageRows: [
    { label: 'Small logo, 5 hrs at $50/hr', input: { lengthFt: 5, spacingFt: 50, heightFt: 0, style: 10, gates: 0 } },
    { label: 'Website fix, 10 hrs at $60/hr', input: { lengthFt: 10, spacingFt: 60, heightFt: 150, style: 0, gates: 0 } },
    { label: 'Small website, 40 hrs at $100/hr', input: { lengthFt: 40, spacingFt: 100, heightFt: 500, style: 15, gates: 5 } },
    { label: 'Brand + website, 120 hrs at $85/hr', input: { lengthFt: 120, spacingFt: 85, heightFt: 1500, style: 20, gates: 10 } },
  ],
  coverageNote: 'Small logo: $0 expenses, 10% margin, 0% contingency. Website fix: $150 expenses, no margin, no contingency. Small website: $500 expenses, 15% margin, 5% contingency. Brand + website: $1,500 expenses, 20% margin, 10% contingency. Change any of them in the calculator above for your exact job.',
  costH2: 'What does a freelance project cost beyond the quote?',
  costHtml: '<p>The quote is what the client pays you. What you keep is less, and the gap is worth planning for before you send the number.</p>'
    + '<p>Platform fees come first if the job came through a marketplace: Upwork and Fiverr take a cut of every order, so a quote that looks right on your own site can land short once the platform takes its share. Run the number through the <a href="/diy/freelance-platform-fee-calculator">freelance platform fee calculator</a> before quoting on a platform, and raise the quote or the rate so the fee comes out of the client\'s budget, not your margin.</p>'
    + '<p>Taxes come second. Freelancers Union guidance is to tack on 20–40% for self-employment taxes when working out what you need to earn in a year, and the quote is the wrong place to discover that. Set the tax share aside from every payment as it lands — the <a href="/diy/tax-set-aside-calculator">freelancer tax set-aside calculator</a> works out the percentage for your situation.</p>'
    + '<p>What the calculator does not count: revisions beyond the number agreed in the quote, rush fees, and scope that grows after the quote is accepted. Put the deliverables, the revision count and the payment milestones in writing with the quote, and price any extra round as a change order rather than absorbing it.</p>',
  faqs: [
    { q: 'How much should I charge for a freelance project?', a: 'A project quote starts with your hours times your hourly rate, then adds your expenses, a margin for profit and a contingency for surprises. The calculator above does that maths: 20 hours at $75 an hour plus $200 of expenses plus a 10% margin comes to $1,870. Put the deliverables in writing so the quote and the scope match.' },
    { q: 'What margin should I add to a freelance quote?', a: 'Ten percent is a starting margin for a straightforward freelance job, and it is the default in the calculator above. Raise it to 15 or 20% when the work is specialised, the deadline is tight, or you are turning other work away to take it. A margin is profit, not padding: it is what the business keeps after costs.' },
    { q: 'Should I add a contingency to my project quote?', a: 'Yes, whenever the scope could grow. A contingency is a small percentage of the subtotal — 5% is a typical US default for a defined job, 10% for work with unknowns — held back for the extra round of revisions or the missing asset nobody mentioned. If the job goes smoothly, the contingency is simply profit you kept.' },
    { q: 'How is a project quote different from an hourly rate?', a: 'A rate calculator works out your hourly rate from a salary, benefits and billable hours, so you know what one hour of your time is worth. This calculator starts from that rate and prices a whole project: hours times rate, plus expenses, margin and contingency. Use the rate calculator to find your rate, then quote the job here.' },
  ],
  sources: [
    { text: 'How to invoice for hourly work — hours times rate per task, subtotal, then taxes for the grand total', url: 'https://www.freshbooks.com/hub/invoicing/invoice-hourly-work', note: 'FreshBooks — hourly invoicing: hours × rate, subtotal, taxes' },
    { text: '5 tips for setting your freelance rates — practical price, happy price, hourly vs per project, 20–40% for self-employment taxes', url: 'https://blog.freelancersunion.org/2018/10/17/5-tips-for-setting-your-freelance-rates/', note: 'Freelancers Union — rate setting and the 20–40% self-employment tax allowance' },
    { text: 'Plan your business — cost structure and revenue streams for a service business', url: 'https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs', note: 'U.S. Small Business Administration — business planning, cost structure and revenue streams' },
  ],
  related: [
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'find your hourly rate from a salary first, then quote the job with this calculator' },
    { title: 'Freelance platform fee calculator', path: '/diy/freelance-platform-fee-calculator', note: 'what Upwork and Fiverr take from the quote — and what to charge to still keep your target' },
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'what percentage of every payment to set aside for income tax' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcQuote positionally
  // (lengthFt=hours, spacingFt=rate, heightFt=expenses, style=marginPct,
  // gates=contingencyPct) with margin 10% and contingency 0% as defaults,
  // and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — 20h x $75, $200, 10%, 0%', input: { lengthFt: 20, spacingFt: 75, heightFt: 200, style: 10, gates: 0 }, expected: { labour: 1500, subtotal: 1700, margin: 170, contingency: 0, quote: 1870 } },
    { name: 'defaults — margin 10%, contingency 0% when undefined', input: { lengthFt: 20, spacingFt: 75, heightFt: 200 }, expected: { labour: 1500, subtotal: 1700, margin: 170, contingency: 0, quote: 1870 } },
    { name: 'small logo — 5h x $50, no expenses', input: { lengthFt: 5, spacingFt: 50, heightFt: 0, style: 10, gates: 0 }, expected: { labour: 250, subtotal: 250, margin: 25, contingency: 0, quote: 275 } },
    { name: 'small website — 40h x $100, $500, 15%, 5%', input: { lengthFt: 40, spacingFt: 100, heightFt: 500, style: 15, gates: 5 }, expected: { labour: 4000, subtotal: 4500, margin: 675, contingency: 225, quote: 5400 } },
    { name: 'brand + website — 120h x $85, $1500, 20%, 10%', input: { lengthFt: 120, spacingFt: 85, heightFt: 1500, style: 20, gates: 10 }, expected: { labour: 10200, subtotal: 11700, margin: 2340, contingency: 1170, quote: 15210 } },
    { name: 'zero hours', input: { lengthFt: 0, spacingFt: 75, heightFt: 200, style: 10, gates: 0 }, expected: { labour: 0, subtotal: 0, margin: 0, contingency: 0, quote: 0 } },
    { name: 'no margin or contingency — 10h x $60, $150', input: { lengthFt: 10, spacingFt: 60, heightFt: 150, style: 0, gates: 0 }, expected: { labour: 600, subtotal: 750, margin: 0, contingency: 0, quote: 750 } },
    { name: 'fractional rounding — 7h x $45, $33, 10%, 5%', input: { lengthFt: 7, spacingFt: 45, heightFt: 33, style: 10, gates: 5 }, expected: { labour: 315, subtotal: 348, margin: 34.8, contingency: 17.4, quote: 400 } },
  ],
};

export function projectQuoteCalculatorPage(opts) {
  return diyToolPage(projectQuotePost, opts);
}
