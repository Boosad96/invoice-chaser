// Carpet Calculator — how many square yards of carpet a room needs,
// with a waste allowance, and what the carpet costs.
// Live pattern follows src/diy/driveway-sealer-calculator.js.
// Maths (hand-verified in node, see tests below):
//  areaSqFt       = length x width.
//  sqYd           = areaSqFt / 9 — one square yard is exactly 9 square feet.
//  sqYdWithWaste  = sqYd x (1 + wastePct / 100), rounded to 2 dp.
//  sqYdToBuy      = sqYdWithWaste rounded UP to a whole square yard.
//  cost           = sqYdToBuy x pricePerSqYd, rounded to 2 dp.
//  Zero or negative length or width returns all zeros. Waste defaults to
//  10% when missing and clamps to 0-30%. Price defaults to $23.22 per sq yd
//  when missing — see the price note below.
//  PRICE FIGURE (verified, not guessed): CostRule collected retailer list
//  prices on 24 August 2026 and lists STAINMASTER Daybreak III at $2.58
//  per sq ft at Lowe's. Carpet is priced per square yard, and 1 sq yd =
//  9 sq ft, so $2.58 x 9 = $23.22 per sq yd. That sits inside the verified
//  mid-range materials band of $18-$36 per sq yd (BuildRefs). This replaces
//  any round-number guess — at $25 per sq yd the worked example would cost
//  $550, at the verified $23.22 it costs $510.84.
//  WASTE FIGURE (verified): CostRule puts the allowance at 10% on a plain
//  rectangle, 15-20% where closets, angles or a bay window are in play,
//  and another 10-15% for a pattern repeat. ProBuildCalc gives the same
//  5-10% range for a plain room.
//  Check case 12 ft x 15 ft room, 10% waste, $23.22/sq yd:
//  area 180 sq ft; sqYd 180 / 9 = 20; with waste 20 x 1.10 = 22;
//  buy 22 sq yd; cost 22 x $23.22 = $510.84.

import { diyToolPage } from './template.js';

export function calcCarpet(lengthFt, widthFt, wastePct, pricePerSqYd, extra) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.length;
    widthFt = o.widthFt != null ? o.widthFt : (o.spacingFt != null ? o.spacingFt : o.width);
    wastePct = o.wastePct != null ? o.wastePct : o.heightFt;
    pricePerSqYd = o.pricePerSqYd != null ? o.pricePerSqYd : (o.style != null ? o.style : o.price);
  }
  var length = Math.max(0, Number(lengthFt) || 0);
  var width = Math.max(0, Number(widthFt) || 0);
  var waste = Number(wastePct); waste = isNaN(waste) ? 10 : Math.max(0, Math.min(30, waste));
  var price = Number(pricePerSqYd); price = (isNaN(price) || price <= 0) ? 23.22 : price;
  if (length <= 0 || width <= 0) return { areaSqFt: 0, sqYd: 0, sqYdWithWaste: 0, sqYdToBuy: 0, cost: 0 };
  var areaSqFt = Math.round(length * width * 100) / 100;
  var sqYd = Math.round(areaSqFt / 9 * 100) / 100;
  var sqYdWithWaste = Math.round(areaSqFt / 9 * (1 + waste / 100) * 100) / 100;
  var sqYdToBuy = Math.ceil(length * width / 9 * (1 + waste / 100) - 1e-9);
  var cost = Math.round(sqYdToBuy * price * 100) / 100;
  return {
    areaSqFt: areaSqFt,
    sqYd: sqYd,
    sqYdWithWaste: sqYdWithWaste,
    sqYdToBuy: sqYdToBuy,
    cost: cost,
  };
}

