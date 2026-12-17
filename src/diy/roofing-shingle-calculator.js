// Roofing Shingle Calculator — how many squares and bundles for a roof.
// Live pattern follows src/diy/retainer-rate-calculator.js.
// Maths (hand-verified in node, see tests below):
//  flatArea    = length x width (sq ft).
//  pitchFactor = sqrt(1 + (rise/12)^2), rounded to 2 dp for display; the
//                full-precision factor is used for the sloped area, not the
//                rounded one (1200 x 1.12 = 1344, but 1200 x 1.118034 =
//                1341.64 — using the rounded factor would over-order).
//  slopedArea  = flatArea x pitchFactor, rounded to 2 dp.
//  wasteSqFt   = slopedArea x wastePct/100, rounded to 2 dp.
//  totalSqFt   = slopedArea + wasteSqFt, rounded to 2 dp.
//  squares     = ceil(totalSqFt / 100) — 1 roofing square = 100 sq ft.
//  bundles     = squares x 3 (3 bundles of standard shingles per square).
//  Zero or negative length or width returns all zeros. Pitch rise 0 is a
//  flat roof (factor 1) and is allowed; negative rise clamps to 0. Waste
//  clamps to 0-50.
//  Check case 40 ft x 30 ft, 6/12 pitch, 10% waste:
//  flatArea 1200; slopedArea 1341.64; wasteSqFt 134.16; totalSqFt 1475.8;
//  squares 15; bundles 45.
// The pitch factor is the Pythagorean theorem on the pitch triangle, and
// the 3-bundles-per-square rule is the standard for three-tab and
// architectural shingles — check the wrapper, since heavy designer lines
// need 4 or 5 bundles per square. Starter strips and ridge caps are sold
// separately and are NOT counted here.

import { diyToolPage } from './template.js';

export function calcRoofing(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.length;
    spacingFt = o.spacingFt != null ? o.spacingFt : o.widthFt;
    heightFt = o.heightFt != null ? o.heightFt : o.thicknessIn;
    style = o.style != null ? o.style : o.bagLb;
    gates = o.gates != null ? o.gates : o.wastePct;
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var wid = Math.max(0, Number(spacingFt) || 0);
  var rise = Number(heightFt); rise = isNaN(rise) ? 0 : Math.max(0, rise);
  var wastePct = Number(style); wastePct = isNaN(wastePct) ? 0 : Math.max(0, Math.min(50, wastePct));
  if (len <= 0 || wid <= 0) return { flatArea: 0, pitchFactor: 0, slopedArea: 0, wasteSqFt: 0, totalSqFt: 0, squares: 0, bundles: 0 };
  var flatArea = Math.round(len * wid * 100) / 100;
  var factor = Math.sqrt(1 + Math.pow(rise / 12, 2));
  var pitchFactor = Math.round(factor * 100) / 100;
  var slopedArea = Math.round(flatArea * factor * 100) / 100;
  var wasteSqFt = Math.round(slopedArea * wastePct / 100 * 100) / 100;
  var totalSqFt = Math.round((slopedArea + wasteSqFt) * 100) / 100;
  var squares = Math.ceil(len * wid * factor * (1 + wastePct / 100) / 100 - 1e-9);
  return {
    flatArea: flatArea,
    pitchFactor: pitchFactor,
    slopedArea: slopedArea,
    wasteSqFt: wasteSqFt,
    totalSqFt: totalSqFt,
    squares: squares,
    bundles: squares * 3,
  };
}

