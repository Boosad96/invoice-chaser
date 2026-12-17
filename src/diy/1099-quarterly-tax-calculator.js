// 1099 Quarterly Estimated Tax Calculator — src/diy/1099-quarterly-tax-calculator.js
//
// 2027 figures, all verified live on 2026-11-17 (do not use figures from
// the task brief without checking — two of them needed correcting):
// - 2027 standard deduction: single $16,600, MFJ $33,200 (IRS Rev. Proc.
//   2026-35 s.3.15, announced in IR-2026-133, 5 Nov 2026).
// - 2027 federal brackets (Rev. Proc. 2026-35 s.3.01): single edges
//   $12,800 / $52,025 / $109,125 / $208,325 / $264,550 / $661,375;
//   MFJ edges $25,600 / $104,050 / $218,250 / $416,650 / $529,100 /
//   $793,650. Rates 10/12/22/24/32/35/37%.
// - Social Security wage base 2027: $192,300 (SSA 2027 fact sheet).
// - QBI deduction is 20%, NOT 23% (OBBBA made the 20% section 199A
//   deduction permanent; 23% was only in the House-passed version).
// - 2027 quarterly due dates: 15 Apr, 15 Jun, 15 Sep 2027 and 18 Jan 2028
//   (15 Jan 2028 is a Saturday, 17 Jan is MLK Day).
//
// CORRECTION 1 — QBI base: the brief said "QBI deduction (20% of
// (net - 1/2 SE tax))". That omits the IRS cap: the deduction cannot
// exceed 20% of taxable income before the QBI deduction (section
// 199A(b)(3)). This calculator applies the cap, exactly like
// src/diy/tax-set-aside-calculator.js: QBI = 20% of min(net income,
// taxable income before QBI). At $80k the brief's formula would give
// $14,870; the correct capped figure is $11,550.
// CORRECTION 2 — state tax basis: the brief says state rate x taxable
// income. Applied as specified (NOT net income, as the tax-set-aside
// calculator does). At $60k this gives $13,547 total (22.6%) vs the
// tax-set-aside calculator's $14,981 (25%) — the whole gap is the state
// basis, and the page states the basis openly.
//
// Model (same as tax-set-aside-calculator.js except the state basis):
// - Self-employment tax: 15.3% of 92.35% of net profit — 12.4% Social
//   Security up to the $192,300 wage base, 2.9% Medicare on everything,
//   0.9% extra Medicare over $200,000 single / $250,000 MFJ. Only when
//   net earnings reach $400. Deduct half of regular SE tax. Exclude Additional Medicare Tax.
// - Federal income tax: net - half regular SE tax - standard deduction - QBI
//   (20%, $400 minimum when business income is $1,000+, dropped
//   entirely above the $208,300 single / $416,600 MFJ threshold — the
//   real phase-out is gradual, so the estimate is conservative there).
// - State tax: flat rate x federal taxable income (a simplification —
//   most states use their own adjusted gross income and brackets).
// - Total annual tax = SE tax + federal + state. Quarterly = total / 4.
//   Still to pay = total - already paid.
// This is general information, not tax advice.
import { diyToolPage } from './template.js';

