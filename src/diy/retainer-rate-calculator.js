// Retainer Rate Calculator — what a monthly freelance retainer should cost.
// Live pattern follows src/diy/project-quote-calculator.js.
// Maths (hand-verified in node, see tests below):
//  adHoc         = rate x hours per month (the same hours with no discount).
//  monthly       = rate x hours x (1 - discountPct / 100), rounded to 2 dp.
//  effectiveRate = rate x (1 - discountPct / 100), rounded to 2 dp.
//  clientSaves   = adHoc - monthly, rounded to 2 dp.
//  contractTotal = monthly x months, rounded to 2 dp.
//  Zero or negative rate, or zero or negative hours, returns all zeros:
//  a retainer with no hours is not a retainer. Discount clamps to 0-100;
//  months defaults to 12 when missing, minimum 1.
//  Check case $100/hr, 20 hours/month, 10% discount, 12 months:
//  adHoc $2,000; monthly $1,800; effectiveRate $90; clientSaves $200;
//  contractTotal $21,600.
// The discount is the client's reward for guaranteeing hours every month;
// the freelancer trades a lower hourly rate for predictable income. This
// prices a MONTHLY retainer. It is distinct from the project quote
// calculator, which prices one whole job, and from the freelance rate
// calculator, which derives an hourly rate from a salary — use that one
// first to find your rate, then price the retainer here.

import { diyToolPage } from './template.js';

export function calcRetainer(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : (o.rate != null ? o.rate : o.hourlyRate);
    spacingFt = o.spacingFt != null ? o.spacingFt : (o.hours != null ? o.hours : o.hoursPerMonth);
    heightFt = o.heightFt != null ? o.heightFt : (o.discountPct != null ? o.discountPct : o.discount);
    style = o.style != null ? o.style : (o.months != null ? o.months : o.contractMonths);
    gates = o.gates != null ? o.gates : o.unused;
  }
  var rate = Math.max(0, Number(lengthFt) || 0);
  var hours = Math.max(0, Number(spacingFt) || 0);
  var discountPct = Number(heightFt); discountPct = isNaN(discountPct) ? 0 : Math.max(0, Math.min(100, discountPct));
  var months = Number(style); months = isNaN(months) ? 12 : Math.max(1, months);
  if (rate <= 0 || hours <= 0) return { adHoc: 0, monthly: 0, effectiveRate: 0, clientSaves: 0, contractTotal: 0 };
  var adHoc = rate * hours;
  var monthly = Math.round(rate * hours * (1 - discountPct / 100) * 100) / 100;
  var effectiveRate = Math.round(rate * (1 - discountPct / 100) * 100) / 100;
  var clientSaves = Math.round((adHoc - monthly) * 100) / 100;
  var contractTotal = Math.round(monthly * months * 100) / 100;
  return {
    adHoc: Math.round(adHoc * 100) / 100,
    monthly: monthly,
    effectiveRate: effectiveRate,
    clientSaves: clientSaves,
    contractTotal: contractTotal,
  };
}

