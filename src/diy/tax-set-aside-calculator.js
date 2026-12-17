// Tax Set-Aside Calculator — src/diy/tax-set-aside-calculator.js
//
// 2027 figures, all verified live on 2026-11-16 (do not use the figures
// from the original task brief without checking — one of them was wrong):
// - Social Security wage base 2027: $192,300 (SSA 2027 fact sheet).
// - QBI deduction is 20%, NOT 23%. OBBBA (P.L. 119-21 s.70105) made the
//   20% section 199A deduction permanent but did NOT raise the rate; 23%
//   was only in the House-passed version. H.R. 8415 would raise it to 23%
//   from 2027 but has not passed either chamber.
// - 1099-NEC threshold: $2,000 for payments in 2026 onward (OBBBA s.70433).
//   The IRS has not yet published the inflation-adjusted 2027 amount.
// - 2027 standard deduction: single $16,600, MFJ $33,200 (IRS Rev. Proc.
//   2026-35, 5 Nov 2026).
// - 2027 federal brackets (Rev. Proc. 2026-35 s.3.01).
// - 2027 quarterly estimated-tax due dates: 15 Apr, 15 Jun, 15 Sep 2027
//   and 18 Jan 2028 (15 Jan 2028 is a Saturday, 17 Jan is MLK Day).
// - Self-employment tax: 15.3% on 92.35% of net profit; additional 0.9%
//   Medicare over $200,000 single / $250,000 MFJ; half of SE tax is
//   deductible from income. SE tax only applies when net earnings reach
//   $400. OBBBA added a $400 minimum QBI deduction (QBI of $1,000+ with
//   material participation) and widened the phase-in range to
//   $75,000/$150,000; 2027 section 199A thresholds $208,300 single /
//   $416,600 MFJ.
//
// Simplifications, stated on the page: flat state rate on net income;
// federal tax uses the standard deduction and ignores credits, capital
// gains, and other income; above the section 199A threshold the QBI
// deduction is dropped entirely (the real phase-out is gradual, so the
// estimate is conservative there). This is general information, not tax
// advice.
import { diyToolPage } from './template.js';

function calcTaxSetAside(lengthFt, spacingFt, heightFt, style, gates) {
  var o = null;
  if (lengthFt && typeof lengthFt === 'object') o = lengthFt;
  var income = o ? (o.income != null ? o.income : o.lengthFt) : lengthFt;
  var stateRatePct = o ? (o.stateRatePct != null ? o.stateRatePct : o.spacingFt) : spacingFt;
  var filingStatus = o ? (o.filingStatus != null ? o.filingStatus : o.heightFt) : heightFt;
  var qbiEligible = o ? (o.qbiEligible != null ? o.qbiEligible : o.style) : style;
  var alreadyPaid = o ? (o.alreadyPaid != null ? o.alreadyPaid : o.gates) : gates;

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

  // State tax as a flat rate on net income (approximation — most states
  // tax adjusted gross income, and rates are progressive).
  var stateTax = Math.round(stateRatePct / 100 * income);

  var totalTax = seTax + federalTax + stateTax;
  var per1000 = income > 0 ? Math.round(totalTax * 1000 / income) : 0;
  var setAsidePct = per1000 / 10;
  var quarterly = Math.round(totalTax / 4);
  var remaining = Math.max(0, totalTax - alreadyPaid);

  return {
    income: income,
    stateRatePct: stateRatePct,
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
    setAsidePct: setAsidePct,
    per1000: per1000,
    quarterly: quarterly,
    alreadyPaid: alreadyPaid,
    remaining: remaining
  };
}

