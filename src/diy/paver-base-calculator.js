// Paver Base Calculator — gravel base + bedding sand under pavers, no paver count.
// Built for wave 13 (builder 3 of 3), following the DIY template pattern
// (src/diy/gravel-driveway-calculator.js, src/diy/freelance-timesheet-calculator.js).
// Maths (hand-verified in node, see tests below):
//  area        = length x width (sq ft).
//  baseCuFt    = area x baseDepthIn / 12, then x (1 + waste/100). Default
//                waste 10% for compaction, settling and uneven ground.
//  baseCuYd    = baseCuFt / 27 (1 cubic yard = 27 cubic feet), rounded 2 dp.
//  baseTons    = baseCuFt / 27 x 1.4: one cubic yard of crushed stone
//                weighs about 1.4 tons (2,800 lb) — the standard density
//                across the sources below.
//  sandCuFt    = area x sandDepthIn / 12, then x (1 + waste/100).
//  sandCuYd    = sandCuFt / 27, rounded 2 dp.
//  sandTons    = sandCuFt / 27 x 1.35: one cubic yard of dry bedding sand
//                weighs about 1.35 tons (2,700 lb).
//  totalTons   = baseTons + sandTons, rounded 2 dp.
//  Base depths follow CMHA PAV-TEC-002 (ICPI Tech Spec 2): 4 in minimum
//  for patios and walkways, 6 in for residential driveways, over
//  well-drained soil. Bedding sand is a nominal 1 in of ASTM C33 concrete
//  sand, never more than 1.5 in. This tool is base material ONLY — it
//  does not count pavers.
//  Check case 10x12 ft patio, 4 in base, 1 in sand, 10% waste:
//  area 120 sq ft; base 120 x 4/12 = 40 cu ft, 44 with waste, 1.63 cu yd,
//  2.28 tons; sand 120 x 1/12 = 10 cu ft, 11 with waste, 0.41 cu yd,
//  0.55 tons; total 2.83 tons.

import { diyToolPage } from './template.js';

export function calcPaverBase(lengthFt, widthFt, depthIn, sandDepthIn, wastePct) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt;
    widthFt = o.widthFt != null ? o.widthFt : o.spacingFt;
    depthIn = o.thicknessIn != null ? o.thicknessIn : (o.depthIn != null ? o.depthIn : (o.baseDepthIn != null ? o.baseDepthIn : o.heightFt));
    sandDepthIn = o.sandDepthIn != null ? o.sandDepthIn : (o.bagLb != null ? o.bagLb : o.style);
    wastePct = o.wastePct != null ? o.wastePct : o.gates;
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var wid = Math.max(0, Number(widthFt) || 0);
  var baseDepth = Number(depthIn) || 4;
  baseDepth = Math.max(1, Math.min(12, baseDepth));
  var sandDepth = Number(sandDepthIn);
  sandDepth = isNaN(sandDepth) ? 1 : Math.max(0, Math.min(2, sandDepth));
  var waste = Number(wastePct);
  waste = isNaN(waste) ? 10 : Math.max(0, Math.min(50, waste));
  if (len <= 0 || wid <= 0) return { area: 0, baseCuYd: 0, baseTons: 0, sandCuYd: 0, sandTons: 0, totalTons: 0 };
  var area = len * wid;
  var baseCuFt = Math.round(area * baseDepth / 12 * (1 + waste / 100) * 100) / 100;
  var sandCuFt = Math.round(area * sandDepth / 12 * (1 + waste / 100) * 100) / 100;
  var baseCuYd = Math.round(baseCuFt / 27 * 100) / 100;
  var baseTons = Math.round(baseCuFt / 27 * 1.4 * 100) / 100;
  var sandCuYd = Math.round(sandCuFt / 27 * 100) / 100;
  var sandTons = Math.round(sandCuFt / 27 * 1.35 * 100) / 100;
  var totalTons = Math.round((baseTons + sandTons) * 100) / 100;
  return { area: area, baseCuYd: baseCuYd, baseTons: baseTons, sandCuYd: sandCuYd, sandTons: sandTons, totalTons: totalTons };
}

