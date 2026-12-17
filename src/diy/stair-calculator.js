// Stair Calculator — risers, treads, total run and stringer length.
// Live pattern follows src/diy/roofing-shingle-calculator.js.
// Maths (hand-verified in node, see tests below):
//  risers         = round(total rise / target riser), then add risers while
//                   total rise / risers exceeds 7.75 in (IRC R311.7.5.1
//                   maximum riser height, 7 3/4 in). Rounding to the
//                   nearest whole riser keeps steps even; the adjustment
//                   only ever adds a riser, never removes one.
//  riserHeight    = total rise / risers, rounded to 2 dp.
//  treads         = risers - 1 (the top step lands on the upper floor, so
//                   there is always one fewer tread than risers).
//  totalRun       = treads x tread depth, rounded to 2 dp.
//  stringerLength = sqrt(total rise^2 + total run^2), rounded to 2 dp
//                   (Pythagorean theorem on the rise/run triangle).
//  Zero or negative total rise returns all zeros. Target riser defaults
//  to 7.5 in and tread depth to 10.5 in when missing or not positive.
//  Tread depth is NOT clamped: a tread under the 10 in IRC minimum
//  (R311.7.5.2) is reported as entered and flagged in the page text, so
//  the reader can see the code failure instead of a silent correction.
//  Check case 108 in rise, 7.5 in target, 10.5 in tread:
//  108 / 7.5 = 14.4 -> 14 risers; 108 / 14 = 7.71 in (under 7.75);
//  13 treads x 10.5 = 136.5 in run; sqrt(108^2 + 136.5^2) = 174.06 in.

import { diyToolPage } from './template.js';

export function calcStairs(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.totalRiseIn;
    spacingFt = o.spacingFt != null ? o.spacingFt : (o.widthFt != null ? o.widthFt : o.targetRiserIn);
    heightFt = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : o.treadDepthIn);
    style = o.style != null ? o.style : o.bagLb;
    gates = o.gates != null ? o.gates : o.wastePct;
  }
  var totalRise = Math.max(0, Number(lengthFt) || 0);
  var target = Number(spacingFt); target = isNaN(target) || target <= 0 ? 7.5 : target;
  var tread = Number(heightFt); tread = isNaN(tread) || tread <= 0 ? 10.5 : tread;
  if (totalRise <= 0) return { risers: 0, riserHeight: 0, treads: 0, totalRun: 0, stringerLength: 0 };
  var risers = Math.round(totalRise / target);
  if (risers < 1) risers = 1;
  risers = Math.max(risers, Math.ceil(totalRise / 7.75));
  var riserHeight = Math.round(totalRise / risers * 100) / 100;
  var treads = risers - 1;
  var totalRun = Math.round(treads * tread * 100) / 100;
  var stringerLength = Math.round(Math.sqrt(totalRise * totalRise + totalRun * totalRun) * 100) / 100;
  return {
    risers: risers,
    riserHeight: riserHeight,
    treads: treads,
    totalRun: totalRun,
    stringerLength: stringerLength,
  };
}