export const carpetCalculatorPost = {
  slug: 'carpet-calculator',
  path: '/diy/carpet-calculator',
  title: 'Carpet Calculator: Square Yards, Waste and Cost',
  h1: 'Carpet calculator: how much carpet does my room need?',
  keyword: 'carpet calculator',
  description: 'Free carpet calculator: work out how many square yards of carpet your room needs, with a waste allowance, and what the carpet will cost.',
  toolName: 'Carpet Calculator',
  featureList: 'Room area from length and width, square yards from square feet, waste allowance for cutting and seams, square yards to buy rounded up, material cost from the price per square yard, worked example and comparison table',
  crumb: 'Carpet calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 12 foot by 15 foot room covers 180 square feet, which is 20 square yards of carpet before waste. Add 10 percent for cutting and seams and you buy 22 square yards, costing about 511 dollars for the carpet alone. Enter your room length and width, your waste allowance and your price per square yard below and the calculator works out the yardage and cost the same way.',
  intro: 'A 12 foot by 15 foot room is 180 square feet, which is 20 square yards of carpet before waste — and with 10 percent added for cutting and seams you buy 22 square yards, costing $510.84 at $23.22 a square yard. That price is a real Lowe\'s list price: STAINMASTER Daybreak III at $2.58 a square foot, collected 24 August 2026, converted to square yards at 9 square feet per square yard. This calculator works the same way for any room: enter the length and width, your waste allowance and the price per square yard, and it rounds the yardage up so you never run short.',
  calcFn: calcCarpet,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Room length (ft)<br><input id="r-length" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Room width (ft)<br><input id="r-width" type="number" min="0" value="15" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Waste allowance (%)<br><input id="r-waste" type="number" min="0" max="30" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Price per square yard ($)<br><input id="r-price" type="number" min="0" value="23.22" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcCarpetUI()">Calculate my carpet</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcCarpetUI(){'
    + 'var len=rnum("r-length",12);var wid=rnum("r-width",15);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter your room length and width to calculate how much carpet you need.</p>";return;}'
    + 'var r=calcCarpet(len,wid,rnum("r-waste",10),rnum("r-price",23.22));'
    + 'var html="<h3>Your carpet</h3><p style=\\"font-size:22px\\"><b>"+r.sqYdToBuy+" square yards — $"+r.cost.toLocaleString()+"</b></p><p>Room area: <b>"+r.areaSqFt.toLocaleString()+" sq ft</b><br>Carpet before waste: <b>"+r.sqYd.toLocaleString()+" sq yd</b><br>With "+rnum("r-waste",10)+"% waste: <b>"+r.sqYdWithWaste.toLocaleString()+" sq yd</b>, rounded up to <b>"+r.sqYdToBuy+" sq yd</b><br>Material cost: <b>"+r.sqYdToBuy+" × $"+rnum("r-price",23.22)+" = $"+r.cost.toLocaleString()+"</b></p><p style=\\"font-size:14px\\">Yardage is rounded up to a whole square yard, so you buy a little extra rather than running short mid-room. That cost is carpet only — pad, labour and removal are charged separately.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcCarpetUI();',
  formulaH2: 'How do you work out how much carpet a room needs?',
  formulaHtml: '<p>Four steps, all from the size of your room and the price on the tag:</p><ul>'
    + '<li><b>Room area.</b> Length × width. A 12 foot by 15 foot room is 12 × 15 = 180 square feet. Measure the longest and widest points, and measure each room separately — never add two rooms together before converting, because each room wastes differently.</li>'
    + '<li><b>Square yards.</b> Area ÷ 9, because one square yard is exactly 9 square feet and carpet is sold by the square yard. 180 ÷ 9 = 20 square yards. The common mistake is dividing by 3, which buys nine times too much carpet — a yard is 3 feet, but a square yard is 3 feet by 3 feet.</li>'
    + '<li><b>Add waste.</b> Square yards × (1 + waste ÷ 100). 20 × 1.10 = 22 square yards at the standard 10 percent for a plain rectangular room. Waste covers cutting, seams and small mistakes; use 15 to 20 percent for L-shaped rooms, closets and bay windows, and add another 10 to 15 percent if the carpet has a pattern to match.</li>'
    + '<li><b>Round up and price it.</b> Round the yardage up to a whole square yard — carpet is cut from a roll, not sold in fractions — then multiply by the price per square yard. 22 × $23.22 = $510.84. That is the carpet alone: pad, labour, tack strip and removal are separate lines on the quote.</li></ul>'
    + '<p>Where does the $23.22 per square yard come from? CostRule collected retailer list prices on 24 August 2026 and lists STAINMASTER Daybreak III at $2.58 per square foot at Lowe\'s. Multiply by 9 square feet per square yard and you get $23.22 per square yard, which sits inside the verified mid-range materials band of $18 to $36 per square yard. Always check the price on your own carpet — a budget polyester can be under $10 a square yard and wool can pass $70.</p>',
  exampleH2: 'What does carpeting a 12 foot by 15 foot room take?',
  workedExampleHtml: '<p>A room 12 feet long and 15 feet wide, with 10 percent waste and carpet at $23.22 per square yard (STAINMASTER Daybreak III, $2.58 per square foot at Lowe\'s, collected 24 August 2026):</p><ul>'
    + '<li>Room area: 12 × 15 = <b>180 square feet</b></li>'
    + '<li>Square yards: 180 ÷ 9 = <b>20 square yards</b></li>'
    + '<li>With 10% waste: 20 × 1.10 = <b>22 square yards</b></li>'
    + '<li>Cost: 22 × $23.22 = <b>$510.84</b></li></ul>'
    + '<p>That $510.84 is the carpet alone. Pad runs about $0.46 to $1.17 per square foot, and professional installation about $1 to $3 per square foot, so the same room costs roughly $700 to $1,000 fitted. One more warning from the roll: broadloom comes 12 feet wide as standard, so a room wider than 12 feet needs a seam — and the second strip is nearly full width, which is where most of the waste really comes from.</p>',
  coverageH2: 'How much carpet do different rooms need?',
  coverageColumns: [
    { key: 'label', head: 'Room' },
    { key: 'areaSqFt', head: 'Area (sq ft)' },
    { key: 'sqYd', head: 'Sq yd' },
    { key: 'sqYdWithWaste', head: 'With waste (sq yd)' },
    { key: 'sqYdToBuy', head: 'Buy (sq yd)' },
    { key: 'cost', head: 'Cost ($)' },
  ],
  coverageRows: [
    { label: '10 ft × 12 ft bedroom, 10% waste', input: { lengthFt: 10, spacingFt: 12, heightFt: 10, style: 23.22, gates: 23.22 } },
    { label: '12 ft × 15 ft bedroom, 10% waste', input: { lengthFt: 12, spacingFt: 15, heightFt: 10, style: 23.22, gates: 23.22 } },
    { label: '12 ft × 12 ft bedroom, 10% waste', input: { lengthFt: 12, spacingFt: 12, heightFt: 10, style: 23.22, gates: 23.22 } },
    { label: '15 ft × 20 ft living room, 15% waste', input: { lengthFt: 15, spacingFt: 20, heightFt: 15, style: 23.22, gates: 23.22 } },
  ],
  coverageNote: 'All rows use $23.22 per square yard — the verified Lowe\'s price for STAINMASTER Daybreak III. The living-room row uses 15 percent waste because a bigger, less regular room wastes more on cuts and seams. Notice the rounding: the 10 by 12 room needs 14.67 square yards with waste but you buy 15, and the 12 by 12 room needs 17.6 but you buy 18 — that spare yard is your repair stock. Change any row in the calculator above for your exact room.',
  costH2: 'What does carpet cost per square yard?',
  costHtml: '<p>Carpet material runs about $4.50 to $72 per square yard by grade: budget polyester $4.50 to $18, mid-range $18 to $36, and high-end $36 to $72, with luxury wool above $72 — those bands come from BuildRefs\' 2026 retail survey. The $23.22 default in the calculator above sits in the middle of the mid-range band, because it is a real shelf price: STAINMASTER Daybreak III at $2.58 a square foot at Lowe\'s, collected 24 August 2026, times 9 square feet per square yard.</p>'
    + '<p>The carpet is only part of the bill. Pad costs about $0.46 to $1.17 per square foot, professional installation about $1 to $3 per square foot, and removal of the old carpet about $0.50 to $1.50 per square foot — all from the same CostRule survey. On the 12 by 15 room in the worked example, carpet alone is $510.84, but carpet plus pad plus installation lands near $700 to $1,000, and removal and furniture moving add more.</p>'
    + '<p>Check your local price before you buy, because carpet prices move with the store, the season and the region — and a quote per square yard can look nine times cheaper or dearer than a quote per square foot if you mix the units up. Ask whether the price includes pad and installation before you compare two quotes, and get the roll width in writing: a room just over 12 feet wide needs a second strip, and that strip is where the waste — and the real cost — hides.</p>',
  faqs: [
    { q: 'How many square yards of carpet do I need for a 12 by 12 room?', a: 'A 12 foot by 12 foot room covers 144 square feet, which is 16 square yards before waste. Add 10 percent for cutting and seams and you need 17.6 square yards, so buy 18 square yards. The extra yard covers the cuts around doorways and the seam where two strips of the 12 foot roll meet.' },
    { q: 'Why is carpet sold by the square yard instead of the square foot?', a: 'Carpet comes off the mill in rolls, usually 12 feet wide, and the trade has priced and cut it by the yard. One square yard equals 9 square feet, so a price per square yard divided by 9 gives the price per square foot. Ordering in yards matches how the roll is cut, which keeps seams and waste honest.' },
    { q: 'How much extra carpet should I order for waste?', a: 'Order 10 percent extra for a plain rectangular room, which covers cutting, seams and small mistakes. Raise it to 15 or 20 percent for L-shaped rooms, closets and bay windows, where offcuts cannot be reused. Patterned carpet needs another 10 to 15 percent on top so the pattern lines up across seams.' },
    { q: 'What does carpet cost per square yard?', a: 'Carpet material runs about 5 to 72 dollars per square yard, from budget polyester to high-end wool. A STAINMASTER style listed at Lowes for 2 dollars 58 cents a square foot works out to 23 dollars 22 cents a square yard. Pad, labor and removal are charged separately, so check whether a quote includes them.' },
  ],
  sources: [
    { text: 'Carpet installation cost (2026) — STAINMASTER Daybreak III $2.58/sq ft at Lowe\'s, collected 24 August 2026; 10% waste on a plain rectangle, 15–20% for irregular rooms, pattern repeat adds 10–15%; standard broadloom roll width 12 ft; pad $0.46–$1.17/sq ft, labour $1–$3/sq ft, removal $0.50–$1.50/sq ft', url: 'https://costrule.com/flooring/carpet-installation-cost/', note: 'CostRule — retailer list prices, waste allowances and roll width' },
    { text: 'Carpet cost per square yard — 1 sq yd = 9 sq ft; carpet materials by grade: budget $4.50–$18, mid-range $18–$36, high-end $36–$72 per sq yd', url: 'https://buildrefs.com/cost-estimators/interior-finishes/carpet-installation-cost-calculator/', note: 'BuildRefs — per-square-yard grade bands and the 9 sq ft conversion' },
    { text: 'How to estimate carpet for a room — a 12 by 15 room is 180 sq ft, 20 sq yd before waste; plain carpet 5–10% waste, multiple rooms and forced seams 10–15%, stairs 15–20%', url: 'https://www.probuildcalc.com/blog/how-to-estimate-carpet', note: 'ProBuildCalc — worked conversion and waste ranges' },
  ],
  related: [
    { title: 'Laminate flooring calculator', path: '/diy/laminate-flooring-calculator', note: 'laminate flooring for a room, in boxes and square feet — the same room-measure maths' },
    { title: 'Vinyl plank flooring calculator', path: '/diy/vinyl-plank-flooring-calculator', note: 'vinyl plank flooring for a room, in boxes and square feet' },
    { title: 'Tile calculator', path: '/diy/tile-calculator', note: 'tile for a floor or wall, in boxes with a waste allowance' },
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'paint for walls and fences, in gallons and coats' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcCarpet positionally
  // (lengthFt=length, spacingFt=width, heightFt=wastePct, style=pricePerSqYd,
  // gates=unused) and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — 12x15, 10% waste, $23.22/sq yd', input: { lengthFt: 12, spacingFt: 15, heightFt: 10, style: 23.22, gates: 23.22 }, expected: { areaSqFt: 180, sqYd: 20, sqYdWithWaste: 22, sqYdToBuy: 22, cost: 510.84 } },
    { name: 'small bedroom — 10x12, 10% waste, $23.22/sq yd', input: { lengthFt: 10, spacingFt: 12, heightFt: 10, style: 23.22, gates: 23.22 }, expected: { areaSqFt: 120, sqYd: 13.33, sqYdWithWaste: 14.67, sqYdToBuy: 15, cost: 348.3 } },
    { name: 'square bedroom — 12x12, 10% waste, $23.22/sq yd', input: { lengthFt: 12, spacingFt: 12, heightFt: 10, style: 23.22, gates: 23.22 }, expected: { areaSqFt: 144, sqYd: 16, sqYdWithWaste: 17.6, sqYdToBuy: 18, cost: 417.96 } },
    { name: 'living room — 15x20, 15% waste, $23.22/sq yd', input: { lengthFt: 15, spacingFt: 20, heightFt: 15, style: 23.22, gates: 23.22 }, expected: { areaSqFt: 300, sqYd: 33.33, sqYdWithWaste: 38.33, sqYdToBuy: 39, cost: 905.58 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 15, heightFt: 10, style: 23.22, gates: 23.22 }, expected: { areaSqFt: 0, sqYd: 0, sqYdWithWaste: 0, sqYdToBuy: 0, cost: 0 } },
    { name: 'negative width', input: { lengthFt: 12, spacingFt: -5, heightFt: 10, style: 23.22, gates: 23.22 }, expected: { areaSqFt: 0, sqYd: 0, sqYdWithWaste: 0, sqYdToBuy: 0, cost: 0 } },
    { name: 'waste defaults to 10% when missing', input: { lengthFt: 12, spacingFt: 15, style: 23.22, gates: 23.22 }, expected: { areaSqFt: 180, sqYd: 20, sqYdWithWaste: 22, sqYdToBuy: 22, cost: 510.84 } },
    { name: 'price defaults to $23.22 when missing', input: { lengthFt: 12, spacingFt: 15, heightFt: 10, gates: 23.22 }, expected: { areaSqFt: 180, sqYd: 20, sqYdWithWaste: 22, sqYdToBuy: 22, cost: 510.84 } },
    { name: 'waste clamps to 30% — 12x15, 60% waste', input: { lengthFt: 12, spacingFt: 15, heightFt: 60, style: 23.22, gates: 23.22 }, expected: { areaSqFt: 180, sqYd: 20, sqYdWithWaste: 26, sqYdToBuy: 26, cost: 603.72 } },
    { name: 'exact small room — 9x9, 10% waste, $23.22/sq yd', input: { lengthFt: 9, spacingFt: 9, heightFt: 10, style: 23.22, gates: 23.22 }, expected: { areaSqFt: 81, sqYd: 9, sqYdWithWaste: 9.9, sqYdToBuy: 10, cost: 232.2 } },
    { name: 'no waste — 10x10, 0% waste, $23.22/sq yd', input: { lengthFt: 10, spacingFt: 10, heightFt: 0, style: 23.22, gates: 23.22 }, expected: { areaSqFt: 100, sqYd: 11.11, sqYdWithWaste: 11.11, sqYdToBuy: 12, cost: 278.64 } },
  ],
};

export function carpetCalculatorPage(opts) {
  return diyToolPage(carpetCalculatorPost, opts);
}