export const paverBasePost = {
  slug: 'paver-base-calculator',
  path: '/diy/paver-base-calculator',
  title: 'Paver Base Calculator: Gravel and Sand Tons for Pavers',
  h1: 'Paver base calculator: how much gravel base and sand under pavers?',
  keyword: 'paver base calculator',
  description: 'Free paver base calculator: work out cubic yards and tons of gravel base and bedding sand for any patio, walkway or driveway.',
  toolName: 'Paver Base Calculator',
  featureList: 'Gravel base volume in cubic yards and tons, bedding sand volume in cubic yards and tons, base depth by use, 10% waste allowance, worked example and comparison table',
  crumb: 'Paver base calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 10 by 12 foot patio with a 4 inch gravel base needs about 2 tons of crushed stone and half a ton of bedding sand. The base goes down 4 inches deep for foot traffic and 6 inches for a driveway, with 1 inch of sand on top of the stone. Enter your length, width and base depth below and the calculator gives you the cubic yards and tons for both layers.',
  intro: 'Pavers sit on two layers, not one: a compacted gravel base that carries the load, and a thin layer of bedding sand the pavers are set into. A 10 by 12 foot patio with a 4 inch base needs 1.63 cubic yards of crushed stone, about 2.28 tons, plus 0.41 cubic yards of sand, about 0.55 tons. Work out both layers below before you call the stone yard, so you order the base and the sand in one delivery.',
  calcFn: calcPaverBase,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Length (feet)<br><input id="p-length" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Width (feet)<br><input id="p-width" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Gravel base depth<br><select id="p-depth" style="width:100%;padding:10px;margin:6px 0 12px"><option value="4" selected>4 in (patio / walkway)</option><option value="6">6 in (residential driveway)</option></select></label>'
    + '<label style="flex:1">Bedding sand depth<br><select id="p-sand" style="width:100%;padding:10px;margin:6px 0 12px"><option value="1" selected>1 in (standard)</option><option value="1.5">1.5 in (maximum)</option></select></label>'
    + '<label style="flex:1">Waste allowance<br><select id="p-waste" style="width:100%;padding:10px;margin:6px 0 12px"><option value="10" selected>10% (recommended)</option><option value="0">0% (exact)</option></select></label></span>'
    + '<p><button class="btn" onclick="calcPaverBaseUI()">Calculate my base</button></p>',
  glueScript: 'function pnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcPaverBaseUI(){'
    + 'var len=pnum("p-length",10);var wid=pnum("p-width",12);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter a length and a width in feet to calculate.</p>";return;}'
    + 'var r=calcPaverBase(len,wid,pnum("p-depth",4),pnum("p-sand",1),pnum("p-waste",10));'
    + 'var html="<h3>Your paver base</h3><p>Area: <b>"+r.area+" sq ft</b><br>Gravel base: <b>"+r.baseCuYd+" cu yd</b> (<b>"+r.baseTons+" tons</b>)<br>Bedding sand: <b>"+r.sandCuYd+" cu yd</b> (<b>"+r.sandTons+" tons</b>)<br>Total material: <b>"+r.totalTons+" tons</b></p><p style=\\"font-size:14px\\">Order both layers in one delivery where you can. Check the <a href=\\"/diy/gravel-driveway-calculator\\">gravel driveway calculator</a> if the same stone yard is supplying a driveway too.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcPaverBaseUI();',
  formulaH2: 'How do you calculate paver base and bedding sand?',
  formulaHtml: '<p>Two layers, the same volume maths for each:</p><ul>'
    + '<li><b>Area.</b> Length × width in feet. 10 × 12 = 120 sq ft.</li>'
    + '<li><b>Gravel base volume.</b> Area × base depth in feet — depth in inches ÷ 12 first. 120 × (4 ÷ 12) = 40 cu ft. Add the 10% waste allowance for compaction and uneven ground: 40 × 1.10 = 44 cu ft.</li>'
    + '<li><b>Gravel base in cubic yards and tons.</b> Divide cubic feet by 27 — one cubic yard is 3 ft × 3 ft × 3 ft. 44 ÷ 27 = 1.63 cu yd. Multiply by 1.4, the tons per cubic yard for crushed stone: 44 ÷ 27 × 1.4 = 2.28 tons.</li>'
    + '<li><b>Bedding sand volume.</b> Area × sand depth in feet. 120 × (1 ÷ 12) = 10 cu ft, or 11 cu ft with the 10% allowance.</li>'
    + '<li><b>Bedding sand in cubic yards and tons.</b> 11 ÷ 27 = 0.41 cu yd. Multiply by 1.35, the tons per cubic yard for dry sand: 11 ÷ 27 × 1.35 = 0.55 tons.</li></ul>'
    + '<p>Base depth is the decision that moves the numbers most. The industry minimum is 4 inches of compacted base for patios and walkways and 6 inches for residential driveways over well-drained soil, with a nominal 1 inch of bedding sand on top. Weak, wet or freezing ground needs a thicker base — the extra stone is cheaper than relaying sunken pavers.</p>',
  exampleH2: 'How much base and sand does a 10 by 12 foot patio need?',
  workedExampleHtml: '<p>A 10 by 12 ft patio, 4 in of gravel base, 1 in of bedding sand, with a 10% waste allowance:</p><ul>'
    + '<li>Area: 10 × 12 = <b>120 sq ft</b></li>'
    + '<li>Gravel base: 120 × (4 ÷ 12) = 40 cu ft, 44 cu ft with waste = <b>1.63 cu yd</b></li>'
    + '<li>Gravel base weight: 44 ÷ 27 × 1.4 = <b>2.28 tons</b> of crushed stone</li>'
    + '<li>Bedding sand: 120 × (1 ÷ 12) = 10 cu ft, 11 cu ft with waste = <b>0.41 cu yd</b></li>'
    + '<li>Bedding sand weight: 11 ÷ 27 × 1.35 = <b>0.55 tons</b> of sand</li>'
    + '<li>Total material to order: 2.28 + 0.55 = <b>2.83 tons</b></li></ul>'
    + '<p>So order about 2.3 tons of crushed stone and just over half a ton of sand for this patio. Run the same patio as a driveway at a 6 inch base and the gravel alone jumps to 3.42 tons — the depth, not the size, is what catches most people out.</p>',
  coverageH2: 'How much base and sand do common patios and driveways need?',
  coverageColumns: [
    { key: 'label', head: 'Project' },
    { key: 'baseCuYd', head: 'Gravel base (cu yd)' },
    { key: 'baseTons', head: 'Gravel base (tons)' },
    { key: 'sandCuYd', head: 'Bedding sand (cu yd)' },
    { key: 'sandTons', head: 'Bedding sand (tons)' },
    { key: 'totalTons', head: 'Total (tons)' },
  ],
  coverageRows: [
    { label: '10×10 ft patio, 4 in base', input: { lengthFt: 10, widthFt: 10, thicknessIn: 4, style: 1, wastePct: 10 } },
    { label: '10×12 ft patio, 4 in base', input: { lengthFt: 10, widthFt: 12, thicknessIn: 4, style: 1, wastePct: 10 } },
    { label: '12×20 ft driveway, 6 in base', input: { lengthFt: 12, widthFt: 20, thicknessIn: 6, style: 1, wastePct: 10 } },
    { label: '20×20 ft patio, 4 in base', input: { lengthFt: 20, widthFt: 20, thicknessIn: 4, style: 1, wastePct: 10 } },
  ],
  coverageNote: 'All rows: 1 in of bedding sand and a 10% waste allowance on both layers. The driveway row is the only one at a 6 inch base — that extra 2 inches adds roughly half as much gravel again for the same area. Change any of them in the calculator above for your exact project.',
  costH2: 'What should you check before you order paver base?',
  costHtml: '<p>First, confirm how your supplier sells: by the cubic yard or by the ton, and which density they use. This calculator uses 1.4 tons per cubic yard for crushed stone and 1.35 for dry sand, which are the standard planning figures — but a supplier weighing wet stone or a different rock type will quote a different tonnage for the same volume, so use their figure for the final order.</p>'
    + '<p>Second, order both layers in one delivery where you can. The worked example above is 2.83 tons in total, and a second small delivery costs nearly as much to send as the first. Third, check the excavation: a patio needs the base depth plus 1 inch of sand plus the paver thickness dug out, so a 4 inch base with 1 inch of sand and 2 and 3 eighth inch pavers means digging about 7 and a half inches below the finished height.</p>'
    + '<p>That figure covers the base material only. It does not include the pavers themselves, edge restraints, landscape fabric, a plate compactor hire, or labour — and it does not include a permit, which most towns do not require for a patio but some neighbourhood associations restrict.</p>',
  faqH2: 'What do people ask before laying pavers?',
  faqs: [
    { q: 'How deep should the gravel base be under pavers?', a: 'For a patio or walkway, use at least 4 inches of compacted crushed stone, and for a residential driveway use at least 6 inches. Those are the minimum depths in the Concrete Masonry and Hardscapes Association guidance for well-drained soil. Weak, wet or freezing ground needs a thicker base, so check local conditions before you dig.' },
    { q: 'How much gravel base do I need for a 10 by 10 patio?', a: 'A 10 by 10 foot patio with a 4 inch base needs about 1.36 cubic yards of crushed stone, or about 1.9 tons, once a 10 percent waste allowance is included. The same patio also needs about 0.34 cubic yards of bedding sand, or about 0.46 tons. A deeper base raises both figures fast.' },
    { q: 'What kind of sand goes under pavers?', a: 'Use coarse, angular concrete sand that meets ASTM C33, screeded to 1 inch and never more than 1.5 inches. Do not use play sand, mason sand or stone dust for bedding, because fine grains shift under load and hold water. Level the compacted gravel base first, since a thick sand layer cannot fix a low spot and will rut.' },
    { q: 'Should I add extra material for compaction and waste?', a: 'Yes, add 10 percent to both the gravel base and the bedding sand. Loose stone and sand pack down when compacted, and no patio is level, so the exact volume always falls short. Ordering the extra material in the first load is cheaper than paying for a second delivery, and leftover stone is useful for repairs.' },
  ],
  sources: [
    { text: 'Paver base depth — 4 in minimum for patios and walkways, 6 in for residential driveways, 1 in bedding sand, per CMHA guidance', url: 'https://blog.a-to-zconstruction.com/blog/paver-base-depth', note: 'A to Z Construction — base depth by project type and bedding sand thickness' },
    { text: 'How much gravel weighs — 1 cubic yard of crushed stone is about 1.4 tons (2,800 lb)', url: 'https://www.gravelcalculate.com/guides/gravel-weight-guide/', note: 'GravelCalculate — weight by material type, tons per cubic yard' },
    { text: 'Sand calculator — dry sand about 1.35 tons per cubic yard, paver bedding 1 in screeded', url: 'https://www.trowlcalc.com/aggregates/sand-calculator/', note: 'TrowlCalc — sand density and bedding depth' },
  ],
  related: [
    { title: 'Gravel driveway calculator', path: '/diy/gravel-driveway-calculator', note: 'same volume maths for a driveway — tons, cubic yards and truckloads' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'a slab needs a different base — concrete mix bags instead of loose stone' },
    { title: 'Retaining wall calculator', path: '/diy/retaining-wall-calculator', note: 'walls need a gravel footing too — work out the stone before the blocks' },
    { title: 'Brick calculator', path: '/diy/brick-calculator', note: 'if the patio is brick instead of pavers, count the bricks here' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcPaverBase positionally
  // (lengthFt, spacingFt, heightFt, style, gates) and fails the deploy
  // if any listed value differs. style carries the sand depth in inches
  // and gates carries the waste percentage, matching the generic
  // five-slot call form the other calculators use.
  tests: [
    { name: 'worked example — 10x12 patio, 4 in base, 1 in sand, 10% waste', input: { lengthFt: 10, spacingFt: 12, heightFt: 4, style: 1, gates: 10 }, expected: { area: 120, baseCuYd: 1.63, baseTons: 2.28, sandCuYd: 0.41, sandTons: 0.55, totalTons: 2.83 } },
    { name: '10x10 patio, 4 in base, 1 in sand, 10% waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 4, style: 1, gates: 10 }, expected: { area: 100, baseCuYd: 1.36, baseTons: 1.9, sandCuYd: 0.34, sandTons: 0.46, totalTons: 2.36 } },
    { name: '12x20 driveway, 6 in base, 1 in sand, 10% waste', input: { lengthFt: 12, spacingFt: 20, heightFt: 6, style: 1, gates: 10 }, expected: { area: 240, baseCuYd: 4.89, baseTons: 6.84, sandCuYd: 0.81, sandTons: 1.1, totalTons: 7.94 } },
    { name: '20x20 patio, 4 in base, 1 in sand, 10% waste', input: { lengthFt: 20, spacingFt: 20, heightFt: 4, style: 1, gates: 10 }, expected: { area: 400, baseCuYd: 5.43, baseTons: 7.61, sandCuYd: 1.36, sandTons: 1.83, totalTons: 9.44 } },
    { name: '10x10 patio, 4 in base, 1 in sand, no waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 4, style: 1, gates: 0 }, expected: { area: 100, baseCuYd: 1.23, baseTons: 1.73, sandCuYd: 0.31, sandTons: 0.42, totalTons: 2.15 } },
    { name: '12x12 patio, 6 in base, 1.5 in sand, 10% waste', input: { lengthFt: 12, spacingFt: 12, heightFt: 6, style: 1.5, gates: 10 }, expected: { area: 144, baseCuYd: 2.93, baseTons: 4.11, sandCuYd: 0.73, sandTons: 0.99, totalTons: 5.1 } },
    { name: '8x10 patio, 4 in base, 1 in sand, 10% waste', input: { lengthFt: 8, spacingFt: 10, heightFt: 4, style: 1, gates: 10 }, expected: { area: 80, baseCuYd: 1.09, baseTons: 1.52, sandCuYd: 0.27, sandTons: 0.37, totalTons: 1.89 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 12, heightFt: 4, style: 1, gates: 10 }, expected: { area: 0, baseCuYd: 0, baseTons: 0, sandCuYd: 0, sandTons: 0, totalTons: 0 } },
    { name: 'coverage row 10x10 ft patio', input: { lengthFt: 10, spacingFt: 10, heightFt: 4, style: 1, gates: 10 }, expected: { area: 100, baseCuYd: 1.36, baseTons: 1.9, sandCuYd: 0.34, sandTons: 0.46, totalTons: 2.36 } },
    { name: 'coverage row 12x20 ft driveway', input: { lengthFt: 12, spacingFt: 20, heightFt: 6, style: 1, gates: 10 }, expected: { area: 240, baseCuYd: 4.89, baseTons: 6.84, sandCuYd: 0.81, sandTons: 1.1, totalTons: 7.94 } },
  ],
};

export function paverBaseCalculatorPage(opts) {
  return diyToolPage(paverBasePost, opts);
}
