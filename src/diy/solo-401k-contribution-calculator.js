// Solo 401(k) Contribution Calculator — employee elective deferral +
// employer profit-sharing contribution for a self-employed person
// (sole proprietor / single-member LLC taxed as a sole proprietorship).
// Live pattern follows src/diy/1099-vs-w2-calculator.js.
// 2026 limits verified from irs.gov (see sources below):
//  employee elective deferral limit $24,500; annual additions limit
//  $72,000 ($80,000 with the age-50 catch-up, $83,250 at ages 60-63);
//  catch-up $8,000 at age 50+, $11,250 at ages 60-63. These are the
//  2026 figures — the 2025 figures were $23,500 / $70,000 / $7,500,
//  so do not reuse last year's numbers.
// Maths (hand-verified in node, see tests below):
//  seTax          = regular tax on 92.35% of net income once the base reaches $400.
//                   Cap the 12.4% portion at $184,500 in 2026. Add 2.9% on the full base.
//  halfSeTax      = seTax / 2, rounded to 2 dp.
//  netAdjusted    = netIncome - halfSeTax, rounded to 2 dp. This is
//                   net earnings after one-half of self-employment tax.
//  employeeDeferral = desired deferral (blank = the $24,500 max),
//                   clamped to the $24,500 limit and to netAdjusted
//                   (a deferral cannot exceed compensation).
//  catchUp        = $11,250 if age 60-63, $8,000 if age 50+, else $0,
//                   capped at earnings remaining after regular contributions.
//                   Catch-up money sits OUTSIDE the $72,000 annual
//                   additions limit (IRS: it does not count as an
//                   annual addition).
//  employerContribution = 20% x netAdjusted, rounded to 2 dp, then
//                   capped at ($72,000 - employeeDeferral) and at
//                   (netAdjusted - employeeDeferral), so the total
//                   never passes the annual additions limit or 100%
//                   of compensation. Why 20% and not 25%? The plan
//                   rate is 25% of compensation, but for a sole
//                   proprietor compensation is net earnings minus
//                   one-half of self-employment tax minus the
//                   employer contribution itself. That circular cut
//                   turns 25% into a reduced rate of 20%
//                   (25 / 125) applied to netAdjusted — the IRS
//                   Publication 560 rate table and worksheet. The
//                   employee deferral is NOT subtracted again before
//                   applying the 20%: the 20% already accounts for
//                   the circular reduction, and subtracting the
//                   deferral as well would understate the employer
//                   share. See the FAQ for the full explanation.
//  totalContribution   = employeeDeferral + employerContribution
//                        (capped at $72,000 by the employer cap).
//  totalWithCatchUp    = totalContribution + catchUp.
//  Zero or negative net income returns all zeros.
//  Check case $100,000 net income, age 40, max deferral:
//  seTax $14,129.55; halfSeTax $7,064.78; netAdjusted $92,935.22;
//  employeeDeferral $24,500; catchUp $0; employer $18,587.04;
//  total $43,087.04 (under the $72,000 cap).
//  S-corporations are OUT of scope: their employer share is a flat
//  25% of W-2 wages, with no self-employment-tax calculation.

import { diyToolPage } from './template.js';