export const taxSetAsideCalculator = {
  slug: 'tax-set-aside-calculator',
  path: '/diy/tax-set-aside-calculator',
  title: 'Freelancer Tax Set-Aside Calculator — 2027 Rates',
  h1: 'Freelancer tax set-aside calculator: how much of every payment should you save for 2027 taxes?',
  keyword: 'freelancer tax set-aside calculator',
  description: 'Work out what percentage of every freelance payment to set aside for 2027 taxes — self-employment tax, federal tax with the 20% QBI deduction, and state tax.',
  toolName: 'Freelancer Tax Set-Aside Calculator',
  featureList: [
    '2027 rates: Social Security wage base $192,300, QBI deduction 20%, standard deduction $16,600 single / $33,200 joint',
    'Splits the bill into self-employment tax, federal income tax, and state tax',
    'Gives the per-payment percentage, the quarterly amount, and the 2027 due dates'
  ],
  crumb: 'Tax set-aside calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A single freelancer with $60,000 of net income should set aside about 25% of every payment for 2027 taxes — $250 of every $1,000 that lands. That covers self-employment tax, federal income tax after the 20% QBI deduction, and a 5% state estimate, paid in four quarterly instalments.',
  intro: 'Freelancers do not get tax taken out of each payment, so the bill arrives later — all at once, if nothing was saved. The rule that works is simple: set aside a percentage of every payment the day it lands. For a typical single freelancer the number is around 25% in 2027, and this calculator works out your exact percentage from your income, your state rate, your filing status, and whether you can claim the QBI deduction.',
  calcFn: calcTaxSetAside,
  calculatorHtml:
    '<label>Annual net freelance income ($)<br><input id="t-income" type="number" value="60000" min="0" step="1000"></label><br>'
    + '<label>State income tax rate (%) — use 0 if your state has no income tax<br><input id="t-state" type="number" value="5" min="0" max="15" step="0.5"></label><br>'
    + '<label>Filing status<br><select id="t-filing"><option value="1">Single</option><option value="2">Married filing jointly</option></select></label><br>'
    + '<label>Can you claim the QBI deduction? (most sole proprietors and single-member LLCs can)<br><select id="t-qbi"><option value="1">Yes</option><option value="0">No</option></select></label><br>'
    + '<label>Estimated tax already paid this year ($)<br><input id="t-paid" type="number" value="0" min="0" step="100"></label><br>'
    + '<button type="button" onclick="recalcTax()">Work out my set-aside</button>'
    + '<p style="font-size:14px;color:#555">Self-employment tax only applies once net earnings reach $400. Clients send a 1099-NEC once payments reach $2,000 — but you owe tax on every dollar, with or without the form.</p>',
  glueScript:
    'function tnum(id,d){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?d:v;}\n'
    + 'function recalcTax(){var inc=tnum("t-income",60000);var st=tnum("t-state",5);var fil=parseInt(document.getElementById("t-filing").value,10)||1;var qbi=parseInt(document.getElementById("t-qbi").value,10);var paid=tnum("t-paid",0);var r=calcTaxSetAside(inc,st,fil,qbi,paid);var res=document.getElementById("diy-results");var warn=r.qbiLimited?"<p><b>Note:</b> your taxable income is above the 2027 QBI phase-out threshold ($208,300 single / $416,600 joint), so this estimate drops the QBI deduction entirely. The real deduction phases out gradually, so your bill may be a little lower.</p>":"";res.innerHTML="<p><b>Set aside "+r.setAsidePct+"% of every payment</b> — that is $"+r.per1000+" of every $1,000 that lands.</p><ul><li>Self-employment tax: $"+r.seTax+" (Social Security $"+r.ssTax+" + Medicare $"+r.medTax+(r.addMedTax? " + additional Medicare $"+r.addMedTax:"")+")</li><li>Federal income tax: $"+r.federalTax+" (taxable income $"+r.federalTaxable+", after $"+r.stdDed+" standard deduction and $"+r.qbiDeduction+" QBI deduction)</li><li>State tax (approx. "+r.stateRatePct+"%): $"+r.stateTax+"</li><li><b>Total 2027 tax: $"+r.totalTax+"</b></li><li>Quarterly estimated payment: $"+r.quarterly+"</li><li>Still to pay after $"+r.alreadyPaid+" already paid: $"+r.remaining+"</li></ul>"+warn;}\n'
    + 'recalcTax();',
  formulaH2: 'How is the set-aside percentage worked out?',
  formulaHtml:
    '<p>The calculator adds up three taxes, then divides by your net income. <b>Self-employment tax</b> is 15.3% of 92.35% of your net profit — 12.4% Social Security up to the 2027 wage base of $192,300, plus 2.9% Medicare on everything, plus 0.9% extra Medicare on earnings over $200,000 single or $250,000 joint. Half of that tax is deductible from your income. <b>Federal income tax</b> is then worked out on what is left after the 2027 standard deduction ($16,600 single, $33,200 joint) and the <b>20% QBI deduction</b> — not 23%. The One Big Beautiful Bill Act made the 20% deduction permanent; the 23% figure was only in the House-passed version and never became law. <b>State tax</b> is a flat rate on your net income, which you can change to match your state — use 0% if your state has no income tax.</p>'
    + '<p>Two floors matter. Self-employment tax only kicks in once net earnings reach $400. And the QBI deduction has a $400 minimum when your business income is at least $1,000 and you materially participate. Above $208,300 of taxable income (single) or $416,600 (joint), the QBI deduction phases out — this calculator drops it entirely above that line, so the estimate is conservative there. This calculator is general information, not tax advice; it ignores credits, capital gains, and other income.</p>',
  exampleH2: 'How much should a freelancer making $60,000 set aside?',
  workedExampleHtml:
    '<p>Take a single freelancer with $60,000 of net income in 2027, a 5% state rate, and the QBI deduction. First, self-employment tax: 92.35% of $60,000 is $55,410 of net earnings, so Social Security tax is $6,871 and Medicare is $1,607 — $8,478 in total. Half of that, $4,239, is deductible. Taxable income before QBI is $60,000 − $4,239 − the $16,600 standard deduction = $39,161. The QBI deduction is 20% of that, $7,832, leaving $31,329 of taxable income. Federal tax on $31,329 is $3,503. State tax at 5% is $3,000. Total 2027 tax: $8,478 + $3,503 + $3,000 = <b>$14,981</b>.</p>'
    + '<p>That is <b>25% of every payment</b> — $250 of every $1,000 that lands, or $3,745 each quarter. Without the QBI deduction the same freelancer would owe $15,921, or 26.5%.</p>',
  coverageH2: 'What percentage should freelancers set aside at different incomes?',
  coverageColumns: [
    { key: 'label', head: 'Net income' },
    { key: 'setAsidePct', head: 'Set aside (%)' },
    { key: 'totalTax', head: 'Annual tax ($)' },
    { key: 'per1000', head: 'Per $1,000 payment ($)' },
    { key: 'quarterly', head: 'Quarterly payment ($)' }
  ],
  coverageRows: [
    { label: '$20,000 net income', input: { lengthFt: 20000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 } },
    { label: '$40,000 net income', input: { lengthFt: 40000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 } },
    { label: '$60,000 net income', input: { lengthFt: 60000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 } },
    { label: '$100,000 net income', input: { lengthFt: 100000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 } },
    { label: '$150,000 net income', input: { lengthFt: 150000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 } }
  ],
  coverageNote: 'Single filer, 5% flat state rate, QBI deduction claimed, nothing paid yet. The percentage rises with income because more of it lands in higher federal brackets — at $20,000 the $400 QBI minimum is doing real work, and at $150,000 the bill is nearly 30%.',
  costH2: 'When do you pay the quarterly amounts in 2027?',
  costHtml:
    '<p>Estimated tax is paid four times a year, and the 2027 dates are <b>15 April, 15 June, and 15 September 2027, then 18 January 2028</b>. The last payment slips to the 18th because 15 January 2028 is a Saturday and 17 January is Martin Luther King Jr. Day. You owe estimated tax if you expect to owe $1,000 or more in federal tax after credits and withholding. Paying on time avoids the underpayment penalty; paying late adds interest from the missed date.</p>'
    + '<p>The safe harbour is the part most freelancers miss: you avoid the penalty entirely if you pay at least 90% of this year\u2019s tax, or 100% of last year\u2019s tax (110% if last year\u2019s adjusted gross income was over $150,000). If your income jumped this year, paying last year\u2019s figure in four equal instalments is the simplest way to stay safe. Set the money aside per payment, then pay each quarter from that pot — never from your everyday balance.</p>',
  faqH2: 'What do freelancers ask about setting aside tax?',
  faqs: [
    {
      q: 'How much should a freelancer set aside for taxes in 2027?',
      a: 'Most freelancers should set aside 25 to 30 percent of every payment, which covers self-employment tax at 15.3 percent, federal income tax after the standard deduction and the 20 percent QBI deduction, and state tax. Lower earners may need only 20 percent, while high earners above the Social Security wage base may need 35 percent or more.'
    },
    {
      q: 'Do I pay estimated tax four times a year?',
      a: 'Yes, if you expect to owe $1,000 or more in federal tax after credits and withholding. The 2027 payments are due 15 April, 15 June, 15 September 2027, and 18 January 2028. Paying each quarter avoids the underpayment penalty and spreads the bill so no single payment hurts.'
    },
    {
      q: 'What is the QBI deduction for freelancers in 2027?',
      a: 'The qualified business income deduction is 20 percent of your net freelance income, made permanent by the One Big Beautiful Bill Act. It applies to most sole proprietors and single-member LLCs, starts phasing out above $208,300 of taxable income for single filers, and has a $400 minimum when your business income is at least $1,000.'
    },
    {
      q: 'Do I need to set aside tax if I earn under $2,000?',
      a: 'Yes, if your net freelance earnings reach $400 you owe self-employment tax, even though clients only send a 1099-NEC once payments reach $2,000. Missing forms do not mean missing tax. Track every payment from the first dollar and set aside your percentage as each one arrives.'
    },
    {
      q: 'Should I open a separate bank account for tax money?',
      a: 'Yes, a separate savings account is the simplest way to make the set-aside rule stick. Move your percentage the day each payment arrives, before you spend anything, so the money is never in your everyday balance. Quarterly payments then come straight from that account, and there is no scramble at tax time.'
    }
  ],
  sources: [
    { label: 'SSA — 2027 Social Security changes fact sheet (wage base $192,300)', url: 'https://www.ssa.gov/news/en/cola/factsheets/2027.html' },
    { label: 'IRS — Revenue Procedure 2026-35 (2027 standard deduction and brackets)', url: 'https://www.irs.gov/pub/irs-drop/rp-26-35.pdf' },
    { label: 'IRS — Topic No. 554, Self-Employment Tax', url: 'https://www.irs.gov/taxtopics/tc554' },
    { label: 'IRS — Estimated Taxes (quarterly due dates and safe harbour)', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/estimated-taxes' },
    { label: 'IRS — Qualified Business Income Deduction (section 199A, 20%)', url: 'https://www.irs.gov/newsroom/qualified-business-income-deduction' },
    { label: 'IRS — Instructions for Form 1099-NEC ($2,000 threshold)', url: 'https://www.irs.gov/instructions/i1099nec' }
  ],
  related: [
    { title: 'US late fee calculator — state caps & reminder email', path: '/us-late-fee-calculator', note: 'Work out the maximum late fee your state allows, then send the reminder.' },
    { title: 'DIY material calculators', path: '/diy/', note: 'Every free calculator on the site, from fence posts to concrete slabs.' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'Posts, pickets, rails and bags for any fence length.' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'Bags, cubic yards and cost for any slab size.' }
  ],
  tests: [
    {
      name: 'single $60,000, 5% state, QBI yes, $0 paid',
      input: { lengthFt: 60000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 },
      expected: { income: 60000, seBase: 55410, ssTax: 6871, medTax: 1607, addMedTax: 0, seTax: 8478, halfSe: 4239, stdDed: 16600, qbiDeduction: 7832, qbiLimited: false, federalTaxable: 31329, federalTax: 3503, stateTax: 3000, totalTax: 14981, setAsidePct: 25, per1000: 250, quarterly: 3745, remaining: 14981 }
    },
    {
      name: 'single $20,000 — $400 QBI minimum bites',
      input: { lengthFt: 20000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 },
      expected: { income: 20000, seBase: 18470, ssTax: 2290, medTax: 536, addMedTax: 0, seTax: 2826, halfSe: 1413, stdDed: 16600, qbiDeduction: 400, qbiLimited: false, federalTaxable: 1587, federalTax: 159, stateTax: 1000, totalTax: 3985, setAsidePct: 19.9, per1000: 199, quarterly: 996, remaining: 3985 }
    },
    {
      name: 'single $40,000',
      input: { lengthFt: 40000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 },
      expected: { income: 40000, seBase: 36940, ssTax: 4581, medTax: 1071, addMedTax: 0, seTax: 5652, halfSe: 2826, stdDed: 16600, qbiDeduction: 4115, qbiLimited: false, federalTaxable: 16459, federalTax: 1719, stateTax: 2000, totalTax: 9371, setAsidePct: 23.4, per1000: 234, quarterly: 2343, remaining: 9371 }
    },
    {
      name: 'single $100,000',
      input: { lengthFt: 100000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 },
      expected: { income: 100000, seBase: 92350, ssTax: 11451, medTax: 2678, addMedTax: 0, seTax: 14129, halfSe: 7065, stdDed: 16600, qbiDeduction: 15267, qbiLimited: false, federalTaxable: 61068, federalTax: 7976, stateTax: 5000, totalTax: 27105, setAsidePct: 27.1, per1000: 271, quarterly: 6776, remaining: 27105 }
    },
    {
      name: 'single $150,000',
      input: { lengthFt: 150000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 },
      expected: { income: 150000, seBase: 138525, ssTax: 17177, medTax: 4017, addMedTax: 0, seTax: 21194, halfSe: 10597, stdDed: 16600, qbiDeduction: 24561, qbiLimited: false, federalTaxable: 98242, federalTax: 16155, stateTax: 7500, totalTax: 44849, setAsidePct: 29.9, per1000: 299, quarterly: 11212, remaining: 44849 }
    },
    {
      name: 'single $250,000 — Social Security cap, extra Medicare, QBI phased out',
      input: { lengthFt: 250000, spacingFt: 5, heightFt: 1, style: 1, gates: 0 },
      expected: { income: 250000, seBase: 230875, ssTax: 23845, medTax: 6695, addMedTax: 278, seTax: 30818, halfSe: 15270, stdDed: 16600, qbiDeduction: 0, qbiLimited: true, federalTaxable: 218130, federalTax: 45495, stateTax: 12500, totalTax: 88813, setAsidePct: 35.5, per1000: 355, quarterly: 22203, remaining: 88813 }
    },
    {
      name: 'married filing jointly $120,000',
      input: { lengthFt: 120000, spacingFt: 5, heightFt: 2, style: 1, gates: 0 },
      expected: { income: 120000, seBase: 110820, ssTax: 13742, medTax: 3214, addMedTax: 0, seTax: 16956, halfSe: 8478, stdDed: 33200, qbiDeduction: 15664, qbiLimited: false, federalTaxable: 62658, federalTax: 7007, stateTax: 6000, totalTax: 29963, setAsidePct: 25, per1000: 250, quarterly: 7491, remaining: 29963 }
    },
    {
      name: 'single $60,000, no QBI deduction',
      input: { lengthFt: 60000, spacingFt: 5, heightFt: 1, style: 0, gates: 0 },
      expected: { income: 60000, seBase: 55410, ssTax: 6871, medTax: 1607, addMedTax: 0, seTax: 8478, halfSe: 4239, stdDed: 16600, qbiDeduction: 0, qbiLimited: false, federalTaxable: 39161, federalTax: 4443, stateTax: 3000, totalTax: 15921, setAsidePct: 26.5, per1000: 265, quarterly: 3980, remaining: 15921 }
    },
    {
      name: 'single $60,000, $5,000 already paid',
      input: { lengthFt: 60000, spacingFt: 5, heightFt: 1, style: 1, gates: 5000 },
      expected: { income: 60000, totalTax: 14981, alreadyPaid: 5000, remaining: 9981, quarterly: 3745, setAsidePct: 25, per1000: 250 }
    },
    {
      name: 'zero income',
      input: { lengthFt: 0, spacingFt: 5, heightFt: 1, style: 1, gates: 0 },
      expected: { income: 0, seBase: 0, seTax: 0, federalTax: 0, stateTax: 0, totalTax: 0, setAsidePct: 0, per1000: 0, quarterly: 0, remaining: 0 }
    },
    {
      name: '$300 income — below the $400 self-employment threshold',
      input: { lengthFt: 300, spacingFt: 5, heightFt: 1, style: 1, gates: 0 },
      expected: { income: 300, seBase: 277.05, seTax: 0, ssTax: 0, medTax: 0, federalTax: 0, stateTax: 15, totalTax: 15, setAsidePct: 5, per1000: 50, quarterly: 4, remaining: 15 }
    }
  ]
};

export function taxSetAsideCalculatorPage(opts) {
  return diyToolPage(taxSetAsideCalculator, opts);
}
