// Drywall Calculator — how many sheets, screws and mud for a room.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  wallArea  = 2 x (length + width) x height. A 12 x 12 ft room with 8 ft
//              walls: 2 x 24 x 8 = 384 sq ft.
//  openings  = doors x 21 + windows x 15. A standard interior door is
//              3 x 7 ft = 21 sq ft; a standard window is 3 x 5 ft = 15 sq ft.
//  area      = wallArea - openings, never below 0.
//  sheets    = ceil(area / 32) — a 4 x 8 ft sheet covers 32 sq ft. Drywall
//              is sold by the whole sheet, so a part sheet is a whole sheet.
//  screws    = sheets x 32. About 32 screws per 4 x 8 sheet on a wall:
//              16 in spacing in the field, 8 in along the edges (The Spruce).
//  compound  = ceil(area / 400) — one 5-gallon bucket of joint compound
//              covers about 400-500 sq ft for all three coats; 400 is the
//              low, conservative end of that range.
//  cost      = sheets x price per sheet, nearest dollar. Default $13/sheet:
//              a typical US 4 x 8 sheet of regular 1/2 in board is $12-15.
//  Check case 12 x 12 ft, 8 ft walls, 1 door, 2 windows, $13/sheet:
//  wall 384; openings 21 + 30 = 51; area 333; sheets ceil(333/32) = 11;
//  screws 11 x 32 = 352; compound ceil(333/400) = 1 bucket; cost $143.

import { diyToolPage } from './template.js';

export function calcDrywall(lengthFt, spacingFt, heightFt, style, gates, sheetPrice) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : (o.length != null ? o.length : o.roomLength);
    spacingFt = o.widthFt != null ? o.widthFt : (o.spacingFt != null ? o.spacingFt : (o.width != null ? o.width : o.roomWidth));
    heightFt = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : (o.height != null ? o.height : o.wallHeight));
    style = o.doors != null ? o.doors : (o.style != null ? o.style : (o.bagLb != null ? o.bagLb : o.doorCount));
    gates = o.windows != null ? o.windows : (o.gates != null ? o.gates : (o.wastePct != null ? o.wastePct : o.windowCount));
    sheetPrice = o.sheetPrice != null ? o.sheetPrice : (o.price != null ? o.price : o.pricePerSheet);
  }
  var L = Math.max(0, Number(lengthFt) || 0);
  var W = Math.max(0, Number(spacingFt) || 0);
  var H = Math.max(0, Number(heightFt) || 0);
  var doors = Math.max(0, Math.floor(Number(style) || 0));
  var windows = Math.max(0, Math.floor(Number(gates) || 0));
  var pr = Number(sheetPrice); pr = isNaN(pr) ? 13 : Math.max(0, pr);
  if (L <= 0 || W <= 0 || H <= 0) return { wallArea: 0, openings: 0, area: 0, sheets: 0, screws: 0, compoundBuckets: 0, cost: 0 };
  var wallArea = 2 * (L + W) * H;
  var openings = doors * 21 + windows * 15;
  var area = Math.max(0, wallArea - openings);
  if (area <= 0) return { wallArea: wallArea, openings: openings, area: 0, sheets: 0, screws: 0, compoundBuckets: 0, cost: 0 };
  var sheets = Math.ceil(area / 32 - 1e-9);
  var screws = sheets * 32;
  var compoundBuckets = Math.ceil(area / 400 - 1e-9);
  var cost = Math.round(sheets * pr);
  return { wallArea: wallArea, openings: openings, area: area, sheets: sheets, screws: screws, compoundBuckets: compoundBuckets, cost: cost };
}

