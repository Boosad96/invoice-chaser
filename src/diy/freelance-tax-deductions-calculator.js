// Freelance Tax Deductions Calculator — Schedule C business deductions
// for a sole proprietor, plus estimated federal income tax saved at the
// user's marginal federal tax rate. State tax is NOT included anywhere
// on this page, and the result is federal income tax only (see the FAQ
// on self-employment tax for why the real total saving is usually higher).
//
// Every category below was verified from IRS sources before writing
// (all curl-checked HTTP 200 on 2026-11-17):
//  Advertising — Schedule C line 8 is the advertising line (Part II
//    expenses, lines 8 through 27a); Bonsai's software-developer
//    deductions guide confirms advertising is deductible.
//  Software / subscriptions — Schedule C Part V "Other Expenses"
//    lists "Technology and software tools" as an other expense.
//  Home office — Schedule C line 30, business use of your home,
//    via Form 8829 or the simplified method; IRS home-office page.
//  Supplies — Schedule C line 22 (materials and supplies consumed
//    in the business) and line 18 (office supplies and postage).
//  Professional development / education — IRS Topic 513 and
//    Publication 970: work-related education that maintains or
//    improves skills in your present work is deductible; education
//    that qualifies you for a new trade or business is not.
//  Business travel — Schedule C line 24a: lodging and transportation
//    for overnight business travel away from your tax home.
//  Business meals — Schedule C line 24b: "In most cases, you can
//    deduct only 50% of your business meal expenses." The calculator
//    applies the 50% limit to the meals input (80% only for workers
//    under DOT hours-of-service limits, not modelled here).
//  Health insurance premiums — NOT a Schedule C deduction. Schedule
//    C line 14 says self-employed health-plan contributions do NOT
//    go on line 14; they are deductible as an adjustment to income
//    on Schedule 1 (Form 1040), line 17, using Form 7206. The
//    calculator still includes them in the tax saved, because they
//    lower taxable income at the marginal rate, and labels them
//    separately from the Schedule C total.
//  Phone / internet — Schedule C line 25 (utilities) covers the
//    business portion, including local telephone service; the base
//    rate of the first phone line into the home is NOT deductible.
//    Enter the business portion only.
// No category was dropped: all nine verified deductible (with the
// meals 50% limit and the health-insurance Schedule 1 routing noted).
//
// Maths (hand-verified in node before writing):
//  otherDeductions = advertising + software + homeOffice + supplies
//    + education + travel + phoneInternet (each clamped at 0).
//    In the positional call form the caller passes this subtotal
//    directly as the first argument (see below).
//  mealsDeductible = 50% x meals, rounded to 2 dp.
//  totalDeductions = otherDeductions + mealsDeductible
//    + healthInsurance, rounded to 2 dp.
//  taxSaved = totalDeductions x marginalRatePct / 100, rounded
//    to 2 dp. The rate defaults to 22% when blank and is clamped
//    to 0-100%. No deduction amount is hardcoded as a fact: the
//    worked-example amounts are illustrative and labelled as such.
//  Check case (worked example): other 6500, meals 2000, health
//    1000, rate 22% -> mealsDeductible 1000, total 8500,
//    taxSaved 8500 x 22% = 1870.
//  Other subtotal check: 1200 + 900 + 1800 + 500 + 700 + 1000
//    + 400 = 6500.
//
// Dual call form (same pattern as calcSolo401k):
//  Positional: calcTaxDeductions(other, meals, health, ratePct, unused)
//    where other is the subtotal of the seven fully-deductible
//    Schedule C categories. This is the form scripts/diy-verify.js
//    tests and the form the coverage table is rendered from.
//  Single object: calcTaxDeductions({ advertising, software,
//    homeOffice, supplies, education, travel, phoneInternet, meals,
//    healthInsurance, ratePct }) — the form the page glue calls with
//    the nine per-category inputs. The object form also accepts the
//    five slot keys (lengthFt / spacingFt / heightFt / style /
//    gates, plus widthFt / thicknessIn / bagLb aliases); when
//    lengthFt is present the slot values win, so a coverage row
//    carrying both forms computes identically either way. Every
//    coverage row in this file carries both forms with slot values
//    equal to the sums of its named categories, and the object-form
//    (named-only) result was checked in node to match the slot
//    result for each row before writing.