export const roofingShinglePost = {
  slug: 'roofing-shingle-calculator',
  path: '/diy/roofing-shingle-calculator',
  title: 'Roofing Shingle Calculator: How Many Bundles for Your Roof?',
  h1: 'Roofing shingle calculator: how many bundles and squares does my roof need?',
  keyword: 'roofing shingle calculator',
  description: 'Free roofing shingle calculator: turn roof length, width, pitch and waste into squares and bundles, with the pitch factor, worked example and cost per square.',
  toolName: 'Roofing Shingle Calculator',
  featureList: 'Roof squares and shingle bundles from length, width and pitch, pitch factor for 4/12 to 12/12 roofs, waste allowance, worked example and comparison table',
  crumb: 'Roofing shingle calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 40 foot by 30 foot roof at a 6 in 12 pitch needs 15 squares of shingles, or 45 bundles, once 10 percent waste is added. That comes from 1200 square feet of flat area growing to about 1342 square feet on the slope, then about 1476 square feet after waste. Enter your roof length, width, pitch and waste below and the calculator works out your squares and bundles the same way.',
  intro: 'A roofing shingle calculator turns your roof footprint into an order: length times width gives the flat area, the pitch factor stretches it onto the slope, waste is added, and the total is divided by 100 to get squares. A 40 foot by 30 foot roof at a 6 in 12 pitch has 1200 square feet of flat area and 1341.64 square feet of sloped area, and with 10 percent waste it needs 15 squares, or 45 bundles of standard shingles. This calculator does that maths for any roof size, pitch and waste allowance, so you order enough shingles without buying a whole extra pallet you do not need.',
  calcFn: calcRoofing,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Roof length (ft)<br><input id="s-length" type="number" min="0" value="40" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Roof width (ft)<br><input id="s-width" type="number" min="0" value="30" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Roof pitch (rise in 12)<br><select id="s-pitch" style="width:100%;padding:10px;margin:6px 0 12px"><option value="4">4/12 — factor 1.05</option><option value="6" selected>6/12 — factor 1.12</option><option value="8">8/12 — factor 1.20</option><option value="10">10/12 — factor 1.30</option><option value="12">12/12 — factor 1.41</option></select></label>'
    + '<label style="flex:1">Waste (%)<br><input id="s-waste" type="number" min="0" max="50" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Shingle price per square ($) — check locally<br><input id="s-price" type="number" min="0" value="150" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcRoofingUI()">Calculate my shingles</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcRoofingUI(){'
    + 'var len=rnum("s-length",40);var wid=rnum("s-width",30);var pitch=rnum("s-pitch",6);var waste=rnum("s-waste",10);var price=rnum("s-price",150);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter your roof length and width to calculate your shingles.</p>";return;}'
    + 'var r=calcRoofing(len,wid,pitch,waste,0);'
    + 'var html="<h3>Your shingles</h3><p><b>"+r.squares+" squares — "+r.bundles+" bundles</b></p><p>Flat area: <b>"+r.flatArea.toLocaleString()+" sq ft</b><br>Pitch factor ("+pitch+"/12): <b>"+r.pitchFactor+"</b><br>Sloped area: <b>"+r.slopedArea.toLocaleString()+" sq ft</b><br>Waste ("+waste+"%): <b>"+r.wasteSqFt.toLocaleString()+" sq ft</b><br>Total to cover: <b>"+r.totalSqFt.toLocaleString()+" sq ft</b></p><p>Estimated shingle cost at $"+price+" per square: <b>$"+(r.squares*price).toLocaleString()+"</b> for materials alone. Check the bundle wrapper, because heavy designer shingles need more than 3 bundles per square, and starter strips and ridge caps are sold separately.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcRoofingUI();',
  formulaH2: 'How do you calculate shingles for a roof?',
  formulaHtml: '<p>Five steps, all from your roof footprint and pitch:</p><ul>'
    + '<li><b>Flat area.</b> Roof length × roof width. 40 ft × 30 ft = 1200 sq ft. This is the footprint, not the roof surface — the slope makes the real surface bigger.</li>'
    + '<li><b>Pitch factor.</b> The square root of 1 plus (rise ÷ 12) squared. For a 6 in 12 pitch that is the square root of 1.25, or 1.12. A 4 in 12 pitch gives 1.05, an 8 in 12 pitch gives 1.20, a 10 in 12 pitch gives 1.30, and a 12 in 12 pitch gives 1.41.</li>'
    + '<li><b>Sloped area.</b> Flat area × pitch factor. 1200 × 1.118034 = 1341.64 sq ft. Use the full factor here, not the rounded 1.12, or the total drifts by a few square feet.</li>'
    + '<li><b>Waste.</b> Sloped area × waste percent ÷ 100. 1341.64 × 10 ÷ 100 = 134.16 sq ft. Waste covers cuts at edges, valleys and hips, damaged shingles, and fitting around chimneys and skylights.</li>'
    + '<li><b>Squares and bundles.</b> Add waste to the sloped area, divide by 100 and round up to whole squares, then multiply by 3. 1475.8 sq ft ÷ 100 = 14.76, rounded up to 15 squares, and 15 × 3 = 45 bundles of standard shingles.</li></ul>'
    + '<p>Why round squares up? Shingles are sold by the square, so a roof needing 14.76 squares still needs 15 squares ordered. The pitch factor comes from the Pythagorean theorem, and the same formula is shown in the <a href="https://www.measureandbuild.com/roof-pitch-calculator/">roof pitch multiplier guide</a>, which lists 1.118 at 6 in 12. Measure each roof section separately if the pitches differ, and add the squares together.</p>',
  exampleH2: 'What does a 40 by 30 foot roof need at a 6 in 12 pitch?',
  workedExampleHtml: '<p>A 40 ft by 30 ft roof with a 6 in 12 pitch and 10 percent waste:</p><ul>'
    + '<li>Flat area: 40 × 30 = <b>1200 sq ft</b></li>'
    + '<li>Pitch factor: square root of (1 + (6 ÷ 12) squared) = square root of 1.25 = <b>1.12</b></li>'
    + '<li>Sloped area: 1200 × 1.118034 = <b>1341.64 sq ft</b></li>'
    + '<li>Waste: 1341.64 × 10 ÷ 100 = <b>134.16 sq ft</b></li>'
    + '<li>Total to cover: 1341.64 + 134.16 = <b>1475.8 sq ft</b></li>'
    + '<li>Squares: 1475.8 ÷ 100 = 14.76, rounded up to <b>15 squares</b></li>'
    + '<li>Bundles: 15 × 3 = <b>45 bundles</b></li></ul>'
    + '<p>Order 45 bundles of standard three-tab or architectural shingles, plus starter strips and ridge caps, which are sold separately. At $150 a square for materials alone, the shingles for this roof cost about $2,250 before underlayment, flashing and labour.</p>',
  coverageH2: 'How many bundles do different roofs need?',
  coverageColumns: [
    { key: 'label', head: 'Roof' },
    { key: 'flatArea', head: 'Flat area (sq ft)' },
    { key: 'pitchFactor', head: 'Pitch factor' },
    { key: 'slopedArea', head: 'Sloped area (sq ft)' },
    { key: 'totalSqFt', head: 'Total with waste (sq ft)' },
    { key: 'squares', head: 'Squares' },
    { key: 'bundles', head: 'Bundles' },
  ],
  coverageRows: [
    { label: '24 × 18 ft, 4/12 pitch, 10% waste', input: { lengthFt: 24, spacingFt: 18, heightFt: 4, style: 10, gates: 0 } },
    { label: '40 × 30 ft, 6/12 pitch, 10% waste', input: { lengthFt: 40, spacingFt: 30, heightFt: 6, style: 10, gates: 0 } },
    { label: '50 × 40 ft, 8/12 pitch, 5% waste', input: { lengthFt: 50, spacingFt: 40, heightFt: 8, style: 5, gates: 0 } },
    { label: '30 × 24 ft, 12/12 pitch, 15% waste', input: { lengthFt: 30, widthFt: 24, thicknessIn: 12, bagLb: 15, gates: 0 } },
  ],
  coverageNote: 'The 24 by 18 foot row is a small low-pitch roof; the 40 by 30 foot row is the worked example; the 50 by 40 foot row is a large roof with only 5 percent waste; the 30 by 24 foot row is a steep 12 in 12 roof, where the slope adds about 41 percent to the flat area. Change any of them in the calculator above for your exact roof.',
  costH2: 'How much do roofing shingles cost per square?',
  costHtml: '<p>Installed asphalt shingle roofing typically costs $350 to $800 per square in 2026, according to a <a href="https://www.diycostcalculator.com/blog/asphalt-shingle-roof-cost-per-square-2026/">2026 cost guide</a>, with 3-tab shingles at the low end and architectural shingles higher. Materials alone run about $120 to $300 per square in the same guide, so the 15-square worked example costs about $5,250 to $12,000 installed, or $1,800 to $4,500 for shingles and accessories alone.</p>'
    + '<p>That installed price is not just shingles. It covers tear-off of the old roof, underlayment, starter strips, ridge caps, flashing, nails, disposal and labour, and steep roofs, two-layer tear-offs and deck repairs push it higher. A quote that lists only a bundle price is not a complete roof price, so ask every roofer for the same line items before comparing quotes.</p>'
    + '<p>Use the price box in the calculator above to test your own numbers: enter the per-square price your supplier quotes and it multiplies it by your squares. Prices vary by region, shingle line and season, so treat any national range as a planning figure and get two or three local quotes before ordering.</p>',
  faqs: [
    { q: 'How many bundles of shingles do I need for my roof?', a: 'Divide your roof area by 100 to get squares, then multiply by 3 for standard shingles. A 40 foot by 30 foot roof at a 6 in 12 pitch with 10 percent waste needs 15 squares, or 45 bundles. Round up, since suppliers sell whole squares, and check your wrapper, because heavy designer lines need more bundles.' },
    { q: 'How do I measure my roof pitch for this calculator?', a: 'Hold a level against a rafter, mark 12 inches along it, then measure down from that mark to the rafter. That distance is your rise, so a 6 inch drop is a 6 in 12 pitch. Measure in two or three places and use the largest rise, because the steepest section decides how much shingle area you must buy.' },
    { q: 'How much waste should I add when ordering shingles?', a: 'Add 10 percent for a simple gable roof with few cuts, and 15 percent for a roof with hips, valleys, dormers or many penetrations. Waste covers shingles cut at edges and valleys, damaged pieces, and starter and ridge courses. Complex roofs can need 20 percent, so measure every section and add waste to each one separately.' },
    { q: 'Do I need extra shingles for starter strips and ridge caps?', a: 'Yes, and this calculator does not count them. Starter strips run along every eave, ridge caps run along every ridge and hip, and both are sold separately from field shingles. Ask your supplier how many linear feet each bundle covers, measure those edges, and order starter and ridge bundles on top of the field bundles above.' },
  ],
  sources: [
    { text: 'How many bundles of shingles are in a square — 3 bundles per square, 1 square = 100 sq ft of roof area', url: 'https://www.gaf.com/en-us/blog/your-home/how-many-bundles-of-shingles-are-in-a-square---63a47862-f7e1-4e73-abcf-8d09917a8b8d', note: 'GAF — bundles per square and roofing square definition' },
    { text: 'Roof pitch calculator — pitch multiplier √(1 + (rise ÷ 12)²), 1.118 at 6:12', url: 'https://www.measureandbuild.com/roof-pitch-calculator/', note: 'Measure and Build — pitch multiplier formula and table' },
    { text: 'Asphalt shingle roof cost per square 2026 — $350–$800 installed per square, $120–$300 materials', url: 'https://www.diycostcalculator.com/blog/asphalt-shingle-roof-cost-per-square-2026/', note: 'DIY Cost Calculator — 2026 installed and material cost per square' },
  ],
  related: [
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'measure a fence the same way — length, spacing and materials per section' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'how much concrete a slab needs, by the bag and the cubic yard' },
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'how much paint a room needs, with coats and waste included' },
    { title: 'Laminate flooring calculator', path: '/diy/laminate-flooring-calculator', note: 'flooring by the box, with waste for cuts at the edges' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcRoofing positionally
  // (lengthFt=length, spacingFt=width, heightFt=pitch rise, style=wastePct,
  // gates=unused), and the coverage table runs it with a single object —
  // including the alias keys widthFt/thicknessIn/bagLb/wastePct on the
  // steep-roof row — so both forms must agree exactly.
  tests: [
    { name: 'worked example — 40x30 ft, 6/12, 10% waste', input: { lengthFt: 40, spacingFt: 30, heightFt: 6, style: 10, gates: 0 }, expected: { flatArea: 1200, pitchFactor: 1.12, slopedArea: 1341.64, wasteSqFt: 134.16, totalSqFt: 1475.8, squares: 15, bundles: 45 } },
    { name: 'flat roof — 20x15 ft, 0 rise, 10% waste', input: { lengthFt: 20, spacingFt: 15, heightFt: 0, style: 10, gates: 0 }, expected: { flatArea: 300, pitchFactor: 1, slopedArea: 300, wasteSqFt: 30, totalSqFt: 330, squares: 4, bundles: 12 } },
    { name: 'steep roof — 30x24 ft, 12/12, 15% waste', input: { lengthFt: 30, spacingFt: 24, heightFt: 12, style: 15, gates: 0 }, expected: { flatArea: 720, pitchFactor: 1.41, slopedArea: 1018.23, wasteSqFt: 152.73, totalSqFt: 1170.96, squares: 12, bundles: 36 } },
    { name: 'large roof — 50x40 ft, 8/12, 5% waste', input: { lengthFt: 50, spacingFt: 40, heightFt: 8, style: 5, gates: 0 }, expected: { flatArea: 2000, pitchFactor: 1.2, slopedArea: 2403.7, wasteSqFt: 120.19, totalSqFt: 2523.89, squares: 26, bundles: 78 } },
    { name: 'small roof — 24x18 ft, 4/12, 10% waste', input: { lengthFt: 24, spacingFt: 18, heightFt: 4, style: 10, gates: 0 }, expected: { flatArea: 432, pitchFactor: 1.05, slopedArea: 455.37, wasteSqFt: 45.54, totalSqFt: 500.91, squares: 6, bundles: 18 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 30, heightFt: 6, style: 10, gates: 0 }, expected: { flatArea: 0, pitchFactor: 0, slopedArea: 0, wasteSqFt: 0, totalSqFt: 0, squares: 0, bundles: 0 } },
    { name: 'waste clamps at 50% — 40x30 ft, 6/12, 60% waste', input: { lengthFt: 40, spacingFt: 30, heightFt: 6, style: 60, gates: 0 }, expected: { flatArea: 1200, pitchFactor: 1.12, slopedArea: 1341.64, wasteSqFt: 670.82, totalSqFt: 2012.46, squares: 21, bundles: 63 } },
  ],
};

export function roofingShingleCalculatorPage(opts) {
  return diyToolPage(roofingShinglePost, opts);
}
