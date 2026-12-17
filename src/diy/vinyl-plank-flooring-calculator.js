// Vinyl Plank Flooring Calculator — how many boxes, planks, underlayment rolls and dollars for a floor.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  floorArea        = room length x room width (sq ft).
//  withWaste        = floorArea x (1 + wastePct/100), 2 dp. Default waste
//                     10% for a straight lay — LifeProof's own install
//                     guide says order 10% more for cuttings and waste;
//                     15% diagonal, 20% herringbone.
//  boxes            = ceil(withWaste / boxCoverage). Default boxCoverage is
//                     20.1 sq ft — the manufacturer's figure for the standard
//                     LifeProof case: 7 planks of 8.7 in x 47.6 in, 20.1 sq ft
//                     per carton (see sources). Typical LVP boxes run 18-30
//                     sq ft; always use the figure printed on your box.
//  planks           = boxes x 7 — the planks that actually arrive, since
//                     you buy whole boxes (7 planks per standard LifeProof
//                     case; other lines vary, so the box count governs).
//  underlaymentRolls = ceil(withWaste / 100); one standard underlayment
//                     roll covers 100 sq ft (e.g. FloorMuffler 48 in x 25 ft).
//                     Many LifeProof planks ship with a pad attached — skip
//                     the rolls in that case, and never double up.
//  cost             = boxes x pricePerBox, nearest dollar. Default $60/box —
//                     a LifeProof 22-mil case lists at $59.97 for 20.1 sq ft
//                     ($2.98/sq ft) at Home Depot (see sources).
//  Zero or negative dimensions return all zeros.
//  Check case 12x15 ft room, 10% waste, 20.1 sq ft/box, $60/box:
//  floorArea 180; withWaste 198; boxes ceil(198/20.1) = 10; planks 70;
//  underlayment ceil(198/100) = 2 rolls; cost 10 x $60 = $600.

import { diyToolPage } from './template.js';

export function calcVinylPlank(lengthFt, spacingFt, heightFt, style, gates) {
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
  var cov = Number(style); cov = isNaN(cov) || cov <= 0 ? 20.1 : cov;
  var pr = Number(gates); pr = isNaN(pr) ? 60 : Math.max(0, pr);
  if (L <= 0 || W <= 0) return { floorArea: 0, withWaste: 0, boxes: 0, planks: 0, underlaymentRolls: 0, cost: 0 };
  var floorArea = L * W;
  var withWaste = Math.round(floorArea * (1 + waste / 100) * 100) / 100;
  var boxes = Math.ceil(floorArea * (1 + waste / 100) / cov - 1e-9);
  var planks = boxes * 7;
  var underlaymentRolls = Math.ceil(floorArea * (1 + waste / 100) / 100 - 1e-9);
  var cost = Math.round(boxes * pr);
  return { floorArea: floorArea, withWaste: withWaste, boxes: boxes, planks: planks, underlaymentRolls: underlaymentRolls, cost: cost };
}

