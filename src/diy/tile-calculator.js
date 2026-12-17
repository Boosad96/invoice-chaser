// Tile Calculator — how many tiles, boxes and thinset bags for a floor.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  area        = room length x room width (sq ft).
//  tileArea    = tile length x tile width (in) / 144 (sq ft per tile).
//  tiles       = ceil(area / tileArea x (1 + waste/100)); default waste
//                10% for a straight lay. Epsilon guard (-1e-9) so a
//                mathematically exact count never rounds up on
//                floating-point noise.
//  boxes       = ceil(tiles / tiles per box); default 10 per box. Tile
//                is sold by the box, so a part box is a whole box.
//  thinsetBags = ceil(area / 50); one 50 lb bag covers 50 sq ft with a
//                standard 1/4 in square-notch trowel.
//  Check case 10x10 ft floor, 12x12 in tile, 10% waste, 10 tiles/box:
//  area 100 sq ft; one tile 1.0 sq ft; base 100 tiles; with waste
//  110 tiles; boxes 11; thinset 2 bags (50 lb).

import { diyToolPage } from './template.js';

export function calcTile(lengthFt, widthFt, tileLengthIn, tileWidthIn, wastePct, tilesPerBox) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt;
    widthFt = o.widthFt != null ? o.widthFt : o.spacingFt;
    tileLengthIn = o.tileLengthIn != null ? o.tileLengthIn : (o.thicknessIn != null ? o.thicknessIn : o.heightFt);
    tileWidthIn = o.tileWidthIn != null ? o.tileWidthIn : (o.bagLb != null ? o.bagLb : o.style);
    wastePct = o.wastePct != null ? o.wastePct : o.gates;
    tilesPerBox = o.tilesPerBox != null ? o.tilesPerBox : 10;
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var wid = Math.max(0, Number(widthFt) || 0);
  var tLen = Number(tileLengthIn); tLen = isNaN(tLen) ? 12 : Math.max(0, tLen);
  var tWid = Number(tileWidthIn); tWid = isNaN(tWid) ? 12 : Math.max(0, tWid);
  var waste = Number(wastePct); waste = isNaN(waste) ? 10 : Math.min(100, Math.max(0, waste));
  var perBox = Number(tilesPerBox); perBox = isNaN(perBox) ? 10 : Math.max(1, Math.floor(perBox));
  if (len <= 0 || wid <= 0 || tLen <= 0 || tWid <= 0) return { area: 0, tileArea: 0, tiles: 0, boxes: 0, thinsetBags: 0 };
  var area = len * wid;
  var tileArea = tLen * tWid / 144;
  var tiles = Math.ceil(area * 144 / (tLen * tWid) * (1 + waste / 100) - 1e-9);
  var boxes = Math.ceil(tiles / perBox - 1e-9);
  var thinsetBags = Math.ceil(area / 50 - 1e-9);
  return { area: area, tileArea: tileArea, tiles: tiles, boxes: boxes, thinsetBags: thinsetBags };
}

