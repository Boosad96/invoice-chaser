// Post — Concrete Mix Calculator. Built 2026-11-17.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  volumeCuFt = length x width x (thicknessIn / 12), rounded to 2 dp.
//  totalCuFt  = volume x (1 + wastePct/100), rounded to 2 dp. The total is
//               computed from the UNROUNDED volume, then rounded — so the
//               worked example is 33.3333 x 1.10 = 36.67, not 36.66.
//               (Rounding the volume first would give 33.33 x 1.10 = 36.66;
//               either way the bag count is the same, 62.)
//  cubicYards = totalCuFt / 27 (1 cubic yard = 27 cubic feet), 2 dp.
//  bags       = ceil(totalCuFt / bagYield), epsilon-guarded so an exact
//               division (e.g. 52.8 / 0.6 = 88) never rounds up to 89.
//  bagYield   = Quikrete Concrete Mix No. 1101 data sheet (revised Oct 2022),
//               verified live against the manufacturer's own PDF:
//               80 lb = 0.60 cu ft, 60 lb = 0.45 cu ft, 50 lb = 0.375 cu ft.
//               Sakrete High-Strength lists the same 0.60 / 0.45 for 80/60 lb.
//               45 x 80 lb, 60 x 60 lb, 72 x 50 lb bags per cubic yard.
//  cost       = bags x $6.47 (verified Home Depot shelf price, Aug 2026,
//               for an 80 lb bag of Quikrete Concrete Mix). Labelled rough;
//               never a quote.
//  Check case 10x10 ft, 4 in, 80 lb, 10% waste: 33.33 cu ft, 36.67 with
//  waste, 1.36 cu yd, 62 x 80 lb bags (82 x 60 lb, 98 x 50 lb), ~$401.
//  Past ~1 cu yd (45 x 80 lb bags) ready-mix is usually cheaper —
//  stated as a rule of thumb on the page, not a priced quote.
//
// NOTE: scripts/diy-verify.js calls the calculator positionally with the
// five keys (lengthFt, spacingFt, heightFt, style, gates), while the
// coverage table in src/diy/template.js calls it with a single input
// object. This function accepts both: positional args, or one object
// with either the generic keys or the friendly aliases below. The
// fence calculator takes positional args only, so its live coverage
// table renders zeros — this post does not repeat that bug.

import { diyToolPage } from './template.js';

export function calcMix(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.length;
    spacingFt = o.widthFt != null ? o.widthFt : (o.spacingFt != null ? o.spacingFt : o.width);
    heightFt = o.thicknessIn != null ? o.thicknessIn : o.heightFt;
    style = o.bagLb != null ? o.bagLb : o.style;
    gates = o.wastePct != null ? o.wastePct : o.gates;
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var wid = Math.max(0, Number(spacingFt) || 0);
  var thick = Number(heightFt);
  thick = isNaN(thick) ? 4 : Math.max(0, thick);
  var bag = Number(style);
  bag = (bag === 60 || bag === 50) ? bag : 80;
  var waste = Number(gates);
  waste = isNaN(waste) ? 10 : Math.max(0, waste);
  if (len <= 0 || wid <= 0 || thick <= 0) return { volumeCuFt: 0, totalCuFt: 0, bags: 0, cubicYards: 0 };
  var rawVol = len * wid * thick / 12;
  var volumeCuFt = Math.round(rawVol * 100) / 100;
  var totalCuFt = Math.round(rawVol * (1 + waste / 100) * 100) / 100;
  var cubicYards = Math.round(totalCuFt / 27 * 100) / 100;
  var yield_ = bag === 60 ? 0.45 : (bag === 50 ? 0.375 : 0.6);
  var bags = Math.ceil(rawVol * (1 + waste / 100) / yield_ - 1e-9);
  return { volumeCuFt: volumeCuFt, totalCuFt: totalCuFt, bags: bags, cubicYards: cubicYards };
}

