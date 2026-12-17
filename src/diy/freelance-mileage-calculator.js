// Freelance Mileage Calculator — business mileage deduction under the IRS
// standard mileage method. Live pattern follows
// src/diy/retainer-rate-calculator.js (dual-form calcFn) and
// src/diy/1099-vs-w2-calculator.js (freelancer tax post).
// IRS figures verified from irs.gov on 2026-11-17:
//  The 2026 business standard mileage rate CHANGED MID-YEAR. The IRS first
//  announced 72.5 cents/mile for 2026 (IR-2025-128, Dec. 29, 2025), then
//  raised it to 76 cents/mile effective July 1, 2026 (Announcement 2026-11
//  / IR-2026-29). The IRS standard mileage rates page lists both halves:
//  2026 (Jan. 1 - June 30): 72.5 business / 20.5 medical-moving / 14 charity;
//  2026 (July 1 - Dec. 31): 76 business / 23.5 medical-moving / 14 charity.
//  The 2025 rate was 70 cents — it is NOT the 2026 rate. This calculator
//  therefore asks which half of 2026 the miles were driven in and uses the
//  matching rate (default 76, the current July-Dec rate). Miles spanning
//  both halves must be split and run once per half.
//  Switching rules (IR-2025-128): a car you own must use the standard rate
//  in the first year it is available for business use, then you may switch
//  to actual expenses in later years; a leased car must use the standard
//  rate for the entire lease period, including renewals.
//  Commuting (Pub. 463): travel between home and a regular workplace is
//  personal commuting and is NOT deductible, even if you take business
//  calls on the way. A mileage log is required: Pub. 463 ch. 5 lists
//  mileage (total, business, commuting, other personal) among adequate
//  records, with date, destination, business purpose and miles per trip.
// Maths (hand-verified in node, see tests below):
//  businessMiles    = entered business miles, or total x businessUsePct/100
//                     when no business miles are entered; clamped to 0-total.
//  personalMiles    = total - business, rounded to 2 dp.
//  deduction        = businessMiles x rateCents/100, rounded to 2 dp.
//  effectivePerMile = deduction / total, rounded to 2 dp.
//  Zero or negative total returns all zeros. Rate defaults to 76 cents
//  (July-Dec 2026) when missing; pass 72.5 for January-June 2026 miles.
//  Check case 8,000 total miles, 6,000 business miles, 76 cents:
//  personal 2,000; deduction $4,560; effective $0.57 per total mile.
//  Same miles at the Jan-June rate of 72.5 cents: deduction $4,350.

import { diyToolPage } from './template.js';

export function calcMileage(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : (o.totalMiles != null ? o.totalMiles : o.total);
    spacingFt = o.spacingFt != null ? o.spacingFt : (o.widthFt != null ? o.widthFt : (o.businessMiles != null ? o.businessMiles : o.business));
    heightFt = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : (o.businessUsePct != null ? o.businessUsePct : o.pct));
    style = o.style != null ? o.style : (o.bagLb != null ? o.bagLb : (o.rateCents != null ? o.rateCents : o.rate));
    gates = o.gates != null ? o.gates : (o.wastePct != null ? o.wastePct : o.unused);
  }
  var total = Math.max(0, Number(lengthFt) || 0);
  var businessMiles = Number(spacingFt); businessMiles = isNaN(businessMiles) ? 0 : Math.max(0, businessMiles);
  var pct = Number(heightFt); pct = isNaN(pct) ? 0 : Math.max(0, Math.min(100, pct));
  var rateCents = Number(style); rateCents = isNaN(rateCents) ? 76 : Math.max(0, rateCents);
  var r2 = function (x) { return Math.round(x * 100 + 1e-9) / 100; };
  if (total <= 0) return { totalMiles: 0, businessMiles: 0, personalMiles: 0, deduction: 0, effectivePerMile: 0, rateCents: 0 };
  if (businessMiles <= 0 && pct > 0) businessMiles = r2(total * pct / 100);
  businessMiles = Math.min(total, r2(businessMiles));
  var personalMiles = r2(total - businessMiles);
  var deduction = r2(businessMiles * rateCents / 100);
  var effectivePerMile = r2(deduction / total);
  return {
    totalMiles: r2(total),
    businessMiles: businessMiles,
    personalMiles: personalMiles,
    deduction: deduction,
    effectivePerMile: effectivePerMile,
    rateCents: rateCents,
  };
}

