// Laminate Flooring Calculator — how many boxes, underlayment rolls and dollars for a floor.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  floorArea        = room length x room width (sq ft).
//  withWaste        = floorArea x (1 + wastePct/100), 2 dp. Default waste
//                     10% for a straight lay; 15% diagonal, 20% herringbone.
//  boxes            = ceil(withWaste / boxCoverage). Default boxCoverage is
//                     20 sq ft — a typical US laminate box covers 18-24 sq ft
//                     (see sources); always use the figure printed on your box.
//  underlaymentRolls = ceil(withWaste / 100); one standard underlayment
//                     roll covers ~100 sq ft (see sources; some rolls are 200).
//  cost             = boxes x pricePerBox, nearest dollar. Default $25/box —
//                     a typical US box runs about $20-30.
//  Zero or negative dimensions return all zeros.
//  Check case 12x15 ft room, 10% waste, 20 sq ft/box, $25/box:
//  floorArea 180; withWaste 198; boxes ceil(198/20) = 10;
//  underlayment ceil(198/100) = 2 rolls; cost 10 x $25 = $250.

import { diyToolPage } from './template.js';

export function calcLaminate(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt;
    spacingFt = o.widthFt != null ? o.widthFt : o.spacingFt;
    heightFt = o.wastePct != null ? o.wastePct : o.heightFt;
    style = o.boxCoverage != null ? o.boxCoverage : o.style;
    gates = o.pricePerBox != null ? o.pricePerBox : o.gates;
  }
  var L = Math.max(0, Number(lengthFt) || 0);
  var W = Math.max(0, Number(spacingFt) || 0);
  var waste = Number(heightFt); waste = isNaN(waste) ? 10 : Math.min(100, Math.max(0, waste));
  var cov = Number(style); cov = isNaN(cov) || cov <= 0 ? 20 : cov;
  var pr = Number(gates); pr = isNaN(pr) ? 25 : Math.max(0, pr);
  if (L <= 0 || W <= 0) return { floorArea: 0, withWaste: 0, boxes: 0, underlaymentRolls: 0, cost: 0 };
  var floorArea = L * W;
  var withWaste = Math.round(floorArea * (1 + waste / 100) * 100) / 100;
  var boxes = Math.ceil(floorArea * (1 + waste / 100) / cov - 1e-9);
  var underlaymentRolls = Math.ceil(floorArea * (1 + waste / 100) / 100 - 1e-9);
  var cost = Math.round(boxes * pr);
  return { floorArea: floorArea, withWaste: withWaste, boxes: boxes, underlaymentRolls: underlaymentRolls, cost: cost };
}