export const tilePost = {
  slug: 'tile-calculator',
  path: '/diy/tile-calculator',
  title: 'Free Tile Calculator: How Many Tiles and Boxes?',
  h1: 'Tile calculator: how many tiles and boxes for my floor?',
  keyword: 'tile calculator',
  description: 'Free tile calculator: work out how many tiles and boxes your floor needs, plus thinset bags, with a worked example, waste by layout and a coverage table.',
  toolName: 'Tile Calculator',
  featureList: 'Tile count with waste allowance, boxes from tiles per box, thinset bags at 50 sq ft per 50 lb bag, worked example, coverage table for common rooms',
  crumb: 'Tile calculator',
  quickAnswer: 'A 10×10 ft floor with 12×12 in tiles needs 110 tiles — 11 boxes of 10 — plus 2 bags of thinset, once you add the usual 10% waste for cuts. That is 100 sq ft of floor, one tile per square foot before waste. Enter your room and tile size below for your exact count.',
  intro: 'Tile is sold by the box, laid by the square foot and cut at every edge, so three numbers matter: how many tiles, how many boxes, and how many bags of thinset. A 10×10 ft floor takes 110 tiles with 10% waste — 11 boxes — and the maths below works for any room, any tile size and any waste allowance you choose.',
  calcFn: calcTile,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Room length (feet)<br><input id="t-length" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Room width (feet)<br><input id="t-width" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Tile length (inches)<br><input id="t-tile-len" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Tile width (inches)<br><input id="t-tile-wid" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Waste allowance (%)<br><input id="t-waste" type="number" min="0" max="100" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Tiles per box<br><input id="t-perbox" type="number" min="1" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcTileUI()">Calculate my tile</button></p>',
  glueScript: 'function tnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcTileUI(){'
    + 'var len=tnum("t-length",10);var wid=tnum("t-width",10);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter a room length and width in feet to calculate.</p>";return;}'
    + 'var r=calcTile(len,wid,tnum("t-tile-len",12),tnum("t-tile-wid",12),tnum("t-waste",10),tnum("t-perbox",10));'
    + 'var html="<h3>Your tile</h3><p>Floor area: <b>"+r.area+" sq ft</b><br>One tile: <b>"+Number(r.tileArea.toPrecision(6))+" sq ft</b><br>Tiles needed: <b>"+r.tiles+"</b><br>Boxes to buy: <b>"+r.boxes+"</b><br>Thinset (50 lb bags): <b>"+r.thinsetBags+"</b></p><p style=\\"font-size:14px\\">Buy the full boxes from the same batch — dye lots vary, and a box bought later almost never matches.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcTileUI();',
  formulaH2: 'How do you calculate how many tiles you need?',
  formulaHtml: '<p>Five pieces of arithmetic, all from your room and tile size:</p><ul>'
    + '<li><b>Floor area.</b> Room length × room width in feet. 10 × 10 = 100 sq ft.</li>'
    + '<li><b>One tile.</b> Tile length × tile width in inches, divided by 144 to turn square inches into square feet. 12 × 12 ÷ 144 = 1.0 sq ft.</li>'
    + '<li><b>Tiles needed.</b> Floor area ÷ one tile, times one plus the waste percentage, rounded up. 100 ÷ 1.0 × 1.10 = 110 tiles.</li>'
    + '<li><b>Boxes.</b> Tiles ÷ tiles per box, rounded up — tile is sold by the box, so a part box still means a whole box. 110 ÷ 10 = 11 boxes.</li>'
    + '<li><b>Thinset bags.</b> Floor area ÷ 50 sq ft per 50 lb bag, rounded up. 100 ÷ 50 = 2 bags. That 50 sq ft figure is for a standard 1/4 in square-notch trowel; larger tiles need a bigger notch and cover less per bag, so check your bag.</li></ul>'
    + '<p>Waste is the allowance for cuts at the edges, broken tiles and offcuts you cannot reuse. The calculator defaults to 10% for a straight lay; use 15% for a diagonal layout and 20% for herringbone — the patterns that cut the most tile at the walls.</p>',
  exampleH2: 'How many tiles for a 10×10 floor with 12×12 tiles?',
  workedExampleHtml: '<p>A 10×10 ft floor, 12×12 in tile, 10% waste, 10 tiles per box:</p><ul>'
    + '<li>Floor area: 10 × 10 = <b>100 sq ft</b></li>'
    + '<li>One tile: 12 × 12 ÷ 144 = <b>1.0 sq ft</b></li>'
    + '<li>Base tiles: 100 ÷ 1.0 = <b>100 tiles</b></li>'
    + '<li>With 10% waste: 100 × 1.10 = <b>110 tiles</b></li>'
    + '<li>Boxes: 110 ÷ 10 = <b>11 boxes</b></li>'
    + '<li>Thinset: 100 ÷ 50 = <b>2 bags (50 lb)</b></li></ul>'
    + '<p>Order all 11 boxes from the same batch. If a box is short or a tile breaks mid-job, a later box from a different dye lot can look visibly different on the same floor.</p>',
  coverageH2: 'How many tiles for common room sizes?',
  coverageColumns: [
    { key: 'label', head: 'Room and tile' },
    { key: 'area', head: 'Floor area (sq ft)' },
    { key: 'tiles', head: 'Tiles needed' },
    { key: 'boxes', head: 'Boxes (10 per box)' },
    { key: 'thinsetBags', head: 'Thinset bags (50 lb)' },
  ],
  coverageRows: [
    { label: '10×10 ft, 12×12 in tile', input: { lengthFt: 10, spacingFt: 10, heightFt: 12, style: 12, gates: 10, tilesPerBox: 10 } },
    { label: '12×12 ft, 12×12 in tile', input: { lengthFt: 12, spacingFt: 12, heightFt: 12, style: 12, gates: 10, tilesPerBox: 10 } },
    { label: '10×12 ft, 24×24 in tile', input: { lengthFt: 10, spacingFt: 12, heightFt: 24, style: 24, gates: 10, tilesPerBox: 10 } },
    { label: '15×20 ft, 18×18 in tile', input: { lengthFt: 15, spacingFt: 20, heightFt: 18, style: 18, gates: 10, tilesPerBox: 10 } },
    { label: '20×20 ft, 12×24 in tile', input: { lengthFt: 20, spacingFt: 20, heightFt: 12, style: 24, gates: 10, tilesPerBox: 10 } },
  ],
  coverageNote: 'All rows: 10% waste allowance, 10 tiles per box, thinset at 50 sq ft per 50 lb bag. Change the room size, tile size, waste or tiles per box in the calculator above for your exact floor.',
  costH2: 'What does tiling a floor cost in materials?',
  costHtml: '<p>Tile is priced by the box, not by the tile, so the box count is what your bill follows: 11 boxes for the worked example, not 110 loose tiles. The price per box varies widely by material — ceramic is usually cheapest, porcelain sits in the middle, natural stone costs the most — and by tile size, so compare boxes of the same size before judging a price.</p>'
    + '<p>On top of the tile, budget for thinset, grout, spacers and tools: 2 bags of thinset for the 100 sq ft example, plus grout to fill the joints and a trowel matched to your tile size. Buying one spare box for repairs adds a little now and saves a mismatched batch later.</p>'
    + '<p>What the calculator does not cover: underlayment, trim and bullnose pieces, delivery, and labour if you hire an installer. Those vary by room and region, so get a local quote for them and use this page for the tile and thinset quantities only.</p>',
  faqs: [
    { q: 'How much extra tile should I buy for waste?', a: 'Allow 10% extra for a straight lay in a rectangular room, where cuts happen only at the edges. Raise it to 15% for a diagonal layout, whose angled cuts leave triangular offcuts you usually cannot reuse. Herringbone needs 20%, because almost every edge tile is cut at an angle. Always round up to a whole box.' },
    { q: 'How many tiles do I need per square foot?', a: 'Divide one square foot by the area of one tile. A 12×12 in tile covers exactly 1 sq ft, so you need one tile per square foot before waste, or 1.1 tiles with the usual 10% allowance. A 24×24 in tile covers 4 sq ft, so you need one tile for every 4 sq ft of floor.' },
    { q: 'How many bags of thinset do I need?', a: 'One 50 lb bag of thinset covers about 50 sq ft of floor with a 1/4 in square-notch trowel, so divide your floor area by 50 and round up. A 100 sq ft floor needs 2 bags. Larger tiles need a bigger trowel notch and more mortar per square foot, so check the coverage printed on your bag before ordering.' },
    { q: 'Should I buy an extra box of tile for later repairs?', a: 'Yes — buy at least one spare box from the same batch and keep it. Tile dye lots vary between batches, so a box bought months later almost never matches the colour of your floor exactly. A spare box also covers a cracked tile without a special order. Store the spares flat, dry and out of direct sunlight.' },
  ],
  sources: [
    { text: 'Tile calculator — waste 10% straight, 15% diagonal, 20% herringbone; 50 lb thinset bag covers about 50 sq ft', url: 'https://www.hammercalculator.com/flooring/tile-calculator', note: 'Hammer Calculator — tile count, waste by layout and thinset coverage' },
    { text: 'Tile calculator — 10×10 ft floor with 12×12 tiles needs 110 tiles at 10% waste; thinset about 50 sq ft per 50 lb bag', url: 'https://www.jobsitecalcs.com/tile', note: 'Jobsite Calcs — worked tile counts by room size' },
    { text: 'How to tile a floor — layout, thinset and setting tile, step by step', url: 'https://www.thisoldhouse.com/flooring/21072548/how-to-tile-a-floor', note: 'This Old House — installation guidance behind the numbers' },
  ],
  related: [
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'fence posts need concrete too — how many posts, pickets, rails and bags' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'slabs need a different bag — 80 lb and 60 lb concrete mix by slab size' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'turn a W-2 salary into the hourly rate that actually replaces it' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list of live calculators' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcTile positionally
  // (lengthFt, spacingFt, heightFt, style, gates) — tiles per box
  // defaults to 10 — and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — 10×10, 12×12, 10% waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 12, style: 12, gates: 10 }, expected: { area: 100, tileArea: 1, tiles: 110, boxes: 11, thinsetBags: 2 } },
    { name: '12×15 kitchen, 12×12, 10% waste', input: { lengthFt: 12, spacingFt: 15, heightFt: 12, style: 12, gates: 10 }, expected: { area: 180, tileArea: 1, tiles: 198, boxes: 20, thinsetBags: 4 } },
    { name: '10×12, 24×24, 10% waste', input: { lengthFt: 10, spacingFt: 12, heightFt: 24, style: 24, gates: 10 }, expected: { area: 120, tileArea: 4, tiles: 33, boxes: 4, thinsetBags: 3 } },
    { name: '20×20, 18×18, 10% waste', input: { lengthFt: 20, spacingFt: 20, heightFt: 18, style: 18, gates: 10 }, expected: { area: 400, tileArea: 2.25, tiles: 196, boxes: 20, thinsetBags: 8 } },
    { name: '8×10, 12×24, no waste', input: { lengthFt: 8, spacingFt: 10, heightFt: 12, style: 24, gates: 0 }, expected: { area: 80, tileArea: 2, tiles: 40, boxes: 4, thinsetBags: 2 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 10, heightFt: 12, style: 12, gates: 10 }, expected: { area: 0, tiles: 0, boxes: 0, thinsetBags: 0 } },
    { name: 'coverage row 10×10, 12×12', input: { lengthFt: 10, spacingFt: 10, heightFt: 12, style: 12, gates: 10 }, expected: { area: 100, tileArea: 1, tiles: 110, boxes: 11, thinsetBags: 2 } },
    { name: 'coverage row 12×12, 12×12', input: { lengthFt: 12, spacingFt: 12, heightFt: 12, style: 12, gates: 10 }, expected: { area: 144, tileArea: 1, tiles: 159, boxes: 16, thinsetBags: 3 } },
    { name: 'coverage row 10×12, 24×24', input: { lengthFt: 10, spacingFt: 12, heightFt: 24, style: 24, gates: 10 }, expected: { area: 120, tileArea: 4, tiles: 33, boxes: 4, thinsetBags: 3 } },
    { name: 'coverage row 15×20, 18×18', input: { lengthFt: 15, spacingFt: 20, heightFt: 18, style: 18, gates: 10 }, expected: { area: 300, tileArea: 2.25, tiles: 147, boxes: 15, thinsetBags: 6 } },
    { name: 'coverage row 20×20, 12×24', input: { lengthFt: 20, spacingFt: 20, heightFt: 12, style: 24, gates: 10 }, expected: { area: 400, tileArea: 2, tiles: 220, boxes: 22, thinsetBags: 8 } },
  ],
};

export function tileCalculatorPage(opts) {
  return diyToolPage(tilePost, opts);
}
