// Paint Calculator — how many gallons of paint for a room. Live 2026-11-17.
// Built for the 2-day traffic challenge, following the DIY template pattern.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  wallArea  = 2 x (length + width) x height. A 12 x 12 ft room with 8 ft
//              walls: 2 x 24 x 8 = 384 sq ft.
//  openings  = doors x 21 + windows x 15. A standard interior door is
//              3 x 7 ft = 21 sq ft; a standard window is 3 x 5 ft = 15 sq ft.
//  paintable = wallArea - openings, never below 0.
//  exact     = paintable x coats / coverage per gallon (2 dp). Default
//              coverage is 350 sq ft/gal — the low end of the 350-400 sq ft
//              a gallon of interior paint typically covers on smooth,
//              previously painted drywall. Default coats is 2.
//  buy       = ceil(unrounded gallons) — paint is sold by the whole gallon.
//  cost      = buy x price per gallon, nearest dollar. Default $35/gal.
//  Check case 12 x 12 ft, 8 ft walls, 1 door, 2 windows, 2 coats,
//  350 sq ft/gal, $35/gal: wall 384; openings 21 + 30 = 51;
//  paintable 333; exact 333 x 2 / 350 = 1.90 gal; buy 2 gal; cost $70.

import { diyToolPage } from './template.js';

export function calcPaint(lengthFt, spacingFt, heightFt, style, gates, coats, coverage, price) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : (o.length != null ? o.length : o.roomLength);
    spacingFt = o.widthFt != null ? o.widthFt : (o.spacingFt != null ? o.spacingFt : (o.width != null ? o.width : o.roomWidth));
    heightFt = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : (o.height != null ? o.height : o.wallHeight));
    style = o.doors != null ? o.doors : (o.style != null ? o.style : (o.bagLb != null ? o.bagLb : o.doorCount));
    gates = o.windows != null ? o.windows : (o.gates != null ? o.gates : (o.wastePct != null ? o.wastePct : o.windowCount));
    coats = o.coats;
    coverage = o.coverage != null ? o.coverage : o.coveragePerGallon;
    price = o.price != null ? o.price : o.pricePerGallon;
  }
  var L = Math.max(0, Number(lengthFt) || 0);
  var W = Math.max(0, Number(spacingFt) || 0);
  var H = Math.max(0, Number(heightFt) || 0);
  var doors = Math.max(0, Math.floor(Number(style) || 0));
  var windows = Math.max(0, Math.floor(Number(gates) || 0));
  var ct = Number(coats); ct = isNaN(ct) ? 2 : Math.min(10, Math.max(0, ct));
  var cov = Number(coverage); cov = isNaN(cov) || cov <= 0 ? 350 : cov;
  var pr = Number(price); pr = isNaN(pr) ? 35 : Math.max(0, pr);
  if (L <= 0 || W <= 0 || H <= 0) return { wallArea: 0, openings: 0, paintable: 0, exact: 0, buy: 0, cost: 0 };
  var wallArea = 2 * (L + W) * H;
  var openings = doors * 21 + windows * 15;
  var paintable = Math.max(0, wallArea - openings);
  if (paintable <= 0 || ct <= 0) return { wallArea: wallArea, openings: openings, paintable: paintable, exact: 0, buy: 0, cost: 0 };
  var exact = Math.round(paintable * ct / cov * 100) / 100;
  var buy = Math.ceil(paintable * ct / cov - 1e-10);
  var cost = Math.round(buy * pr);
  return { wallArea: wallArea, openings: openings, paintable: paintable, exact: exact, buy: buy, cost: cost };
}

