// Freelance Rate by Profession Calculator — pick a role, get the 2026 rate
// range plus the day rate and annual equivalent. Live 2026-11-17.
// Rate bands are NOT invented: seven roles come from FreelancerMetrics'
// "Average Freelance Hourly Rate in 2026" table (entry / mid-level /
// specialist bands, observed across freelance markets serving US and
// Western European clients), and photographer comes from freelancecalc.co's
// 2026 photographer table (beginner / established / professional /
// specialist). Method, applied identically to every role:
//   low     = bottom of the entry band
//   typical = midpoint of the mid-level band, rounded to the nearest dollar
//             (video editor (65+110)/2 = 87.5 -> 88; social media manager
//              (50+85)/2 = 67.5 -> 68)
//   high    = top of the specialist band (photographer: top of the
//             professional band, $310; the luxury/commercial band reaches
//             $250-500 and is noted in the text, not used as the high)
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//   dayRate       = typicalRate x 8 (an 8-hour day)
//   billableHours = hoursPerWeek x weeksPerYear (default 30 x 48 = 1,440)
//   annualTypical = typicalRate x billableHours
//   annualLow     = lowRate x billableHours
//   annualHigh    = highRate x billableHours
// Check case web developer, 30 hrs/week, 48 weeks: typical $95, day
// $95 x 8 = $760, annual $95 x 1,440 = $136,800; low $40 x 1,440 =
// $57,600; high $200 x 1,440 = $288,000.
// HONESTY NOTE (stated on the page too): the BLS publishes EMPLOYEE wages,
// not freelance rates. Its 2024 medians — graphic designers $29.47/hr,
// web developers $45.85/hr, photographers $21.47/hr (May 2025) — sit well
// below the freelance bands because a freelancer pays both sides of
// payroll tax, buys their own benefits, and bills only ~1,000-1,400 of
// 2,080 hours. BLS pages return 403 to curl, so no BLS URL is cited in
// sources; the figures are quoted in prose, attributed to the BLS.

import { diyToolPage } from './template.js';

export function calcRateByProfession(role, hoursPerWeek, weeksPerYear, style, gates) {
  if (role && typeof role === 'object') {
    var o = role;
    role = o.role != null ? o.role : (o.value != null ? o.value : o.lengthFt);
    hoursPerWeek = o.hoursPerWeek != null ? o.hoursPerWeek : (o.ordersPerYear != null ? o.ordersPerYear : (o.spacingFt != null ? o.spacingFt : o.widthFt));
    weeksPerYear = o.weeksPerYear != null ? o.weeksPerYear : (o.heightFt != null ? o.heightFt : o.thicknessIn);
  }
  // Kept INSIDE the function on purpose: the template embeds only
  // calcFn.toString() in the page, so every helper it calls must live
  // inside it or the glue-path check fails on an undefined name.
  var RATE_ROLES = [
    { key: 'graphicdesigner', label: 'Graphic designer', low: 35, typical: 80, high: 175, aliases: ['graphicdesign', 'designer'] },
    { key: 'webdeveloper', label: 'Web developer', low: 40, typical: 95, high: 200, aliases: ['webdev', 'developer'] },
    { key: 'writer', label: 'Writer / copywriter', low: 35, typical: 85, high: 200, aliases: ['copywriter', 'contentwriter', 'contentwriting'] },
    { key: 'videoeditor', label: 'Video editor', low: 35, typical: 88, high: 180, aliases: ['videoediting', 'editor'] },
    { key: 'socialmediamanager', label: 'Social media manager', low: 30, typical: 68, high: 140, aliases: ['socialmedia', 'smm'] },
    { key: 'virtualassistant', label: 'Virtual assistant', low: 18, typical: 45, high: 80, aliases: ['va', 'admin', 'virtualassistance'] },
    { key: 'translator', label: 'Translator', low: 25, typical: 60, high: 120, aliases: ['translation', 'localisation', 'localization', 'interpreter'] },
    { key: 'photographer', label: 'Photographer', low: 50, typical: 135, high: 310, aliases: ['photography'] },
  ];
  var idx = 0;
  if (typeof role === 'number' && isFinite(role)) {
    idx = Math.floor(role);
    if (idx < 0) idx = 0;
    if (idx > RATE_ROLES.length - 1) idx = RATE_ROLES.length - 1;
  } else {
    var s = String(role == null ? '' : role).toLowerCase();
    s = s.split(' ').join('').split('-').join('').split('_').join('').split('/').join('');
    for (var i = 0; i < RATE_ROLES.length; i++) {
      if (s === RATE_ROLES[i].key) { idx = i; break; }
      var found = false;
      for (var j = 0; j < RATE_ROLES[i].aliases.length; j++) {
        if (s === RATE_ROLES[i].aliases[j]) { idx = i; found = true; break; }
      }
      if (found) break;
    }
  }
  var band = RATE_ROLES[idx];
  var hours = Number(hoursPerWeek); hours = isNaN(hours) ? 30 : Math.min(60, Math.max(0, hours));
  var weeks = Number(weeksPerYear); weeks = isNaN(weeks) ? 48 : Math.min(52, Math.max(0, weeks));
  var billableHours = Math.round(hours * weeks * 100) / 100;
  var dayRate = band.typical * 8;
  return {
    role: band.label, roleKey: band.key,
    lowRate: band.low, typicalRate: band.typical, highRate: band.high,
    dayRate: dayRate,
    hoursPerWeek: hours, weeksPerYear: weeks, billableHours: billableHours,
    annualLow: band.low * billableHours,
    annualTypical: band.typical * billableHours,
    annualHigh: band.high * billableHours,
  };
}