import { diyToolPage } from './template.js';

export function calcTaxDeductions(lengthFt, spacingFt, heightFt, style, gates) {
  var o = null;
  if (lengthFt && typeof lengthFt === 'object') o = lengthFt;
  var other, meals, health, ratePct;
  if (o) {
    if (o.lengthFt != null) {
      other = o.lengthFt;
      meals = o.spacingFt != null ? o.spacingFt : (o.widthFt != null ? o.widthFt : o.meals);
      health = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : o.healthInsurance);
      ratePct = o.style != null ? o.style : (o.bagLb != null ? o.bagLb : o.ratePct);
    } else {
      var nonNeg = function (v) { return Math.max(0, Number(v) || 0); };
      other = nonNeg(o.advertising) + nonNeg(o.software) + nonNeg(o.homeOffice) + nonNeg(o.supplies) + nonNeg(o.education) + nonNeg(o.travel) + nonNeg(o.phoneInternet);
      meals = o.meals;
      health = o.healthInsurance;
      ratePct = o.ratePct != null ? o.ratePct : (o.marginalRatePct != null ? o.marginalRatePct : o.rate);
    }
  } else {
    other = lengthFt;
    meals = spacingFt;
    health = heightFt;
    ratePct = style;
  }
  var r2 = function (x) { return Math.round(x * 100 + 1e-9) / 100; };
  other = Math.max(0, Number(other) || 0);
  meals = Math.max(0, Number(meals) || 0);
  health = Math.max(0, Number(health) || 0);
  var rate = Number(ratePct);
  rate = isNaN(rate) ? 22 : Math.min(100, Math.max(0, rate));
  var mealsDeductible = r2(meals * 0.5);
  var totalDeductions = r2(other + mealsDeductible + health);
  var taxSaved = r2(totalDeductions * rate / 100);
  return {
    otherDeductions: r2(other),
    mealsDeductible: mealsDeductible,
    healthInsurance: r2(health),
    totalDeductions: totalDeductions,
    taxSaved: taxSaved,
  };
}

