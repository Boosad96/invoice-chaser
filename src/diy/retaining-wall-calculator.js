// Retaining Wall Calculator — how many segmental blocks, caps and gravel for a wall.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  wallArea  = length x height. A 20 x 3 ft wall: 20 x 3 = 60 sq ft.
//  face      = 1.0 sq ft per Allan Block Classic (8 in H x 18 in L face,
//              per Allan Block's own AB Collection spec table: "1 sq ft.
//              approx.", 75 lb, 8 in H x 12 in D x 18 in L). AB Junior is
//              0.5 sq ft per block (8 in H x 9 in L, 35 lb), so 2 per sq ft.
//  base      = ceil(wallArea / face). 60 / 1.0 = 60 blocks.
//  blocks    = ceil(base x (1 + waste/100)). 60 x 1.05 = 63 blocks.
//  caps      = ceil(length in inches / 18) — AB Capstone is 18 in long.
//              20 ft = 240 in; 240 / 18 = 13.33, so 14 caps.
//  gravel    = length x height x 1 ft (the 12 in wall-rock zone Allan
//              Block requires behind the block, full height) / 27.
//              20 x 3 x 1 = 60 cu ft = 2.22 cu yd.
//  tons      = cu yd x 1.4 (one cubic yard of crushed stone weighs about
//              1.4 tons — the same density the gravel driveway calculator
//              uses). 2.2222 x 1.4 = 3.11 tons.
//  cost      = blocks x $8.88 + caps x $6 + tons x $50, rounded to whole
//              dollars. $8.88 is the midpoint of Valley Landscape Center's
//              AB Classic price sheet ($8.24-$9.52/block, captured Sep 2026);
//              Junior is priced at the same $8.88 per sq ft of face, so
//              $4.44 per block. Caps $6 each is the top of the $2-$6 per
//              cap range; gravel $50/ton sits inside the $35-$65/ton range
//              for drainage aggregate. All three are planning prices —
//              labelled rough on the page, never a quote.
//  Check case 20 x 3 ft, 5% waste, Classic, caps on:
//  area 60; base 60; blocks 63; caps 14; gravel 2.22 cu yd, 3.11 tons;
//  cost 63 x 8.88 + 14 x 6 + 3.11 x 50 = 559.44 + 84 + 155.50 = 798.94,
//  so $799.

import { diyToolPage } from './template.js';

export function calcRetainingWall(lengthFt, heightFt, wastePct, blockType, includeCaps) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : (o.length != null ? o.length : o.wallLength);
    heightFt = o.spacingFt != null ? o.spacingFt : (o.widthFt != null ? o.widthFt : (o.wallHeight != null ? o.wallHeight : o.height));
    wastePct = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : (o.wastePct != null ? o.wastePct : o.waste));
    blockType = o.style != null ? o.style : (o.bagLb != null ? o.bagLb : (o.blockType != null ? o.blockType : o.size));
    includeCaps = o.gates != null ? o.gates : (o.includeCaps != null ? o.includeCaps : o.caps);
  }
  var L = Math.max(0, Number(lengthFt) || 0);
  var H = Math.max(0, Number(heightFt) || 0);
  var waste = Number(wastePct); waste = isNaN(waste) ? 5 : Math.max(0, waste);
  var type = (blockType == null || blockType === '') ? 'classic' : String(blockType).toLowerCase();
  var face = (type === 'junior' || type === 'ab junior' || type === 'ab-junior') ? 0.5 : 1.0;
  var capsOn = includeCaps == null ? 1 : (Number(includeCaps) ? 1 : 0);
  if (L <= 0 || H <= 0) return { wallArea: 0, baseBlocks: 0, blocks: 0, capBlocks: 0, gravelCuYd: 0, gravelTons: 0, cost: 0 };
  var wallArea = L * H;
  var baseBlocks = Math.ceil(wallArea / face - 1e-9);
  var blocks = Math.ceil(baseBlocks * (1 + waste / 100) - 1e-9);
  var capBlocks = capsOn ? Math.ceil(L * 12 / 18 - 1e-9) : 0;
  var gravelCuFt = L * H * 1;
  var gravelCuYd = Math.round(gravelCuFt / 27 * 100) / 100;
  var gravelTons = Math.round(gravelCuFt / 27 * 1.4 * 100) / 100;
  var blockPrice = face === 0.5 ? 4.44 : 8.88;
  var cost = Math.round(blocks * blockPrice + capBlocks * 6 + gravelTons * 50);
  return { wallArea: wallArea, baseBlocks: baseBlocks, blocks: blocks, capBlocks: capBlocks, gravelCuYd: gravelCuYd, gravelTons: gravelTons, cost: cost };
}