export function calcSolo401k(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.netIncome;
    spacingFt = o.spacingFt != null ? o.spacingFt : o.age;
    heightFt = o.heightFt != null ? o.heightFt : o.employeeContribution;
    style = o.style != null ? o.style : o.unused1;
    gates = o.gates != null ? o.gates : o.unused2;
  }
  var net = Math.max(0, Number(lengthFt) || 0);
  var age = Number(spacingFt); age = isNaN(age) ? 40 : Math.max(0, Math.floor(age));
  var desired = Number(heightFt);
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  var zero = { seTax: 0, halfSeTax: 0, netAdjusted: 0, employeeDeferral: 0, catchUp: 0, employerContribution: 0, totalContribution: 0, totalWithCatchUp: 0 };
  if (net <= 0) return zero;
  // 2026 sole proprietor, no other Social Security wages. Exclude additional Medicare.
  var base = net * 0.9235;
  var seTax = base < 400 ? 0 : r2(Math.min(184500, base) * 0.124 + base * 0.029);
  var halfSeTax = r2(seTax / 2);
  var netAdjusted = r2(net - halfSeTax);
  var employeeDeferral = isNaN(desired) ? 24500 : Math.max(0, desired);
  employeeDeferral = Math.min(employeeDeferral, 24500, netAdjusted);
  var catchUp = (age >= 60 && age <= 63) ? 11250 : (age >= 50 ? 8000 : 0);
  catchUp = Math.min(catchUp, Math.max(0, netAdjusted - employeeDeferral));
  var employerRaw = r2(0.20 * netAdjusted);
  var employerContribution = r2(Math.max(0, Math.min(employerRaw, 72000 - employeeDeferral, Math.max(0, netAdjusted - employeeDeferral))));
  var totalContribution = r2(employeeDeferral + employerContribution);
  catchUp = r2(Math.min(catchUp, Math.max(0, netAdjusted - totalContribution)));
  var totalWithCatchUp = r2(totalContribution + catchUp);
  return {
    seTax: seTax,
    halfSeTax: halfSeTax,
    netAdjusted: netAdjusted,
    employeeDeferral: employeeDeferral,
    catchUp: catchUp,
    employerContribution: employerContribution,
    totalContribution: totalContribution,
    totalWithCatchUp: totalWithCatchUp,
  };
}