export function calcQuarterly(lengthFt, spacingFt, heightFt, style, gates) {
  var o = null;
  if (lengthFt && typeof lengthFt === 'object') o = lengthFt;
  var income = o ? (o.income != null ? o.income : o.lengthFt) : lengthFt;
  var stateRatePct = o ? (o.stateRatePct != null ? o.stateRatePct : (o.spacingFt != null ? o.spacingFt : o.widthFt)) : spacingFt;
  var filingStatus = o ? (o.filingStatus != null ? o.filingStatus : (o.heightFt != null ? o.heightFt : o.thicknessIn)) : heightFt;
  var qbiEligible = o ? (o.qbiEligible != null ? o.qbiEligible : (o.style != null ? o.style : o.bagLb)) : style;
  var alreadyPaid = o ? (o.alreadyPaid != null ? o.alreadyPaid : (o.gates != null ? o.gates : o.wastePct)) : gates;

  income = Math.max(0, Number(income) || 0);
  var st = Number(stateRatePct);
  stateRatePct = isNaN(st) ? 5 : Math.max(0, st);
  var mfj = Number(filingStatus) === 2;
  var qbi = qbiEligible !== 0 && qbiEligible !== '0' && qbiEligible !== false;
  alreadyPaid = Math.max(0, Number(alreadyPaid) || 0);

  var WAGE_BASE = 192300;
  var STD_DED = mfj ? 33200 : 16600;
  var QBI_THRESHOLD = mfj ? 416600 : 208300;
  var ADD_MED_THRESHOLD = mfj ? 250000 : 200000;

  // Self-employment tax on 92.35% of net profit; only when net earnings
  // reach $400.
  var seBase = Math.round(0.9235 * income * 100) / 100;
  var ssTax = 0;
  var medTax = 0;
  var addMedTax = 0;
  var seTax = 0;
  if (seBase >= 400) {
    ssTax = Math.round(0.124 * Math.min(seBase, WAGE_BASE));
    medTax = Math.round(0.029 * seBase);
    addMedTax = Math.round(0.009 * Math.max(0, seBase - ADD_MED_THRESHOLD));
    seTax = ssTax + medTax + addMedTax;
  }
  var halfSe = Math.round((ssTax + medTax) / 2); // Additional Medicare tax is not deductible.

  // Federal income tax: net - half regular SE tax - standard deduction - QBI.
  var taxableBeforeQbi = Math.max(0, income - halfSe - STD_DED);
  var qbiLimited = false;
  var qbiDeduction = 0;
  if (qbi && taxableBeforeQbi > 0) {
    if (taxableBeforeQbi > QBI_THRESHOLD) {
      qbiLimited = true;
      qbiDeduction = 0;
    } else {
      var qbiRaw = 0.20 * Math.min(income, taxableBeforeQbi);
      var qbiFloor = income >= 1000 ? Math.min(400, taxableBeforeQbi) : 0;
      qbiDeduction = Math.round(Math.max(qbiRaw, qbiFloor));
    }
  }
  var federalTaxable = Math.max(0, taxableBeforeQbi - qbiDeduction);
  var edges = mfj
    ? [25600, 104050, 218250, 416650, 529100, 793650]
    : [12800, 52025, 109125, 208325, 264550, 661375];
  var rates = [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
  var federalTax = 0;
  var prev = 0;
  for (var i = 0; i < edges.length; i++) {
    if (federalTaxable <= prev) break;
    federalTax += rates[i] * (Math.min(federalTaxable, edges[i]) - prev);
    prev = edges[i];
  }
  if (federalTaxable > prev) federalTax += rates[rates.length - 1] * (federalTaxable - prev);
  federalTax = Math.round(federalTax);

  // State tax as a flat rate on federal taxable income (not net income).
  var stateTax = Math.round(stateRatePct / 100 * federalTaxable);

  var totalTax = seTax + federalTax + stateTax;
  var effectivePct = income > 0 ? Math.round(totalTax * 1000 / income) / 10 : 0;
  var quarterly = Math.round(totalTax / 4);
  var remaining = Math.max(0, totalTax - alreadyPaid);

  return {
    income: income,
    stateRatePct: stateRatePct,
    filingStatus: mfj ? 2 : 1,
    seBase: seBase,
    ssTax: ssTax,
    medTax: medTax,
    addMedTax: addMedTax,
    seTax: seTax,
    halfSe: halfSe,
    stdDed: STD_DED,
    qbiDeduction: qbiDeduction,
    qbiLimited: qbiLimited,
    federalTaxable: federalTaxable,
    federalTax: federalTax,
    stateTax: stateTax,
    totalTax: totalTax,
    effectivePct: effectivePct,
    quarterly: quarterly,
    alreadyPaid: alreadyPaid,
    remaining: remaining
  };
}

export const quarterlyTaxPost = {
  slug: '1099-quarterly-tax-calculator',
  path: '/diy/1099-quarterly-tax-calculator',
  title: '1099 Quarterly Tax Calculator — 2027 Estimated Payments',
  h1: '1099 quarterly tax calculator: how much should you pay each quarter in 2027?',
  keyword: '1099 quarterly tax calculator',
  description: 'Free 1099 quarterly tax calculator: work out your 2027 estimated tax from self-employment tax, federal brackets and state tax, split into four payments.',
  toolName: '1099 Quarterly Estimated Tax Calculator',
  featureList: '2027 rates: standard deduction $16,600 single / $33,200 joint, QBI deduction 20%, Social Security wage base $192,300, splits the bill into self-employment tax, federal income tax and state tax, gives the quarterly payment and what is still to pay',
  crumb: '1099 quarterly tax calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A single freelancer with 80000 dollars of net income in 2027 owes about 18902 dollars of tax, or 4726 dollars per quarter, after self-employment tax, federal income tax and a 5 percent state estimate. That is about 24 percent of net income, and the calculator below works out your own quarterly payment from your income, filing status and state rate. Pay the four instalments on time to avoid the underpayment penalty.',
  intro: 'A single freelancer with $80,000 of net 1099 income owes about $18,902 of tax in 2027 — $4,726 every quarter. That is self-employment tax of $11,304, federal income tax of $5,288 after the standard deduction and the 20% QBI deduction, and $2,310 of state tax at a 5% rate. This calculator works out your own quarterly payment from your expected annual net income, your filing status, your state rate, and what you have already paid this year.',
  calcFn: calcQuarterly,
  calculatorHtml:
    '<label>Expected annual net self-employment income ($)<br><input id="q-income" type="number" value="80000" min="0" step="1000"></label><br>'
    + '<label>Filing status<br><select id="q-filing"><option value="1">Single</option><option value="2">Married filing jointly</option></select></label><br>'
    + '<label>State income tax rate (%) — use 0 if your state has no income tax<br><input id="q-state" type="number" value="5" min="0" max="15" step="0.5"></label><br>'
    + '<label>Can you claim the QBI deduction? (most sole proprietors and single-member LLCs can)<br><select id="q-qbi"><option value="1">Yes</option><option value="0">No</option></select></label><br>'
    + '<label>Estimated tax already paid this year ($)<br><input id="q-paid" type="number" value="0" min="0" step="100"></label><br>'
    + '<button type="button" onclick="calcQuarterlyUI()">Work out my quarterly payment</button>'
    + '<p style="font-size:14px;color:#555">Self-employment tax only applies once net earnings reach $400. You owe estimated tax if you expect to owe $1,000 or more in federal tax after credits and withholding.</p>',
  glueScript:
    'function qnum(id,d){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?d:v;}\n'
    + 'function calcQuarterlyUI(){var inc=qnum("q-income",80000);var st=qnum("q-state",5);var fil=parseInt(document.getElementById("q-filing").value,10)||1;var qbi=parseInt(document.getElementById("q-qbi").value,10);var paid=qnum("q-paid",0);var r=calcQuarterly(inc,st,fil,qbi,paid);var res=document.getElementById("diy-results");var warn=r.qbiLimited?"<p><b>Note:</b> your taxable income is above the 2027 QBI phase-out threshold ($208,300 single / $416,600 joint), so this estimate drops the QBI deduction entirely. The real deduction phases out gradually, so your bill may be a little lower.</p>":"";res.innerHTML="<p><b>Pay $"+r.quarterly.toLocaleString()+" per quarter</b> — that is $"+r.totalTax.toLocaleString()+" for the year, or "+r.effectivePct+"% of your net income.</p><ul><li>Self-employment tax: $"+r.seTax.toLocaleString()+" (Social Security $"+r.ssTax.toLocaleString()+" + Medicare $"+r.medTax.toLocaleString()+(r.addMedTax? " + additional Medicare $"+r.addMedTax.toLocaleString():"")+")</li><li>Federal income tax: $"+r.federalTax.toLocaleString()+" (taxable income $"+r.federalTaxable.toLocaleString()+", after $"+r.stdDed.toLocaleString()+" standard deduction and $"+r.qbiDeduction.toLocaleString()+" QBI deduction)</li><li>State tax (approx. "+r.stateRatePct+"% of taxable income): $"+r.stateTax.toLocaleString()+"</li><li><b>Total 2027 tax: $"+r.totalTax.toLocaleString()+"</b></li><li>Quarterly estimated payment: $"+r.quarterly.toLocaleString()+"</li><li>Still to pay after $"+r.alreadyPaid.toLocaleString()+" already paid: $"+r.remaining.toLocaleString()+"</li></ul>"+warn;}\n'
    + 'calcQuarterlyUI();',
  formulaH2: 'How is your quarterly estimated tax worked out?',
  formulaHtml:
    '<p>Five steps, all from your expected annual net self-employment income:</p><ul>'
    + '<li><b>Self-employment tax.</b> 15.3% of 92.35% of net income — 12.4% Social Security up to the 2027 wage base of $192,300, plus 2.9% Medicare on everything, plus 0.9% extra Medicare on earnings over $200,000 single or $250,000 joint. On $80,000: 92.35% is $73,880, so Social Security is $9,161 and Medicare is $2,143 — $11,304 in total. It only applies once net earnings reach $400.</li>'
    + '<li><b>Deduct half of regular SE tax. Exclude Additional Medicare Tax.</b> $11,304 ÷ 2 = $5,652 comes off your income before any other deduction. Taxable income before QBI is then $80,000 − $5,652 − the $16,600 standard deduction (single, 2027) = $57,748. Married filing jointly uses the $33,200 standard deduction instead.</li>'
    + '<li><b>QBI deduction — 20%, capped.</b> The qualified business income deduction is 20% of your taxable income before the deduction itself, not 20% of your whole net income — the IRS caps it at 20% of taxable income before QBI. On $80,000 that is 20% × $57,748 = $11,550. There is a $400 minimum when business income is at least $1,000. Above $208,300 of taxable income (single) or $416,600 (joint) the deduction phases out, and this calculator drops it entirely there, so the estimate is conservative at high incomes.</li>'
    + '<li><b>Federal income tax.</b> Worked out on what is left — $57,748 − $11,550 = $46,198 of taxable income — using the 2027 brackets: 10% to $12,800, then 12% to $52,025, 22% to $109,125, 24% to $208,325, 32% to $264,550, 35% to $661,375, and 37% above that (double the thresholds for married filing jointly). On $46,198: 10% × $12,800 = $1,280 plus 12% × $33,398 = $4,008, for $5,288.</li>'
    + '<li><b>State tax.</b> Your state rate × your federal taxable income. On $46,198 at 5% that is $2,310. This is a simplification — most states tax their own version of adjusted gross income with their own brackets — so treat the state line as an estimate and check your state rate.</li></ul>'
    + '<p><b>Total and quarterly.</b> $11,304 + $5,288 + $2,310 = $18,902 for the year, so each quarterly payment is $18,902 ÷ 4 = $4,726. Still to pay is the total minus anything you have already paid this year. This calculator is an estimate, not tax advice — it ignores credits, capital gains, other income and itemized deductions, so check with a tax professional before you rely on the number.</p>',
  exampleH2: 'What does a freelancer making $80,000 pay each quarter in 2027?',
  workedExampleHtml: '<p>A single freelancer with $80,000 of net self-employment income in 2027, a 5% state rate, the QBI deduction claimed, and $0 already paid:</p><ul>'
    + '<li>Self-employment tax: 92.35% × $80,000 = $73,880 of net earnings; Social Security 12.4% × $73,880 = $9,161; Medicare 2.9% × $73,880 = $2,143; total SE tax = <b>$11,304</b></li>'
    + '<li>Half of SE tax deductible: $11,304 ÷ 2 = <b>$5,652</b></li>'
    + '<li>Taxable income before QBI: $80,000 − $5,652 − $16,600 standard deduction = <b>$57,748</b></li>'
    + '<li>QBI deduction: 20% × $57,748 = <b>$11,550</b></li>'
    + '<li>Federal taxable income: $57,748 − $11,550 = <b>$46,198</b></li>'
    + '<li>Federal income tax: 10% × $12,800 = $1,280 plus 12% × $33,398 = $4,008, total = <b>$5,288</b></li>'
    + '<li>State tax: 5% × $46,198 = <b>$2,310</b></li>'
    + '<li>Total annual tax: $11,304 + $5,288 + $2,310 = <b>$18,902</b></li>'
    + '<li>Quarterly estimated payment: $18,902 ÷ 4 = <b>$4,726</b></li>'
    + '<li>Still to pay this year: $18,902 − $0 = <b>$18,902</b></li></ul>'
    + '<p>That is <b>23.6% of net income</b>. At $60,000 the same model gives $13,547, or 22.6% — the rate rises with income because more of it lands in higher federal brackets. Without the QBI deduction the $80,000 freelancer would owe $21,437, or 26.8%, so claiming the deduction is worth about $2,535 a year at this income.</p>',
  coverageH2: 'How much is the quarterly payment at different incomes?',
  coverageColumns: [
    { key: 'label', head: 'Net income' },
    { key: 'quarterly', head: 'Quarterly payment ($)' },
    { key: 'totalTax', head: 'Total annual tax ($)' },
    { key: 'seTax', head: 'Self-employment tax ($)' },
    { key: 'federalTax', head: 'Federal income tax ($)' },
    { key: 'stateTax', head: 'State tax ($)' },
    { key: 'effectivePct', head: 'Effective rate (%)' },
  ],
  coverageRows: [
    { label: '$40,000 net income', input: { lengthFt: 40000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 } },
    { label: '$60,000 net income', input: { lengthFt: 60000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 } },
    { label: '$80,000 net income', input: { lengthFt: 80000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 } },
    { label: '$100,000 net income', input: { lengthFt: 100000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 } },
    { label: '$150,000 net income', input: { lengthFt: 150000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 } },
  ],
  coverageNote: 'Single filer, 5% flat state rate on taxable income, QBI deduction claimed, nothing paid yet. The quarterly payment rises faster than income because more of it lands in higher federal brackets — at $40,000 the effective rate is 20.5%, at $150,000 it is 28.2%.',
  costH2: 'When are the 2027 quarterly payments due?',
  costHtml:
    '<p>Estimated tax is paid four times a year, and the 2027 dates are <b>15 April, 15 June, and 15 September 2027, then 18 January 2028</b>. The last payment slips to the 18th because 15 January 2028 is a Saturday and 17 January is Martin Luther King Jr. Day. You owe estimated tax if you expect to owe $1,000 or more in federal tax after credits and withholding. Pay each instalment with Form 1040-ES or through IRS Direct Pay, and keep the confirmation for your records.</p>'
    + '<p>The safe harbour is what keeps you out of penalty trouble: you generally avoid the underpayment penalty if you pay at least 90% of this year\u2019s tax, or 100% of last year\u2019s tax (110% if last year\u2019s adjusted gross income was over $150,000), on time and in each period. If your income jumped this year, paying last year\u2019s figure in four equal instalments is the simplest way to stay safe. Missed or short payments add interest from the missed date, so set the money aside per payment and pay from that pot, never from your everyday balance.</p>',
  faqH2: 'What do freelancers ask about quarterly estimated tax?',
  faqs: [
    {
      q: 'How much should I pay in quarterly estimated tax as a 1099 worker?',
      a: 'Divide your total annual tax by four. For a single freelancer with 80000 dollars of net income, a 5 percent state rate and the QBI deduction, the 2027 bill is about 18902 dollars, so each quarterly payment is 4726 dollars. Run the calculator above with your own income, filing status and state rate.'
    },
    {
      q: 'Do I have to pay estimated tax four times a year?',
      a: 'Yes, if you expect to owe 1000 dollars or more in tax after credits and withholding. The 2027 payments are due 15 April, 15 June and 15 September 2027, then 18 January 2028. The January date moves because the 15th is a Saturday and the 17th is a holiday. Paying on time avoids the underpayment penalty.'
    },
    {
      q: 'What is the safe harbour for estimated tax?',
      a: 'You generally avoid the underpayment penalty if you pay at least 90 percent of this year tax, or 100 percent of last year tax, on time. The second figure rises to 110 percent if your AGI last year was over 150000 dollars. When income jumps, paying last year figure in four equal instalments keeps you safe.'
    },
    {
      q: 'Does the QBI deduction lower my quarterly payments?',
      a: 'Yes, by about a fifth of the tax on your business income. The qualified business income deduction is 20 percent of your net freelance income, made permanent by the One Big Beautiful Bill Act. On 80000 dollars of net income it cuts taxable income by 11550 dollars, which saves about 1958 dollars of federal tax.'
    },
    {
      q: 'What if my income changes during the year?',
      a: 'Re-run the calculator with your new annual figure and adjust the remaining payments. Estimated tax is based on the year as a whole, so a higher income means bigger payments for the quarters that are left. If you overpaid early in the year, the extra counts toward the later quarters and you can pay less then.'
    }
  ],
  sources: [
    { text: 'IRS — Revenue Procedure 2026-35 (2027 standard deduction $16,600 single / $33,200 joint, and the 2027 tax brackets)', url: 'https://www.irs.gov/pub/irs-drop/rp-26-35.pdf', note: 'the 2027 figures, published 5 November 2026' },
    { text: 'IRS — IR-2026-133, tax inflation adjustments for tax year 2027', url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts', note: 'the news release behind Rev. Proc. 2026-35' },
    { text: 'IRS — Self-employment tax: 15.3% on 92.35% of net earnings, half deductible', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes', note: 'the SE tax rate and the 92.35% rule' },
    { text: 'IRS — Estimated taxes: quarterly due dates, $1,000 threshold, safe harbour', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/estimated-taxes', note: 'when estimated tax is due and how much avoids the penalty' },
    { text: 'IRS — Qualified Business Income Deduction (section 199A, 20%)', url: 'https://www.irs.gov/newsroom/qualified-business-income-deduction', note: 'the 20% QBI deduction' },
    { text: 'SSA — 2027 Social Security changes fact sheet (wage base $192,300)', url: 'https://www.ssa.gov/news/en/cola/factsheets/2027.html', note: 'the 2027 Social Security wage base' },
  ],
  related: [
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'what percentage of every 1099 payment to set aside for 2027 taxes' },
    { title: '1099 vs W-2 calculator', path: '/diy/1099-vs-w2-calculator', note: 'compare 1099 take-home pay with a W-2 salary at the same gross' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'turn your W-2 salary into the hourly rate that actually replaces it' },
    { title: 'Freelance platform fee calculator', path: '/diy/freelance-platform-fee-calculator', note: 'what Upwork and Fiverr take from the fee — and what to charge to still keep your target' },
    { title: 'Project quote calculator', path: '/diy/project-quote-calculator', note: 'price a whole one-off job — hours times rate plus expenses, margin and contingency' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcQuarterly positionally
  // (lengthFt=income, spacingFt=stateRatePct, heightFt=filingStatus,
  // style=qbiEligible, gates=alreadyPaid) and fails the deploy if any
  // listed value differs. Federal-tax figures cross-check against
  // tax-set-aside-calculator.js tests for the same incomes.
  tests: [
    { name: 'worked example — single $80k, 5% state, QBI yes, $0 paid', input: { lengthFt: 80000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 }, expected: { income: 80000, seBase: 73880, ssTax: 9161, medTax: 2143, addMedTax: 0, seTax: 11304, halfSe: 5652, stdDed: 16600, qbiDeduction: 11550, qbiLimited: false, federalTaxable: 46198, federalTax: 5288, stateTax: 2310, totalTax: 18902, effectivePct: 23.6, quarterly: 4726, alreadyPaid: 0, remaining: 18902 } },
    { name: 'coverage row $40k', input: { lengthFt: 40000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 }, expected: { income: 40000, seBase: 36940, ssTax: 4581, medTax: 1071, addMedTax: 0, seTax: 5652, halfSe: 2826, stdDed: 16600, qbiDeduction: 4115, qbiLimited: false, federalTaxable: 16459, federalTax: 1719, stateTax: 823, totalTax: 8194, effectivePct: 20.5, quarterly: 2049, alreadyPaid: 0, remaining: 8194 } },
    { name: 'coverage row $60k', input: { lengthFt: 60000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 }, expected: { income: 60000, seBase: 55410, ssTax: 6871, medTax: 1607, addMedTax: 0, seTax: 8478, halfSe: 4239, stdDed: 16600, qbiDeduction: 7832, qbiLimited: false, federalTaxable: 31329, federalTax: 3503, stateTax: 1566, totalTax: 13547, effectivePct: 22.6, quarterly: 3387, alreadyPaid: 0, remaining: 13547 } },
    { name: 'coverage row $100k', input: { lengthFt: 100000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 }, expected: { income: 100000, seBase: 92350, ssTax: 11451, medTax: 2678, addMedTax: 0, seTax: 14129, halfSe: 7065, stdDed: 16600, qbiDeduction: 15267, qbiLimited: false, federalTaxable: 61068, federalTax: 7976, stateTax: 3053, totalTax: 25158, effectivePct: 25.2, quarterly: 6290, alreadyPaid: 0, remaining: 25158 } },
    { name: 'coverage row $150k', input: { lengthFt: 150000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 }, expected: { income: 150000, seBase: 138525, ssTax: 17177, medTax: 4017, addMedTax: 0, seTax: 21194, halfSe: 10597, stdDed: 16600, qbiDeduction: 24561, qbiLimited: false, federalTaxable: 98242, federalTax: 16155, stateTax: 4912, totalTax: 42261, effectivePct: 28.2, quarterly: 10565, alreadyPaid: 0, remaining: 42261 } },
    { name: 'married filing jointly $120,000', input: { lengthFt: 120000, spacingFt: 5, heightFt: 2, style: 1, gates: 0 }, expected: { income: 120000, seBase: 110820, ssTax: 13742, medTax: 3214, addMedTax: 0, seTax: 16956, halfSe: 8478, stdDed: 33200, qbiDeduction: 15664, qbiLimited: false, federalTaxable: 62658, federalTax: 7007, stateTax: 3133, totalTax: 27096, effectivePct: 22.6, quarterly: 6774, alreadyPaid: 0, remaining: 27096 } },
    { name: 'single $60,000, no QBI deduction', input: { lengthFt: 60000, spacingFt: 5, heightFt: 1, style: 0, gates: 0 }, expected: { income: 60000, seBase: 55410, ssTax: 6871, medTax: 1607, addMedTax: 0, seTax: 8478, halfSe: 4239, stdDed: 16600, qbiDeduction: 0, qbiLimited: false, federalTaxable: 39161, federalTax: 4443, stateTax: 1958, totalTax: 14879, effectivePct: 24.8, quarterly: 3720, alreadyPaid: 0, remaining: 14879 } },
    { name: 'single $60,000, $5,000 already paid', input: { lengthFt: 60000, spacingFt: 5, heightFt: 1, style: 1, gates: 5000 }, expected: { income: 60000, totalTax: 13547, alreadyPaid: 5000, remaining: 8547, quarterly: 3387, effectivePct: 22.6 } },
    { name: 'single $80,000, no QBI — worked-example cross-check for the $2,535 claim', input: { lengthFt: 80000, spacingFt: 5, heightFt: 1, style: 0, gates: 0 }, expected: { income: 80000, seTax: 11304, federalTaxable: 57748, federalTax: 7246, stateTax: 2887, totalTax: 21437, effectivePct: 26.8, quarterly: 5359, remaining: 21437 } },
    { name: 'single $250,000 — Social Security cap, extra Medicare, QBI phased out', input: { lengthFt: 250000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 }, expected: { income: 250000, seBase: 230875, ssTax: 23845, medTax: 6695, addMedTax: 278, seTax: 30818, halfSe: 15270, stdDed: 16600, qbiDeduction: 0, qbiLimited: true, federalTaxable: 218130, federalTax: 45495, stateTax: 10907, totalTax: 87220, effectivePct: 34.9, quarterly: 21805, alreadyPaid: 0, remaining: 87220 } },
    { name: 'zero income', input: { lengthFt: 0, spacingFt: 5, heightFt: 1, style: 1, gates: 0 }, expected: { income: 0, seBase: 0, seTax: 0, federalTax: 0, stateTax: 0, totalTax: 0, effectivePct: 0, quarterly: 0, remaining: 0 } },
    { name: '$300 income — below the $400 self-employment threshold', input: { lengthFt: 300, spacingFt: 5, heightFt: 1, style: 1, gates: 0 }, expected: { income: 300, seBase: 277.05, seTax: 0, ssTax: 0, medTax: 0, federalTax: 0, stateTax: 0, totalTax: 0, effectivePct: 0, quarterly: 0, remaining: 0 } },
  ],
};

export function quarterlyTaxCalculatorPage(opts) {
  return diyToolPage(quarterlyTaxPost, opts);
}
