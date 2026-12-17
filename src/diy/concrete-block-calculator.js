// Concrete Block Calculator — how many blocks, mortar bags and cap blocks for a wall.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  wallArea  = length x height. A 20 x 4 ft wall: 20 x 4 = 80 sq ft.
//  face      = 0.889 sq ft per standard 8x8x16 block (8 x 16 in face with
//              its 3/8 in mortar joint); a half 8x8x8 block is 0.444 sq ft.
//              1 / 0.889 = 1.125 blocks per sq ft.
//  base      = ceil(wallArea / face). 80 / 0.889 = 89.99, so 90 blocks.
//  blocks    = ceil(base x (1 + waste/100)). 90 x 1.05 = 94.5, so 95 blocks.
//  mortar    = ceil(blocks / 13) — one 80 lb bag of mortar lays up to 13
//              standard blocks (Quikrete Mason Mix data sheet). 95 / 13 =
//              7.31, so 8 bags. Toggle off if you already have mortar.
//  caps      = ceil(length in inches / 16). 20 ft = 240 in; 240 / 16 = 15.
//  Check case 20 x 4 ft, 5% waste, standard blocks, mortar on:
//  area 80; base 90; blocks 95; mortar 8 bags; caps 15.

import { diyToolPage } from './template.js';

export function calcConcreteBlock(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : (o.length != null ? o.length : o.wallLength);
    spacingFt = o.spacingFt != null ? o.spacingFt : (o.widthFt != null ? o.widthFt : (o.wallHeight != null ? o.wallHeight : o.height));
    heightFt = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : o.waste);
    style = o.style != null ? o.style : (o.bagLb != null ? o.bagLb : o.blockSize);
    gates = o.gates != null ? o.gates : (o.wastePct != null ? o.wastePct : o.mortar);
  }
  var L = Math.max(0, Number(lengthFt) || 0);
  var H = Math.max(0, Number(spacingFt) || 0);
  var waste = Number(heightFt); waste = isNaN(waste) ? 5 : Math.max(0, waste);
  var size = (style == null || style === '') ? 'standard' : String(style).toLowerCase();
  var face = (size === 'half' || size === '8x8x8') ? 0.444 : 0.889;
  var mortar = gates == null ? 1 : (Number(gates) ? 1 : 0);
  if (L <= 0 || H <= 0) return { wallArea: 0, baseBlocks: 0, blocks: 0, mortarBags: 0, capBlocks: 0 };
  var wallArea = L * H;
  var baseBlocks = Math.ceil(wallArea / face - 1e-9);
  var blocks = Math.ceil(baseBlocks * (1 + waste / 100) - 1e-9);
  var mortarBags = mortar ? Math.ceil(blocks / 13 - 1e-9) : 0;
  var capBlocks = Math.ceil(L * 12 / 16 - 1e-9);
  return { wallArea: wallArea, baseBlocks: baseBlocks, blocks: blocks, mortarBags: mortarBags, capBlocks: capBlocks };
}