export const solo401kPost = {
  slug: 'solo-401k-contribution-calculator',
  path: '/diy/solo-401k-contribution-calculator',
  title: 'Solo 401k Contribution Calculator 2026',
  h1: 'Solo 401k contribution calculator: how much can you put in for 2026?',
  keyword: 'solo 401k contribution calculator',
  description: 'Free solo 401k contribution calculator for 2026: your employee deferral, employer profit-sharing share, 50+ catch-up, and total up to the $72,000 limit.',
  toolName: 'Solo 401(k) Contribution Calculator',
  featureList: 'Employee elective deferral up to the 2026 limit of $24,500, employer profit-sharing contribution at the 20% reduced rate for sole proprietors, 50+ catch-up of $8,000 and $11,250 at ages 60 to 63, total capped at the $72,000 annual additions limit, worked example and contribution table',
  crumb: 'Solo 401k contribution calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'On 100000 dollars of net self-employment income at age 40, you can put in 43087 dollars for 2026 — a 24500 dollar employee deferral plus an 18587 dollar employer contribution. If you are 50 or older, add an 8000 dollar catch-up on top, for 51087 dollars in total. Enter your income and age below and the calculator works out both parts for you.',
  intro: 'On $100,000 of net self-employment income at age 40, a solo 401(k) lets you put in $43,087 for 2026: a $24,500 employee deferral plus an $18,587 employer profit-sharing contribution, under the $72,000 annual additions limit. This calculator works out both parts from your net income and age — the self-employment tax, the net adjusted income the employer share is based on, the 50+ catch-up, and the total with the cap applied. It is built for sole proprietors; S-corporation owners use W-2 wages instead.',
  calcFn: calcSolo401k,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Net self-employment income ($)<br><input id="r-net" type="number" min="0" value="100000" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Your age<br><input id="r-age" type="number" min="0" max="120" value="40" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Employee deferral you want to make ($) — leave at 24500 for the max<br><input id="r-employee" type="number" min="0" value="24500" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcSolo401kUI()">Work out my solo 401k contribution</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcSolo401kUI(){'
    + 'var net=rnum("r-net",100000);var res=document.getElementById("diy-results");'
    + 'if(!net||net<=0){res.innerHTML="<p>Enter your net self-employment income to work out your solo 401k contribution.</p>";return;}'
    + 'var r=calcSolo401k(net,rnum("r-age",40),rnum("r-employee",24500),0,0);'
    + 'var html="<h3>Your 2026 solo 401k contribution</h3><p style=\\"font-size:22px\\"><b>Total: $"+r.totalWithCatchUp.toLocaleString()+"</b></p><p>Employee deferral: <b>$"+r.employeeDeferral.toLocaleString()+"</b><br>Employer profit-sharing contribution: <b>$"+r.employerContribution.toLocaleString()+"</b><br>Catch-up (age 50+): <b>$"+r.catchUp.toLocaleString()+"</b><br>Total before catch-up: <b>$"+r.totalContribution.toLocaleString()+"</b> (annual additions limit $72,000)<br>Self-employment tax: <b>$"+r.seTax.toLocaleString()+"</b><br>Net adjusted income: <b>$"+r.netAdjusted.toLocaleString()+"</b></p><p style=\\"font-size:14px\\">The total before catch-up is capped at the $72,000 annual additions limit; the catch-up sits outside that limit. This is for a sole proprietor — an S-corporation owner bases the employer share on W-2 wages instead.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcSolo401kUI();',
  formulaH2: 'How do you work out a solo 401k contribution?',
  formulaHtml: '<p>Five steps, all from your net self-employment income and your age. Every 2026 limit below is from the IRS — see the sources at the bottom of the page.</p><ul>'
    + '<li><b>Self-employment tax.</b> Use 92.35% of net income. Below $400 the estimate is zero. Otherwise apply 12.4% up to the 2026 Social Security wage base of $184,500 and 2.9% to the full base, assuming no other wages. On $100,000 that is $14,129.55. The additional Medicare tax does not increase this deduction.</li>'
    + '<li><b>Net adjusted income.</b> Net income − one-half of self-employment tax. On $100,000: $100,000 − $7,064.78 = $92,935.22. This is the income figure the employer share is worked out from.</li>'
    + '<li><b>Employee deferral.</b> The amount you choose to defer, up to the 2026 limit of $24,500 — and never more than your compensation. Leave the box at $24,500 for the maximum. This limit is per person, not per plan: deferrals to every 401(k) you are in during the year count together.</li>'
    + '<li><b>Employer contribution.</b> 20% × net adjusted income, which is the 25% plan rate reduced for the circular calculation. On $92,935.22 that is $18,587.04. The employer share is capped so that deferral + employer share never passes the $72,000 annual additions limit, and never passes 100% of compensation.</li>'
    + '<li><b>Catch-up and total.</b> Age 50 or older at the end of 2026 adds $8,000; ages 60 to 63 add $11,250 instead. Limit catch-up to compensation left after the other contributions. The catch-up sits outside the $72,000 limit, so the total with catch-up can reach $80,000, or $83,250 at ages 60 to 63. Total before catch-up = deferral + employer share.</li></ul>'
    + '<p>Why 20% and not 25%? The plan rate is 25% of compensation, but for a sole proprietor compensation means net earnings minus one-half of self-employment tax minus the employer contribution itself. Because the contribution shrinks the income it is worked out from, the IRS Publication 560 rate table reduces 25% to 20% (25 ÷ 125) applied to net earnings after half the self-employment tax. The employee deferral is not subtracted again first — the 20% already accounts for the circular cut, and subtracting the deferral too would understate the employer share.</p>',
  exampleH2: 'What does a solo 401k contribution look like on $100,000 of income?',
  workedExampleHtml: '<p>$100,000 net self-employment income, age 40, maximum employee deferral:</p><ul>'
    + '<li>Self-employment tax: 0.1412955 × $100,000 = <b>$14,129.55</b></li>'
    + '<li>One-half of self-employment tax: $14,129.55 ÷ 2 = <b>$7,064.78</b></li>'
    + '<li>Net adjusted income: $100,000 − $7,064.78 = <b>$92,935.22</b></li>'
    + '<li>Employee deferral: the 2026 maximum = <b>$24,500</b></li>'
    + '<li>Employer contribution: 20% × $92,935.22 = <b>$18,587.04</b></li>'
    + '<li>Catch-up: age 40, so <b>$0</b></li>'
    + '<li>Total contribution: $24,500 + $18,587.04 = <b>$43,087.04</b></li></ul>'
    + '<p>Check the cap: $43,087.04 is well under the $72,000 annual additions limit for 2026, so nothing is trimmed. At the same income at age 55, the total would be $51,087.04 — the same $43,087.04 plus the $8,000 catch-up, which sits outside the $72,000 limit. At age 62 it would be $54,337.04, with the $11,250 higher catch-up. If the income were $400,000 instead, the employer share would be trimmed to $47,500 so the total before catch-up lands exactly on $72,000.</p>',
  coverageH2: 'How much can you contribute at different incomes?',
  coverageColumns: [
    { key: 'label', head: 'Income and age' },
    { key: 'seTax', head: 'SE tax ($)' },
    { key: 'netAdjusted', head: 'Net adjusted income ($)' },
    { key: 'employeeDeferral', head: 'Employee deferral ($)' },
    { key: 'catchUp', head: 'Catch-up ($)' },
    { key: 'employerContribution', head: 'Employer share ($)' },
    { key: 'totalContribution', head: 'Total before catch-up ($)' },
    { key: 'totalWithCatchUp', head: 'Total with catch-up ($)' },
  ],
  coverageRows: [
    { label: '$50,000 income, age 40', input: { lengthFt: 50000, spacingFt: 40, heightFt: 24500, style: 0, gates: 0 } },
    { label: '$100,000 income, age 40', input: { lengthFt: 100000, spacingFt: 40, heightFt: 24500, style: 0, gates: 0 } },
    { label: '$100,000 income, age 55', input: { lengthFt: 100000, spacingFt: 55, heightFt: 24500, style: 0, gates: 0 } },
    { label: '$400,000 income, age 40', input: { lengthFt: 400000, spacingFt: 40, heightFt: 24500, style: 0, gates: 0 } },
  ],
  coverageNote: 'All rows: maximum $24,500 employee deferral. The $400,000 row shows the cap at work — the employer share is trimmed to $47,500 so the total before catch-up is exactly $72,000.',
  costH2: 'What should you watch out for with a solo 401k?',
  costHtml: '<p>The deferral limit follows you, not the plan. If you also defer into an employer 401(k) at a W-2 job, the $24,500 limit covers both plans together, so check what you have already deferred before maxing out the solo plan. The $72,000 annual additions limit, by contrast, applies separately to each plan, so your W-2 deferrals do not cut the employer share in your solo plan.</p>'
    + '<p>Deadlines matter more than the arithmetic. Your employee deferral must be elected by December 31, 2026, and paid in by your tax return filing deadline, including extensions. The employer share can be made by the same filing deadline, including extensions. A sole proprietor with no employees can even adopt the plan after the end of the tax year, by the filing deadline without extensions — but the deferral election still has to exist by December 31.</p>'
    + '<p>Two more things to know. First, this calculator is for sole proprietors and single-member LLCs taxed as sole proprietorships: an S-corporation owner works out the employer share as a flat 25% of W-2 wages, with no self-employment-tax step at all. Second, once the plan holds $250,000 or more at the end of the year, the IRS generally requires an annual Form 5500-EZ filing — and the plan stops being a one-participant plan the moment you hire an eligible employee.</p>',
  faqs: [
    { q: 'How does the 20% employer rate work for a sole proprietor?', a: 'The plan rate is 25% of compensation, but compensation for a sole proprietor is net earnings minus one-half of self-employment tax minus the contribution itself. That circular cut turns 25% into 20% of net earnings after half the self-employment tax. So on 92935 dollars of net adjusted income, the employer share is 18587 dollars.' },
    { q: 'Can I make a solo 401k contribution if I also have a W-2 job?', a: 'Yes, but the 24500 dollar employee deferral limit is per person, not per plan, so deferrals to your employer plan and your solo plan together cannot pass 24500 dollars. The 72000 dollar annual additions limit applies separately to each plan, so the employer share in your solo plan is not cut by your W-2 deferrals.' },
    { q: 'What is the catch-up contribution for someone over 50?', a: 'If you are 50 or older at the end of 2026, you can defer an extra 8000 dollars on top of the 24500 dollar limit. At ages 60 to 63 the higher catch-up is 11250 dollars instead of 8000 dollars. Catch-up money sits outside the 72000 dollar annual additions limit, so it adds room.' },
    { q: 'When do solo 401k contributions have to be made?', a: 'Your employee deferral must be elected by December 31, 2026, and paid in by your tax return filing deadline, including extensions. The employer profit-sharing share can be made by the same filing deadline, including extensions. A sole proprietor with no employees can even adopt the plan after year end, by the filing deadline without extensions.' },
  ],
  sources: [
    { text: 'IRS — 401(k) and profit-sharing plan contribution limits: $24,500 deferral, $8,000 catch-up ($11,250 at ages 60-63), $72,000 annual additions for 2026', url: 'https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-401k-and-profit-sharing-plan-contribution-limits', note: 'IRS — all three 2026 limits in one place' },
    { text: 'IRS — One-participant 401(k) plans: elective deferrals plus 25% employer nonelective contributions, earned income after one-half of self-employment tax', url: 'https://www.irs.gov/retirement-plans/one-participant-401k-plans', note: 'IRS — the solo 401(k) rules and the two-hat structure' },
    { text: 'IRS Publication 560 (2025), Retirement Plans for Small Business — 2026 limits and the Chapter 5 rate table and worksheets for self-employed contributions', url: 'https://www.irs.gov/publications/p560', note: 'IRS — the 20% reduced rate worksheet and the 2026 limits' },
  ],
  related: [
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'what percentage of every 1099 payment to set aside for income tax' },
    { title: '1099 vs W-2 calculator', path: '/diy/1099-vs-w2-calculator', note: 'compare take-home pay as a 1099 contractor against a W-2 salary' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'turn your target income into the hourly rate that actually pays it' },
    { title: '1099 quarterly tax calculator', path: '/diy/1099-quarterly-tax-calculator', note: 'work out each quarterly estimated payment, including self-employment tax' },
    { title: 'Retainer rate calculator', path: '/diy/retainer-rate-calculator', note: 'price a monthly retainer from your hourly rate, hours and discount' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcSolo401k positionally
  // (lengthFt=net income, spacingFt=age, heightFt=employee deferral
  // wanted, style=unused, gates=unused) and fails the deploy if any
  // listed value differs.
  tests: [
    { name: 'worked example — $100k, age 40, max deferral', input: { lengthFt: 100000, spacingFt: 40, heightFt: 24500, style: 0, gates: 0 }, expected: { seTax: 14129.55, halfSeTax: 7064.78, netAdjusted: 92935.22, employeeDeferral: 24500, catchUp: 0, employerContribution: 18587.04, totalContribution: 43087.04, totalWithCatchUp: 43087.04 } },
    { name: 'default employee contribution is the max', input: { lengthFt: 100000, spacingFt: 40, style: 0, gates: 0 }, expected: { seTax: 14129.55, halfSeTax: 7064.78, netAdjusted: 92935.22, employeeDeferral: 24500, catchUp: 0, employerContribution: 18587.04, totalContribution: 43087.04, totalWithCatchUp: 43087.04 } },
    { name: '$100k, age 55 — $8,000 catch-up', input: { lengthFt: 100000, spacingFt: 55, heightFt: 24500, style: 0, gates: 0 }, expected: { seTax: 14129.55, halfSeTax: 7064.78, netAdjusted: 92935.22, employeeDeferral: 24500, catchUp: 8000, employerContribution: 18587.04, totalContribution: 43087.04, totalWithCatchUp: 51087.04 } },
    { name: '$100k, age 62 — $11,250 super catch-up', input: { lengthFt: 100000, spacingFt: 62, heightFt: 24500, style: 0, gates: 0 }, expected: { seTax: 14129.55, halfSeTax: 7064.78, netAdjusted: 92935.22, employeeDeferral: 24500, catchUp: 11250, employerContribution: 18587.04, totalContribution: 43087.04, totalWithCatchUp: 54337.04 } },
    { name: '$50k, age 40', input: { lengthFt: 50000, spacingFt: 40, heightFt: 24500, style: 0, gates: 0 }, expected: { seTax: 7064.78, halfSeTax: 3532.39, netAdjusted: 46467.61, employeeDeferral: 24500, catchUp: 0, employerContribution: 9293.52, totalContribution: 33793.52, totalWithCatchUp: 33793.52 } },
    { name: '$400k, age 40 — employer trimmed to the $72,000 cap', input: { lengthFt: 400000, spacingFt: 40, heightFt: 24500, style: 0, gates: 0 }, expected: { seTax: 33590.6, halfSeTax: 16795.3, netAdjusted: 383204.7, employeeDeferral: 24500, catchUp: 0, employerContribution: 47500, totalContribution: 72000, totalWithCatchUp: 72000 } },
    { name: '$100k, age 40, $10,000 deferral wanted', input: { lengthFt: 100000, spacingFt: 40, heightFt: 10000, style: 0, gates: 0 }, expected: { seTax: 14129.55, halfSeTax: 7064.78, netAdjusted: 92935.22, employeeDeferral: 10000, catchUp: 0, employerContribution: 18587.04, totalContribution: 28587.04, totalWithCatchUp: 28587.04 } },
    { name: '$30k, age 40 — total capped at compensation', input: { lengthFt: 30000, spacingFt: 40, heightFt: 24500, style: 0, gates: 0 }, expected: { seTax: 4238.87, halfSeTax: 2119.44, netAdjusted: 27880.56, employeeDeferral: 24500, catchUp: 0, employerContribution: 3380.56, totalContribution: 27880.56, totalWithCatchUp: 27880.56 } },
    { name: '$150k, age 50', input: { lengthFt: 150000, spacingFt: 50, heightFt: 24500, style: 0, gates: 0 }, expected: { seTax: 21194.32, halfSeTax: 10597.16, netAdjusted: 139402.84, employeeDeferral: 24500, catchUp: 8000, employerContribution: 27880.57, totalContribution: 52380.57, totalWithCatchUp: 60380.57 } },
    { name: 'fractional rounding — $62,345, age 48, $12,345.67 deferral', input: { lengthFt: 62345, spacingFt: 48, heightFt: 12345.67, style: 0, gates: 0 }, expected: { seTax: 8809.07, halfSeTax: 4404.54, netAdjusted: 57940.46, employeeDeferral: 12345.67, catchUp: 0, employerContribution: 11588.09, totalContribution: 23933.76, totalWithCatchUp: 23933.76 } },
    { name: '$30,000 deferral wanted clamps to $24,500', input: { lengthFt: 100000, spacingFt: 40, heightFt: 30000, style: 0, gates: 0 }, expected: { seTax: 14129.55, halfSeTax: 7064.78, netAdjusted: 92935.22, employeeDeferral: 24500, catchUp: 0, employerContribution: 18587.04, totalContribution: 43087.04, totalWithCatchUp: 43087.04 } },
    { name: 'zero income', input: { lengthFt: 0, spacingFt: 40, heightFt: 24500, style: 0, gates: 0 }, expected: { seTax: 0, halfSeTax: 0, netAdjusted: 0, employeeDeferral: 0, catchUp: 0, employerContribution: 0, totalContribution: 0, totalWithCatchUp: 0 } },
    { name: 'negative income', input: { lengthFt: -5000, spacingFt: 40, heightFt: 24500, style: 0, gates: 0 }, expected: { seTax: 0, halfSeTax: 0, netAdjusted: 0, employeeDeferral: 0, catchUp: 0, employerContribution: 0, totalContribution: 0, totalWithCatchUp: 0 } },
  ],
};

export function solo401kCalculatorPage(opts) {
  return diyToolPage(solo401kPost, opts);
}