export const freelanceTaxDeductionsPost = {
  slug: 'freelance-tax-deductions-calculator',
  path: '/diy/freelance-tax-deductions-calculator',
  title: 'Freelance Tax Deductions Calculator: Schedule C 2026',
  h1: 'Freelance tax deductions calculator: how much can you save on Schedule C?',
  keyword: 'freelance tax deductions calculator',
  description: 'Free freelance tax deductions calculator: add up Schedule C deductions in 9 categories, apply the 50% meals limit, and estimate federal tax saved.',
  toolName: 'Freelance Tax Deductions Calculator',
  featureList: 'Nine Schedule C deduction categories including advertising, software, home office, supplies, education, travel, meals at the 50 percent limit, health insurance and phone and internet, total deductions and estimated federal income tax saved at your marginal rate, worked example and comparison table',
  crumb: 'Freelance tax deductions calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A freelancer with 8500 dollars of Schedule C deductions at a 22 percent marginal rate saves about 1870 dollars in federal tax. Business meals count at only half their cost, so 2000 dollars of meals adds just 1000 dollars to the total. Enter your amounts below and the calculator adds up all nine categories for you.',
  intro: 'With $8,500 of deductions at a 22% marginal federal rate, a freelancer saves about $1,870 in federal income tax — and business meals only count at half their cost, so $2,000 of meals adds just $1,000. This calculator adds up nine Schedule C categories, applies the IRS 50% meals limit, and estimates the federal tax saved at the marginal rate you enter. State tax is not included, and the result covers federal income tax only.',
  calcFn: calcTaxDeductions,
  calculatorHtml: '<label>Advertising ($)<br><input id="d-adv" type="number" min="0" value="1200" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Software and subscriptions ($)<br><input id="d-soft" type="number" min="0" value="900" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Home office ($)<br><input id="d-home" type="number" min="0" value="1800" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Supplies ($)<br><input id="d-sup" type="number" min="0" value="500" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Professional development and education ($)<br><input id="d-edu" type="number" min="0" value="700" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Business travel ($)<br><input id="d-travel" type="number" min="0" value="1000" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Business meals — full amount spent ($, only 50% counts)<br><input id="d-meals" type="number" min="0" value="2000" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Health insurance premiums ($)<br><input id="d-health" type="number" min="0" value="1000" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Phone and internet — business portion only ($)<br><input id="d-phone" type="number" min="0" value="400" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Your marginal federal tax rate (%)<br><input id="d-rate" type="number" min="0" max="100" value="22" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<p><button class="btn" onclick="calcTaxDeductionsUI()">Work out my tax saved</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcTaxDeductionsUI(){'
    + 'var res=document.getElementById("diy-results");'
    + 'var r=calcTaxDeductions({advertising:rnum("d-adv",0),software:rnum("d-soft",0),homeOffice:rnum("d-home",0),supplies:rnum("d-sup",0),education:rnum("d-edu",0),travel:rnum("d-travel",0),meals:rnum("d-meals",0),healthInsurance:rnum("d-health",0),phoneInternet:rnum("d-phone",0),ratePct:rnum("d-rate",22)});'
    + 'var rate=rnum("d-rate",22);'
    + 'var html="<h3>Your freelance tax deductions</h3><p style=\\"font-size:22px\\"><b>Estimated federal tax saved: $"+r.taxSaved.toLocaleString()+"</b></p><p>Total deductions: <b>$"+r.totalDeductions.toLocaleString()+"</b><br>Other Schedule C deductions: <b>$"+r.otherDeductions.toLocaleString()+"</b><br>Business meals deductible (50% of $"+rnum("d-meals",0).toLocaleString()+"): <b>$"+r.mealsDeductible.toLocaleString()+"</b><br>Health insurance premiums (Schedule 1, not Schedule C): <b>$"+r.healthInsurance.toLocaleString()+"</b><br>Marginal federal rate used: <b>"+rate+"%</b></p><p style=\\"font-size:14px\\">Federal income tax only — state tax is not included. Schedule C deductions also lower self-employment tax, so your total saving is usually higher than this figure.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcTaxDeductionsUI();',
  formulaH2: 'How do freelance tax deductions work on Schedule C?',
  formulaHtml: '<p>Four steps, all from the amounts you enter above. Every rule below is from the IRS — see the sources at the bottom of the page.</p><ul>'
    + '<li><b>Add up the fully deductible categories.</b> Advertising, software and subscriptions, home office, supplies, professional development and education, business travel, and the business portion of phone and internet all count in full, as long as each expense is ordinary and necessary for your freelance business. In the worked example these seven add up to $6,500.</li>'
    + '<li><b>Halve the business meals.</b> The IRS lets you deduct only 50% of business meal expenses, so $2,000 of meals adds $1,000 to the total. Entertainment is not deductible at all, so keep it out of the meals box entirely.</li>'
    + '<li><b>Add health insurance separately.</b> Self-employed health insurance premiums are not a Schedule C deduction — they are an adjustment to income on Schedule 1, using Form 7206. They still lower your taxable income at your marginal rate, so the calculator includes them in the tax saved and shows them on their own line.</li>'
    + '<li><b>Multiply by your marginal federal rate.</b> Total deductions × your marginal federal tax rate = estimated federal income tax saved. At $8,500 of deductions and 22%, that is $8,500 × 22% = $1,870. State tax is not included in this figure at all.</li></ul>'
    + '<p>Enter the business portion only for shared costs. Your phone and internet box should hold the freelance share, not the whole household bill — the IRS does not allow the base rate of the first phone line into your home. The same rule applies to the home office box: only the part of the home used regularly and exclusively for business counts.</p>',
  exampleH2: 'What does 8500 dollars of freelance deductions save at 22 percent?',
  workedExampleHtml: '<p>Illustrative example — these amounts are examples, not IRS figures. A freelancer enters the following for the year:</p><ul>'
    + '<li>Advertising: <b>$1,200</b></li>'
    + '<li>Software and subscriptions: <b>$900</b></li>'
    + '<li>Home office: <b>$1,800</b></li>'
    + '<li>Supplies: <b>$500</b></li>'
    + '<li>Professional development and education: <b>$700</b></li>'
    + '<li>Business travel: <b>$1,000</b></li>'
    + '<li>Phone and internet (business portion): <b>$400</b></li>'
    + '<li>Other Schedule C deductions: $1,200 + $900 + $1,800 + $500 + $700 + $1,000 + $400 = <b>$6,500</b></li>'
    + '<li>Business meals: $2,000 spent, only 50% deductible = <b>$1,000</b></li>'
    + '<li>Health insurance premiums (Schedule 1): <b>$1,000</b></li>'
    + '<li>Total deductions: $6,500 + $1,000 + $1,000 = <b>$8,500</b></li>'
    + '<li>Estimated federal tax saved at 22%: $8,500 × 22% = <b>$1,870</b></li></ul>'
    + '<p>Check the meals limit: without it the total would be $9,500 and the saving would look like $2,090 — the 50% rule takes $180 off the saving at this rate. At a 12% marginal rate the same $8,500 of deductions would save $1,020, and at 24% it would save $2,040, which is why the rate you enter matters as much as the deductions themselves.</p>',
  coverageH2: 'How much tax do freelancers save at different deduction totals?',
  coverageColumns: [
    { key: 'label', head: 'Example year' },
    { key: 'otherDeductions', head: 'Other Schedule C deductions ($)' },
    { key: 'mealsDeductible', head: 'Meals deductible at 50% ($)' },
    { key: 'healthInsurance', head: 'Health insurance ($)' },
    { key: 'totalDeductions', head: 'Total deductions ($)' },
    { key: 'taxSaved', head: 'Federal tax saved ($)' },
  ],
  coverageRows: [
    { label: 'Worked example — $8,500 at 22%', input: { lengthFt: 6500, spacingFt: 2000, heightFt: 1000, style: 22, gates: 0, advertising: 1200, software: 900, homeOffice: 1800, supplies: 500, education: 700, travel: 1000, phoneInternet: 400, meals: 2000, healthInsurance: 1000, ratePct: 22 } },
    { label: 'Smaller year — $3,200 at 12%', input: { lengthFt: 2400, spacingFt: 600, heightFt: 500, style: 12, gates: 0, advertising: 500, software: 300, homeOffice: 600, supplies: 200, education: 200, travel: 400, phoneInternet: 200, meals: 600, healthInsurance: 500, ratePct: 12 } },
    { label: 'Bigger year — $16,000 at 24%', input: { lengthFt: 11600, spacingFt: 4000, heightFt: 2400, style: 24, gates: 0, advertising: 2000, software: 1500, homeOffice: 3000, supplies: 800, education: 1200, travel: 2500, phoneInternet: 600, meals: 4000, healthInsurance: 2400, ratePct: 24 } },
    { label: 'No meals or health insurance — $5,000 at 22%', input: { lengthFt: 5000, spacingFt: 0, heightFt: 0, style: 22, gates: 0, advertising: 1500, software: 800, homeOffice: 1200, supplies: 500, education: 400, travel: 400, phoneInternet: 200, meals: 0, healthInsurance: 0, ratePct: 22 } },
  ],
  coverageNote: 'Each row is computed from the calculator itself. The per-category amounts behind each row are listed in the worked example and the page text: meals are halved before they enter the total, and health insurance is a Schedule 1 adjustment, not a Schedule C line.',
  costH2: 'What should you watch out for with freelance tax deductions?',
  costHtml: '<p>Only ordinary and necessary expenses count — costs that are common in your line of freelance work and helpful for it. A personal expense with a business label on it does not become deductible, and the same dollar cannot be deducted twice, so do not put home-office utilities in both the home office box and the phone and internet box.</p>'
    + '<p>Education has a boundary worth knowing. A course that maintains or improves the skills you use in your current freelance work counts, but a course that qualifies you for a brand new trade or business does not, and neither does schooling that meets the minimum requirements of a new job. Keep the course description and the receipt either way, so the purpose is clear if it is ever asked about.</p>'
    + '<p>Two things the result does not cover. First, state tax is not included — this is a federal income tax estimate only, and your state may tax the same income differently or not at all. Second, Schedule C deductions also lower your self-employment tax, because that tax is charged on net profit, so your real total saving is usually higher than the figure this calculator shows. Keep receipts and a simple log for every category you claim.</p>',
  faqs: [
    { q: 'Are business meals fully deductible for freelancers?', a: 'Only half of your business meals are deductible, so the calculator multiplies your meals amount by 50 percent before adding it to the total. The IRS states this 50 percent limit in the Schedule C instructions, and entertainment is not deductible at all. Keep meals and entertainment separate in your records.' },
    { q: 'Is health insurance a Schedule C deduction?', a: 'Health insurance is not a Schedule C expense, so it does not go on line 14 of the form. A self-employed person instead deducts premiums for themselves, a spouse and dependents as an adjustment to income on Schedule 1, using Form 7206. The calculator includes your premiums in the tax saved, because they lower taxable income at your marginal rate.' },
    { q: 'Can I deduct education and courses for my freelance work?', a: 'Education counts when it maintains or improves the skills you need in your freelance work, or when the law requires it to keep your work. Courses that qualify you for a new trade or business do not count, and neither does education that meets the minimum requirements of a new job. Keep the course description and receipt with your records.' },
    { q: 'Do I deduct the full cost of my phone and internet?', a: 'Only the business portion of your phone and internet counts, so work out the percentage you use for freelance work and enter that share. The IRS does not allow the base rate of the phone line into your home, though business lines above that base rate can count. A second line or a log makes the split easy to defend.' },
    { q: 'Does this calculator include state tax or self-employment tax?', a: 'State tax is not included, and the result covers federal income tax only. Schedule C deductions also lower your self-employment tax, because that tax is charged on net profit, so your real total saving is usually higher than the figure shown here. A higher marginal rate also means each extra dollar of deductions saves more federal tax.' },
  ],
  sources: [
    { text: 'IRS — Instructions for Schedule C: lines 18, 22, 24a, 24b (50% meals limit), 25 (utilities and telephone) and 30 (business use of home)', url: 'https://www.irs.gov/instructions/i1040sc', note: 'IRS — the Schedule C line rules, including the 50% meals limit and the health insurance Schedule 1 routing' },
    { text: 'IRS — Publication 535, Business Expenses: what counts as an ordinary and necessary business expense', url: 'https://www.irs.gov/publications/p535', note: 'IRS — the general deductibility test behind every category' },
    { text: 'IRS — Home office deduction: regular and exclusive use, Form 8829 and the simplified method', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/home-office-deduction', note: 'IRS — the home office rules' },
    { text: 'IRS — Topic 513, Work-related education expenses: deductible when it maintains or improves skills in present work', url: 'https://www.irs.gov/taxtopics/tc513', note: 'IRS — the education boundary' },
    { text: 'IRS — About Form 7206, Self-Employed Health Insurance Deduction', url: 'https://www.irs.gov/forms-pubs/about-form-7206', note: 'IRS — health insurance as a Schedule 1 adjustment' },
    { text: 'Bonsai — Tax deductions for software developers: advertising, supplies, internet, phone, home office, health insurance', url: 'https://www.hellobonsai.com/tax-deductions/software-developers', note: 'Bonsai — the Track A evidence for freelancer deductions' },
  ],
  related: [
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'what percentage of every 1099 payment to set aside for income tax' },
    { title: '1099 quarterly tax calculator', path: '/diy/1099-quarterly-tax-calculator', note: 'work out each quarterly estimated payment, including self-employment tax' },
    { title: 'Home office deduction calculator', path: '/diy/home-office-deduction-calculator', note: 'work out the home office share by the simplified or actual method' },
    { title: '1099 vs W-2 calculator', path: '/diy/1099-vs-w2-calculator', note: 'compare take-home pay as a 1099 contractor against a W-2 salary' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'turn your target income into the hourly rate that actually pays it' },
    { title: 'Solo 401k contribution calculator', path: '/diy/solo-401k-contribution-calculator', note: 'your employee deferral, employer share and 50+ catch-up for 2026' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The
  // verify script calls calcTaxDeductions positionally
  // (lengthFt=other Schedule C subtotal, spacingFt=meals spent,
  // heightFt=health insurance, style=marginal rate %, gates=unused).
  tests: [
    { name: 'worked example — $6,500 other, $2,000 meals, $1,000 health, 22%', input: { lengthFt: 6500, spacingFt: 2000, heightFt: 1000, style: 22, gates: 0 }, expected: { otherDeductions: 6500, mealsDeductible: 1000, healthInsurance: 1000, totalDeductions: 8500, taxSaved: 1870 } },
    { name: 'smaller year — $2,400 other, $600 meals, $500 health, 12%', input: { lengthFt: 2400, spacingFt: 600, heightFt: 500, style: 12, gates: 0 }, expected: { otherDeductions: 2400, mealsDeductible: 300, healthInsurance: 500, totalDeductions: 3200, taxSaved: 384 } },
    { name: 'bigger year — $11,600 other, $4,000 meals, $2,400 health, 24%', input: { lengthFt: 11600, spacingFt: 4000, heightFt: 2400, style: 24, gates: 0 }, expected: { otherDeductions: 11600, mealsDeductible: 2000, healthInsurance: 2400, totalDeductions: 16000, taxSaved: 3840 } },
    { name: 'no meals or health insurance', input: { lengthFt: 5000, spacingFt: 0, heightFt: 0, style: 22, gates: 0 }, expected: { otherDeductions: 5000, mealsDeductible: 0, healthInsurance: 0, totalDeductions: 5000, taxSaved: 1100 } },
    { name: 'odd meals amount rounds to cents', input: { lengthFt: 1000, spacingFt: 555, heightFt: 0, style: 22, gates: 0 }, expected: { otherDeductions: 1000, mealsDeductible: 277.5, healthInsurance: 0, totalDeductions: 1277.5, taxSaved: 281.05 } },
    { name: 'fractional rounding', input: { lengthFt: 3333.33, spacingFt: 111.11, heightFt: 222.22, style: 22, gates: 0 }, expected: { otherDeductions: 3333.33, mealsDeductible: 55.56, healthInsurance: 222.22, totalDeductions: 3611.11, taxSaved: 794.44 } },
    { name: 'blank rate defaults to 22%', input: { lengthFt: 1000, spacingFt: 0, heightFt: 0, gates: 0 }, expected: { otherDeductions: 1000, mealsDeductible: 0, healthInsurance: 0, totalDeductions: 1000, taxSaved: 220 } },
    { name: 'zero everything', input: { lengthFt: 0, spacingFt: 0, heightFt: 0, style: 22, gates: 0 }, expected: { otherDeductions: 0, mealsDeductible: 0, healthInsurance: 0, totalDeductions: 0, taxSaved: 0 } },
    { name: 'negative inputs clamp to zero', input: { lengthFt: -500, spacingFt: -100, heightFt: -200, style: 22, gates: 0 }, expected: { otherDeductions: 0, mealsDeductible: 0, healthInsurance: 0, totalDeductions: 0, taxSaved: 0 } },
  ],
};

export function freelanceTaxDeductionsCalculatorPage(opts) {
  return diyToolPage(freelanceTaxDeductionsPost, opts);
}