export const concreteBlockPost = {
  slug: 'concrete-block-calculator',
  path: '/diy/concrete-block-calculator',
  title: 'Free Concrete Block Calculator: Blocks & Mortar',
  h1: 'Concrete block calculator: how many blocks and mortar bags do I need?',
  keyword: 'concrete block calculator',
  description: 'Free concrete block calculator: how many 8×8×16 blocks, 80 lb mortar bags and cap blocks your wall needs, with 5% waste included.',
  toolName: 'Concrete Block Calculator',
  featureList: 'Concrete blocks from wall area at 0.889 sq ft per standard 8x8x16 block face, 80 lb mortar bags at 13 blocks per bag, cap blocks at one per 16 inches of wall, waste percentage',
  crumb: 'Concrete block calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 20 foot long, 4 foot high garden wall needs 95 standard blocks and 8 bags of 80-pound mortar, including 5% waste. That is 80 square feet of wall, just over one block per square foot, plus 15 cap blocks for the top. Enter your wall size below for your exact numbers.',
  intro: 'One standard 8 by 8 by 16 inch block covers 0.889 square feet of wall face, so a 20 by 4 foot garden wall — 80 square feet — needs 90 blocks before waste, 95 with the usual 5% added, 8 bags of 80-pound mortar and 15 cap blocks. This calculator does the same maths for any wall: enter the length and height, pick your block size and waste, and it gives you the blocks, mortar and caps to buy.',
  calcFn: calcConcreteBlock,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Wall length (ft)<br><input id="d-length" type="number" min="0" value="20" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Wall height (ft)<br><input id="d-height" type="number" min="0" value="4" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Waste (%)<br><input id="d-waste" type="number" min="0" value="5" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Block size<br><select id="d-size" style="width:100%;padding:10px;margin:6px 0 12px"><option value="standard">Standard 8×8×16 in</option><option value="half">Half 8×8×8 in</option></select></label></span>'
    + '<p><label><input id="d-mortar" type="checkbox" checked> Include 80-lb mortar bags</label></p>'
    + '<p><button class="btn" onclick="calcConcreteBlockUI()">Calculate my blocks</button></p>',
  glueScript: 'function dnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcConcreteBlockUI(){'
    + 'var L=dnum("d-length",20);var H=dnum("d-height",4);var waste=dnum("d-waste",5);'
    + 'var size=document.getElementById("d-size").value;'
    + 'var mortar=document.getElementById("d-mortar").checked?1:0;'
    + 'var res=document.getElementById("diy-results");'
    + 'if(!L||L<=0||!H||H<=0){res.innerHTML="<p>Enter your wall length and height to calculate your blocks.</p>";return;}'
    + 'var r=calcConcreteBlock(L,H,waste,size,mortar);'
    + 'var html="<h3>Your concrete blocks</h3><p style=\\"font-size:22px\\"><b>Buy "+r.blocks+" blocks — "+(mortar?r.mortarBags+" bags of mortar":"no mortar")+"</b></p><p>Wall area: <b>"+r.wallArea.toLocaleString()+" sq ft</b><br>Blocks before waste: <b>"+r.baseBlocks.toLocaleString()+"</b><br>Blocks with "+waste+"% waste: <b>"+r.blocks.toLocaleString()+"</b><br>Mortar: <b>"+(mortar?r.mortarBags+" 80-lb bags":"not included")+"</b> (one bag lays up to 13 standard blocks)<br>Cap blocks: <b>"+r.capBlocks.toLocaleString()+"</b> (one per 16 in of wall)</p><p style=\\"font-size:14px\\">That covers the wall itself — the footing, grout fill and rebar are separate, and a retaining or load-bearing wall needs those engineered. Buy one spare bag of mortar if this is your first wall.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcConcreteBlockUI();',
  formulaH2: 'How do you work out how many concrete blocks a wall needs?',
  formulaHtml: '<p>Five pieces of arithmetic, all from the wall itself:</p><ul>'
    + '<li><b>Wall area.</b> Length × height. A 20 × 4 ft wall is 20 × 4 = 80 sq ft.</li>'
    + '<li><b>Blocks before waste.</b> Area ÷ 0.889 sq ft per standard block face, rounded up. 80 ÷ 0.889 = 89.99, so buy 90 blocks. That is the same as 1.125 blocks per square foot of wall.</li>'
    + '<li><b>Waste.</b> Base blocks × (1 + waste ÷ 100), rounded up. 90 × 1.05 = 94.5, so order 95 blocks. The 5% default covers cuts at corners and ends, a cracked block or two, and the half blocks that finish a course.</li>'
    + '<li><b>Mortar.</b> Blocks ÷ 13, rounded up — one 80 lb bag of mortar lays up to 13 standard blocks, per the Quikrete Mason Mix data sheet. 95 ÷ 13 = 7.31, so buy 8 bags. Untick the mortar box if you already have mortar or mix your own from cement and sand.</li>'
    + '<li><b>Cap blocks.</b> Wall length in inches ÷ 16, rounded up. 20 ft is 240 in, and 240 ÷ 16 = 15 caps for the top course.</li></ul>'
    + '<p>The 0.889 sq ft face comes from the nominal size, not the size stamped on the pallet. A block sold as 8 × 8 × 16 in actually measures 7 5/8 × 7 5/8 × 15 5/8 in, and the 3/8 in mortar joint makes up the difference in the wall — so each block still fills a full 8 × 16 in, or 0.889 sq ft, of face. Half blocks are 8 × 8 × 8 in nominal, with a 0.444 sq ft face, so the same wall takes roughly twice as many of them.</p>',
  exampleH2: 'How many concrete blocks does a 20 by 4 foot wall need?',
  workedExampleHtml: '<p>A 20 × 4 ft garden wall, standard 8 × 8 × 16 in blocks, 5% waste, mortar included:</p><ul>'
    + '<li>Wall area: 20 × 4 = <b>80 sq ft</b></li>'
    + '<li>Blocks before waste: 80 ÷ 0.889 = 89.99, round up to <b>90 blocks</b></li>'
    + '<li>With 5% waste: 90 × 1.05 = 94.5, round up to <b>95 blocks</b></li>'
    + '<li>Mortar: 95 ÷ 13 = 7.31, round up to <b>8 bags of 80-lb mortar</b></li>'
    + '<li>Cap blocks: 240 in ÷ 16 in = <b>15 caps</b></li></ul>'
    + '<p>Buy 95 blocks, 8 bags of mortar and 15 caps. The mortar figure uses the maker’s own yield — one 80 lb bag lays up to 13 standard blocks — so the 8 bags already include the rounding up, and a spare ninth bag is cheap insurance if your joints run thick or this is your first wall.</p>',
  coverageH2: 'How many concrete blocks do different wall sizes need?',
  coverageColumns: [
    { key: 'label', head: 'Wall' },
    { key: 'wallArea', head: 'Wall area (sq ft)' },
    { key: 'blocks', head: 'Blocks (8×8×16)' },
    { key: 'mortarBags', head: 'Mortar bags (80 lb)' },
    { key: 'capBlocks', head: 'Cap blocks' },
  ],
  coverageRows: [
    { label: '10 × 4 ft garden wall', input: { lengthFt: 10, spacingFt: 4, heightFt: 5, style: 'standard', gates: 1 } },
    { label: '20 × 4 ft garden wall', input: { lengthFt: 20, spacingFt: 4, heightFt: 5, style: 'standard', gates: 1 } },
    { label: '30 × 4 ft garden wall', input: { lengthFt: 30, spacingFt: 4, heightFt: 5, style: 'standard', gates: 1 } },
    { label: '20 × 6 ft wall', input: { lengthFt: 20, spacingFt: 6, heightFt: 5, style: 'standard', gates: 1 } },
    { label: '40 × 8 ft wall', input: { lengthFt: 40, spacingFt: 8, heightFt: 5, style: 'standard', gates: 1 } },
  ],
  coverageNote: 'All rows: standard 8×8×16 blocks, 5% waste, mortar included at 13 blocks per 80 lb bag. Change any of them in the calculator above for your exact wall. The footing, grout fill and rebar are not included — a retaining or load-bearing wall needs those engineered.',
  costH2: 'How much does a concrete block wall cost?',
  costHtml: '<p>The blocks are the biggest material line. Standard 8 × 8 × 16 in hollow blocks typically cost $1.25–$2.50 each at US retailers in 2026, so the 95 blocks in the worked example run $119–$238 before tax. Solid cap blocks cost more — about $3.30–$5 each — which puts the 15 caps at roughly $50–$75.</p>'
    + '<p>Mortar is the next line: 8 bags of 80 lb mortar mix for the worked example, priced per bag at the store — it varies by brand and region, so the calculator gives you the count and you price it locally. Add delivery if you are not collecting: a pallet of 90 blocks weighs about 3,000 lb, so most DIY jobs need the store’s truck or a trailer.</p>'
    + '<p>What the calculator does not price is the footing, grout, rebar and labour. A garden wall usually sits on a poured concrete footing, and a retaining or load-bearing wall needs grout-filled cores, rebar and an engineered design — get those quoted separately, and check your local code before you build, because walls over a certain height need a permit and an inspection.</p>',
  faqs: [
    { q: 'How many concrete blocks do I need for a 20 foot wall?', a: 'A 20 foot long, 4 foot high wall is 80 square feet. Divide by 0.889 square feet per standard block face to get 90 blocks, then add 5 percent waste for cuts and breakage, which brings the order to 95 blocks. You will also need 8 bags of 80 pound mortar and 15 cap blocks for the top course.' },
    { q: 'How many 80 pound bags of mortar do I need per concrete block?', a: 'Plan on one 80 pound bag of mortar for every 13 standard blocks, which is the coverage Quikrete gives for its Mason Mix. A 95 block wall therefore needs 8 bags, since 95 divided by 13 is 7.31 and you round up to whole bags. Keep one spare bag for wide joints or a first wall.' },
    { q: 'What size is a standard concrete block?', a: 'A standard concrete block is nominally 8 by 8 by 16 inches. The actual block measures 7 5/8 by 7 5/8 by 15 5/8 inches, and a 3/8 inch mortar joint makes up the difference in the wall. Its face covers 8 by 16 inches, or 0.889 square feet, so one square foot of wall takes 1.125 blocks.' },
    { q: 'Do I need cap blocks on top of a concrete block wall?', a: 'Yes, if the top of the wall will be seen or touched. Cap blocks are flat-topped blocks that close the hollow cores, keep rain out and give the wall a finished edge you can sit on. Count one per 16 inches of wall length, so a 20 foot wall needs 15 caps. Set them in mortar like any other course.' },
  ],
  sources: [
    { text: 'Quikrete Mason Mix data sheet — each 80 lb bag lays up to 37 standard bricks or 13 standard 8×8×16 in blocks', url: 'https://www.manualshelf.com/manual/quikrete/113680/specification-english.html', note: 'Quikrete — mortar coverage behind the 13-blocks-per-bag figure' },
    { text: 'Concrete block sizes and types — nominal 8×8×16 block measures 7 5/8 × 7 5/8 × 15 5/8 in, per CMHA tech note CMU-TEC-001-23', url: 'https://geniesmag.com/guides/concrete-block-sizes/', note: 'Genies — nominal vs actual block dimensions behind the 0.889 sq ft face' },
    { text: 'How much do cinder blocks cost? — standard 8×8×16 blocks $1.25–$2.50 each, solid blocks $3.30–$5', url: 'https://www.thepricer.org/the-cost-of-cinder-blocks/', note: 'The Pricer — block pricing behind the cost section, updated August 2026' },
  ],
  related: [
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'how many bags of concrete mix for the footing under the wall' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'how many posts, pickets, rails and bags of concrete for a fence' },
    { title: 'Gravel driveway calculator', path: '/diy/gravel-driveway-calculator', note: 'how many tons of gravel for the base under a patio or drive' },
    { title: 'Drywall calculator', path: '/diy/drywall-calculator', note: 'how many sheets, screws and mud for the room inside the walls' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcConcreteBlock positionally
  // (lengthFt, spacingFt, heightFt, style, gates) with the 5% waste and
  // standard-block defaults, and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — 20x4, 5% waste, standard, mortar on', input: { lengthFt: 20, spacingFt: 4, heightFt: 5, style: 'standard', gates: 1 }, expected: { wallArea: 80, baseBlocks: 90, blocks: 95, mortarBags: 8, capBlocks: 15 } },
    { name: '10x4 garden wall', input: { lengthFt: 10, spacingFt: 4, heightFt: 5, style: 'standard', gates: 1 }, expected: { wallArea: 40, baseBlocks: 45, blocks: 48, mortarBags: 4, capBlocks: 8 } },
    { name: '30x6 wall', input: { lengthFt: 30, spacingFt: 6, heightFt: 5, style: 'standard', gates: 1 }, expected: { wallArea: 180, baseBlocks: 203, blocks: 214, mortarBags: 17, capBlocks: 23 } },
    { name: '20x4 with 10% waste', input: { lengthFt: 20, spacingFt: 4, heightFt: 10, style: 'standard', gates: 1 }, expected: { wallArea: 80, baseBlocks: 90, blocks: 99, mortarBags: 8, capBlocks: 15 } },
    { name: '20x4 with 0% waste', input: { lengthFt: 20, spacingFt: 4, heightFt: 0, style: 'standard', gates: 1 }, expected: { wallArea: 80, baseBlocks: 90, blocks: 90, mortarBags: 7, capBlocks: 15 } },
    { name: '20x4 mortar toggled off', input: { lengthFt: 20, spacingFt: 4, heightFt: 5, style: 'standard', gates: 0 }, expected: { wallArea: 80, baseBlocks: 90, blocks: 95, mortarBags: 0, capBlocks: 15 } },
    { name: '20x4 half blocks', input: { lengthFt: 20, spacingFt: 4, heightFt: 5, style: 'half', gates: 1 }, expected: { wallArea: 80, baseBlocks: 181, blocks: 191, mortarBags: 15, capBlocks: 15 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 4, heightFt: 5, style: 'standard', gates: 1 }, expected: { wallArea: 0, baseBlocks: 0, blocks: 0, mortarBags: 0, capBlocks: 0 } },
    { name: 'negative length', input: { lengthFt: -5, spacingFt: 4, heightFt: 5, style: 'standard', gates: 1 }, expected: { wallArea: 0, baseBlocks: 0, blocks: 0, mortarBags: 0, capBlocks: 0 } },
    { name: '12x8 wall', input: { lengthFt: 12, spacingFt: 8, heightFt: 5, style: 'standard', gates: 1 }, expected: { wallArea: 96, baseBlocks: 108, blocks: 114, mortarBags: 9, capBlocks: 9 } },
  ],
};

export function concreteBlockCalculatorPage(opts) {
  return diyToolPage(concreteBlockPost, opts);
}