export const drywallPost = {
  slug: 'drywall-calculator',
  path: '/diy/drywall-calculator',
  title: 'Free Drywall Calculator: Sheets, Screws & Mud',
  h1: 'Drywall calculator: how many sheets, screws and mud do I need?',
  keyword: 'drywall calculator',
  description: 'Free drywall calculator: find how many 4×8 sheets, screws and buckets of joint compound your room needs, plus the board cost before you buy.',
  toolName: 'Drywall Calculator',
  featureList: 'Drywall sheets from wall area minus doors and windows, screws at 32 per 4x8 sheet, joint compound buckets at 400 sq ft per 5-gallon bucket, sheet cost',
  crumb: 'Drywall calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 12 by 12 foot room with 8 foot walls, one door and two windows needs 11 sheets of drywall, 352 screws and 1 bucket of joint compound. At $13 a sheet the board costs $143. Enter your room size below for your exact numbers.',
  intro: 'A 4 by 8 foot sheet of drywall covers 32 square feet, so the whole job starts with how many square feet of wall you have. Measure the room, subtract the doors and windows, divide by 32 and round up — a 12 by 12 foot room with 8 foot walls needs 11 sheets, 352 screws and 1 bucket of joint compound, and the board alone costs $143 at $13 a sheet. This calculator does the same maths for any room.',
  calcFn: calcDrywall,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Room length (ft)<br><input id="d-length" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Room width (ft)<br><input id="d-width" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Wall height (ft)<br><input id="d-height" type="number" min="0" value="8" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Doors<br><input id="d-doors" type="number" min="0" value="1" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Windows<br><input id="d-windows" type="number" min="0" value="2" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Price per sheet ($)<br><input id="d-price" type="number" min="0" value="13" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcDrywallUI()">Calculate my drywall</button></p>',
  glueScript: 'function dnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcDrywallUI(){'
    + 'var L=dnum("d-length",12);var res=document.getElementById("diy-results");'
    + 'if(!L||L<=0||!dnum("d-width",12)||dnum("d-width",12)<=0||!dnum("d-height",8)||dnum("d-height",8)<=0){res.innerHTML="<p>Enter your room length, width and wall height to calculate your drywall.</p>";return;}'
    + 'var r=calcDrywall(L,dnum("d-width",12),dnum("d-height",8),dnum("d-doors",1),dnum("d-windows",2),dnum("d-price",13));'
    + 'var html="<h3>Your drywall</h3><p style=\\"font-size:22px\\"><b>Buy "+r.sheets+" sheet"+(r.sheets===1?"":"s")+" — $"+r.cost.toLocaleString()+"</b></p><p>Wall area: <b>"+r.wallArea.toLocaleString()+" sq ft</b><br>Minus doors and windows: <b>"+r.openings.toLocaleString()+" sq ft</b><br>Area to cover: <b>"+r.area.toLocaleString()+" sq ft</b><br>Screws: <b>"+r.screws.toLocaleString()+"</b> (32 per sheet)<br>Joint compound: <b>"+r.compoundBuckets+" 5-gallon bucket"+(r.compoundBuckets===1?"":"s")+"</b></p><p style=\\"font-size:14px\\">That covers the walls only — the ceiling is a separate surface, and it needs more screws per sheet than a wall. Add one or two spare sheets for cuts and mistakes.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcDrywallUI();',
  formulaH2: 'How do you work out how many drywall sheets, screws and mud a room needs?',
  formulaHtml: '<p>Six pieces of arithmetic, all from the room itself:</p><ul>'
    + '<li><b>Wall area.</b> The perimeter of the room times the wall height: 2 × (length + width) × height. A 12 × 12 ft room with 8 ft walls is 2 × 24 × 8 = 384 sq ft of wall.</li>'
    + '<li><b>Openings.</b> Subtract what you will not cover: 21 sq ft per door (a standard 3 × 7 ft door) and 15 sq ft per window (a standard 3 × 5 ft window). One door and two windows is 21 + 30 = 51 sq ft.</li>'
    + '<li><b>Area to cover.</b> Wall area minus openings: 384 − 51 = 333 sq ft. If the openings ever add up to more than the wall, the area is zero, not negative.</li>'
    + '<li><b>Sheets.</b> Area ÷ 32 sq ft per 4 × 8 sheet, rounded up — drywall is sold by the whole sheet. 333 ÷ 32 = 10.4, so buy 11 sheets.</li>'
    + '<li><b>Screws.</b> Sheets × 32. A 4 × 8 sheet on a wall takes about 32 screws at the standard pattern — 16 in apart in the field, 8 in along the edges — so 11 sheets need 352 screws. Ceilings need more, roughly 36–40 per sheet, because the field spacing tightens to 12 in.</li>'
    + '<li><b>Joint compound and cost.</b> Area ÷ 400 sq ft per 5-gallon bucket, rounded up: 333 ÷ 400 is under one bucket, so buy 1. Cost is sheets × price per sheet: 11 × $13 = $143 for the board alone.</li></ul>'
    + '<p>The 400 sq ft per bucket figure is the low, conservative end of the 400–500 sq ft a 5-gallon bucket typically covers for all three coats combined — tape coat, fill coat and finish coat. If your finish is a smooth Level 5 skim coat, budget more; if you are only patching seams, you will use less.</p>',
  exampleH2: 'How many sheets of drywall does a 12 by 12 foot room need?',
  workedExampleHtml: '<p>A 12 × 12 ft room, 8 ft walls, 1 door, 2 windows, $13 per sheet:</p><ul>'
    + '<li>Wall area: 2 × (12 + 12) × 8 = <b>384 sq ft</b></li>'
    + '<li>Openings: 1 × 21 + 2 × 15 = <b>51 sq ft</b></li>'
    + '<li>Area to cover: 384 − 51 = <b>333 sq ft</b></li>'
    + '<li>Sheets: 333 ÷ 32 = 10.4, round up to <b>11 sheets</b></li>'
    + '<li>Screws: 11 × 32 = <b>352 screws</b></li>'
    + '<li>Joint compound: 333 ÷ 400 = 0.83, round up to <b>1 five-gallon bucket</b></li>'
    + '<li>Cost: 11 × $13 = <b>$143</b> for the board</li></ul>'
    + '<p>The 11th sheet is mostly spare — you need 10.4 sheets of coverage, so about half of that last sheet is offcuts. Keep those offcuts: they are exactly what you reach for when a corner cracks or a later repair needs a patch of the same board.</p>',
  coverageH2: 'How many sheets of drywall do different room sizes need?',
  coverageColumns: [
    { key: 'label', head: 'Room' },
    { key: 'wallArea', head: 'Wall area (sq ft)' },
    { key: 'area', head: 'Area to cover (sq ft)' },
    { key: 'sheets', head: 'Sheets (4×8)' },
    { key: 'screws', head: 'Screws' },
    { key: 'compoundBuckets', head: 'Mud buckets (5 gal)' },
    { key: 'cost', head: 'Board cost' },
  ],
  coverageRows: [
    { label: '10 × 10 ft small bedroom', input: { lengthFt: 10, spacingFt: 10, heightFt: 8, style: 1, gates: 2 } },
    { label: '12 × 12 ft bedroom', input: { lengthFt: 12, spacingFt: 12, heightFt: 8, style: 1, gates: 2 } },
    { label: '12 × 15 ft bedroom', input: { lengthFt: 12, spacingFt: 15, heightFt: 8, style: 1, gates: 2 } },
    { label: '15 × 20 ft living room', input: { lengthFt: 15, spacingFt: 20, heightFt: 8, style: 1, gates: 2 } },
    { label: '20 × 20 ft great room', input: { lengthFt: 20, spacingFt: 20, heightFt: 8, style: 1, gates: 2 } },
  ],
  coverageNote: 'All rows: 8 ft walls, 1 door, 2 windows, $13 per sheet. Change any of them in the calculator above for your exact room. The ceiling is not included — a 12 × 12 ft ceiling adds 144 sq ft, about 5 more sheets.',
  costH2: 'How much does it cost to drywall a room?',
  costHtml: '<p>The board is the biggest single material line, and it is easy to price: a 12 × 12 ft bedroom is $143 of board at $13 a sheet, and even a 20 × 20 ft great room is $247. A standard 4 × 8 sheet of regular 1/2 in board typically runs $12–$15, so type $12 or $15 into the calculator if your store charges the ends of that range instead of the $13 default.</p>'
    + '<p>What the calculator does not price is everything around the board. Screws come by the box — a 12 × 12 ft room needs 352 of them, roughly two 1 lb boxes — plus a 5-gallon bucket of joint compound, paper tape for the seams, and primer before paint. Budget those as a second line on top of the board figure rather than folding them into the per-sheet price.</p>'
    + '<p>Hiring the work out costs far more than the materials. Installed drywall typically runs $1.50–$3.50 per square foot of surface, board and labour together, which puts a 333 sq ft room at roughly $500–$1,166 hung, taped and finished. That is the number to compare against a contractor quote — and the reason a DIY hang saves real money if you have the time.</p>',
  faqs: [
    { q: 'How many sheets of drywall do I need for a 12 by 12 foot room?', a: 'A 12 by 12 foot room with 8 foot walls has 384 square feet of wall. Subtract one door and two windows, 51 square feet of openings, to get 333 square feet to cover. Divide by 32 square feet per 4 by 8 sheet and round up to 11 sheets. That is $143 at $13 a sheet.' },
    { q: 'How many drywall screws do I need per sheet?', a: 'Plan on 32 screws per 4 by 8 sheet, about one screw per square foot of board. That comes from the standard pattern on 16 inch framing: screws every 16 inches in the field and every 8 inches along the edges. A 12 by 12 foot room needing 11 sheets therefore takes 352 screws, roughly two 1 pound boxes.' },
    { q: 'How much joint compound do I need for a room?', a: 'Budget one 5 gallon bucket of joint compound per 400 square feet of wall, which covers the tape coat plus the fill and finish coats. A 12 by 12 foot room has 333 square feet of wall after openings, so one bucket is enough. A 20 by 20 foot great room at 589 square feet takes two buckets.' },
    { q: 'Should I add extra drywall for waste and cuts?', a: 'Yes, buy one or two spare sheets beyond the calculator figure, especially on your first job. Openings, corners and outlets all force cuts, and a miscut sheet cannot be patched back together. Spare sheets also cover a cracked corner later, and leftover board keeps for the next repair. Store spares flat and dry.' },
    { q: 'What size drywall sheet should I buy?', a: 'A 4 by 8 foot sheet is the standard for most rooms: it covers 32 square feet and one person can carry it. Longer 4 by 12 foot sheets cover 48 square feet with fewer joints, but they are heavy and need two people and a truck. For ceilings, check your joist spacing, since wide spacing may need thicker board.' },
  ],
  sources: [
    { text: 'Drywall screw spacing guide — about 32 screws per 4×8 sheet on a wall, 16 in field spacing, 8 in edge spacing', url: 'https://www.thespruce.com/drywall-screw-spacing-guide-4125925', note: 'The Spruce — screw count and spacing behind the 32-per-sheet figure' },
    { text: 'Drywall mud calculator — one gallon of joint compound per 100 sq ft; a 5-gallon bucket covers about 400–500 sq ft', url: 'https://aggressivepanhandler.com/2026/01/10/drywall-mud-calculator-estimate-materials-for-any-room-size-2/', note: 'Aggressive Panhandler — compound coverage behind the 400 sq ft per bucket figure' },
    { text: '1/2 inch drywall cost — regular 4×8 sheet $12–$15 at Home Depot and Lowe’s in 2026', url: 'https://drywallinstallationcost.com/half-inch-drywall-cost/', note: 'Drywall Installation Cost — sheet pricing behind the $13 default' },
  ],
  related: [
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'how many gallons of paint those new walls need once the mud dries' },
    { title: 'Tile calculator', path: '/diy/tile-calculator', note: 'how many tiles, boxes and thinset bags for the floor of the same room' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'how many posts, pickets, rails and bags of concrete for a fence' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'how many bags of concrete mix for a slab under the room' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcDrywall positionally
  // (lengthFt, spacingFt, heightFt, style, gates) with the $13 default
  // sheet price, and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — 12x12, 8ft, 1 door, 2 windows', input: { lengthFt: 12, spacingFt: 12, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 384, openings: 51, area: 333, sheets: 11, screws: 352, compoundBuckets: 1, cost: 143 } },
    { name: '10x10 small bedroom', input: { lengthFt: 10, spacingFt: 10, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 320, openings: 51, area: 269, sheets: 9, screws: 288, compoundBuckets: 1, cost: 117 } },
    { name: '12x15 bedroom', input: { lengthFt: 12, spacingFt: 15, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 432, openings: 51, area: 381, sheets: 12, screws: 384, compoundBuckets: 1, cost: 156 } },
    { name: '15x20 living room', input: { lengthFt: 15, spacingFt: 20, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 560, openings: 51, area: 509, sheets: 16, screws: 512, compoundBuckets: 2, cost: 208 } },
    { name: '20x20 great room', input: { lengthFt: 20, spacingFt: 20, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 640, openings: 51, area: 589, sheets: 19, screws: 608, compoundBuckets: 2, cost: 247 } },
    { name: '12x12 with 9 ft walls', input: { lengthFt: 12, spacingFt: 12, heightFt: 9, style: 1, gates: 2 }, expected: { wallArea: 432, openings: 51, area: 381, sheets: 12, screws: 384, compoundBuckets: 1, cost: 156 } },
    { name: '12x12 no doors or windows', input: { lengthFt: 12, spacingFt: 12, heightFt: 8, style: 0, gates: 0 }, expected: { wallArea: 384, openings: 0, area: 384, sheets: 12, screws: 384, compoundBuckets: 1, cost: 156 } },
    { name: '12x12 with 3 doors and 4 windows', input: { lengthFt: 12, spacingFt: 12, heightFt: 8, style: 3, gates: 4 }, expected: { wallArea: 384, openings: 123, area: 261, sheets: 9, screws: 288, compoundBuckets: 1, cost: 117 } },
    { name: 'zero room', input: { lengthFt: 0, spacingFt: 12, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 0, openings: 0, area: 0, sheets: 0, screws: 0, compoundBuckets: 0, cost: 0 } },
    { name: 'negative length', input: { lengthFt: -5, spacingFt: 12, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 0, openings: 0, area: 0, sheets: 0, screws: 0, compoundBuckets: 0, cost: 0 } },
    { name: 'tiny room — openings bigger than the wall', input: { lengthFt: 1, spacingFt: 1, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 32, openings: 51, area: 0, sheets: 0, screws: 0, compoundBuckets: 0, cost: 0 } },
  ],
};

export function drywallCalculatorPage(opts) {
  return diyToolPage(drywallPost, opts);
}