export const mixPost = {
  slug: 'concrete-mix-calculator',
  path: '/diy/concrete-mix-calculator',
  title: 'Concrete Mix Calculator: Bags, Cubic Yards & Cost',
  h1: 'Concrete mix calculator: how many bags of concrete mix for a slab or footing?',
  keyword: 'concrete mix calculator',
  description: 'Free concrete mix calculator: work out how many 80, 60 and 50 lb bags you need for a slab or footing, with cubic yards and a worked example.',
  toolName: 'Concrete Mix Calculator',
  featureList: 'Concrete mix volume in cubic feet and cubic yards, 80 lb, 60 lb and 50 lb bag counts, waste allowance, material cost estimate, worked example',
  crumb: 'Concrete mix calculator',
  quickAnswer: 'A 10 by 10 foot slab, 4 inches thick, needs 62 bags of 80 lb concrete mix with the usual 10% waste allowance — about 37 cubic feet of concrete. Switch to 60 lb bags and the same pour takes 82 bags, or 98 bags at 50 lb. Enter your own size below and the calculator gives you the bag count.',
  intro: 'One 80 lb bag of concrete mix makes 0.60 cubic feet, and one cubic yard is 27 cubic feet — so a 10×10 patio at 4 inches thick needs 62 bags with waste, or about 1.36 cubic yards from a truck. Measure the length, width and thickness, pick your bag size, and this calculator does the bag count for any slab or footing.',
  calcFn: calcMix,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Length (feet)<br><input id="m-length" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Width (feet)<br><input id="m-width" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Thickness (inches)<br><input id="m-thick" type="number" min="0" value="4" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Bag size<br><select id="m-bag" style="width:100%;padding:10px;margin:6px 0 12px"><option value="80" selected>80 lb bags</option><option value="60">60 lb bags</option><option value="50">50 lb bags</option></select></label>'
    + '<label style="flex:1">Waste allowance (%)<br><input id="m-waste" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcMixUI()">Calculate concrete mix</button></p>',
  glueScript: 'function mnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcMixUI(){'
    + 'var len=mnum("m-length",10);var wid=mnum("m-width",10);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter a length and a width in feet to calculate.</p>";return;}'
    + 'var r=calcMix(len,wid,mnum("m-thick",4),mnum("m-bag",80),mnum("m-waste",10));'
    + 'var html="<h3>Your concrete mix</h3><p style=\\"font-size:22px\\"><b>Buy "+r.bags+" bag"+(r.bags===1?"":"s")+"</b></p><p>Volume: <b>"+r.volumeCuFt+" cu ft</b><br>With waste: <b>"+r.totalCuFt+" cu ft</b><br>Cubic yards: <b>"+r.cubicYards+" cu yd</b></p><p style=\\"font-size:14px\\">Bag counts round up — you cannot buy part of a bag. The waste allowance covers spills and an uneven base, so buy the extra: an unopened bag goes back, a short pour does not.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcMixUI();',
  formulaH2: 'How do you calculate concrete mix for a slab or footing?',
  formulaHtml: '<p>Four pieces of arithmetic, all from the size of your pour:</p><ul>'
    + '<li><b>Volume.</b> Length × width × thickness, all in feet. Thickness in inches ÷ 12 first. 10 × 10 × (4 ÷ 12) = 33.33 cu ft.</li>'
    + '<li><b>Waste.</b> Add 10% for spills and an uneven base before dividing into bags. 33.33 × 1.10 = 36.67 cu ft.</li>'
    + '<li><b>Bags.</b> Divide cubic feet by the yield printed on the bag and round up. 36.67 ÷ 0.60 = 61.1, so 62 bags of 80 lb mix.</li>'
    + '<li><b>Cubic yards.</b> Divide cubic feet by 27 — one cubic yard is 3 ft × 3 ft × 3 ft. 36.67 ÷ 27 = 1.36 cu yd.</li></ul>'
    + '<p>Bag yields, from the Quikrete Concrete Mix No. 1101 data sheet (Sakrete High-Strength lists the same figures for 80 and 60 lb):</p>'
    + '<table><thead><tr><th>Bag size</th><th>Yield per bag</th><th>Bags per cubic yard</th></tr></thead><tbody>'
    + '<tr><td>80 lb</td><td>0.60 cu ft</td><td>45</td></tr>'
    + '<tr><td>60 lb</td><td>0.45 cu ft</td><td>60</td></tr>'
    + '<tr><td>50 lb</td><td>0.375 cu ft</td><td>72</td></tr>'
    + '</tbody></table>'
    + '<p>Thickness: 4 in is standard for a patio, walkway or shed floor; 5–6 in for a driveway or anything a vehicle parks on. Pouring 6 in instead of 4 adds 50% more concrete to the same footprint.</p>',
  exampleH2: 'How many bags of concrete mix for a 10×10 slab?',
  workedExampleHtml: '<p>A 10×10 ft patio slab, 4 in thick, using 80 lb bags with a 10% waste allowance:</p><ul>'
    + '<li>Volume: 10 × 10 × (4 ÷ 12) = <b>33.33 cu ft</b></li>'
    + '<li>With 10% waste: 33.33 × 1.10 = <b>36.67 cu ft</b></li>'
    + '<li>80 lb bags: 36.67 ÷ 0.60 = 61.1 → <b>62 bags</b></li>'
    + '<li>60 lb bags: 36.67 ÷ 0.45 = 81.5 → <b>82 bags</b></li>'
    + '<li>50 lb bags: 36.67 ÷ 0.375 = 97.8 → <b>98 bags</b></li>'
    + '<li>Cubic yards: 36.67 ÷ 27 = <b>1.36 cu yd</b></li>'
    + '<li>Rough material cost: 62 bags × $6.47 = <b>$401</b></li></ul>'
    + '<p>Sixty-two bags weigh nearly 5,000 lb — a pallet and a half. Past about 45 bags of 80 lb mix (one cubic yard) a ready-mix truck is usually cheaper and far less work than mixing by hand.</p>',
  coverageH2: 'How many bags of concrete mix for common slab sizes?',
  coverageColumns: [
    { key: 'label', head: 'Slab size' },
    { key: 'volumeCuFt', head: 'Volume (cu ft)' },
    { key: 'totalCuFt', head: 'With 10% waste (cu ft)' },
    { key: 'bags', head: '80 lb bags' },
    { key: 'cubicYards', head: 'Cubic yards' },
  ],
  coverageRows: [
    { label: '4×4 ft', input: { lengthFt: 4, spacingFt: 4, heightFt: 4, style: 80, gates: 10 } },
    { label: '10×10 ft', input: { lengthFt: 10, spacingFt: 10, heightFt: 4, style: 80, gates: 10 } },
    { label: '12×12 ft', input: { lengthFt: 12, spacingFt: 12, heightFt: 4, style: 80, gates: 10 } },
    { label: '10×20 ft', input: { lengthFt: 10, spacingFt: 20, heightFt: 4, style: 80, gates: 10 } },
  ],
  coverageNote: 'All rows: 4 in thick, 80 lb bags, 10% waste allowance. Bag yields: 80 lb = 0.60 cu ft, 60 lb = 0.45 cu ft, 50 lb = 0.375 cu ft (Quikrete Concrete Mix No. 1101 data sheet). Change the size, thickness, bag size or waste in the calculator above for your exact pour.',
  costH2: 'What does concrete mix cost, and when is ready-mix cheaper?',
  costHtml: '<p>Roughly <b>$401</b> in bags for the 10×10 example above — 62 bags of 80 lb Quikrete Concrete Mix at $6.47 a bag, a verified Home Depot shelf price from August 2026. A 12×12 slab runs about $569 in bags (88 × $6.47) and a 10×20 slab about $796 (123 × $6.47). Prices vary by store and region, and a full 42-bag pallet usually costs a little less per bag — check your supplier before ordering.</p>'
    + '<p>Past roughly one cubic yard — about 45 bags of 80 lb mix — a ready-mix truck is usually cheaper per yard and far less work. A yard of ready-mix delivered typically costs $125 to $175, while 45 bags at $6.47 run about $291, and mixing that many bags by hand is a full day\u2019s work. Trucks add a short-load fee for small orders, so get a local quote either way.</p>'
    + '<p>That figure covers the mix only. It does not include the gravel base, rebar or wire mesh, formwork, poly sheeting, tools, or delivery — and it does not include a permit, which some towns require for a slab over a set size.</p>',
  faqs: [
    { q: 'How many 80 lb bags of concrete do I need for a 10×10 slab?', a: 'Sixty-two bags, once you add the usual 10% waste allowance. A 10×10 slab at 4 inches thick holds 33.33 cubic feet, and each 80 lb bag makes 0.60 cubic feet, so divide and round up. Without waste it is 56 bags. Buy the extra — an unopened bag goes back, but a short pour does not.' },
    { q: 'How many bags of concrete mix make one cubic yard?', a: 'Forty-five bags of 80 lb mix, 60 bags of 60 lb mix, or 72 bags of 50 lb mix. One cubic yard is 27 cubic feet, and you divide 27 by the yield printed on the bag — 0.60, 0.45 or 0.375 cubic feet. That is the count before waste, so add 10% when you order.' },
    { q: 'How much does an 80 lb bag of concrete cost?', a: 'About $6.47 at Home Depot for an 80 lb bag of Quikrete Concrete Mix, based on a verified August 2026 shelf price. Prices vary by store and region, and a full 42-bag pallet usually costs a little less per bag. At that price, the 62 bags for a 10×10 slab cost about $401 before tax.' },
    { q: 'When is ready-mix cheaper than bags of concrete mix?', a: 'Roughly above one cubic yard — about 45 bags of 80 lb mix. A yard of ready-mix delivered typically costs $125 to $175, while 45 bags at $6.47 run about $291, and mixing that many bags by hand is a full day\u2019s work. Trucks add a short-load fee for small orders, so get a local quote first.' },
    { q: 'How thick should a concrete slab or footing be?', a: 'Four inches is standard for a patio, walkway or shed floor, and it is the default in this calculator. Pour five or six inches for a driveway or anything a vehicle parks on, and go deeper for footings that carry a wall. Always check your local building code first — some towns set a minimum thickness.' },
  ],
  sources: [
    { text: 'Quikrete Concrete Mix No. 1101 data sheet — bag yields: 80 lb 0.60 cu ft, 60 lb 0.45 cu ft, 50 lb 0.375 cu ft', url: 'https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf', note: 'Quikrete — manufacturer data sheet, revised October 2022' },
    { text: 'Concrete bag yields — Quikrete and Sakrete data sheets compared, 80 lb 0.60 cu ft, 60 lb 0.45 cu ft', url: 'https://www.howmanyyardsdoineed.com/guides/concrete-bag-yields/', note: 'How Many Yards Do I Need — Quikrete and Sakrete data sheets' },
    { text: 'Home Depot concrete bag prices — 80 lb Quikrete $6.47, 10×10 slab 62 bags, about $400', url: 'https://www.diyconcretecalculator.com/home-depot-concrete-calculator.html', note: 'DIY Concrete Calculator — 2026 Home Depot pricing' },
  ],
  related: [
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'slab volume, 80 lb and 60 lb bag counts, and a shopping list' },
    { title: 'Concrete block calculator', path: '/diy/concrete-block-calculator', note: 'how many blocks and how much mortar for a wall' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'fence posts need concrete too — two 50 lb bags per post' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list of live calculators' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcMix positionally
  // (lengthFt, spacingFt, heightFt, style, gates) and fails the deploy
  // if any listed value differs.
  tests: [
    { name: 'worked example — 10×10, 4 in, 80 lb, 10% waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 4, style: 80, gates: 10 }, expected: { volumeCuFt: 33.33, totalCuFt: 36.67, bags: 62, cubicYards: 1.36 } },
    { name: '60 lb bags — 10×10, 4 in, 10% waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 4, style: 60, gates: 10 }, expected: { volumeCuFt: 33.33, totalCuFt: 36.67, bags: 82, cubicYards: 1.36 } },
    { name: '50 lb bags — 10×10, 4 in, 10% waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 4, style: 50, gates: 10 }, expected: { volumeCuFt: 33.33, totalCuFt: 36.67, bags: 98, cubicYards: 1.36 } },
    { name: '0% waste — 10×10, 4 in, 80 lb', input: { lengthFt: 10, spacingFt: 10, heightFt: 4, style: 80, gates: 0 }, expected: { volumeCuFt: 33.33, totalCuFt: 33.33, bags: 56, cubicYards: 1.23 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 10, heightFt: 4, style: 80, gates: 10 }, expected: { volumeCuFt: 0, totalCuFt: 0, bags: 0, cubicYards: 0 } },
    { name: 'zero thickness', input: { lengthFt: 10, spacingFt: 10, heightFt: 0, style: 80, gates: 10 }, expected: { volumeCuFt: 0, totalCuFt: 0, bags: 0, cubicYards: 0 } },
    { name: '12×12, 4 in, 80 lb, 10% waste', input: { lengthFt: 12, spacingFt: 12, heightFt: 4, style: 80, gates: 10 }, expected: { volumeCuFt: 48, totalCuFt: 52.8, bags: 88, cubicYards: 1.96 } },
    { name: '10×20, 4 in, 80 lb, 10% waste', input: { lengthFt: 10, spacingFt: 20, heightFt: 4, style: 80, gates: 10 }, expected: { volumeCuFt: 66.67, totalCuFt: 73.33, bags: 123, cubicYards: 2.72 } },
    { name: '4×4, 4 in, 80 lb, 10% waste', input: { lengthFt: 4, spacingFt: 4, heightFt: 4, style: 80, gates: 10 }, expected: { volumeCuFt: 5.33, totalCuFt: 5.87, bags: 10, cubicYards: 0.22 } },
    { name: '10×10, 6 in, 80 lb, 10% waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 6, style: 80, gates: 10 }, expected: { volumeCuFt: 50, totalCuFt: 55, bags: 92, cubicYards: 2.04 } },
  ],
  lastUpdated: 'November 17, 2026',
};

export function concreteMixCalculatorPage(opts) {
  return diyToolPage(mixPost, opts);
}