export const mileagePost = {
  slug: 'freelance-mileage-calculator',
  path: '/diy/freelance-mileage-calculator',
  title: 'Freelance Mileage Calculator: Work Out Your 2026 Deduction',
  h1: 'Freelance mileage calculator: what is my business mileage deduction?',
  keyword: 'freelance mileage calculator',
  description: 'Free freelance mileage calculator: turn total and business miles into your 2026 IRS standard mileage deduction, personal miles and deduction per mile.',
  toolName: 'Freelance Mileage Calculator',
  featureList: 'Business mileage deduction at the IRS 2026 standard mileage rate, personal miles, business miles from a business-use percentage, deduction per total mile, worked example and comparison table',
  crumb: 'Freelance mileage calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'Driving 8000 miles in a year with 6000 of them for business gives a 4560 dollar deduction at the 76 cent July to December 2026 IRS rate. That leaves 2000 personal miles, so the deduction works out to 57 cents for every mile on the odometer. Enter your total miles and business miles below and the calculator works out your deduction at the rate for your dates.',
  intro: 'A freelancer who drives 8,000 miles in a year with 6,000 of them for business can deduct $4,560 at the IRS 2026 standard mileage rate of 76 cents a mile for July to December — and $4,350 at the 72.5 cent rate that applied from January to June. This calculator works out that deduction from your total miles and your business miles, shows how many miles were personal, and tells you what the deduction is worth per mile on the odometer. Pick the half of 2026 your miles were driven in, because the IRS rate changed mid-year.',
  calcFn: calcMileage,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Total miles driven in 2026<br><input id="m-total" type="number" min="0" value="8000" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Business miles<br><input id="m-business" type="number" min="0" value="6000" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Or business-use % (if you do not know business miles)<br><input id="m-pct" type="number" min="0" max="100" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">When were the miles driven?<br><select id="m-period" style="width:100%;padding:10px;margin:6px 0 12px"><option value="76" selected>July 1 – Dec 31, 2026 — 76 cents/mile</option><option value="72.5">Jan 1 – June 30, 2026 — 72.5 cents/mile</option></select></label></span>'
    + '<p><button class="btn" onclick="calcMileageUI()">Calculate my mileage deduction</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcMileageUI(){'
    + 'var total=rnum("m-total",8000);var biz=rnum("m-business",0);var pct=rnum("m-pct",0);var rate=rnum("m-period",76);var res=document.getElementById("diy-results");'
    + 'if(!total||total<=0){res.innerHTML="<p>Enter your total miles driven in 2026 to calculate your mileage deduction.</p>";return;}'
    + 'var r=calcMileage(total,biz,pct,rate,0);'
    + 'var html="<h3>Your mileage deduction</h3><p style=\\"font-size:22px\\"><b>Deduction: $"+r.deduction.toLocaleString()+"</b></p><p>Business miles: <b>"+r.businessMiles.toLocaleString()+"</b> at "+r.rateCents+" cents a mile<br>Personal miles: <b>"+r.personalMiles.toLocaleString()+"</b> of "+r.totalMiles.toLocaleString()+" total miles<br>Effective deduction: <b>$"+r.effectivePerMile.toLocaleString()+" per total mile</b></p><p style=\\"font-size:14px\\">Business miles are "+(biz>0?"the miles you entered":"worked out from your business-use percentage")+". If your miles span both halves of 2026, run the calculator once for each half and add the two deductions — the IRS rate was 72.5 cents from January to June and 76 cents from July to December.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcMileageUI();',
  formulaH2: 'How do you calculate a freelance mileage deduction?',
  formulaHtml: '<p>Three pieces of arithmetic, all from your odometer and the IRS rate for your dates:</p><ul>'
    + '<li><b>Business miles.</b> The miles you drove for business, from your log — or total miles × business-use % ÷ 100 if you only know the percentage. 8,000 total miles at 75% business use = 8,000 × 0.75 = 6,000 business miles. Business miles can never be more than total miles.</li>'
    + '<li><b>Personal miles.</b> Total miles − business miles. 8,000 − 6,000 = 2,000 personal miles. Commuting between home and a regular workplace counts as personal, not business, so it sits in this number.</li>'
    + '<li><b>Deduction.</b> Business miles × IRS standard mileage rate. At the July to December 2026 rate of 76 cents: 6,000 × $0.76 = $4,560. At the January to June 2026 rate of 72.5 cents: 6,000 × $0.725 = $4,350. The effective deduction per total mile is the deduction ÷ total miles: $4,560 ÷ 8,000 = $0.57.</li></ul>'
    + '<p>The rate is the whole story, and in 2026 it changed mid-year: the IRS first announced 72.5 cents a mile for 2026, then raised it to 76 cents effective July 1, 2026. There is no single 2026 rate, so a full-year figure needs the miles split by half. Business parking fees and tolls are deductible on top of the mileage rate, but parking at your regular workplace is a nondeductible commuting cost.</p>',
  exampleH2: 'What does 6,000 business miles deduct in 2026?',
  workedExampleHtml: '<p>A freelancer drives 8,000 miles in 2026, of which 6,000 are business miles, all driven July to December:</p><ul>'
    + '<li>Business miles: <b>6,000</b> (75% of 8,000 total miles)</li>'
    + '<li>Personal miles: 8,000 − 6,000 = <b>2,000</b></li>'
    + '<li>Deduction: 6,000 × $0.76 = <b>$4,560</b></li>'
    + '<li>Effective deduction: $4,560 ÷ 8,000 = <b>$0.57 per total mile</b></li></ul>'
    + '<p>Had those same 6,000 business miles been driven January to June 2026 instead, the deduction would be 6,000 × $0.725 = $4,350 — $210 less, because the IRS rate was 72.5 cents in the first half and 76 cents in the second. If your 6,000 business miles were split evenly across the year, 3,000 in each half, the deduction is 3,000 × $0.725 + 3,000 × $0.76 = $2,175 + $2,280 = $4,455.</p>',
  coverageH2: 'How much mileage can different freelancers deduct in 2026?',
  coverageColumns: [
    { key: 'label', head: 'Driving year' },
    { key: 'totalMiles', head: 'Total miles' },
    { key: 'businessMiles', head: 'Business miles' },
    { key: 'personalMiles', head: 'Personal miles' },
    { key: 'deduction', head: 'Deduction ($)' },
    { key: 'effectivePerMile', head: 'Per total mile ($)' },
    { key: 'rateCents', head: 'Rate (cents)' },
  ],
  coverageRows: [
    { label: '8,000 total, 6,000 business, Jul–Dec', input: { lengthFt: 8000, spacingFt: 6000, heightFt: 0, style: 76, gates: 0 } },
    { label: '12,000 total, 9,000 business, Jan–Jun', input: { lengthFt: 12000, spacingFt: 9000, heightFt: 0, style: 72.5, gates: 0 } },
    { label: '5,000 total, 75% business, Jul–Dec', input: { lengthFt: 5000, spacingFt: 0, heightFt: 75, style: 76, gates: 0 } },
    { label: '20,000 total, 10,000 business, Jan–Jun', input: { lengthFt: 20000, spacingFt: 10000, heightFt: 0, style: 72.5, gates: 0 } },
  ],
  coverageNote: 'Jul–Dec rows use the 76 cent rate, Jan–Jun rows the 72.5 cent rate. The 5,000-mile row enters a 75% business-use percentage instead of business miles. Change any of them in the calculator above for your exact year.',
  costH2: 'What does the mileage deduction mean in practice?',
  costHtml: '<p>The $4,560 deduction on 6,000 business miles is not a $4,560 refund. It lowers the income your business is taxed on, so at a 22% marginal rate it saves about $1,003 in tax — and for a self-employed freelancer it also lowers the net earnings that self-employment tax is charged on. Report it on Schedule C, and keep the mileage log that backs it up: the IRS can disallow a deduction with no records behind it.</p>'
    + '<p>Two things catch freelancers out. First, commuting does not count: the daily drive from home to a regular workplace is personal, so a freelancer with a home office who drives to a client can deduct the client trip, but not the drive to a co-working desk they use every day. Second, employees cannot deduct unreimbursed mileage at all — the miscellaneous itemized deduction for unreimbursed employee travel expenses is suspended, so this deduction is for the self-employed and for business owners, not for W-2 employees driving to work.</p>'
    + '<p>Pick your method in the first year and stick to the rules. A car you own must start on the standard mileage rate in its first year of business use before you may switch to actual expenses, and a leased car must stay on the standard rate for the whole lease. If your actual costs run far above 76 cents a mile — an older car with heavy repairs, for example — run both methods before the first year ends, because the choice you make then shapes every year after.</p>',
  faqs: [
    { q: 'Can I deduct the drive from home to my regular workplace?', a: 'No. The IRS treats travel between home and a regular workplace as personal commuting, and Publication 463 says you cannot deduct it even if you take business calls on the way. Trips from a home office to a client or a temporary work site are different, so keep those miles in your log and leave the daily commute out.' },
    { q: 'Do I need a mileage log to claim the deduction?', a: 'Yes. The IRS requires adequate records, and Publication 463 lists mileage by total, business, commuting and personal use as part of them. For each business trip, write down the date, where you went, the business purpose and the miles, on the day you drive. A log built from memory months later is weaker if the IRS asks for proof.' },
    { q: 'Should I use the standard mileage rate or actual expenses?', a: 'Switching rules apply. For a car you own, you must use the standard mileage rate in its first year of business use, and only then can you switch to actual expenses. For a leased car, you must use the standard rate for the whole lease, including renewals. Actual expenses mean tracking fuel, insurance and repairs, then deducting the business-use share.' },
    { q: 'What if my business miles span both halves of 2026?', a: 'Split them, because the IRS rate changed mid-year. Miles driven from January 1 to June 30 use 72.5 cents, while miles from July 1 to December 31 use 76 cents. Run the calculator once per half, then add the two deductions together. Using one rate for the whole year would understate or overstate your deduction.' },
  ],
  sources: [
    { text: 'IRS standard mileage rates — 2026: 76 cents business (July 1–Dec. 31), 72.5 cents (Jan. 1–June 30); 2025 was 70 cents', url: 'https://www.irs.gov/tax-professionals/standard-mileage-rates', note: 'IRS — the 2026 rates for both halves of the year' },
    { text: 'IRS sets 2026 business standard mileage rate at 72.5 cents per mile, up 2.5 cents (IR-2025-128, Dec. 29, 2025)', url: 'https://www.irs.gov/newsroom/irs-sets-2026-business-standard-mileage-rate-at-725-cents-per-mile-up-25-cents', note: 'IRS news release — the original 2026 rate and the standard-vs-actual switching rules' },
    { text: 'Publication 463, Travel, Gift, and Car Expenses — commuting is personal, mileage records required, standard mileage rate rules', url: 'https://www.irs.gov/publications/p463', note: 'IRS — commuting, records and car expenses' },
  ],
  related: [
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'what percentage of every 1099 payment to set aside for income and self-employment tax' },
    { title: '1099 vs W-2 calculator', path: '/diy/1099-vs-w2-calculator', note: 'compare 1099 take-home pay with a W-2 salary, benefits and self-employment tax' },
    { title: '1099 quarterly tax calculator', path: '/diy/1099-quarterly-tax-calculator', note: 'work out your quarterly estimated tax payments and due dates' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'turn your W-2 salary into the hourly rate that actually replaces it' },
    { title: 'Freelance timesheet calculator', path: '/diy/freelance-timesheet-calculator', note: 'turn hours worked into billable time and an invoice total' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcMileage positionally
  // (lengthFt=totalMiles, spacingFt=businessMiles, heightFt=businessUsePct,
  // style=rateCents, gates=unused) and fails the deploy if any listed
  // value differs.
  tests: [
    { name: 'worked example — 8000 total, 6000 business, 76c', input: { lengthFt: 8000, spacingFt: 6000, heightFt: 0, style: 76, gates: 0 }, expected: { totalMiles: 8000, businessMiles: 6000, personalMiles: 2000, deduction: 4560, effectivePerMile: 0.57, rateCents: 76 } },
    { name: 'Jan-Jun rate — 8000 total, 6000 business, 72.5c', input: { lengthFt: 8000, spacingFt: 6000, heightFt: 0, style: 72.5, gates: 0 }, expected: { totalMiles: 8000, businessMiles: 6000, personalMiles: 2000, deduction: 4350, effectivePerMile: 0.54, rateCents: 72.5 } },
    { name: 'business-use % — 8000 total, 75%', input: { lengthFt: 8000, spacingFt: 0, heightFt: 75, style: 76, gates: 0 }, expected: { totalMiles: 8000, businessMiles: 6000, personalMiles: 2000, deduction: 4560, effectivePerMile: 0.57, rateCents: 76 } },
    { name: 'default rate is 76c when missing', input: { lengthFt: 8000, spacingFt: 6000 }, expected: { totalMiles: 8000, businessMiles: 6000, personalMiles: 2000, deduction: 4560, effectivePerMile: 0.57, rateCents: 76 } },
    { name: 'coverage row 12000/9000/72.5c', input: { lengthFt: 12000, spacingFt: 9000, heightFt: 0, style: 72.5, gates: 0 }, expected: { totalMiles: 12000, businessMiles: 9000, personalMiles: 3000, deduction: 6525, effectivePerMile: 0.54, rateCents: 72.5 } },
    { name: 'coverage row 5000/75%/76c', input: { lengthFt: 5000, spacingFt: 0, heightFt: 75, style: 76, gates: 0 }, expected: { totalMiles: 5000, businessMiles: 3750, personalMiles: 1250, deduction: 2850, effectivePerMile: 0.57, rateCents: 76 } },
    { name: 'coverage row 20000/10000/72.5c', input: { lengthFt: 20000, spacingFt: 10000, heightFt: 0, style: 72.5, gates: 0 }, expected: { totalMiles: 20000, businessMiles: 10000, personalMiles: 10000, deduction: 7250, effectivePerMile: 0.36, rateCents: 72.5 } },
    { name: 'zero total', input: { lengthFt: 0, spacingFt: 0, heightFt: 0, style: 76, gates: 0 }, expected: { totalMiles: 0, businessMiles: 0, personalMiles: 0, deduction: 0, effectivePerMile: 0, rateCents: 0 } },
    { name: 'business miles clamp at total — 8000 total, 9000 business', input: { lengthFt: 8000, spacingFt: 9000, heightFt: 0, style: 76, gates: 0 }, expected: { totalMiles: 8000, businessMiles: 8000, personalMiles: 0, deduction: 6080, effectivePerMile: 0.76, rateCents: 76 } },
    { name: 'pct clamps at 100% — 10000 total, 150%', input: { lengthFt: 10000, spacingFt: 0, heightFt: 150, style: 76, gates: 0 }, expected: { totalMiles: 10000, businessMiles: 10000, personalMiles: 0, deduction: 7600, effectivePerMile: 0.76, rateCents: 76 } },
    { name: 'fractional rounding — 7345 total, 5123 business, 76c', input: { lengthFt: 7345, spacingFt: 5123, heightFt: 0, style: 76, gates: 0 }, expected: { totalMiles: 7345, businessMiles: 5123, personalMiles: 2222, deduction: 3893.48, effectivePerMile: 0.53, rateCents: 76 } },
  ],
};

export function mileageCalculatorPage(opts) {
  return diyToolPage(mileagePost, opts);
}