export const retainerRatePost = {
  slug: 'retainer-rate-calculator',
  path: '/diy/retainer-rate-calculator',
  title: 'Retainer Rate Calculator: Price a Monthly Freelance Retainer',
  h1: 'Retainer rate calculator: what should my monthly retainer be?',
  keyword: 'retainer rate calculator',
  description: 'Free retainer rate calculator: turn your hourly rate and hours into a monthly retainer fee, with the discount, effective rate and contract total worked out.',
  toolName: 'Retainer Rate Calculator',
  featureList: 'Monthly retainer fee from hourly rate and hours, retainer discount, effective hourly rate, client saving vs ad-hoc billing, contract total over the retainer term, worked example and comparison table',
  crumb: 'Retainer rate calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A $100-an-hour freelancer who works 20 hours a month for a client charges $2,000 ad hoc. With a 10% retainer discount the monthly fee drops to $1,800, the client saves $200 a month, and a 12-month contract is worth $21,600. Enter your rate, hours and discount below and the calculator prices your retainer the same way.',
  intro: 'A monthly retainer is your hourly rate times the hours the client books each month, with a discount for the guarantee. At $100 an hour for 20 hours a month, that is $2,000 ad hoc — or $1,800 a month with a 10% retainer discount, an effective rate of $90 an hour, and $21,600 over a 12-month contract. This calculator prices a retainer from those four numbers: your rate, your hours, your discount and the contract length.',
  calcFn: calcRetainer,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Hourly rate ($)<br><input id="r-rate" type="number" min="0" value="100" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Hours per month<br><input id="r-hours" type="number" min="0" value="20" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Retainer discount (%)<br><input id="r-discount" type="number" min="0" max="100" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Contract length (months)<br><input id="r-months" type="number" min="1" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcRetainerUI()">Calculate my retainer</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcRetainerUI(){'
    + 'var rate=rnum("r-rate",100);var hrs=rnum("r-hours",20);var res=document.getElementById("diy-results");'
    + 'if(!rate||rate<=0||!hrs||hrs<=0){res.innerHTML="<p>Enter your hourly rate and hours per month to calculate your retainer.</p>";return;}'
    + 'var r=calcRetainer(rate,hrs,rnum("r-discount",10),rnum("r-months",12),0);'
    + 'var html="<h3>Your retainer</h3><p style=\\"font-size:22px\\"><b>Monthly retainer $"+r.monthly.toLocaleString()+"</b></p><p>Ad-hoc cost: <b>$"+r.adHoc.toLocaleString()+"</b> ("+hrs+" hours × $"+rate+"/hr)<br>Effective rate: <b>$"+r.effectiveRate.toLocaleString()+"/hr</b><br>Client saves: <b>$"+r.clientSaves.toLocaleString()+" a month</b><br>Contract total ("+rnum("r-months",12)+" months): <b>$"+r.contractTotal.toLocaleString()+"</b></p><p style=\\"font-size:14px\\">The discount is the client\'s reward for guaranteeing the hours. Check the effective rate is still above the lowest rate your business can afford before you agree the price.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcRetainerUI();',
  formulaH2: 'How do you calculate a monthly retainer rate?',
  formulaHtml: '<p>Five pieces of arithmetic, all from your rate and the hours the client books:</p><ul>'
    + '<li><b>Ad-hoc cost.</b> Hourly rate × hours per month. $100 an hour × 20 hours = $2,000. This is what the same hours cost the client with no retainer and no discount.</li>'
    + '<li><b>Monthly retainer.</b> Ad-hoc cost × (1 − discount ÷ 100). $2,000 × 0.90 = $1,800. The discount is the client\'s reward for guaranteeing the hours every month — they commit, so they pay less per hour.</li>'
    + '<li><b>Effective rate.</b> Hourly rate × (1 − discount ÷ 100). $100 × 0.90 = $90 an hour. This is what you actually earn per hour under the retainer. Check it is still above the lowest rate your business can afford before you agree the price.</li>'
    + '<li><b>Client saves.</b> Ad-hoc cost − monthly retainer. $2,000 − $1,800 = $200 a month. This is the number that sells the retainer to the client: a concrete saving for committing.</li>'
    + '<li><b>Contract total.</b> Monthly retainer × contract length in months. $1,800 × 12 = $21,600. This is the guaranteed income the retainer is worth to you over the whole term.</li></ul>'
    + '<p>How big should the discount be? A modest discount, often 0 to 15%, is common — that range comes from <a href="https://www.rateandretainer.com/guides/freelance-retainer-pricing/">Rate and Retainer\'s retainer pricing guide</a>, which also warns never to discount below your minimum rate. <a href="https://gigmetry.com/recurring-invoices-retainers-freelancers/">Gigmetry\'s retainer guide</a> puts the usual range a little higher, at 10 to 20%. Either way, the discount is a trade: you give up some hourly rate in exchange for guaranteed hours, no pitching, and income you can plan around. A discount above 20% usually means you are just cheaper, not better protected.</p>',
  exampleH2: 'What does a $100-an-hour, 20-hour retainer cost?',
  workedExampleHtml: '<p>A freelancer charges $100 an hour, books 20 hours a month, offers a 10% retainer discount, and signs a 12-month contract:</p><ul>'
    + '<li>Ad-hoc cost: $100 × 20 hours = <b>$2,000 a month</b></li>'
    + '<li>Monthly retainer: $2,000 × (1 − 10 ÷ 100) = $2,000 × 0.90 = <b>$1,800 a month</b></li>'
    + '<li>Effective rate: $100 × 0.90 = <b>$90 an hour</b></li>'
    + '<li>Client saves: $2,000 − $1,800 = <b>$200 a month</b></li>'
    + '<li>Contract total: $1,800 × 12 months = <b>$21,600</b></li></ul>'
    + '<p>The client pays $200 less a month than ad-hoc billing, and the freelancer knows $1,800 is landing every month for a year. That is the trade at the heart of every retainer: the client gets a lower rate and priority access, and the freelancer gets predictable income instead of starting each month at zero.</p>',
  coverageH2: 'How much do different retainers cost each month?',
  coverageColumns: [
    { key: 'label', head: 'Retainer' },
    { key: 'adHoc', head: 'Ad-hoc ($)' },
    { key: 'monthly', head: 'Monthly retainer ($)' },
    { key: 'effectiveRate', head: 'Effective rate ($/hr)' },
    { key: 'clientSaves', head: 'Client saves ($)' },
    { key: 'contractTotal', head: 'Contract total ($)' },
  ],
  coverageRows: [
    { label: '$50/hr × 10 hrs, 0% discount, 12 mo', input: { lengthFt: 50, spacingFt: 10, heightFt: 0, style: 12, gates: 0 } },
    { label: '$75/hr × 20 hrs, 10% discount, 12 mo', input: { lengthFt: 75, spacingFt: 20, heightFt: 10, style: 12, gates: 0 } },
    { label: '$100/hr × 40 hrs, 15% discount, 6 mo', input: { lengthFt: 100, spacingFt: 40, heightFt: 15, style: 6, gates: 0 } },
    { label: '$150/hr × 10 hrs, 20% discount, 12 mo', input: { lengthFt: 150, spacingFt: 10, heightFt: 20, style: 12, gates: 0 } },
  ],
  coverageNote: '$50/hr row: no discount, so the retainer equals the ad-hoc cost. $75/hr row: 10% discount over 12 months. $100/hr row: 15% discount over a 6-month contract. $150/hr row: 20% discount over 12 months. Change any of them in the calculator above for your exact retainer.',
  costH2: 'What does a retainer cost the client compared with ad-hoc work?',
  costHtml: '<p>Ad hoc, 20 hours a month at $100 an hour costs the client $2,000 a month and buys them nothing in advance: every month starts with a new quote, a new negotiation, and no guarantee you are free. On a retainer with a 10% discount, the same 20 hours cost $1,800 a month — $200 less — and the client gets priority access to your time without re-briefing you every month.</p>'
    + '<p>Why would a freelancer offer that discount? Because the retainer removes the expensive parts of freelancing. The hours are guaranteed, so there is no pitching, no proposals and no dry months to fill. The income is predictable, so the business can be planned around it. And the admin shrinks: one recurring invoice a month instead of a fresh quote for every job. That is the trade — a lower hourly rate for guaranteed, predictable work.</p>'
    + '<p>Put the trade in writing before the first month. A retainer agreement should name the monthly hours or deliverables, the fee and the billing date, what happens to unused hours (most freelancers let them expire at month end), the overage rate for work beyond the retainer — usually your full standard rate — and a notice period, usually 30 days, so neither side is surprised. Revisit the scope and the price every three to six months, and track your hours each month so you can show the client what the retainer bought.</p>',
  faqs: [
    { q: 'How much should I charge for a monthly retainer?', a: 'Start with your hourly rate times the hours the client books each month, then take off a modest discount for the guaranteed work. A $100-an-hour freelancer who books 20 hours a month charges $2,000 ad hoc, or $1,800 a month with a 10% retainer discount. Enter your own numbers above and the calculator prices your retainer the same way.' },
    { q: 'What discount should I offer on a retainer?', a: 'A modest discount of 0 to 15% off your standard rate is common, because the client is paying for guaranteed hours and you gain predictable income. Some freelancers offer 10 to 20%, but never discount below the lowest rate your business can afford. The calculator shows your effective hourly rate, so check it stays above your minimum before you agree.' },
    { q: 'Should unused retainer hours roll over to next month?', a: 'Most freelancers say unused hours expire at the end of the month, because the client is paying for your availability that month, not a bank of hours. A capped rollover of up to five hours into the next month is a middle ground. Whatever you choose, write it in the agreement so unused hours never become a surprise backlog.' },
    { q: 'What should a retainer agreement include?', a: 'Write down the monthly hours or deliverables, the fee, the billing date, what happens to unused hours, and the overage rate for work beyond the retainer. Add response times, a notice period of usually 30 days, and a price review every three to six months. A specific agreement keeps a retainer from becoming unlimited work at a fixed price.' },
  ],
  sources: [
    { text: 'Retainer pricing — retainer = hours × rate × (1 − stability discount), discount often 0–15%, never below your minimum rate', url: 'https://www.rateandretainer.com/guides/freelance-retainer-pricing/', note: 'Rate and Retainer — retainer pricing formula and discount range' },
    { text: 'Freelance retainer agreement — the clauses that matter, rollover, overage, notice period, worked example', url: 'https://www.rateandretainer.com/guides/freelance-retainer-agreement-what-to-include/', note: 'Rate and Retainer — what to include in a retainer agreement' },
    { text: 'Recurring invoices and retainers — 10–20% discount is common, scope, billing cycle, quarterly review', url: 'https://gigmetry.com/recurring-invoices-retainers-freelancers/', note: 'Gigmetry — structuring retainer agreements and recurring invoices' },
  ],
  related: [
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'find your hourly rate from a salary first, then price the retainer with this calculator' },
    { title: 'Project quote calculator', path: '/diy/project-quote-calculator', note: 'price a whole one-off job — hours times rate plus expenses, margin and contingency' },
    { title: 'Freelance platform fee calculator', path: '/diy/freelance-platform-fee-calculator', note: 'what Upwork and Fiverr take from the fee — and what to charge to still keep your target' },
    { title: 'Hourly-to-salary converter', path: '/diy/hourly-to-salary-converter', note: 'what your hourly rate is worth as a yearly salary, and the other way round' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcRetainer positionally
  // (lengthFt=rate, spacingFt=hours, heightFt=discountPct, style=months,
  // gates=unused) with months 12 as the default, and fails the deploy if
  // any listed value differs.
  tests: [
    { name: 'worked example — $100/hr, 20 hrs, 10%, 12 mo', input: { lengthFt: 100, spacingFt: 20, heightFt: 10, style: 12, gates: 0 }, expected: { adHoc: 2000, monthly: 1800, effectiveRate: 90, clientSaves: 200, contractTotal: 21600 } },
    { name: 'defaults — months 12 when missing', input: { lengthFt: 100, spacingFt: 20, heightFt: 10 }, expected: { adHoc: 2000, monthly: 1800, effectiveRate: 90, clientSaves: 200, contractTotal: 21600 } },
    { name: '0% discount — $75/hr, 20 hrs, 12 mo', input: { lengthFt: 75, spacingFt: 20, heightFt: 0, style: 12, gates: 0 }, expected: { adHoc: 1500, monthly: 1500, effectiveRate: 75, clientSaves: 0, contractTotal: 18000 } },
    { name: '20% discount — $80/hr, 25 hrs, 12 mo', input: { lengthFt: 80, spacingFt: 25, heightFt: 20, style: 12, gates: 0 }, expected: { adHoc: 2000, monthly: 1600, effectiveRate: 64, clientSaves: 400, contractTotal: 19200 } },
    { name: '6-month contract — $100/hr, 40 hrs, 15%', input: { lengthFt: 100, spacingFt: 40, heightFt: 15, style: 6, gates: 0 }, expected: { adHoc: 4000, monthly: 3400, effectiveRate: 85, clientSaves: 600, contractTotal: 20400 } },
    { name: 'zero rate', input: { lengthFt: 0, spacingFt: 20, heightFt: 10, style: 12, gates: 0 }, expected: { adHoc: 0, monthly: 0, effectiveRate: 0, clientSaves: 0, contractTotal: 0 } },
    { name: 'zero hours', input: { lengthFt: 50, spacingFt: 0, heightFt: 10, style: 12, gates: 0 }, expected: { adHoc: 0, monthly: 0, effectiveRate: 0, clientSaves: 0, contractTotal: 0 } },
    { name: 'discount clamps at 100% — $100/hr, 20 hrs, 150%', input: { lengthFt: 100, spacingFt: 20, heightFt: 150, style: 12, gates: 0 }, expected: { adHoc: 2000, monthly: 0, effectiveRate: 0, clientSaves: 2000, contractTotal: 0 } },
    { name: 'fractional rounding — $85/hr, 15 hrs, 12.5%, 12 mo', input: { lengthFt: 85, spacingFt: 15, heightFt: 12.5, style: 12, gates: 0 }, expected: { adHoc: 1275, monthly: 1115.63, effectiveRate: 74.38, clientSaves: 159.37, contractTotal: 13387.56 } },
  ],
};

export function retainerRateCalculatorPage(opts) {
  return diyToolPage(retainerRatePost, opts);
}