export const retainingWallPost = {
  slug: 'retaining-wall-calculator',
  path: '/diy/retaining-wall-calculator',
  title: 'Free Retaining Wall Calculator: Blocks, Caps & Gravel',
  h1: 'Retaining wall calculator: how many blocks, caps and gravel do I need?',
  keyword: 'retaining wall calculator',
  description: 'Free retaining wall calculator: how many Allan Block units, cap blocks and tons of gravel backfill a segmental block wall needs, with material cost.',
  toolName: 'Retaining Wall Calculator',
  featureList: 'Retaining wall blocks from wall area at 1 sq ft per Allan Block Classic face, cap blocks at one per 18 inches of wall, gravel backfill at a 12 inch zone behind the wall, 1.4 tons per cubic yard, waste percentage, material cost',
  crumb: 'Retaining wall calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 20 foot long, 3 foot high wall needs 63 blocks and 14 caps, plus about 3 tons of gravel behind it. That is 60 square feet of wall at one block per square foot, with 5 percent waste included. Enter your wall size below for your exact numbers.',
  intro: 'One Allan Block Classic covers about 1 square foot of wall face, so a 20 by 3 foot garden wall — 60 square feet — needs 60 blocks before waste, 63 with the usual 5 percent added, 14 cap blocks and about 3.11 tons of gravel backfill. This calculator does the same maths for any wall: enter the length and height, pick your block size and waste, and it gives you the blocks, caps, gravel and material cost to buy.',
  calcFn: calcRetainingWall,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Wall length (ft)<br><input id="d-length" type="number" min="0" value="20" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Wall height (ft)<br><input id="d-height" type="number" min="0" value="3" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Waste (%)<br><input id="d-waste" type="number" min="0" value="5" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Block size<br><select id="d-size" style="width:100%;padding:10px;margin:6px 0 12px"><option value="classic">AB Classic 8×18 in (1 sq ft)</option><option value="junior">AB Junior 8×9 in (0.5 sq ft)</option></select></label></span>'
    + '<p><label><input id="d-caps" type="checkbox" checked> Include cap blocks for the top course</label></p>'
    + '<p><button class="btn" onclick="calcRetainingWallUI()">Calculate my wall</button></p>',
  glueScript: 'function dnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcRetainingWallUI(){'
    + 'var L=dnum("d-length",20);var H=dnum("d-height",3);var waste=dnum("d-waste",5);'
    + 'var size=document.getElementById("d-size").value;'
    + 'var caps=document.getElementById("d-caps").checked?1:0;'
    + 'var res=document.getElementById("diy-results");'
    + 'if(!L||L<=0||!H||H<=0){res.innerHTML="<p>Enter your wall length and height to calculate your blocks.</p>";return;}'
    + 'var r=calcRetainingWall(L,H,waste,size,caps);'
    + 'var html="<h3>Your retaining wall</h3><p style=\\"font-size:22px\\"><b>Buy "+r.blocks+" blocks and "+r.capBlocks+" caps — about $"+r.cost.toLocaleString()+" in materials</b></p><p>Wall area: <b>"+r.wallArea.toLocaleString()+" sq ft</b><br>Blocks before waste: <b>"+r.baseBlocks.toLocaleString()+"</b><br>Blocks with "+waste+"% waste: <b>"+r.blocks.toLocaleString()+"</b><br>Cap blocks: <b>"+r.capBlocks.toLocaleString()+"</b> (one per 18 in of wall)<br>Gravel backfill: <b>"+r.gravelCuYd+" cu yd ("+r.gravelTons+" tons)</b> — a 12 in zone behind the wall, full height<br>Material cost: <b>about $"+r.cost.toLocaleString()+"</b> (planning prices, see below)</p><p style=\\"font-size:14px\\">That covers the wall itself — the gravel base under the first course, the drain pipe, geogrid and any engineering are separate. Walls over 4 feet high usually need an engineered design and a permit, so check your local code before you build.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcRetainingWallUI();',
  formulaH2: 'How do you work out how many blocks a retaining wall needs?',
  formulaHtml: '<p>Six pieces of arithmetic, all from the wall itself:</p><ul>'
    + '<li><b>Wall area.</b> Length × height. A 20 × 3 ft wall is 20 × 3 = 60 sq ft.</li>'
    + '<li><b>Blocks before waste.</b> Area ÷ 1 sq ft per Allan Block Classic face, rounded up. 60 ÷ 1 = 60 blocks. The smaller AB Junior covers 0.5 sq ft per block, so the same wall takes 120 of those before waste.</li>'
    + '<li><b>Waste.</b> Base blocks × (1 + waste ÷ 100), rounded up. 60 × 1.05 = 63 blocks. The 5% default covers cuts at corners and ends and a cracked block or two.</li>'
    + '<li><b>Cap blocks.</b> Wall length in inches ÷ 18, rounded up — an AB Capstone is 18 in long. 20 ft is 240 in, and 240 ÷ 18 = 13.33, so buy 14 caps for the top course.</li>'
    + '<li><b>Gravel backfill.</b> Length × height × 1 ft, for the 12 in wall-rock zone Allan Block requires behind the block, full height — then ÷ 27 for cubic yards. 20 × 3 × 1 = 60 cu ft, and 60 ÷ 27 = 2.22 cu yd. The hollow block cores get filled with the same wall rock, so order a little extra if your cores are deep.</li>'
    + '<li><b>Gravel weight.</b> Cubic yards × 1.4 tons per cubic yard. 2.22 × 1.4 = 3.11 tons of clean crushed stone.</li>'
    + '<li><b>Material cost.</b> Blocks × $8.88 + caps × $6 + tons × $50, rounded to whole dollars. 63 × $8.88 + 14 × $6 + 3.11 × $50 = $559.44 + $84 + $155.50 = $798.94, so about $799. The prices are planning figures from the sources below — get a real quote from your supplier before ordering.</li></ul>'
    + '<p>The 1 sq ft face comes from Allan Block’s own AB Collection spec table, which lists the AB Classic at 8 in high × 12 in deep × 18 in long, about 75 lb, covering “1 sq ft approx”. That is the nominal module: the block itself measures a little under 18 × 8 in, and the lip and setback make up the module in the wall. Specs are approximate and vary a little by local producer, so check your producer’s sheet if your wall is large — but for a garden wall the 1-block-per-square-foot rule is the maker’s own number, not a guess.</p>',
  exampleH2: 'How many blocks does a 20 by 3 foot retaining wall need?',
  workedExampleHtml: '<p>A 20 × 3 ft garden wall, Allan Block Classic, 5% waste, caps included:</p><ul>'
    + '<li>Wall area: 20 × 3 = <b>60 sq ft</b></li>'
    + '<li>Blocks before waste: 60 ÷ 1 = <b>60 blocks</b></li>'
    + '<li>With 5% waste: 60 × 1.05 = <b>63 blocks</b></li>'
    + '<li>Cap blocks: 240 in ÷ 18 in = 13.33, round up to <b>14 caps</b></li>'
    + '<li>Gravel backfill: 20 × 3 × 1 ft = 60 cu ft ÷ 27 = <b>2.22 cu yd</b></li>'
    + '<li>Gravel weight: 2.22 × 1.4 = <b>3.11 tons</b></li>'
    + '<li>Material cost: 63 × $8.88 + 14 × $6 + 3.11 × $50 = <b>about $799</b></li></ul>'
    + '<p>Buy 63 blocks, 14 caps and about 3.11 tons of clean crushed stone. The 63 blocks weigh about 4,725 lb at 75 lb each, so plan on the supplier’s truck or a trailer — and remember the gravel base under the first course, the drain pipe and any geogrid are on top of this list.</p>',
  coverageH2: 'How many blocks do different retaining walls need?',
  coverageColumns: [
    { key: 'label', head: 'Wall' },
    { key: 'wallArea', head: 'Wall area (sq ft)' },
    { key: 'blocks', head: 'Blocks (AB Classic)' },
    { key: 'capBlocks', head: 'Cap blocks' },
    { key: 'gravelCuYd', head: 'Gravel backfill (cu yd)' },
    { key: 'gravelTons', head: 'Gravel backfill (tons)' },
    { key: 'cost', head: 'Material cost (about $)' },
  ],
  coverageRows: [
    { label: '10 × 3 ft garden wall', input: { lengthFt: 10, spacingFt: 3, heightFt: 5, style: 'classic', gates: 1 } },
    { label: '20 × 3 ft garden wall', input: { lengthFt: 20, spacingFt: 3, heightFt: 5, style: 'classic', gates: 1 } },
    { label: '20 × 4 ft wall', input: { lengthFt: 20, spacingFt: 4, heightFt: 5, style: 'classic', gates: 1 } },
    { label: '30 × 4 ft wall', input: { lengthFt: 30, spacingFt: 4, heightFt: 5, style: 'classic', gates: 1 } },
    { label: '40 × 4 ft wall', input: { lengthFt: 40, spacingFt: 4, heightFt: 5, style: 'classic', gates: 1 } },
  ],
  coverageNote: 'All rows: Allan Block Classic, 5% waste, caps included, gravel backfill at a 12 in zone behind the wall. Change any of them in the calculator above for your exact wall. The gravel base under the first course, drain pipe, geogrid and engineering are not included — walls over 4 feet high usually need those designed and permitted.',
  costH2: 'How much does a retaining wall cost?',
  costHtml: '<p>The blocks are the biggest material line. Allan Block Classic units sell for $8.24–$9.52 each at Valley Landscape Center, from the supplier’s retail price sheet captured in September 2026 — the calculator prices them at $8.88, the midpoint of that sheet, so the 63 blocks in the worked example run about $559. Cap blocks cost $2–$6 each, priced at $6 in the calculator, which puts the 14 caps at $84.</p>'
    + '<p>Gravel is the next line: 3.11 tons of clean crushed stone for the worked example, priced at $50 a ton in the calculator, inside the $35–$65 a ton range for drainage aggregate — about $156. That brings the worked example to about $799 in materials before tax and delivery.</p>'
    + '<p>What the calculator does not price is delivery, the gravel base under the first course, the perforated drain pipe, geogrid, labour and any engineering. A pallet of 40 Classic blocks weighs about 3,000 lb, so most DIY jobs need the supplier’s truck. Walls over 4 feet high usually need an engineered design and a permit — get those quoted separately, and check your local code before you build, because some towns set the height limit lower than 4 feet.</p>',
  faqs: [
    { q: 'How many retaining wall blocks do I need for a 20 foot wall?', a: 'A 20 foot long, 3 foot high wall is 60 square feet of face. One Allan Block Classic covers about 1 square foot, so the wall needs 60 blocks before waste. Add 5 percent for cuts and breakage and the order becomes 63 blocks, plus 14 cap blocks for the top course and about 3 tons of gravel backfill.' },
    { q: 'How much gravel goes behind a retaining wall?', a: 'Allan Block calls for wall rock in the block cores and at least 12 inches of it behind the block, running the full height of the wall. For a 20 foot by 3 foot wall that is 60 cubic feet, or 2.22 cubic yards. At 1.4 tons per cubic yard that is 3.11 tons of crushed stone to order.' },
    { q: 'How high can I build a retaining wall without an engineer?', a: 'Most US codes let a homeowner build a retaining wall up to 4 feet high without an engineered design, measured from the footing to the top. Taller walls, walls holding up a slope or driveway, and walls in poor soil need a licensed engineer and a permit. Check your local code first, since some towns set the limit lower.' },
    { q: 'Do I need cap blocks on top of a retaining wall?', a: 'Yes, caps finish the wall and keep rain out of the hollow block cores. Allan Block capstones are 18 inches long, so count one cap per 18 inches of wall length, and a 20 foot wall needs 14 caps. They also give the wall a flat edge you can sit on, and they set in masonry adhesive.' },
  ],
  sources: [
    { text: 'Allan Block AB Collection spec table — AB Classic 8 in H × 12 in D × 18 in L, about 75 lb, coverage "1 sq ft approx"; AB Junior 0.5 sq ft, 35 lb', url: 'http://5.imimg.com/data5/SELLER/Doc/2022/10/RR/RY/GI/10725460/re-wall-blocks.pdf', note: 'Allan Block manufacturer spec sheet — the 1-block-per-square-foot figure' },
    { text: 'Allan Block spec guideline — fill block cavities and a minimum of 12 in (300 mm) of wall rock behind the block', url: 'https://ALLANBLOCK.COM/literature/PDF/Allan-Block-Spec-Guideline-CSIMasterFormat.pdf', note: 'Allan Block — the 12 in gravel backfill zone' },
    { text: 'Allan Block residential installation, water management — wall rock in the cores and a minimum of 12 in behind the block', url: 'https://allanblock.com/installation/residential-installation/water-management', note: 'Allan Block — drainage and wall rock, second source for the 12 in zone' },
    { text: 'Retaining wall cost 2026 — Allan Block Classic $8.24–$9.52 per block at Valley Landscape Center, price sheet eff. 2024-04-01, captured Sept 5, 2026', url: 'https://www.simplywise.com/blog/retaining-wall-cost/', note: 'SimplyWise — block pricing behind the $8.88 planning price' },
    { text: 'Retaining wall cost guide 2026 — cap blocks $2–$6 each, one cap per linear foot for 12 in caps', url: 'https://yardcalcapp.com/blog/retaining-wall-cost', note: 'YardCalc — cap pricing behind the $6 planning price' },
    { text: 'Retaining wall block costs 2026 — drainage aggregate $35–$65 per ton', url: 'https://usecalcpro.com/garden/cost-retaining-wall-blocks-calculator', note: 'UseCalcPro — gravel pricing behind the $50 per ton planning price' },
  ],
  related: [
    { title: 'Concrete block calculator', path: '/diy/concrete-block-calculator', note: 'how many mortared blocks and mortar bags for a garden or structural wall' },
    { title: 'Gravel driveway calculator', path: '/diy/gravel-driveway-calculator', note: 'how many tons of gravel for a driveway or patio base' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'how many bags of concrete mix for the footing under a wall' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'how many posts, pickets, rails and bags of concrete for a fence' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcRetainingWall positionally
  // (lengthFt, spacingFt, heightFt, style, gates) with the 5% waste and
  // Classic-block defaults, and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — 20x3, 5% waste, Classic, caps on', input: { lengthFt: 20, spacingFt: 3, heightFt: 5, style: 'classic', gates: 1 }, expected: { wallArea: 60, baseBlocks: 60, blocks: 63, capBlocks: 14, gravelCuYd: 2.22, gravelTons: 3.11, cost: 799 } },
    { name: '10x3 garden wall', input: { lengthFt: 10, spacingFt: 3, heightFt: 5, style: 'classic', gates: 1 }, expected: { wallArea: 30, baseBlocks: 30, blocks: 32, capBlocks: 7, gravelCuYd: 1.11, gravelTons: 1.56, cost: 404 } },
    { name: '30x4 wall', input: { lengthFt: 30, spacingFt: 4, heightFt: 5, style: 'classic', gates: 1 }, expected: { wallArea: 120, baseBlocks: 120, blocks: 126, capBlocks: 20, gravelCuYd: 4.44, gravelTons: 6.22, cost: 1550 } },
    { name: '20x3 with 10% waste', input: { lengthFt: 20, spacingFt: 3, heightFt: 10, style: 'classic', gates: 1 }, expected: { wallArea: 60, baseBlocks: 60, blocks: 66, capBlocks: 14, gravelCuYd: 2.22, gravelTons: 3.11, cost: 826 } },
    { name: '20x3 with 0% waste', input: { lengthFt: 20, spacingFt: 3, heightFt: 0, style: 'classic', gates: 1 }, expected: { wallArea: 60, baseBlocks: 60, blocks: 60, capBlocks: 14, gravelCuYd: 2.22, gravelTons: 3.11, cost: 772 } },
    { name: '20x3 caps toggled off', input: { lengthFt: 20, spacingFt: 3, heightFt: 5, style: 'classic', gates: 0 }, expected: { wallArea: 60, baseBlocks: 60, blocks: 63, capBlocks: 0, gravelCuYd: 2.22, gravelTons: 3.11, cost: 715 } },
    { name: '20x3 AB Junior blocks', input: { lengthFt: 20, spacingFt: 3, heightFt: 5, style: 'junior', gates: 1 }, expected: { wallArea: 60, baseBlocks: 120, blocks: 126, capBlocks: 14, gravelCuYd: 2.22, gravelTons: 3.11, cost: 799 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 3, heightFt: 5, style: 'classic', gates: 1 }, expected: { wallArea: 0, baseBlocks: 0, blocks: 0, capBlocks: 0, gravelCuYd: 0, gravelTons: 0, cost: 0 } },
    { name: 'negative length', input: { lengthFt: -5, spacingFt: 3, heightFt: 5, style: 'classic', gates: 1 }, expected: { wallArea: 0, baseBlocks: 0, blocks: 0, capBlocks: 0, gravelCuYd: 0, gravelTons: 0, cost: 0 } },
    { name: '40x4 wall', input: { lengthFt: 40, spacingFt: 4, heightFt: 5, style: 'classic', gates: 1 }, expected: { wallArea: 160, baseBlocks: 160, blocks: 168, capBlocks: 27, gravelCuYd: 5.93, gravelTons: 8.3, cost: 2069 } },
  ],
};

export function retainingWallCalculatorPage(opts) {
  return diyToolPage(retainingWallPost, opts);
}