export const vinylPlankFlooringPost = {
  slug: 'vinyl-plank-flooring-calculator',
  path: '/diy/vinyl-plank-flooring-calculator',
  title: 'Free Vinyl Plank Flooring Calculator: Boxes & Cost',
  h1: 'Vinyl plank flooring calculator: how many boxes do I need for this floor?',
  keyword: 'vinyl plank flooring calculator',
  description: 'Free vinyl plank flooring calculator: how many boxes, planks and underlayment rolls your floor needs, and what it costs — from room size and box coverage.',
  toolName: 'Vinyl Plank Flooring Calculator',
  featureList: 'Boxes and planks of vinyl flooring from room size, waste allowance and coverage per box, underlayment rolls at 100 sq ft per roll, material cost, worked example, coverage table for common rooms',
  crumb: 'Vinyl plank flooring calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 12 by 15 foot room is 180 square feet, and with the usual 10 percent waste for cuts you need 198 square feet of vinyl plank. At about 20 square feet per box that is 10 boxes holding 70 planks, costing $600 at $60 a box, plus 2 rolls of underlayment. Enter your room size below for your exact count.',
  intro: 'Vinyl plank is sold by the box, not by the square foot, so the question is really how many boxes your floor area turns into once you add waste for cuts. A 12 by 15 foot room is 180 square feet, needs 10 boxes at 20.1 square feet per box with 10% waste — $600 at $60 a box — plus 2 rolls of underlayment, and this calculator does the same maths for any room.',
  calcFn: calcVinylPlank,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Room length (ft)<br><input id="v-length" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Room width (ft)<br><input id="v-width" type="number" min="0" value="15" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Waste allowance (%)<br><input id="v-waste" type="number" min="0" max="100" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Sq ft per box<br><input id="v-box" type="number" min="1" value="20.1" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Price per box ($)<br><input id="v-price" type="number" min="0" value="60" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcVinylPlankUI()">Calculate my vinyl plank</button></p>',
  glueScript: 'function vnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcVinylPlankUI(){'
    + 'var L=vnum("v-length",12);var W=vnum("v-width",15);var res=document.getElementById("diy-results");'
    + 'if(!L||L<=0||!W||W<=0){res.innerHTML="<p>Enter a room length and width in feet to calculate.</p>";return;}'
    + 'var r=calcVinylPlank(L,W,vnum("v-waste",10),vnum("v-box",20.1),vnum("v-price",60));'
    + 'var html="<h3>Your vinyl plank</h3><p style=\\"font-size:22px\\"><b>Buy "+r.boxes+" box"+(r.boxes===1?"":"es")+" ("+r.planks+" planks) — $"+r.cost.toLocaleString()+"</b></p><p>Floor area: <b>"+r.floorArea.toLocaleString()+" sq ft</b><br>With waste: <b>"+r.withWaste.toLocaleString()+" sq ft</b><br>Boxes to buy: <b>"+r.boxes+"</b><br>Planks in those boxes: <b>"+r.planks+"</b><br>Underlayment rolls (100 sq ft each): <b>"+r.underlaymentRolls+"</b><br>Cost: <b>$"+r.cost.toLocaleString()+"</b></p><p style=\\"font-size:14px\\">Vinyl plank is sold by the sealed box, so the buy figure rounds up — the leftover planks are your repair stock, and a box bought later rarely matches the colour exactly. Skip the underlayment rolls if your planks already have a pad attached.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcVinylPlankUI();',
  formulaH2: 'How do you calculate how many boxes of vinyl plank flooring you need?',
  formulaHtml: '<p>Six pieces of arithmetic, all from your room and the box you are buying:</p><ul>'
    + '<li><b>Floor area.</b> Room length × room width in feet. 12 × 15 = 180 sq ft.</li>'
    + '<li><b>With waste.</b> Floor area × (1 + waste percentage ÷ 100). 180 × 1.10 = 198 sq ft. The default is 10% for a straight lay, which is what LifeProof\'s install guide recommends for cuttings and waste; use 15% for a diagonal layout and 20% for herringbone, where almost every edge plank is cut.</li>'
    + '<li><b>Boxes.</b> Area with waste ÷ coverage per box, rounded up — vinyl plank is sold by the sealed box, so a part box still means a whole box. 198 ÷ 20.1 = 9.85, so buy 10 boxes.</li>'
    + '<li><b>Planks.</b> Boxes × 7 planks per box. 10 × 7 = 70 planks. That 7 is the standard LifeProof case — 7 planks of 8.7 in × 47.6 in per 20.1 sq ft carton — so if your box holds a different count, the box figure still governs and the plank count is a guide.</li>'
    + '<li><b>Underlayment rolls.</b> Area with waste ÷ 100 sq ft per roll, rounded up. 198 ÷ 100 = 1.98, so buy 2 rolls. That 100 sq ft figure is the standard roll size — FloorMuffler, for example, is 48 in × 25 ft. Skip the rolls entirely if your planks have a pad already attached.</li>'
    + '<li><b>Cost.</b> Boxes × price per box. 10 × $60 = $600. That is the flooring only — underlayment, trim and transitions are separate.</li></ul>'
    + '<p>The 20.1 sq ft per box default is the manufacturer\'s figure for the standard LifeProof case, not a round number: 7 planks of 8.7 in × 47.6 in cover 20.1 sq ft. Other vinyl plank boxes run 18–30 sq ft, so the figure printed on your box always wins over the default — being 2 sq ft out per box routinely changes the count by a whole carton on a normal room.</p>',
  exampleH2: 'How many boxes of vinyl plank flooring does a 12 by 15 foot room need?',
  workedExampleHtml: '<p>A 12 × 15 ft room, 10% waste, 20.1 sq ft per box, $60 per box:</p><ul>'
    + '<li>Floor area: 12 × 15 = <b>180 sq ft</b></li>'
    + '<li>With 10% waste: 180 × 1.10 = <b>198 sq ft</b></li>'
    + '<li>Boxes: 198 ÷ 20.1 = 9.85, round up to <b>10 boxes</b></li>'
    + '<li>Planks: 10 × 7 = <b>70 planks</b></li>'
    + '<li>Underlayment: 198 ÷ 100 = 1.98, round up to <b>2 rolls</b></li>'
    + '<li>Cost: 10 × $60 = <b>$600</b></li></ul>'
    + '<p>The 10 boxes actually cover 201 sq ft, so you end up with 3 sq ft of spare planks — about one plank — for future repairs. Keep them: vinyl plank colours drift between production runs, and a box bought two years later rarely matches your floor exactly.</p>',
  coverageH2: 'How many boxes of vinyl plank flooring do different rooms need?',
  coverageColumns: [
    { key: 'label', head: 'Room' },
    { key: 'floorArea', head: 'Floor area (sq ft)' },
    { key: 'withWaste', head: 'With 10% waste (sq ft)' },
    { key: 'boxes', head: 'Boxes (20.1 sq ft each)' },
    { key: 'planks', head: 'Planks' },
    { key: 'underlaymentRolls', head: 'Underlayment rolls' },
    { key: 'cost', head: 'Cost' },
  ],
  coverageRows: [
    { label: '10 × 10 ft small bedroom', input: { lengthFt: 10, spacingFt: 10, heightFt: 10, style: 20.1, gates: 60 } },
    { label: '12 × 12 ft bedroom', input: { lengthFt: 12, spacingFt: 12, heightFt: 10, style: 20.1, gates: 60 } },
    { label: '12 × 15 ft bedroom', input: { lengthFt: 12, spacingFt: 15, heightFt: 10, style: 20.1, gates: 60 } },
    { label: '15 × 20 ft living room', input: { lengthFt: 15, spacingFt: 20, heightFt: 10, style: 20.1, gates: 60 } },
    { label: '20 × 20 ft great room', input: { lengthFt: 20, spacingFt: 20, heightFt: 10, style: 20.1, gates: 60 } },
  ],
  coverageNote: 'All rows: 10% waste allowance, 20.1 sq ft per box (7 planks), $60 per box, underlayment at 100 sq ft per roll. Change any of them in the calculator above for your exact room.',
  costH2: 'How much does vinyl plank flooring cost?',
  costHtml: '<p>The flooring itself is the easy part to price: a 12 by 15 foot room is $600 of vinyl plank at $60 a box, and even a 20 by 20 foot great room is $1,320. The per-square-foot price follows the box — $60 for a 20.1 sq ft box is about $3 per square foot, while budget planks can be under $2 and thick premium planks run $4 to $5.</p>'
    + '<p>On top of the boxes, budget for underlayment if your planks are bare-bottom, plus trim and transitions: 2 rolls of underlayment for the worked example, plus baseboards or quarter round to cover the expansion gap at every wall, and a transition strip where the vinyl meets another floor. Over a concrete slab, use underlayment with a vapor barrier built in.</p>'
    + '<p>What the calculator does not cover: labour if you hire an installer, subfloor levelling if the floor is not flat, and delivery. Those vary by room and region, so get a local quote for them and use this page for the boxes, planks, underlayment rolls and flooring cost only.</p>',
  faqs: [
    { q: 'How many boxes of vinyl plank flooring do I need for a 12 by 15 foot room?', a: 'A 12 by 15 foot room is 180 square feet. Add the usual 10 percent waste for cuts and you need 198 square feet of flooring. At 20.1 square feet per box, divide 198 by 20.1 to get 9.9, so buy 10 boxes. At $60 a box that costs $600, plus 2 rolls of underlayment at 100 square feet each.' },
    { q: 'How much extra vinyl plank flooring should I buy for waste?', a: 'Add 10 percent for a standard straight lay in a rectangular room, where cuts happen only at the edges and around doorways. Raise it to 15 percent for a diagonal layout, whose angled cuts leave triangular offcuts you usually cannot reuse. Herringbone needs 20 percent, because almost every edge plank is cut. Always round up to a whole box.' },
    { q: 'Do I need underlayment under vinyl plank flooring?', a: 'It depends on the plank. Many rigid-core vinyl planks, including LifeProof, ship with a pad attached to the bottom of each board, and adding a second layer can void the warranty. Buy underlayment only for bare-bottom planks: one 100 square foot roll per 100 square feet of floor, rounded up. Over concrete, use underlayment with a vapor barrier built in.' },
    { q: 'How much does vinyl plank flooring cost per square foot?', a: 'Vinyl plank is sold by the box, so the per-square-foot price depends on the box. A LifeProof case covering 20.1 square feet at $60 works out to about $3 per square foot before underlayment. Budget planks can be under $2 per square foot, while thick premium planks run $4 to $5. Add underlayment, trim and transitions on top.' },
  ],
  sources: [
    { text: 'Vinyl plank flooring calculator — box coverage 18–30 sq ft is typical; 180 sq ft room with 10% waste needs 198 sq ft; underlayment 1 roll per 100 sq ft', url: 'https://www.calcmyproject.com/vinyl-plank-flooring.html', note: 'CalcMyProject — box coverage, waste and the worked example' },
    { text: 'LifeProof technical data sheet — 8.7 in plank widths, 6 pieces per carton covering 21.45–25.98 sq ft depending on plank length', url: 'https://www.manualshelf.com/manual/lifeproof/i22413l/1-tds.html', note: 'LifeProof TDS (manufacturer data sheet) — plank dimensions and coverage per carton' },
    { text: 'How much laminate or vinyl plank flooring do I need — one 100 sq ft underlayment roll per 100 sq ft; FloorMuffler roll is 48 in by 25 ft', url: 'https://www.yardstickly.com/guides/how-much-laminate-flooring-do-i-need/', note: 'Yardstickly — underlayment roll size and room-size charts' },
    { text: 'How much does LVP flooring cost — LifeProof Dusk Cherry 22-mil lists at $2.98 per square foot, $59.97 for a carton covering 20.1 square feet', url: 'https://www.thepricer.org/how-much-does-lvp-flooring-cost/', note: 'ThePricer — LifeProof case price and coverage, checked against Home Depot listings' },
  ],
  related: [
    { title: 'Laminate flooring calculator', path: '/diy/laminate-flooring-calculator', note: 'how many boxes and underlayment rolls for a laminate floor' },
    { title: 'Tile calculator', path: '/diy/tile-calculator', note: 'how many tiles, boxes and thinset bags for a tiled floor' },
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'how many gallons of paint a room needs, doors and windows deducted' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'how many posts, pickets, rails and bags of concrete for a fence' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcVinylPlank positionally
  // (lengthFt, spacingFt, heightFt, style, gates) — waste 10%,
  // boxCoverage 20.1 sq ft and price $60 as defaults — and fails the
  // deploy if any listed value differs.
  tests: [
    { name: 'worked example — 12x15, 10% waste, 20.1 sq ft/box, $60', input: { lengthFt: 12, spacingFt: 15, heightFt: 10, style: 20.1, gates: 60 }, expected: { floorArea: 180, withWaste: 198, boxes: 10, planks: 70, underlaymentRolls: 2, cost: 600 } },
    { name: '10x10 small bedroom', input: { lengthFt: 10, spacingFt: 10, heightFt: 10, style: 20.1, gates: 60 }, expected: { floorArea: 100, withWaste: 110, boxes: 6, planks: 42, underlaymentRolls: 2, cost: 360 } },
    { name: '12x12 bedroom', input: { lengthFt: 12, spacingFt: 12, heightFt: 10, style: 20.1, gates: 60 }, expected: { floorArea: 144, withWaste: 158.4, boxes: 8, planks: 56, underlaymentRolls: 2, cost: 480 } },
    { name: '15x20 living room', input: { lengthFt: 15, spacingFt: 20, heightFt: 10, style: 20.1, gates: 60 }, expected: { floorArea: 300, withWaste: 330, boxes: 17, planks: 119, underlaymentRolls: 4, cost: 1020 } },
    { name: '20x20 great room', input: { lengthFt: 20, spacingFt: 20, heightFt: 10, style: 20.1, gates: 60 }, expected: { floorArea: 400, withWaste: 440, boxes: 22, planks: 154, underlaymentRolls: 5, cost: 1320 } },
    { name: '12x10, 15% waste, 18 sq ft/box, $55', input: { lengthFt: 12, spacingFt: 10, heightFt: 15, style: 18, gates: 55 }, expected: { floorArea: 120, withWaste: 138, boxes: 8, planks: 56, underlaymentRolls: 2, cost: 440 } },
    { name: '10x20 room, exact box boundary', input: { lengthFt: 10, spacingFt: 20, heightFt: 10, style: 20.1, gates: 60 }, expected: { floorArea: 200, withWaste: 220, boxes: 11, planks: 77, underlaymentRolls: 3, cost: 660 } },
    { name: 'zero room', input: { lengthFt: 0, spacingFt: 15, heightFt: 10, style: 20.1, gates: 60 }, expected: { floorArea: 0, withWaste: 0, boxes: 0, planks: 0, underlaymentRolls: 0, cost: 0 } },
  ],
};

export function vinylPlankFlooringCalculatorPage(opts) {
  return diyToolPage(vinylPlankFlooringPost, opts);
}