export const stairCalculatorPost = {
  slug: 'stair-calculator',
  path: '/diy/stair-calculator',
  title: 'Stair Calculator: Steps, Risers & Treads',
  h1: 'Stair calculator: how many risers, treads and feet of run do my stairs need?',
  keyword: 'stair calculator',
  description: 'Free stair calculator: turn total rise, target riser height and tread depth into risers, treads, total run and stringer length, checked against IRC code limits.',
  toolName: 'Stair Calculator',
  featureList: 'Stair risers, actual riser height, treads, total run and stringer length from total rise, IRC 7.75 inch riser limit, worked example and comparison table',
  crumb: 'Stair calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 9 foot rise with a target riser of 7 and a half inches needs 14 risers at about 7 and 3 quarter inches each, with 13 treads and a total run of 136 and a half inches. The stringer for that stair is about 174 inches long, or about 14 and a half feet. Enter your total rise, target riser and tread depth below and the calculator works out your risers, treads, run and stringer the same way.',
  intro: 'A stair calculator turns one measurement — the total rise from finished floor to finished floor — into the whole stair: how many risers, how tall each riser really is, how many treads, how far the stair runs, and how long the stringer board must be. A 108 inch rise with a 7.5 inch target riser needs 14 risers at 7.71 inches each, 13 treads, a 136.5 inch run, and a 174.06 inch stringer. This calculator does that maths for any rise, and checks the result against the building code limits below.',
  calcFn: calcStairs,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Total rise (in) — floor to floor<br><input id="s-rise" type="number" min="0" value="108" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Target riser height (in)<br><input id="s-target" type="number" min="0" step="0.25" value="7.5" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Tread depth (in)<br><input id="s-tread" type="number" min="0" step="0.25" value="10.5" style="width:100%;padding:10px;margin:6px 0 12px"></label></span></span>'
    + '<p><button class="btn" onclick="calcStairsUI()">Calculate my stairs</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcStairsUI(){'
    + 'var rise=rnum("s-rise",108);var target=rnum("s-target",7.5);var tread=rnum("s-tread",10.5);var res=document.getElementById("diy-results");'
    + 'if(!rise||rise<=0){res.innerHTML="<p>Enter your total rise, floor to floor, to calculate your stairs.</p>";return;}'
    + 'var r=calcStairs(rise,target,tread,0,0);'
    + 'var warn="";if(tread<10){warn="<p><b>Code warning:</b> a "+tread+" inch tread is under the 10 inch IRC minimum — use at least 10 inches, or 11 inches with no nosing.</p>";}'
    + 'var html="<h3>Your stairs</h3><p><b>"+r.risers+" risers at "+r.riserHeight+" inches each — "+r.treads+" treads</b></p><p>Total run: <b>"+r.totalRun+" inches ("+(r.totalRun/12).toFixed(2)+" ft)</b><br>Stringer length: <b>"+r.stringerLength+" inches ("+(r.stringerLength/12).toFixed(2)+" ft)</b><br>Actual riser height: <b>"+r.riserHeight+" inches</b> (code maximum 7.75 inches)</p>"+warn+"<p>Cut two or three stringers from 2x12 boards at least "+r.stringerLength+" inches long, plus a little extra for the top and bottom cuts. Measure the rise on the finished floors, not the subfloor, or every riser ends up wrong by the flooring thickness.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcStairsUI();',
  formulaH2: 'How do you calculate stairs from total rise?',
  formulaHtml: '<p>Four steps, all from your total rise, target riser and tread depth:</p><ul>'
    + '<li><b>Risers.</b> Divide total rise by your target riser height and round to the nearest whole number, then add risers until total rise divided by risers is no more than 7.75 inches. 108 ÷ 7.5 = 14.4, so 14 risers, and 108 ÷ 14 = 7.71 inches, which is under the code maximum. Rounding to the nearest riser keeps every step the same height, which is what your feet expect.</li>'
    + '<li><b>Actual riser height.</b> Total rise ÷ risers. Never use the target height for cutting — the actual height is the number that has to be identical on every step, within 3/8 inch from tallest to shortest in a flight under IRC R311.7.5.1.</li>'
    + '<li><b>Treads and total run.</b> Treads = risers − 1, because the top step lands on the upper floor. Total run = treads × tread depth. 13 treads × 10.5 inches = 136.5 inches of run. The IRC minimum tread depth is 10 inches nosing to nosing (R311.7.5.2), or 11 inches with no nosing.</li>'
    + '<li><b>Stringer length.</b> The square root of total rise squared plus total run squared — the Pythagorean theorem on the rise/run triangle. Square root of (108 squared + 136.5 squared) = square root of 30296.25 = 174.06 inches, or about 14.5 feet. Buy stringer boards longer than this, because the top and bottom cuts eat into the length.</li></ul>'
    + '<p>Why round risers instead of rounding the riser height? A stair with 14.4 risers cannot be built, so the count must be whole, and the height then follows from the count. The same round-then-check rule is shown in the <a href="https://www.theplansexaminer.com/guides/stair-calculator.html">IRC stair calculator guide</a>, which divides total rise by 7 3/4 inches and rounds up to get the fewest code-legal risers.</p>',
  exampleH2: 'What does a 9 foot rise need at a 7.5 inch target riser?',
  workedExampleHtml: '<p>A 108 inch (9 foot) total rise, 7.5 inch target riser, 10.5 inch tread depth:</p><ul>'
    + '<li>Risers: 108 ÷ 7.5 = 14.4, rounded to <b>14 risers</b></li>'
    + '<li>Code check: 108 ÷ 14 = <b>7.71 inches</b> per riser, under the 7.75 inch maximum, so no extra riser is needed</li>'
    + '<li>Treads: 14 − 1 = <b>13 treads</b></li>'
    + '<li>Total run: 13 × 10.5 = <b>136.5 inches</b> (11.38 feet)</li>'
    + '<li>Stringer length: square root of (108 squared + 136.5 squared) = square root of 30296.25 = <b>174.06 inches</b> (about 14.5 feet)</li></ul>'
    + '<p>Build it with 14 risers at 7.71 inches and 13 treads at 10.5 inches, on stringers cut from 2x12 boards at least 174.06 inches long. Check the rise again after the finished flooring goes in, because a thicker floor upstairs changes every riser height at once.</p>',
  coverageH2: 'How many risers do different rises need?',
  coverageColumns: [
    { key: 'label', head: 'Total rise' },
    { key: 'risers', head: 'Risers' },
    { key: 'riserHeight', head: 'Actual riser (in)' },
    { key: 'treads', head: 'Treads' },
    { key: 'totalRun', head: 'Total run (in)' },
    { key: 'stringerLength', head: 'Stringer (in)' },
  ],
  coverageRows: [
    { label: '72 in (6 ft) rise, 7.5 in target, 10.5 in tread', input: { lengthFt: 72, spacingFt: 7.5, heightFt: 10.5, style: 0, gates: 0 } },
    { label: '84 in (7 ft) rise, 7.5 in target, 10.5 in tread', input: { lengthFt: 84, spacingFt: 7.5, heightFt: 10.5, style: 0, gates: 0 } },
    { label: '96 in (8 ft) rise, 7.5 in target, 10.5 in tread', input: { lengthFt: 96, spacingFt: 7.5, heightFt: 10.5, style: 0, gates: 0 } },
    { label: '108 in (9 ft) rise, 7.5 in target, 10.5 in tread', input: { lengthFt: 108, spacingFt: 7.5, heightFt: 10.5, style: 0, gates: 0 } },
    { label: '120 in (10 ft) rise, 7.5 in target, 10.5 in tread', input: { lengthFt: 120, widthFt: 7.5, thicknessIn: 10.5, bagLb: 0, gates: 0 } },
  ],
  coverageNote: 'The 72 inch row is a short basement or deck stair; the 108 inch row is the worked example; the 120 inch row is a full storey, and it uses the alias input keys to prove the calculator reads them the same way. Every row uses a 10.5 inch tread, so the run grows by one tread each time a riser is added.',
  costH2: 'How much does it cost to build a straight staircase?',
  costHtml: '<p>A straight indoor staircase is mostly lumber and labour: two or three 2x12 stringers, a tread and riser board for every step, plus handrail, balusters and newel posts. The worked example needs 14 risers and 13 treads, so count those boards first, then add the rail parts, which often cost as much as the stair itself. Prefinished treads and oak handrail parts cost far more than pine or fir, so the species choice moves the total more than the stair size does.</p>'
    + '<p>Labour is the other half. A carpenter building a straight stair on site charges for layout, cutting stringers, fitting treads and risers, and installing the rail, and a stair with a landing, a turn, or a curved rail costs much more than a straight run. Get two or three local quotes with the same riser count and tread size from this calculator, and check whether the quote includes the handrail and the finished flooring at the top and bottom.</p>'
    + '<p>Use the stringer length from the calculator above when pricing boards: a 174 inch stringer needs a 16 foot board, not a 14 foot one, and stringers are usually cut from 2x12 lumber. Prices vary by region and species, so treat any national figure as a planning number and price the exact board list at your local yard before ordering.</p>',
  faqs: [
    { q: 'How many risers do I need for my stairs?', a: 'Divide total rise by target riser height and round to the nearest whole number, then check it against the 7.75 inch code maximum. A 108 inch rise divided by 7.5 inches gives 14.4, so use 14 risers at 7.71 inches each. If rounding down pushes a riser over the maximum, add one more riser.' },
    { q: 'Why are there fewer treads than risers?', a: 'The top riser lands on the upper floor itself, so that floor acts as the last tread and no extra board is needed. A stair with 14 risers therefore has 13 treads, and one with 10 risers has 9 treads. Count treads as risers minus one when you order boards, or you will buy one tread too many per flight.' },
    { q: 'What is the maximum riser height allowed by code?', a: 'The International Residential Code caps residential risers at 7 and 3 quarter inches, measured between the leading edges of adjacent treads under section R311.7.5.1. No riser in a flight may be more than 3 eighths of an inch taller than the shortest riser there. Local amendments can be stricter, so check with your building department before cutting.' },
    { q: 'How long should my stair stringer be?', a: 'A stringer is the diagonal of the rise and run triangle, so its length is the square root of total rise squared plus total run squared. For a 108 inch rise with a 136.5 inch run, that is the square root of 30296.25, or 174.06 inches. Buy longer boards, because the top and bottom cuts use up length.' },
  ],
  sources: [
    { text: 'Stair calculator with 2021 IRC code check — risers no taller than 7 3/4 in, treads no shallower than 10 in, one fewer tread than risers', url: 'https://www.theplansexaminer.com/guides/stair-calculator.html', note: 'The Plans Examiner — 2021 IRC stair limits R311.7.5.1 and R311.7.5.2' },
    { text: 'Stairs building guide: IRC code and stringer span tables — max riser 7-3/4 in, min tread 10 in, 3/8 in variation limit', url: 'https://remodelcalculators.com/blog/stairs-building-guide', note: 'Remodel Calculators — IRC R311.7 limits, 2024 renumbering to R318.7' },
  ],
  related: [
    { title: 'Deck stain calculator', path: '/diy/deck-stain-calculator', note: 'finish the deck your new stairs land on' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'a landing slab at the foot of outdoor stairs' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'measure another outdoor build the same way — length, spacing and materials' },
    { title: 'Laminate flooring calculator', path: '/diy/laminate-flooring-calculator', note: 'the finished floor that decides your true total rise' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcStairs positionally
  // (lengthFt=total rise, spacingFt=target riser, heightFt=tread depth,
  // style/gates=unused), and the coverage table runs it with a single
  // object — including the alias keys widthFt/thicknessIn/bagLb on the
  // 120 in row — so both forms must agree exactly.
  tests: [
    { name: 'worked example — 108 in rise, 7.5 in target, 10.5 in tread', input: { lengthFt: 108, spacingFt: 7.5, heightFt: 10.5, style: 0, gates: 0 }, expected: { risers: 14, riserHeight: 7.71, treads: 13, totalRun: 136.5, stringerLength: 174.06 } },
    { name: 'short stair — 72 in rise, 7.5 in target, 10.5 in tread', input: { lengthFt: 72, spacingFt: 7.5, heightFt: 10.5, style: 0, gates: 0 }, expected: { risers: 10, riserHeight: 7.2, treads: 9, totalRun: 94.5, stringerLength: 118.8 } },
    { name: '7 ft rise — 84 in, 7.5 in target, 10.5 in tread', input: { lengthFt: 84, spacingFt: 7.5, heightFt: 10.5, style: 0, gates: 0 }, expected: { risers: 11, riserHeight: 7.64, treads: 10, totalRun: 105, stringerLength: 134.47 } },
    { name: '8 ft rise — 96 in, 7.5 in target, 10.5 in tread', input: { lengthFt: 96, spacingFt: 7.5, heightFt: 10.5, style: 0, gates: 0 }, expected: { risers: 13, riserHeight: 7.38, treads: 12, totalRun: 126, stringerLength: 158.4 } },
    { name: 'full storey — 120 in, 7.5 in target, 10.5 in tread', input: { lengthFt: 120, spacingFt: 7.5, heightFt: 10.5, style: 0, gates: 0 }, expected: { risers: 16, riserHeight: 7.5, treads: 15, totalRun: 157.5, stringerLength: 198.01 } },
    { name: 'code adjustment — 110 in rise, 7.7 in target rounds to 14 risers at 7.86 in, so 15 risers', input: { lengthFt: 110, spacingFt: 7.7, heightFt: 10.5, style: 0, gates: 0 }, expected: { risers: 15, riserHeight: 7.33, treads: 14, totalRun: 147, stringerLength: 183.6 } },
    { name: '100 in rise — 13 risers at 7.69 in', input: { lengthFt: 100, spacingFt: 7.5, heightFt: 10.5, style: 0, gates: 0 }, expected: { risers: 13, riserHeight: 7.69, treads: 12, totalRun: 126, stringerLength: 160.86 } },
    { name: 'zero rise', input: { lengthFt: 0, spacingFt: 7.5, heightFt: 10.5, style: 0, gates: 0 }, expected: { risers: 0, riserHeight: 0, treads: 0, totalRun: 0, stringerLength: 0 } },
  ],
};

export function stairCalculatorPage(opts) {
  return diyToolPage(stairCalculatorPost, opts);
}