export const laminateFlooringPost = {
  slug: 'laminate-flooring-calculator',
  path: '/diy/laminate-flooring-calculator',
  title: 'Free Laminate Flooring Calculator: Planks & Cost',
  h1: 'Laminate flooring calculator: how many boxes do I need for this floor?',
  keyword: 'laminate flooring calculator',
  description: 'Free laminate flooring calculator: how many boxes and underlayment rolls your floor needs, and what it costs — from room size and box coverage.',
  toolName: 'Laminate Flooring Calculator',
  featureList: 'Boxes of laminate from room size, waste allowance and coverage per box, underlayment rolls at 100 sq ft per roll, material cost, worked example, coverage table for common rooms',
  crumb: 'Laminate flooring calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 12 by 15 foot room is 180 square feet, and with the usual 10% waste for cuts you need 198 square feet of laminate. At 20 square feet per box that is 10 boxes, costing $250 at $25 a box, plus 2 rolls of underlayment. Enter your room size below for your exact count.',
  intro: 'Laminate is sold by the box, not by the square foot, so the question is really how many boxes your floor area turns into once you add waste for cuts. A 12 by 15 foot room is 180 square feet, needs 10 boxes at 20 square feet per box with 10% waste — $250 at $25 a box — plus 2 rolls of underlayment, and this calculator does the same maths for any room.',
  calcFn: calcLaminate,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Room length (ft)<br><input id="l-length" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Room width (ft)<br><input id="l-width" type="number" min="0" value="15" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Waste allowance (%)<br><input id="l-waste" type="number" min="0" max="100" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Sq ft per box<br><input id="l-box" type="number" min="1" value="20" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Price per box ($)<br><input id="l-price" type="number" min="0" value="25" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcLaminateUI()">Calculate my laminate</button></p>',
  glueScript: 'function lnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcLaminateUI(){'
    + 'var L=lnum("l-length",12);var W=lnum("l-width",15);var res=document.getElementById("diy-results");'
    + 'if(!L||L<=0||!W||W<=0){res.innerHTML="<p>Enter a room length and width in feet to calculate.</p>";return;}'
    + 'var r=calcLaminate(L,W,lnum("l-waste",10),lnum("l-box",20),lnum("l-price",25));'
    + 'var html="<h3>Your laminate</h3><p style=\\"font-size:22px\\"><b>Buy "+r.boxes+" box"+(r.boxes===1?"":"es")+" — $"+r.cost.toLocaleString()+"</b></p><p>Floor area: <b>"+r.floorArea.toLocaleString()+" sq ft</b><br>With waste: <b>"+r.withWaste.toLocaleString()+" sq ft</b><br>Boxes to buy: <b>"+r.boxes+"</b><br>Underlayment rolls (100 sq ft each): <b>"+r.underlaymentRolls+"</b><br>Cost: <b>$"+r.cost.toLocaleString()+"</b></p><p style=\\"font-size:14px\\">Laminate is sold by the sealed box, so the buy figure rounds up — the leftover planks are your repair stock, and a box bought later rarely matches the colour exactly. Skip the underlayment rolls if your planks already have a pad attached.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcLaminateUI();',
  formulaH2: 'How do you calculate how many boxes of laminate flooring you need?',
  formulaHtml: '<p>Five pieces of arithmetic, all from your room and the box you are buying:</p><ul>'
    + '<li><b>Floor area.</b> Room length × room width in feet. 12 × 15 = 180 sq ft.</li>'
    + '<li><b>With waste.</b> Floor area × (1 + waste percentage ÷ 100). 180 × 1.10 = 198 sq ft. The default is 10% for a straight lay; use 15% for a diagonal layout and 20% for herringbone, where almost every edge plank is cut.</li>'
    + '<li><b>Boxes.</b> Area with waste ÷ coverage per box, rounded up — laminate is sold by the sealed box, so a part box still means a whole box. 198 ÷ 20 = 9.9, so buy 10 boxes.</li>'
    + '<li><b>Underlayment rolls.</b> Area with waste ÷ 100 sq ft per roll, rounded up. 198 ÷ 100 = 1.98, so buy 2 rolls. That 100 sq ft figure is the standard roll size; a few rolls cover 200 sq ft, so check your roll before ordering.</li>'
    + '<li><b>Cost.</b> Boxes × price per box. 10 × $25 = $250. That is the flooring only — underlayment, trim and transitions are separate.</li></ul>'
    + '<p>The 20 sq ft per box default is the middle of the 18–24 sq ft a typical US laminate box covers. Box coverage varies by plank size and thickness, so the figure printed on your box always wins over the default — being 2 sq ft out per box routinely changes the count by a whole carton on a normal room.</p>',
  exampleH2: 'How many boxes of laminate flooring does a 12 by 15 foot room need?',
  workedExampleHtml: '<p>A 12 × 15 ft room, 10% waste, 20 sq ft per box, $25 per box:</p><ul>'
    + '<li>Floor area: 12 × 15 = <b>180 sq ft</b></li>'
    + '<li>With 10% waste: 180 × 1.10 = <b>198 sq ft</b></li>'
    + '<li>Boxes: 198 ÷ 20 = 9.9, round up to <b>10 boxes</b></li>'
    + '<li>Underlayment: 198 ÷ 100 = 1.98, round up to <b>2 rolls</b></li>'
    + '<li>Cost: 10 × $25 = <b>$250</b></li></ul>'
    + '<p>The 10 boxes actually cover 200 sq ft, so you end up with 2 sq ft of spare planks — about one plank — for future repairs. Keep them: laminate colours drift between production runs, and a box bought two years later rarely matches your floor exactly.</p>',
  coverageH2: 'How many boxes of laminate flooring do different rooms need?',
  coverageColumns: [
    { key: 'label', head: 'Room' },
    { key: 'floorArea', head: 'Floor area (sq ft)' },
    { key: 'withWaste', head: 'With 10% waste (sq ft)' },
    { key: 'boxes', head: 'Boxes (20 sq ft each)' },
    { key: 'underlaymentRolls', head: 'Underlayment rolls' },
    { key: 'cost', head: 'Cost' },
  ],
  coverageRows: [
    { label: '10 × 10 ft small bedroom', input: { lengthFt: 10, spacingFt: 10, heightFt: 10, style: 20, gates: 25 } },
    { label: '12 × 12 ft bedroom', input: { lengthFt: 12, spacingFt: 12, heightFt: 10, style: 20, gates: 25 } },
    { label: '12 × 15 ft bedroom', input: { lengthFt: 12, spacingFt: 15, heightFt: 10, style: 20, gates: 25 } },
    { label: '15 × 20 ft living room', input: { lengthFt: 15, spacingFt: 20, heightFt: 10, style: 20, gates: 25 } },
    { label: '20 × 20 ft great room', input: { lengthFt: 20, spacingFt: 20, heightFt: 10, style: 20, gates: 25 } },
  ],
  coverageNote: 'All rows: 10% waste allowance, 20 sq ft per box, $25 per box, underlayment at 100 sq ft per roll. Change any of them in the calculator above for your exact room.',
  costH2: 'How much does laminate flooring cost?',
  costHtml: '<p>The flooring itself is the easy part to price: a 12 by 15 foot room is $250 of laminate at $25 a box, and even a 20 by 20 foot great room is $550. The per-square-foot price follows the box — $25 for a 20 sq ft box is $1.25 per square foot, while budget boxes can be under $1 and thick premium planks run $2 to $3.</p>'
    + '<p>On top of the boxes, budget for underlayment, trim and transitions: 2 rolls of underlayment for the worked example, plus baseboards or quarter round to cover the expansion gap at every wall, and a transition strip where the laminate meets another floor. Over a concrete slab, use underlayment with a vapor barrier built in.</p>'
    + '<p>What the calculator does not cover: labour if you hire an installer, subfloor levelling if the floor is not flat, and delivery. Those vary by room and region, so get a local quote for them and use this page for the boxes, underlayment rolls and flooring cost only.</p>',
  faqs: [
    { q: 'How many boxes of laminate flooring do I need for a 12 by 15 foot room?', a: 'A 12 by 15 foot room is 180 square feet. Add the usual 10% waste for cuts and you need 198 square feet of flooring. At 20 square feet per box, divide 198 by 20 to get 9.9, so buy 10 boxes. At $25 a box that costs $250, plus 2 rolls of underlayment at 100 square feet each.' },
    { q: 'How much extra laminate flooring should I buy for waste?', a: 'Add 10% for a standard straight lay in a rectangular room, where cuts happen only at the edges and around doorways. Raise it to 15% for a diagonal layout, whose angled cuts leave triangular offcuts you usually cannot reuse. Herringbone needs 20%, because almost every edge plank is cut. Always round up to a whole box.' },
    { q: 'Do I need underlayment under laminate flooring?', a: 'Yes, unless your planks have a pad already attached to the bottom of each board. Laminate is a floating floor, and the underlayment cushions it, quiets footsteps and protects against moisture from below. Buy one 100 square foot roll per 100 square feet of floor, rounded up. Over concrete, use underlayment with a vapor barrier built in.' },
    { q: 'How much does laminate flooring cost per square foot?', a: 'Laminate is sold by the box, so the per-square-foot price depends on the box. At the typical $25 per box covering 20 square feet, the flooring costs $1.25 per square foot before underlayment. Budget boxes can be under $1 per square foot, while thick premium planks run $2 to $3. Add underlayment, trim and transitions on top.' },
  ],
  sources: [
    { text: 'Laminate flooring calculator — box coverage 18–24 sq ft is typical; 180 sq ft room with 10% waste needs 198 sq ft, 10 boxes, 2 underlayment rolls of 100 sq ft', url: 'https://www.calcmyproject.com/laminate-flooring.html', note: 'CalcMyProject — box coverage, waste by layout and the worked example' },
    { text: 'How much underlayment do I need — most underlayment is sold in packages that cover 100 square feet', url: 'https://www.bestlaminate.com/blog/how-much-underlayment-do-i-need-to-buy/', note: 'Bestlaminate — underlayment roll size' },
    { text: 'How much laminate flooring do I need — one 100 sq ft underlayment roll per 100 sq ft; boxes of 20 sq ft by room size', url: 'https://www.yardstickly.com/guides/how-much-laminate-flooring-do-i-need/', note: 'Yardstickly — box counts by room size and underlayment rolls' },
  ],
  related: [
    { title: 'Tile calculator', path: '/diy/tile-calculator', note: 'how many tiles, boxes and thinset bags for a tiled floor' },
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'how many gallons of paint a room needs, doors and windows deducted' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'how many posts, pickets, rails and bags of concrete for a fence' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: '80 lb and 60 lb concrete mix by slab size' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcLaminate positionally
  // (lengthFt, spacingFt, heightFt, style, gates) — waste 10%,
  // boxCoverage 20 sq ft and price $25 as defaults — and fails the
  // deploy if any listed value differs.
  tests: [
    { name: 'worked example — 12x15, 10% waste, 20 sq ft/box, $25', input: { lengthFt: 12, spacingFt: 15, heightFt: 10, style: 20, gates: 25 }, expected: { floorArea: 180, withWaste: 198, boxes: 10, underlaymentRolls: 2, cost: 250 } },
    { name: '10x10 small bedroom', input: { lengthFt: 10, spacingFt: 10, heightFt: 10, style: 20, gates: 25 }, expected: { floorArea: 100, withWaste: 110, boxes: 6, underlaymentRolls: 2, cost: 150 } },
    { name: '12x12 bedroom', input: { lengthFt: 12, spacingFt: 12, heightFt: 10, style: 20, gates: 25 }, expected: { floorArea: 144, withWaste: 158.4, boxes: 8, underlaymentRolls: 2, cost: 200 } },
    { name: '15x20 living room', input: { lengthFt: 15, spacingFt: 20, heightFt: 10, style: 20, gates: 25 }, expected: { floorArea: 300, withWaste: 330, boxes: 17, underlaymentRolls: 4, cost: 425 } },
    { name: '20x20 great room', input: { lengthFt: 20, spacingFt: 20, heightFt: 10, style: 20, gates: 25 }, expected: { floorArea: 400, withWaste: 440, boxes: 22, underlaymentRolls: 5, cost: 550 } },
    { name: '12x10, 15% waste, 18 sq ft/box, $30', input: { lengthFt: 12, spacingFt: 10, heightFt: 15, style: 18, gates: 30 }, expected: { floorArea: 120, withWaste: 138, boxes: 8, underlaymentRolls: 2, cost: 240 } },
    { name: '10x20 room, exact box boundary', input: { lengthFt: 10, spacingFt: 20, heightFt: 10, style: 20, gates: 25 }, expected: { floorArea: 200, withWaste: 220, boxes: 11, underlaymentRolls: 3, cost: 275 } },
    { name: 'zero room', input: { lengthFt: 0, spacingFt: 15, heightFt: 10, style: 20, gates: 25 }, expected: { floorArea: 0, withWaste: 0, boxes: 0, underlaymentRolls: 0, cost: 0 } },
  ],
};

export function laminateFlooringCalculatorPage(opts) {
  return diyToolPage(laminateFlooringPost, opts);
}