export const paintPost = {
  slug: 'paint-calculator',
  path: '/diy/paint-calculator',
  title: 'Free Paint Calculator: How Many Gallons Per Room?',
  h1: 'Paint calculator: how many gallons do I need for this room?',
  keyword: 'paint calculator',
  description: 'Free paint calculator: find how many gallons of paint a room needs from its size, doors, windows and coats — plus the cost before you buy.',
  toolName: 'Paint Calculator',
  featureList: 'Gallons of paint from room size, doors and windows deducted, coats and coverage per gallon, whole-gallon buy quantity, paint cost',
  crumb: 'Paint calculator',
  quickAnswer: 'A 12 by 12 foot room with 8 foot walls, one door and two windows needs just under 2 gallons of paint for two coats at 350 square feet per gallon, so buy 2 gallons. At $35 a gallon that costs $70. Enter your room below for your exact number.',
  intro: 'A gallon of paint covers about 350 square feet per coat on smooth walls, so the question is really how many square feet of wall you have. Measure the room, subtract the doors and windows you will not paint, multiply by coats and divide by the coverage on the can. A 12 by 12 foot room with 8 foot walls needs 2 gallons for two coats — $70 at $35 a gallon — and this calculator does the same maths for any room.',
  calcFn: calcPaint,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Room length (ft)<br><input id="p-length" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Room width (ft)<br><input id="p-width" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Wall height (ft)<br><input id="p-height" type="number" min="0" value="8" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Doors<br><input id="p-doors" type="number" min="0" value="1" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Windows<br><input id="p-windows" type="number" min="0" value="2" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Coats<br><input id="p-coats" type="number" min="0" max="10" value="2" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Coverage per gallon (sq ft)<br><input id="p-coverage" type="number" min="1" value="350" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Price per gallon ($)<br><input id="p-price" type="number" min="0" value="35" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcPaintUI()">Calculate my paint</button></p>',
  glueScript: 'function pnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcPaintUI(){'
    + 'var L=pnum("p-length",12);var res=document.getElementById("diy-results");'
    + 'if(!L||L<=0||!pnum("p-width",12)||pnum("p-width",12)<=0||!pnum("p-height",8)||pnum("p-height",8)<=0){res.innerHTML="<p>Enter your room length, width and wall height to calculate your paint.</p>";return;}'
    + 'var r=calcPaint(L,pnum("p-width",12),pnum("p-height",8),pnum("p-doors",1),pnum("p-windows",2),pnum("p-coats",2),pnum("p-coverage",350),pnum("p-price",35));'
    + 'var html="<h3>Your paint</h3><p style=\\"font-size:22px\\"><b>Buy "+r.buy+" gallon"+(r.buy===1?"":"s")+" — $"+r.cost.toLocaleString()+"</b></p><p>Exact amount needed: <b>"+r.exact.toFixed(2)+" gallons</b><br>Wall area: <b>"+r.wallArea.toLocaleString()+" sq ft</b><br>Minus doors and windows: <b>"+r.openings.toLocaleString()+" sq ft</b><br>Paintable area: <b>"+r.paintable.toLocaleString()+" sq ft</b></p><p style=\\"font-size:14px\\">Paint is sold by the whole gallon, so the buy figure rounds the exact amount up. That covers the walls only — the ceiling is a separate surface; a 12 by 12 ft ceiling adds 144 sq ft, about 1 more gallon for two coats.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcPaintUI();',
  formulaH2: 'How do you work out how many gallons of paint a room needs?',
  formulaHtml: '<p>Four pieces of arithmetic, all from the room itself:</p><ul>'
    + '<li><b>Wall area.</b> The perimeter of the room times the wall height: 2 × (length + width) × height. A 12 × 12 ft room with 8 ft walls is 2 × 24 × 8 = 384 sq ft of wall.</li>'
    + '<li><b>Openings.</b> Subtract what you will not paint: 21 sq ft per door (a standard 3 × 7 ft door) and 15 sq ft per window (a standard 3 × 5 ft window). One door and two windows is 21 + 30 = 51 sq ft.</li>'
    + '<li><b>Paintable area.</b> Wall area minus openings: 384 − 51 = 333 sq ft. If the openings ever add up to more than the wall, the paintable area is zero, not negative.</li>'
    + '<li><b>Gallons and cost.</b> Paintable area × coats ÷ coverage per gallon, then round up to whole gallons — paint is sold by the gallon, not the tenth. 333 × 2 ÷ 350 = 1.90 gallons, so buy 2 gallons; at $35 a gallon that is $70.</li></ul>'
    + '<p>The 350 sq ft per gallon default is the low end of the 350–400 sq ft a gallon of interior paint typically covers on smooth, previously painted drywall. Textured walls, bare drywall and spraying all use more paint, so read the coverage printed on your can and type it in if it differs.</p>',
  exampleH2: 'How many gallons of paint does a 12 by 12 foot room need?',
  workedExampleHtml: '<p>A 12 × 12 ft room, 8 ft walls, 1 door, 2 windows, 2 coats, 350 sq ft per gallon, $35 per gallon:</p><ul>'
    + '<li>Wall area: 2 × (12 + 12) × 8 = <b>384 sq ft</b></li>'
    + '<li>Openings: 1 × 21 + 2 × 15 = <b>51 sq ft</b></li>'
    + '<li>Paintable area: 384 − 51 = <b>333 sq ft</b></li>'
    + '<li>Exact gallons: 333 × 2 ÷ 350 = <b>1.90 gallons</b></li>'
    + '<li>Buy: round 1.90 up to <b>2 gallons</b></li>'
    + '<li>Cost: 2 × $35 = <b>$70</b></li></ul>'
    + '<p>The second gallon is mostly spare — you use 1.90 gallons and keep about a tenth of a gallon for touch-ups. That is the honest reason to round up rather than down: a shortfall means a second trip to the store and a visible difference between batches.</p>',
  coverageH2: 'How many gallons of paint do different room sizes need?',
  coverageColumns: [
    { key: 'label', head: 'Room' },
    { key: 'wallArea', head: 'Wall area (sq ft)' },
    { key: 'paintable', head: 'Paintable (sq ft)' },
    { key: 'exact', head: 'Exact gallons' },
    { key: 'buy', head: 'Buy (gallons)' },
    { key: 'cost', head: 'Cost' },
  ],
  coverageRows: [
    { label: '10 × 10 ft bedroom', input: { lengthFt: 10, spacingFt: 10, heightFt: 8, style: 1, gates: 2 } },
    { label: '12 × 12 ft bedroom', input: { lengthFt: 12, spacingFt: 12, heightFt: 8, style: 1, gates: 2 } },
    { label: '12 × 15 ft bedroom', input: { lengthFt: 12, spacingFt: 15, heightFt: 8, style: 1, gates: 2 } },
    { label: '15 × 20 ft living room', input: { lengthFt: 15, spacingFt: 20, heightFt: 8, style: 1, gates: 2 } },
    { label: '20 × 20 ft great room', input: { lengthFt: 20, spacingFt: 20, heightFt: 8, style: 1, gates: 2 } },
  ],
  coverageNote: 'All rows: 8 ft walls, 1 door, 2 windows, 2 coats, 350 sq ft per gallon, $35 per gallon. Change any of them in the calculator above for your exact room.',
  costH2: 'How much does it cost to paint a room?',
  costHtml: '<p>The paint itself is the smallest part of the bill for most rooms: a 12 × 12 ft bedroom is $70 of paint at $35 a gallon, and even a 20 × 20 ft great room is $140. What the calculator does not count is everything around the paint — the ceiling, primer, brushes, rollers, tape and drop cloths.</p>'
    + '<p>The ceiling is the biggest extra. A 12 × 12 ft ceiling is 144 sq ft, which takes about 0.82 gallons for two coats at 350 sq ft per gallon, so buy 1 more gallon. Ceiling paint is usually flat white and cheaper than wall paint, so price it on its own line rather than folding it into the wall figure.</p>'
    + '<p>Bare drywall needs primer first, and primer covers less — about 300 sq ft per gallon — so a room that needs primer needs roughly one extra gallon on top of the paint. Add a quart for trim and touch-ups if you are painting the baseboards the same trip, and keep the leftover paint labelled with the room and colour for repairs later.</p>',
  faqs: [
    { q: 'How many gallons of paint do I need for a 12 by 12 foot room?', a: 'A 12 by 12 foot room with 8 foot walls has 384 square feet of wall. Subtract one door (21 square feet) and two windows (15 each) to get 333 square feet to paint. Two coats at 350 square feet per gallon is 1.90 gallons, so buy 2 gallons. At $35 a gallon, that is $70 of paint.' },
    { q: 'Should I subtract doors and windows when measuring for paint?', a: 'Yes — a door or window is surface you will not paint, so counting it buys paint you never use. This calculator deducts 21 square feet per door, the size of a standard 3 by 7 foot door, and 15 per window, a standard 3 by 5 foot window. Measure oversized openings and adjust by hand.' },
    { q: 'How many coats of paint should I plan for?', a: 'Two coats is the standard for interior walls: the first coat covers, the second evens out the colour and builds a durable film. One coat can work when repainting the same colour, and a drastic colour change may need three. This calculator defaults to two coats, so change it only if your job is one of those exceptions.' },
    { q: 'Do I need extra paint for the ceiling?', a: 'Yes, if you are painting it — the ceiling is a separate surface the wall maths does not cover. A 12 by 12 foot ceiling is 144 square feet, which takes about 0.82 gallons for two coats at 350 square feet per gallon, so buy 1 gallon. Ceiling paint is flat white and usually cheaper than wall paint.' },
  ],
  sources: [
    { text: 'Paint coverage calculator — the interior paint formula: doors × 21 sq ft, windows × 15 sq ft, 350 sq ft per gallon, 2 coats', url: 'https://facadecolorizer.com/us/blog/interior-paint-coverage-calculator-guide-2026', note: 'Facade Colorizer — formula and coverage rates by brand' },
    { text: 'Wall area calculator — net wall area from perimeter × height minus doors (21 sq ft) and windows (15 sq ft)', url: 'https://homemathlab.com/calculators/wall-area-calculator', note: 'HomeMathLab — door and window deductions' },
    { text: 'How to measure a room for painting — subtract doors and windows, divide by 350–400 sq ft per gallon', url: 'https://paintpricing.com/how-to-measure-a-room-for-painting/', note: 'Paint Pricing — measuring guide' },
  ],
  related: [
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'what hourly rate to charge for the painting job itself' },
    { title: 'Freelancer tax set-aside calculator', path: '/diy/tax-set-aside-calculator', note: 'what percentage of every payment to set aside for income tax' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'how many posts, pickets, rails and bags of concrete for a fence' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcPaint positionally
  // (lengthFt, spacingFt, heightFt, style, gates) with coats 2,
  // coverage 350 and price $35 as defaults, and fails the deploy if any
  // listed value differs.
  tests: [
    { name: 'worked example — 12x12, 8ft, 1 door, 2 windows', input: { lengthFt: 12, spacingFt: 12, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 384, openings: 51, paintable: 333, exact: 1.9, buy: 2, cost: 70 } },
    { name: '10x10 bedroom', input: { lengthFt: 10, spacingFt: 10, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 320, openings: 51, paintable: 269, exact: 1.54, buy: 2, cost: 70 } },
    { name: '12x12 with 9 ft walls', input: { lengthFt: 12, spacingFt: 12, heightFt: 9, style: 1, gates: 2 }, expected: { wallArea: 432, openings: 51, paintable: 381, exact: 2.18, buy: 3, cost: 105 } },
    { name: '12x12 no doors or windows', input: { lengthFt: 12, spacingFt: 12, heightFt: 8, style: 0, gates: 0 }, expected: { wallArea: 384, openings: 0, paintable: 384, exact: 2.19, buy: 3, cost: 105 } },
    { name: '20x20 great room', input: { lengthFt: 20, spacingFt: 20, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 640, openings: 51, paintable: 589, exact: 3.37, buy: 4, cost: 140 } },
    { name: 'zero room', input: { lengthFt: 0, spacingFt: 12, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 0, openings: 0, paintable: 0, exact: 0, buy: 0, cost: 0 } },
    { name: 'tiny room — openings bigger than the wall', input: { lengthFt: 1, spacingFt: 1, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 32, openings: 51, paintable: 0, exact: 0, buy: 0, cost: 0 } },
  ],
};

export function paintCalculatorPage(opts) {
  return diyToolPage(paintPost, opts);
}