export const rateByProfessionPost = {
  slug: 'freelance-rate-by-profession-calculator',
  path: '/diy/freelance-rate-by-profession-calculator',
  title: 'Freelance Rate by Profession Calculator: 2026 Hourly Rates',
  h1: 'Freelance rate by profession calculator: hourly rates by role',
  keyword: 'freelance rate by profession calculator',
  description: 'Pick your freelance profession and see the 2026 hourly rate range, the day rate and the annual equivalent at your billable hours.',
  toolName: 'Freelance Rate by Profession Calculator',
  featureList: 'Freelance hourly rate by profession, low typical high rate range, day rate, annual equivalent at billable hours',
  crumb: 'Freelance rate by profession calculator',
  quickAnswer: 'A mid-level web developer typically charges $95 an hour, which is $760 a day and $136,800 a year at 30 billable hours a week for 48 weeks. Across the eight roles in this calculator, typical rates run from $45 an hour for a virtual assistant to $135 for a photographer, with specialists reaching $310 an hour.',
  intro: 'A graphic designer and a web developer do not sell the same hour, and the market knows it: the typical freelance rate runs from $45 an hour for a virtual assistant to $135 for a photographer, with specialists reaching $310. Pick your profession below and this calculator shows the published 2026 low, typical and high hourly rate for that role, the day rate, and what the year adds up to at the billable hours you actually work.',
  calcFn: calcRateByProfession,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Your profession<br><select id="f-role" style="width:100%;padding:10px;margin:6px 0 12px"><option value="graphicdesigner">Graphic designer</option><option value="webdeveloper" selected>Web developer</option><option value="writer">Writer / copywriter</option><option value="videoeditor">Video editor</option><option value="socialmediamanager">Social media manager</option><option value="virtualassistant">Virtual assistant</option><option value="translator">Translator</option><option value="photographer">Photographer</option></select></label>'
    + '<label style="flex:1">Billable hours per week<br><input id="f-hours" type="number" min="0" max="60" value="30" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Weeks worked per year<br><input id="f-weeks" type="number" min="0" max="52" value="48" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcRateByProfessionUI()">Show my rate range</button></p>',
  glueScript: 'function fnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcRateByProfessionUI(){'
    + 'var role=document.getElementById("f-role").value;var hours=fnum("f-hours",30);var weeks=fnum("f-weeks",48);var res=document.getElementById("diy-results");'
    + 'var r=calcRateByProfession(role,hours,weeks);'
    + 'var html="<h3>"+r.role+" — your rate range</h3><p style=\\"font-size:22px\\">Typical: <b>$"+r.typicalRate+" per hour</b> &nbsp;·&nbsp; Low: $"+r.lowRate+" &nbsp;·&nbsp; High: $"+r.highRate+"</p><p>Day rate (8 hours at the typical rate): <b>$"+r.dayRate.toLocaleString()+"</b><br>Annual equivalent at "+r.hoursPerWeek+" billable hours a week for "+r.weeksPerYear+" weeks ("+r.billableHours.toLocaleString()+" billable hours): <b>$"+r.annualTypical.toLocaleString()+"</b><br>Annual range: $"+r.annualLow.toLocaleString()+" to $"+r.annualHigh.toLocaleString()+"</p><p style=\\"font-size:14px\\">Published 2026 market bands for US and Western European clients, not a quote. The BLS employee median sits well below these bands — employed graphic designers earned a $29.47 hourly median in 2024 against a freelance typical of $80 — because freelancers carry their own tax, benefits and unpaid time. Set aside tax on what you keep with the <a href=\\"/diy/tax-set-aside-calculator\\">tax set-aside calculator</a>.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcRateByProfessionUI();',
  formulaH2: 'How are the low, typical and high rates worked out?',
  formulaHtml: '<p>Every role uses the same three-step method on a published 2026 rate table, so no number is guessed:</p><ul>'
    + '<li><b>Low.</b> The bottom of the entry band for that profession. A graphic designer starts at $35, a virtual assistant at $18, a photographer at $50.</li>'
    + '<li><b>Typical.</b> The midpoint of the mid-level band, rounded to the nearest dollar. Web developer: ($70 + $120) / 2 = $95. Video editor: ($65 + $110) / 2 = $87.50, rounded to $88. Social media manager: ($50 + $85) / 2 = $67.50, rounded to $68.</li>'
    + '<li><b>High.</b> The top of the specialist band. Graphic designer $175, writer $200, video editor $180, social media manager $140, virtual assistant $80, translator $120, web developer $200. For photographers the high is the top of the professional band, $310 — luxury and commercial specialists reach $250 to $500 an hour on top of that.</li>'
    + '<li><b>Day rate.</b> Typical rate × 8 hours. A web developer at $95 an hour has a $760 day rate.</li>'
    + '<li><b>Annual equivalent.</b> Typical rate × billable hours per week × weeks per year. The default is 30 billable hours a week for 48 weeks, which is 1,440 billable hours a year — not the 2,080 an employee is paid for, because proposals, admin, invoicing and gaps between projects are unpaid.</li></ul>'
    + '<p>The rate bands come from FreelancerMetrics’ 2026 table for seven of the eight roles and from freelancecalc.co’s 2026 photographer table for the eighth. Both are market bands observed across freelance markets serving US and Western European clients — direct-client work typically sits in the upper half of each band and marketplace work in the lower half.</p>'
    + '<p><b>About the BLS figures.</b> The US Bureau of Labor Statistics publishes employee wages, not freelance rates. Its 2024 medians — $29.47 an hour for employed graphic designers and $45.85 for web developers, and $21.47 for photographers in May 2025 — are the reference floor, not the target. A freelancer charges above the employee hourly equivalent because they pay both sides of payroll tax, buy their own health cover and holiday, and bill only about 1,000 to 1,400 hours a year. FreelancerMetrics puts it plainly: the freelance equivalent of an $80,000 salary is around $90 to $110 an hour, not the $38 you get by dividing by 2,080.</p>',
  exampleH2: 'What does a web developer earn at 30 billable hours a week?',
  workedExampleHtml: '<p>A web developer at the typical rate of $95 an hour, billing 30 hours a week for 48 weeks — 1,440 billable hours a year:</p><ul>'
    + '<li>Day rate: $95 × 8 hours = <b>$760 a day</b></li>'
    + '<li>Annual at the typical rate: $95 × 1,440 = <b>$136,800 a year</b></li>'
    + '<li>Annual at the low rate: $40 × 1,440 = <b>$57,600 a year</b></li>'
    + '<li>Annual at the high rate: $200 × 1,440 = <b>$288,000 a year</b></li>'
    + '<li>Same hours as a graphic designer at the typical $80 an hour: $80 × 1,440 = <b>$115,200 a year</b> — $21,600 less than the developer on identical hours</li></ul>'
    + '<p>The spread inside one profession is the point: the same 1,440 hours pay $57,600 at the bottom of the web developer band and $288,000 at the top. Experience, specialism and proof of results are what move a freelancer up the band, not more hours.</p>',
  coverageH2: 'How do rates compare across the eight professions?',
  coverageColumns: [
    { key: 'label', head: 'Profession (30 hrs/week, 48 weeks)' },
    { key: 'lowRate', head: 'Low ($/hr)' },
    { key: 'typicalRate', head: 'Typical ($/hr)' },
    { key: 'highRate', head: 'High ($/hr)' },
    { key: 'dayRate', head: 'Day rate ($)' },
    { key: 'annualLow', head: 'Annual, low ($)' },
    { key: 'annualTypical', head: 'Annual, typical ($)' },
    { key: 'annualHigh', head: 'Annual, high ($)' },
  ],
  coverageRows: [
    { label: 'Graphic designer', input: { lengthFt: 0, spacingFt: 30, heightFt: 48, style: 0, gates: 0 } },
    { label: 'Web developer', input: { lengthFt: 1, spacingFt: 30, heightFt: 48, style: 0, gates: 0 } },
    { label: 'Writer / copywriter', input: { lengthFt: 2, spacingFt: 30, heightFt: 48, style: 0, gates: 0 } },
    { label: 'Video editor', input: { lengthFt: 3, spacingFt: 30, heightFt: 48, style: 0, gates: 0 } },
  ],
  coverageNote: 'All rows: 30 billable hours a week, 48 weeks a year (1,440 billable hours). Low is the bottom of the entry band, typical is the mid-level midpoint, high is the top of the specialist band. Change the hours and weeks in the calculator above for your own year.',
  costH2: 'What else should you add on top of the hourly rate?',
  costHtml: '<p>The hourly rate has to carry costs an employee never sees. US freelancers pay both sides of payroll tax — 15.3% self-employment tax — plus their own health cover, software, equipment and holiday, and they bill only about 1,000 to 1,400 hours of a 2,080-hour year. That is why the bands above sit far above the BLS employee medians, and why quoting near an employee wage is a fast way to lose money.</p>'
    + '<p>Work out what you personally need before you trust the band: run your costs through the <a href="/diy/freelance-rate-calculator">freelance rate calculator</a>, which turns your target income and expenses into a floor rate, then compare it with the band for your profession here. If your floor lands above the band, the answer is to specialise or reposition — not to quote below the number that keeps you solvent.</p>'
    + '<p>Then protect what you keep. Platform work takes a cut on top — compare the routes with the <a href="/diy/freelance-platform-comparison-calculator">freelance platform comparison calculator</a> — and set aside tax on every payment with the <a href="/diy/tax-set-aside-calculator">tax set-aside calculator</a> before you spend it.</p>',
  faqH2: 'What do freelancers ask about rates by profession?',
  faqs: [
    { q: 'Why do freelance rates sit above the employee hourly wage?', a: 'Because the employee wage is only part of what a worker costs. An employer also pays payroll taxes, health cover, paid holiday and equipment, and pays for all 2080 hours. A freelancer pays all of that themselves and bills only about 1000 to 1400 hours, so the hourly rate has to carry the benefits, the tax and the unpaid time.' },
    { q: 'How many billable hours a week should I plan for?', a: 'Plan for 30 billable hours a week over 48 weeks, which is 1440 hours a year — the default in this calculator. Most freelancers bill 1000 to 1400 hours a year, not the 2080 an employee is paid for, because proposals, admin, invoicing and gaps between projects are unpaid. Enter your own hours above if your week looks different.' },
    { q: 'Should I charge the typical rate or the high rate?', a: 'Start at the typical rate if you have a few years of experience and proof of results, and move toward the high rate as your specialism grows. Beginners should start near the low rate and raise it every six to twelve months as proof accumulates. Quoting the bottom of the band as a specialist confuses buyers.' },
    { q: 'Why is there no single average freelance rate?', a: 'Because one average blends a virtual assistant charging 18 dollars an hour with a specialist engineer charging 250 dollars, and describes nobody. Rates vary by skill, experience, specialism and client market, so use the band for your own profession instead of a global average. The range across these eight roles runs from 18 to 310 dollars an hour.' },
  ],
  sources: [
    { text: 'FreelancerMetrics — Average freelance hourly rate in 2026: rate bands by skill and experience (entry / mid-level / specialist) for seven of the eight roles', url: 'https://freelancermetrics.com/blog/average-freelance-hourly-rate', note: 'Headline source: graphic designer, web developer, writer, video editor, social media manager, virtual assistant and translator bands; also the 1,000–1,400 billable hours a year and the $90–$110 freelance equivalent of an $80,000 salary' },
    { text: 'FreelancerMetrics — Freelancer hourly rate calculator: benchmark table by skill and the cost-floor formula', url: 'https://freelancermetrics.com/blog/freelancer-hourly-rate-calculator', note: 'Cross-check on the same bands (web developer $60–140, video editor $45–110, virtual assistant $25–55) and the 15.3% self-employment tax figure' },
    { text: 'freelancecalc.co — Freelance photographer rates 2026: beginner $50–120, established $90–180, professional $150–310, specialist $250–500, BLS median $21.47', url: 'https://freelancecalc.co/freelance-photographer-rates/', note: 'Photographer bands (the one role FreelancerMetrics does not cover) and the BLS employed-photographer median' },
  ],
  related: [
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'work out the hourly rate that covers your costs and target income, then compare it with the band for your profession' },
    { title: 'Freelance platform comparison calculator', path: '/diy/freelance-platform-comparison-calculator', note: 'what Upwork, Fiverr and direct payment leave of the rate you charge' },
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'what percentage of every payment to set aside for self-employment and income tax' },
    { title: 'Retainer rate calculator', path: '/diy/retainer-rate-calculator', note: 'turn the hourly rate into a monthly retainer a client can approve' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcRateByProfession positionally
  // (role, hoursPerWeek, weeksPerYear, style, gates)
  // and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — web developer, 30 hrs, 48 wks', input: { lengthFt: 1, spacingFt: 30, heightFt: 48, style: 0, gates: 0 }, expected: { role: 'Web developer', lowRate: 40, typicalRate: 95, highRate: 200, dayRate: 760, hoursPerWeek: 30, weeksPerYear: 48, billableHours: 1440, annualLow: 57600, annualTypical: 136800, annualHigh: 288000 } },
    { name: 'graphic designer, 30 hrs, 48 wks', input: { lengthFt: 0, spacingFt: 30, heightFt: 48, style: 0, gates: 0 }, expected: { role: 'Graphic designer', lowRate: 35, typicalRate: 80, highRate: 175, dayRate: 640, billableHours: 1440, annualLow: 50400, annualTypical: 115200, annualHigh: 252000 } },
    { name: 'writer, 20 hrs, 50 wks', input: { lengthFt: 2, spacingFt: 20, heightFt: 50, style: 0, gates: 0 }, expected: { role: 'Writer / copywriter', lowRate: 35, typicalRate: 85, highRate: 200, dayRate: 680, billableHours: 1000, annualLow: 35000, annualTypical: 85000, annualHigh: 200000 } },
    { name: 'virtual assistant, 40 hrs, 48 wks', input: { lengthFt: 5, spacingFt: 40, heightFt: 48, style: 0, gates: 0 }, expected: { role: 'Virtual assistant', lowRate: 18, typicalRate: 45, highRate: 80, dayRate: 360, billableHours: 1920, annualLow: 34560, annualTypical: 86400, annualHigh: 153600 } },
    { name: 'photographer, 25 hrs, 48 wks', input: { lengthFt: 7, spacingFt: 25, heightFt: 48, style: 0, gates: 0 }, expected: { role: 'Photographer', lowRate: 50, typicalRate: 135, highRate: 310, dayRate: 1080, billableHours: 1200, annualLow: 60000, annualTypical: 162000, annualHigh: 372000 } },
    { name: 'translator by name string, 30 hrs, 48 wks', input: { lengthFt: 'translator', spacingFt: 30, heightFt: 48, style: 0, gates: 0 }, expected: { role: 'Translator', lowRate: 25, typicalRate: 60, highRate: 120, dayRate: 480, billableHours: 1440, annualLow: 36000, annualTypical: 86400, annualHigh: 172800 } },
  ],
};

export function freelanceRateByProfessionCalculatorPage(opts) {
  return diyToolPage(rateByProfessionPost, opts);
}
