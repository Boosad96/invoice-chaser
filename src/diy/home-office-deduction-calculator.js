// Home Office Deduction Calculator — simplified method vs regular method.
// Live pattern follows src/diy/1099-vs-w2-calculator.js. Tax figures are
// from the IRS, verified on irs.gov 2026-11-17: the simplified option is
// $5 per square foot of office space, up to a maximum of 300 square feet,
// so the most it can produce is $1,500 a year (IRS Simplified option for
// home office deduction; IRS Topic 509; IRS Publication 587).
// Maths (hand-verified in node, see tests below):
//  simplifiedDeduction = min(officeSqFt, 300) x $5, rounded to 2 dp.
//  businessUsePct       = min(officeSqFt, totalSqFt) / totalSqFt x 100,
//                         rounded to 2 dp. The office share can never
//                         exceed 100% of the home.
//  regularDeduction     = business-use share x annual home expenses,
//                         rounded to 2 dp, using the unrounded share so
//                         the table never disagrees with the percentage.
//  Zero or negative office size, or a zero/negative total home size,
//  returns all zeros (no division by zero, no negative deduction).
//  Check case 150 sq ft office, 1,500 sq ft home, $24,000 expenses:
//  simplified $750; business-use 10%; regular $2,400.
// The deduction cannot exceed the gross income from the business use of
// the home less other business expenses, and the space must be used
// regularly and exclusively for business — the calculator estimates the
// amount, it does not test whether you qualify. W-2 employees cannot
// claim it on a federal return: employee business expenses were
// eliminated for tax years after 2017.

import { diyToolPage } from './template.js';

export function calcHomeOffice(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.officeSqFt;
    spacingFt = o.spacingFt != null ? o.spacingFt : (o.widthFt != null ? o.widthFt : o.totalSqFt);
    heightFt = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : o.homeExpenses);
    style = o.style != null ? o.style : (o.bagLb != null ? o.bagLb : o.unused1);
    gates = o.gates != null ? o.gates : (o.wastePct != null ? o.wastePct : o.unused2);
  }
  var office = Math.max(0, Number(lengthFt) || 0);
  var total = Math.max(0, Number(spacingFt) || 0);
  var expenses = Math.max(0, Number(heightFt) || 0);
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  if (office <= 0 || total <= 0) return { simplifiedDeduction: 0, businessUsePct: 0, regularDeduction: 0 };
  var simplified = r2(Math.min(office, total, 300) * 5);
  var share = Math.min(office, total) / total;
  var pct = r2(share * 100);
  var regular = r2(share * expenses);
  return {
    simplifiedDeduction: simplified,
    businessUsePct: pct,
    regularDeduction: regular,
  };
}

export const homeOfficePost = {
  slug: 'home-office-deduction-calculator',
  path: '/diy/home-office-deduction-calculator',
  title: 'Home Office Deduction Calculator: Simplified vs Regular',
  h1: 'Home office deduction calculator: simplified vs regular method',
  keyword: 'home office deduction calculator',
  description: 'Free home office deduction calculator: compare the IRS simplified method at $5 per square foot with the regular method on your real home expenses.',
  toolName: 'Home Office Deduction Calculator',
  featureList: 'Simplified method deduction at $5 per square foot capped at 300 square feet, business-use percentage of the home, regular method estimate from annual home expenses, side-by-side comparison, worked example and office-size table',
  crumb: 'Home office deduction calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 150 square foot office in a 1500 square foot home gives a 750 dollar simplified deduction at 5 dollars per square foot, and a business-use share of 10 percent. The regular method applies that 10 percent to your home expenses, so 24000 dollars of costs gives a 2400 dollar estimate. Enter your office size, home size and yearly home expenses below to compare both methods for your home.',
  intro: 'A 150 sq ft office in a 1,500 sq ft home is worth a $750 simplified deduction — 150 × $5 — while the regular method gives $2,400, which is 10% of $24,000 in annual home expenses. This calculator works out both IRS methods from the same three numbers: your office size, your total home size, and what your home costs to run each year. The simplified method is quick and needs no records; the regular method takes more paperwork but usually pays more when your home costs are high.',
  calcFn: calcHomeOffice,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Office size (sq ft)<br><input id="r-office" type="number" min="0" value="150" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Total home size (sq ft)<br><input id="r-total" type="number" min="0" value="1500" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Annual home expenses — rent, mortgage interest, utilities, insurance, repairs ($)<br><input id="r-expenses" type="number" min="0" value="24000" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcHomeOfficeUI()">Compare both methods</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcHomeOfficeUI(){'
    + 'var office=rnum("r-office",150);var total=rnum("r-total",1500);var expenses=rnum("r-expenses",24000);var res=document.getElementById("diy-results");'
    + 'if(!office||office<=0||!total||total<=0){res.innerHTML="<p>Enter your office size and your total home size to compare the two methods.</p>";return;}'
    + 'var r=calcHomeOffice(office,total,expenses,0,0);'
    + 'var better=r.regularDeduction>r.simplifiedDeduction?"regular":"simplified";'
    + 'var html="<h3>Your home office deduction</h3><p style=\\"font-size:22px\\"><b>Better method: "+better+" — $"+Math.max(r.simplifiedDeduction,r.regularDeduction).toLocaleString()+"</b></p><p>Simplified method: <b>$"+r.simplifiedDeduction.toLocaleString()+"</b> ("+Math.min(office,300).toLocaleString()+" sq ft x $5)<br>Business-use percentage: <b>"+r.businessUsePct+"%</b><br>Regular method: <b>$"+r.regularDeduction.toLocaleString()+"</b> ("+r.businessUsePct+"% of $"+expenses.toLocaleString()+" in home expenses)</p><p style=\\"font-size:14px\\">The simplified method is capped at 300 sq ft, so it never goes above $1,500. The regular method has no cap but needs Form 8829 and records of every expense. This is an estimate, not tax advice — check that your space meets the regular and exclusive use tests before you claim it.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcHomeOfficeUI();',
  formulaH2: 'How do you work out your home office deduction?',
  formulaHtml: '<p>Three pieces of arithmetic, all from the same three numbers:</p><ul>'
    + '<li><b>Simplified deduction.</b> min(office sq ft, 300) × $5. The IRS sets a standard $5 per square foot for the part of the home used for business, up to a maximum of 300 square feet, so the most this method can produce is $1,500 a year. A 150 sq ft office: 150 × $5 = $750. A 400 sq ft office still counts only 300 sq ft: 300 × $5 = $1,500. You claim it directly on Schedule C and you do not file Form 8829, and no depreciation is claimed for the year.</li>'
    + '<li><b>Business-use percentage.</b> Office sq ft ÷ total home sq ft × 100. This is the share of the home the business uses, and it is the heart of the regular method. A 150 sq ft office in a 1,500 sq ft home: 150 ÷ 1,500 = 10%. The share can never pass 100%, so an office larger than the home is capped at 100% in this calculator.</li>'
    + '<li><b>Regular method estimate.</b> Business-use share × annual home expenses. Add up what the home costs to run for the year — rent or mortgage interest, utilities, insurance, repairs and maintenance — and take your business-use share of it. 10% × $24,000 = $2,400. On the real return this is figured on Form 8829, which also handles depreciation and the rule that the deduction cannot exceed the gross income from the business use of the home.</li></ul>'
    + '<p>The two methods are a choice you make each year on your original, timely filed return, and you cannot switch methods for the same year once you have chosen. The simplified method trades a bigger number for no record-keeping; the regular method trades paperwork for the full share of your real costs, including depreciation — which is also why it can mean depreciation recapture when you sell the home.</p>',
  exampleH2: 'What does a 150 sq ft office in a 1,500 sq ft home deduct?',
  workedExampleHtml: '<p>A 150 sq ft office in a 1,500 sq ft home, with $24,000 of annual home expenses:</p><ul>'
    + '<li>Simplified deduction: min(150, 300) × $5 = 150 × $5 = <b>$750</b></li>'
    + '<li>Business-use percentage: 150 ÷ 1,500 × 100 = <b>10%</b></li>'
    + '<li>Regular method estimate: 10% × $24,000 = <b>$2,400</b></li></ul>'
    + '<p>The regular method wins here by $1,650, because 10% of $24,000 in home costs is far more than the $5-per-square-foot flat rate. That is the usual pattern when home costs are high: the simplified method is worth it for a small office or low costs, and the regular method pulls ahead once the home is expensive to run. Run your own numbers above before you pick, and remember the deduction is capped by your business income either way.</p>',
  coverageH2: 'How much can you deduct for different office sizes?',
  coverageColumns: [
    { key: 'label', head: 'Office and home' },
    { key: 'simplifiedDeduction', head: 'Simplified deduction ($)' },
    { key: 'businessUsePct', head: 'Business-use %' },
    { key: 'regularDeduction', head: 'Regular method estimate ($)' },
  ],
  coverageRows: [
    { label: '100 sq ft office, 1,200 sq ft home', input: { lengthFt: 100, spacingFt: 1200, heightFt: 18000, style: 0, gates: 0 } },
    { label: '150 sq ft office, 1,500 sq ft home', input: { lengthFt: 150, spacingFt: 1500, heightFt: 24000, style: 0, gates: 0 } },
    { label: '200 sq ft office, 2,000 sq ft home', input: { lengthFt: 200, spacingFt: 2000, heightFt: 30000, style: 0, gates: 0 } },
    { label: '400 sq ft office, 2,000 sq ft home', input: { lengthFt: 400, spacingFt: 2000, heightFt: 30000, style: 0, gates: 0 } },
  ],
  coverageNote: 'All rows: annual home expenses as listed in the worked example pattern ($18,000, $24,000, $30,000, $30,000). The 400 sq ft row shows the simplified cap at work — the simplified deduction stops at $1,500 while the regular estimate keeps growing.',
  costH2: 'Which method saves you more: simplified or regular?',
  costHtml: '<p>It depends on two things: how big the office is and how much the home costs. The simplified method pays $5 per square foot and stops at $1,500, so it is best when the office is small or the home is cheap to run — a 100 sq ft office gives $500 with no receipts, no Form 8829 and no depreciation to track. Once the office passes about 200 sq ft in a home with real rent or mortgage costs, the regular method usually wins, as the worked example shows: $2,400 against $750.</p>'
    + '<p>The regular method has costs of its own that never show up in the arithmetic. You need records of every home expense, you file Form 8829, and you claim depreciation on the business share of the home — which the IRS taxes back as recapture when you sell. The simplified method claims no depreciation, so there is nothing to recapture later. If your home costs are close to the line, that future tax bill can be worth more than the extra deduction today.</p>'
    + '<p>One limit applies to both methods and catches people out: the deduction cannot exceed the gross income from the business use of the home, after your other business expenses. If the business earns little in its first year, the simplified deduction is cut down to what is left and the unused part is lost, while some unused regular-method expenses may carry forward. Check your business income first — a big office in a losing year deducts nothing either way.</p>',
  faqH2: 'What do people ask about the home office deduction?',
  faqs: [
    { q: 'Can a W-2 employee claim the home office deduction?', a: 'No, not on a federal return. The IRS eliminated miscellaneous itemized deductions for employee business expenses for tax years after 2017, so remote employees cannot deduct home office costs even when they work from home full time. The deduction is for self-employed people who report business income, usually on Schedule C, and meet the regular and exclusive use tests.' },
    { q: 'What counts as a home office for the deduction?', a: 'The space must be used regularly and exclusively for business, which means an area set aside for work and not used for personal activities. A spare bedroom used only as an office qualifies, but a kitchen table or a living room corner does not. The office must be your principal place of business or a place where you meet clients.' },
    { q: 'Should I use the simplified method or the regular method?', a: 'Compare both and take the larger number, since you choose a method each year on your original return. The simplified method wins when your office is small or your home costs are low, because 150 square feet gives 750 dollars with no records. The regular method usually wins for a larger office or high rent, mortgage interest and utilities.' },
    { q: 'Can the home office deduction be more than my business income?', a: 'No, the deduction cannot exceed the gross income from the business use of your home minus your other business expenses. If your business earns little, the simplified deduction is limited to what is left, and the unused part is lost. Under the regular method, some unused expenses may carry forward to a later year instead.' },
  ],
  sources: [
    { text: 'Simplified option for home office deduction — $5 per square foot, maximum 300 square feet', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/simplified-option-for-home-office-deduction', note: 'IRS — the simplified rate, the 300 sq ft cap, and the method comparison table' },
    { text: 'Topic 509, Business use of home — regular method and simplified option', url: 'https://www.irs.gov/taxtopics/tc509', note: 'IRS — both methods, deductible expenses, and who qualifies' },
    { text: 'Publication 587, Business Use of Your Home', url: 'https://www.irs.gov/publications/p587', note: 'IRS — the full rules, exclusive and regular use tests, worksheets and Form 8829' },
  ],
  related: [
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'what percentage of every payment to set aside for income tax, including the home office saving' },
    { title: '1099 vs W-2 calculator', path: '/diy/1099-vs-w2-calculator', note: 'compare 1099 take-home pay with a W-2 salary before you price your work' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'turn your costs, including the home office, into the hourly rate that covers them' },
    { title: 'Retainer rate calculator', path: '/diy/retainer-rate-calculator', note: 'price a monthly retainer from your hourly rate, hours and discount' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcHomeOffice positionally
  // (lengthFt=officeSqFt, spacingFt=totalSqFt, heightFt=homeExpenses,
  // style=unused, gates=unused) and fails the deploy if any listed
  // value differs.
  tests: [
    { name: 'worked example — 150 sq ft, 1,500 sq ft home, $24,000 expenses', input: { lengthFt: 150, spacingFt: 1500, heightFt: 24000, style: 0, gates: 0 }, expected: { simplifiedDeduction: 750, businessUsePct: 10, regularDeduction: 2400 } },
    { name: 'coverage row — 100 sq ft, 1,200 sq ft home, $18,000', input: { lengthFt: 100, spacingFt: 1200, heightFt: 18000, style: 0, gates: 0 }, expected: { simplifiedDeduction: 500, businessUsePct: 8.33, regularDeduction: 1500 } },
    { name: 'coverage row — 200 sq ft, 2,000 sq ft home, $30,000', input: { lengthFt: 200, spacingFt: 2000, heightFt: 30000, style: 0, gates: 0 }, expected: { simplifiedDeduction: 1000, businessUsePct: 10, regularDeduction: 3000 } },
    { name: 'simplified cap — 400 sq ft office, 2,000 sq ft home, $30,000', input: { lengthFt: 400, spacingFt: 2000, heightFt: 30000, style: 0, gates: 0 }, expected: { simplifiedDeduction: 1500, businessUsePct: 20, regularDeduction: 6000 } },
    { name: 'fractional rounding — 125 sq ft, 1,750 sq ft home, $21,000', input: { lengthFt: 125, spacingFt: 1750, heightFt: 21000, style: 0, gates: 0 }, expected: { simplifiedDeduction: 625, businessUsePct: 7.14, regularDeduction: 1500 } },
    { name: 'zero office', input: { lengthFt: 0, spacingFt: 1500, heightFt: 24000, style: 0, gates: 0 }, expected: { simplifiedDeduction: 0, businessUsePct: 0, regularDeduction: 0 } },
    { name: 'zero total home size', input: { lengthFt: 150, spacingFt: 0, heightFt: 24000, style: 0, gates: 0 }, expected: { simplifiedDeduction: 0, businessUsePct: 0, regularDeduction: 0 } },
    { name: 'office larger than home — 500 sq ft office, 400 sq ft home, $12,000', input: { lengthFt: 500, spacingFt: 400, heightFt: 12000, style: 0, gates: 0 }, expected: { simplifiedDeduction: 1500, businessUsePct: 100, regularDeduction: 12000 } },
    { name: 'negative office', input: { lengthFt: -50, spacingFt: 1500, heightFt: 24000, style: 0, gates: 0 }, expected: { simplifiedDeduction: 0, businessUsePct: 0, regularDeduction: 0 } },
  ],
};

export function homeOfficeCalculatorPage(opts) {
  return diyToolPage(homeOfficePost, opts);
}
