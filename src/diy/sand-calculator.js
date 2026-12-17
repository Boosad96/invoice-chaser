// Sand Calculator — how much sand a project needs, in cubic yards, tons
// and 50 lb bags, with a waste allowance.
// Live pattern follows src/diy/carpet-calculator.js.
// Maths (hand-verified in node, see tests below):
//  areaSqFt     = length x width.
//  cuFt         = areaSqFt x depthIn / 12 (depth in inches -> feet).
//  cuFtWithWaste = cuFt x (1 + wastePct / 100), rounded to 2 dp.
//  cuYd         = cuFt / 27 — one cubic yard is exactly 27 cubic feet.
//  cuYdWithWaste = cuFtWithWaste / 27, rounded to 2 dp.
//  tons         = cuYdWithWaste x 1.35 — one cubic yard of dry, loose
//                 sand weighs about 1.35 tons (2,700 lb), see the density
//                 note below. Rounded to 2 dp.
//  bags         = ceil(cuFtWithWaste / (bagLb / 100)) — a bag holds
//                 bagLb / 100 cubic feet at the planning density of
//                 100 lb per cubic foot, so a 50 lb bag holds 0.5 cu ft
//                 and one cubic yard takes 54 of them. Epsilon guard so
//                 a mathematically exact count never rounds up on
//                 floating-point noise.
//  Zero or negative length or width returns all zeros. Depth defaults to
//  2 in when missing or invalid. Bag weight defaults to 50 lb when
//  missing or invalid. Waste defaults to 10% when missing and clamps
//  to 0-30%.
//  DENSITY FIGURE (verified, not guessed): dry, loose sand is about
//  1.35 tons per cubic yard (2,700 lb, about 100 lb per cubic foot).
//  MeasuringExpert puts dry loose sand at 1.21-1.35 tons per yard and
//  wet saturated sand at 1.60-1.77; Civil-Jungle gives the same pair as
//  1.35 dry and 1.62 wet; Engineering ToolBox lists dry sand at 97 lb
//  per cubic foot (1.31 tons per yard) and wet at 119 lb (1.61 tons).
//  The calculator uses the dry figure of 1.35 and says so on the page —
//  a load that has been rained on weighs closer to 1.6 tons per yard.
//  BAG FIGURE (verified): a standard 50 lb bag of sand holds about
//  0.5 cubic feet, so one cubic yard (27 cubic feet) takes 54 bags.
//  CalcMyProject, BrightCalculator, RemodelCalculators and
//  HomeMaterialCalc all give 54 bags per cubic yard and 0.5 cu ft
//  per 50 lb bag.
//  WASTE FIGURE: 10% is the usual allowance for settling, spilling and
//  uneven ground — the same allowance the mulch calculator uses.
//  Check case 10 ft x 10 ft sandbox, 6 in deep, 10% waste, 50 lb bags:
//  area 100 sq ft; cuFt 100 x 6/12 = 50; with waste 50 x 1.10 = 55;
//  cuYd 50 / 27 = 1.85; with waste 55 / 27 = 2.04; tons 2.04 x 1.35
//  = 2.75; bags 55 / 0.5 = 110.

import { diyToolPage } from './template.js';

export function calcSand(lengthFt, widthFt, depthIn, bagLb, wastePct, extra) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.length;
    widthFt = o.widthFt != null ? o.widthFt : (o.spacingFt != null ? o.spacingFt : o.width);
    depthIn = o.depthIn != null ? o.depthIn : (o.thicknessIn != null ? o.thicknessIn : o.heightFt);
    bagLb = o.bagLb != null ? o.bagLb : o.style;
    wastePct = o.wastePct != null ? o.wastePct : o.gates;
  }
  var length = Math.max(0, Number(lengthFt) || 0);
  var width = Math.max(0, Number(widthFt) || 0);
  var depth = Number(depthIn); depth = (isNaN(depth) || depth <= 0) ? 2 : depth;
  var bag = Number(bagLb); bag = (isNaN(bag) || bag <= 0) ? 50 : bag;
  var waste = Number(wastePct); waste = isNaN(waste) ? 10 : Math.max(0, Math.min(30, waste));
  if (length <= 0 || width <= 0) return { areaSqFt: 0, cuFt: 0, cuFtWithWaste: 0, cuYd: 0, cuYdWithWaste: 0, tons: 0, bags: 0 };
  var areaSqFt = Math.round(length * width * 100) / 100;
  var cuFt = Math.round(areaSqFt * depth / 12 * 100) / 100;
  var cuFtWithWaste = Math.round(length * width * depth / 12 * (1 + waste / 100) * 100) / 100;
  var cuYd = Math.round(cuFt / 27 * 100) / 100;
  var cuYdWithWaste = Math.round(cuFtWithWaste / 27 * 100) / 100;
  var tons = Math.round(cuYdWithWaste * 1.35 * 100) / 100;
  var bags = Math.ceil(length * width * depth / 12 * (1 + waste / 100) / (bag / 100) - 1e-9);
  return {
    areaSqFt: areaSqFt,
    cuFt: cuFt,
    cuFtWithWaste: cuFtWithWaste,
    cuYd: cuYd,
    cuYdWithWaste: cuYdWithWaste,
    tons: tons,
    bags: bags,
  };
}

export const sandCalculatorPost = {
  slug: 'sand-calculator',
  path: '/diy/sand-calculator',
  title: 'Sand Calculator: Cubic Yards, Tons and 50 lb Bags',
  h1: 'Sand calculator: how much sand do I need for my project?',
  keyword: 'sand calculator',
  description: 'Free sand calculator: work out how many cubic yards, tons and 50 lb bags of sand your project needs, with a waste allowance and a worked example.',
  toolName: 'Sand Calculator',
  featureList: 'Sand volume from length, width and depth, cubic yards from cubic feet, tons from the dry-sand density of 1.35 tons per cubic yard, 50 lb bag count, waste allowance for settling and spills, worked example and comparison table',
  crumb: 'Sand calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 10 foot by 10 foot sandbox 6 inches deep needs about 2 cubic yards of sand once you add 10 percent for settling and spills. That is about 3 tons of dry sand, or 110 bags of 50 pound sand if you buy it bagged. Enter your length, width and depth below and the calculator works out the cubic yards, tons and bag count the same way.',
  intro: 'A 10 foot by 10 foot sandbox 6 inches deep needs 2.04 cubic yards of sand once you add 10 percent for settling and spills — about 2.75 tons of dry sand, or 110 bags of 50 pound sand if you buy it bagged. That tonnage uses the verified dry-sand figure of 1.35 tons per cubic yard (2,700 pounds), and the bag count uses the standard 50 pound bag at half a cubic foot. This calculator works the same way for any rectangle: enter the length, width and depth, and it gives you the cubic yards, the tons and the bag count.',
  calcFn: calcSand,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Length (ft)<br><input id="s-length" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Width (ft)<br><input id="s-width" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Depth<br><select id="s-depth" style="width:100%;padding:10px;margin:6px 0 12px"><option value="1">1 in (paver bedding)</option><option value="2" selected>2 in (thin base)</option><option value="4">4 in (sandbox top-up)</option><option value="6">6 in (sandbox fill)</option></select></label>'
    + '<label style="flex:1">Bag size<br><select id="s-bag" style="width:100%;padding:10px;margin:6px 0 12px"><option value="50" selected>50 lb bags</option><option value="60">60 lb bags</option></select></label>'
    + '<label style="flex:1">Waste allowance (%)<br><input id="s-waste" type="number" min="0" max="30" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcSandUI()">Calculate my sand</button></p>',
  glueScript: 'function snum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcSandUI(){'
    + 'var len=snum("s-length",10);var wid=snum("s-width",10);var dep=snum("s-depth",2);var bag=snum("s-bag",50);var wst=snum("s-waste",10);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter your length and width in feet to calculate how much sand you need.</p>";return;}'
    + 'var r=calcSand(len,wid,dep,bag,wst);'
    + 'var html="<h3>Your sand</h3><p style=\\"font-size:22px\\"><b>"+r.cuYdWithWaste+" cubic yards — "+r.tons+" tons — "+r.bags+" bags</b></p><p>Area: <b>"+r.areaSqFt.toLocaleString()+" sq ft</b><br>Volume: <b>"+r.cuFt.toLocaleString()+" cu ft</b> ("+r.cuFtWithWaste.toLocaleString()+" cu ft with "+wst+"% waste)<br>Cubic yards: <b>"+r.cuYd.toLocaleString()+"</b>, or <b>"+r.cuYdWithWaste.toLocaleString()+"</b> with waste — that is the amount to order<br>Weight: <b>"+r.tons.toLocaleString()+" tons</b> of dry sand at 1.35 tons per cubic yard<br>Bags: <b>"+r.bags+" × "+bag+" lb bags</b> ("+bag+" lb holds about "+(bag/100)+" cu ft)</p><p style=\\"font-size:14px\\">The bag count is rounded up, so you buy a little extra rather than running short mid-project. Wet sand weighs more — about 1.6 tons per cubic yard — so a load that has been rained on will weigh more than the figure above.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcSandUI();',
  formulaH2: 'How do you calculate how much sand you need?',
  formulaHtml: '<p>Four steps, all from the size of the area you are filling:</p><ul>'
    + '<li><b>Area.</b> Length × width in feet. A 10 foot by 10 foot sandbox is 10 × 10 = 100 square feet. Measure the longest and widest points, and work out each area separately — never add two different depths together before converting, because each depth needs its own volume.</li>'
    + '<li><b>Volume in cubic feet.</b> Area × depth in feet — depth in inches ÷ 12 first. 100 × (6 ÷ 12) = 50 cubic feet. The shortcut is area × depth in inches ÷ 324, because 12 × 27 = 324.</li>'
    + '<li><b>Cubic yards.</b> Cubic feet ÷ 27, because one cubic yard is 3 feet × 3 feet × 3 feet. 50 ÷ 27 = 1.85 cubic yards. Then add waste: 50 × 1.10 = 55 cubic feet, which is 2.04 cubic yards to order. Use 10 percent for settling, spills and uneven ground.</li>'
    + '<li><b>Tons and bags.</b> Tons = cubic yards with waste × 1.35, the dry-sand density — 2.04 × 1.35 = 2.75 tons. Bags = cubic feet with waste ÷ the bag volume: a 50 pound bag holds about 0.5 cubic feet, so 55 ÷ 0.5 = 110 bags. One cubic yard takes 54 bags of 50 pound sand.</li></ul>'
    + '<p>Which sand? The calculator uses all-purpose sand as the default — the coarse, washed sand sold for general building work, paver bedding and sandboxes. Concrete sand is coarser and best under pavers; play sand is finer, washed and screened for sandboxes; masonry sand is finer still and made for mortar. The density barely changes between them, so the cubic yards stay the same — only the price and the feel underfoot change.</p>',
  exampleH2: 'How much sand does a 10 foot by 10 foot sandbox take?',
  workedExampleHtml: '<p>A sandbox 10 feet long and 10 feet wide, filled 6 inches deep, with 10 percent waste and 50 pound bags:</p><ul>'
    + '<li>Area: 10 × 10 = <b>100 square feet</b></li>'
    + '<li>Volume: 100 × (6 ÷ 12) = <b>50 cubic feet</b> = 1.85 cubic yards</li>'
    + '<li>With 10% waste: 50 × 1.10 = <b>55 cubic feet</b> = 2.04 cubic yards</li>'
    + '<li>Weight: 2.04 × 1.35 = <b>2.75 tons</b> of dry sand</li>'
    + '<li>Bags: 55 ÷ 0.5 = <b>110 bags</b> of 50 pound sand</li></ul>'
    + '<p>That 2.75 tons is more than most half-ton pickups can legally carry in one trip, so plan on two trips or a delivery for anything near this size. At 4 to 7 dollars a bag, the same sand costs 440 to 770 dollars bagged — while 2.04 cubic yards in bulk runs about 51 to 122 dollars before delivery, which is why anything over about a cubic yard is usually ordered loose.</p>',
  coverageH2: 'How much sand do common projects need?',
  coverageColumns: [
    { key: 'label', head: 'Project' },
    { key: 'areaSqFt', head: 'Area (sq ft)' },
    { key: 'cuYd', head: 'Cu yd' },
    { key: 'cuYdWithWaste', head: 'Order (cu yd)' },
    { key: 'tons', head: 'Tons' },
    { key: 'bags', head: '50 lb bags' },
  ],
  coverageRows: [
    { label: '8 ft × 8 ft sandbox, 6 in deep', input: { lengthFt: 8, spacingFt: 8, heightFt: 6, style: 50, gates: 10 } },
    { label: '10 ft × 10 ft sandbox, 6 in deep', input: { lengthFt: 10, spacingFt: 10, heightFt: 6, style: 50, gates: 10 } },
    { label: '10 ft × 12 ft paver base, 1 in deep', input: { lengthFt: 10, spacingFt: 12, heightFt: 1, style: 50, gates: 10 } },
    { label: '12 ft × 20 ft patio base, 2 in deep', input: { lengthFt: 12, spacingFt: 20, heightFt: 2, style: 50, gates: 10 } },
  ],
  coverageNote: 'All rows use 10 percent waste and 50 pound bags. The paver-base row shows why depth matters more than area: a 10 by 12 paver base at 1 inch deep needs only 22 bags, while the same area as a sandbox at 6 inches would need over 100. Change any row in the calculator above for your exact project.',
  costH2: 'What does sand cost — and when does bulk beat bags?',
  costHtml: '<p>Bulk sand runs about $25 to $60 per cubic yard at the yard, while a 50 pound bag costs about $4 to $7 at a home centre — so one cubic yard costs $216 to $378 bagged, four to eight times the bulk price. On the worked example above, 2.04 cubic yards costs about $51 to $122 in bulk, against $440 to $770 in bags. Those prices come from CalcMyProject\'s sand guide; always check your local yard before ordering.</p>'
    + '<p>Delivery is what decides it: bulk delivery usually adds $50 to $150, which puts the break-even near one cubic yard, or about 54 bags. Under half a cubic yard, bags almost always win — no delivery fee, no minimum order, and you can carry them in a car. Over two cubic yards, bulk wins by a wide margin, even after delivery.</p>'
    + '<p>That figure covers the sand only. It does not include delivery, landscape fabric, edging, or the time to spread and level it — and a cubic yard of sand weighs about 2,700 pounds, so check your vehicle\'s payload before you load it yourself.</p>',
  faqs: [
    { q: 'How many cubic yards of sand do I need for a 10 by 10 sandbox?', a: 'A 10 foot by 10 foot sandbox filled 6 inches deep holds 50 cubic feet, which is 1.85 cubic yards before waste. Add 10 percent for settling and spills and you should order 2.04 cubic yards, about 110 bags of 50 pound sand. Measure the depth after levelling, since a deeper corner adds up fast.' },
    { q: 'How many 50 pound bags of sand are in a cubic yard?', a: 'Fifty-four bags. One cubic yard holds 27 cubic feet, and a standard 50 pound bag of sand holds about half a cubic foot, so 27 divided by half a cubic foot gives 54 bags. That figure assumes dry sand at about 100 pounds per cubic foot, which is the usual planning density.' },
    { q: 'How much does a cubic yard of sand weigh?', a: 'About 1.35 tons, or 2,700 pounds, when the sand is dry and loose. That is the standard planning figure, equal to about 100 pounds per cubic foot. Wet sand weighs more because water fills the gaps between grains, reaching about 1.6 tons per cubic yard when saturated. Check with your supplier before ordering.' },
    { q: 'Should I buy sand in bags or in bulk?', a: 'Buy bags for small jobs and bulk for big ones. Fifty-four 50 pound bags make one cubic yard, and at 4 to 7 dollars a bag that yard costs 216 to 378 dollars bagged, against 25 to 60 dollars in bulk. Bulk wins past about one cubic yard, even after a 50 to 150 dollar delivery fee.' },
    { q: 'What kind of sand do I need for a paver base?', a: 'Use coarse concrete sand or all-purpose sand for a paver base, laid about 1 inch deep over compacted gravel. Fine play sand is too soft and shifts underfoot, while masonry sand is finer and better suited to mortar joints than to bedding. Ask for washed concrete sand at the yard, and keep the bedding layer level.' },
  ],
  sources: [
    { text: 'How dense is sand? Dry, loose sand about 1.3 tons per cubic yard, wet saturated sand about 1.6 tons; dry sand 90–100 lb per cubic foot', url: 'https://www.measuringexpert.com/how-dense-is-sand/', note: 'MeasuringExpert — dry vs wet sand density in tons per cubic yard' },
    { text: 'Sand calculator — 1.35 tons per cubic yard dry, 50 lb bag 0.5 cu ft, 54 bags per cubic yard, bulk $25–$60 per yard, bags $4–$7, delivery $50–$150', url: 'https://www.calcmyproject.com/sand.html', note: 'CalcMyProject — density, bag volume, bulk vs bag prices and delivery fees' },
    { text: 'How many yards of sand in a ton? Dry sand 1.35 tons per cubic yard, wet sand 1.62 tons; 1 ton of dry sand is about 0.74 cubic yards', url: 'https://civil-jungle.com/how-many-yards-of-sand/', note: 'Civil-Jungle — dry and wet sand conversions, tons per cubic yard' },
  ],
  related: [
    { title: 'Gravel driveway calculator', path: '/diy/gravel-driveway-calculator', note: 'gravel by the ton and cubic yard, for driveways and paths' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'concrete for a slab, in bags and cubic yards' },
    { title: 'Tile calculator', path: '/diy/tile-calculator', note: 'tile for a floor or wall, in boxes with a waste allowance' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcSand positionally
  // (lengthFt=length, spacingFt=width, heightFt=depthIn, style=bagLb,
  // gates=wastePct) and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — 10x10, 6 in, 10% waste, 50 lb bags', input: { lengthFt: 10, spacingFt: 10, heightFt: 6, style: 50, gates: 10 }, expected: { areaSqFt: 100, cuFt: 50, cuFtWithWaste: 55, cuYd: 1.85, cuYdWithWaste: 2.04, tons: 2.75, bags: 110 } },
    { name: 'small sandbox — 8x8, 6 in, 10% waste, 50 lb bags', input: { lengthFt: 8, spacingFt: 8, heightFt: 6, style: 50, gates: 10 }, expected: { areaSqFt: 64, cuFt: 32, cuFtWithWaste: 35.2, cuYd: 1.19, cuYdWithWaste: 1.3, tons: 1.76, bags: 71 } },
    { name: 'paver base — 10x12, 1 in, 10% waste, 50 lb bags', input: { lengthFt: 10, spacingFt: 12, heightFt: 1, style: 50, gates: 10 }, expected: { areaSqFt: 120, cuFt: 10, cuFtWithWaste: 11, cuYd: 0.37, cuYdWithWaste: 0.41, tons: 0.55, bags: 22 } },
    { name: 'patio base — 12x20, 2 in, 10% waste, 50 lb bags', input: { lengthFt: 12, spacingFt: 20, heightFt: 2, style: 50, gates: 10 }, expected: { areaSqFt: 240, cuFt: 40, cuFtWithWaste: 44, cuYd: 1.48, cuYdWithWaste: 1.63, tons: 2.2, bags: 88 } },
    { name: '60 lb bags — 10x10, 6 in, 10% waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 6, style: 60, gates: 10 }, expected: { areaSqFt: 100, cuFt: 50, cuFtWithWaste: 55, cuYd: 1.85, cuYdWithWaste: 2.04, tons: 2.75, bags: 92 } },
    { name: 'no waste — 10x10, 6 in, 0% waste, 50 lb bags', input: { lengthFt: 10, spacingFt: 10, heightFt: 6, style: 50, gates: 0 }, expected: { areaSqFt: 100, cuFt: 50, cuFtWithWaste: 50, cuYd: 1.85, cuYdWithWaste: 1.85, tons: 2.5, bags: 100 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 10, heightFt: 6, style: 50, gates: 10 }, expected: { areaSqFt: 0, cuFt: 0, cuFtWithWaste: 0, cuYd: 0, cuYdWithWaste: 0, tons: 0, bags: 0 } },
    { name: 'negative width', input: { lengthFt: 10, spacingFt: -5, heightFt: 6, style: 50, gates: 10 }, expected: { areaSqFt: 0, cuFt: 0, cuFtWithWaste: 0, cuYd: 0, cuYdWithWaste: 0, tons: 0, bags: 0 } },
    { name: 'waste defaults to 10% when missing', input: { lengthFt: 10, spacingFt: 10, heightFt: 6, style: 50 }, expected: { areaSqFt: 100, cuFt: 50, cuFtWithWaste: 55, cuYd: 1.85, cuYdWithWaste: 2.04, tons: 2.75, bags: 110 } },
    { name: 'bag defaults to 50 lb when missing', input: { lengthFt: 10, spacingFt: 10, heightFt: 6, gates: 10 }, expected: { areaSqFt: 100, cuFt: 50, cuFtWithWaste: 55, cuYd: 1.85, cuYdWithWaste: 2.04, tons: 2.75, bags: 110 } },
    { name: 'depth defaults to 2 in when missing', input: { lengthFt: 10, spacingFt: 10, style: 50, gates: 10 }, expected: { areaSqFt: 100, cuFt: 16.67, cuFtWithWaste: 18.33, cuYd: 0.62, cuYdWithWaste: 0.68, tons: 0.92, bags: 37 } },
    { name: 'waste clamps to 30% — 10x10, 6 in, 60% waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 6, style: 50, gates: 60 }, expected: { areaSqFt: 100, cuFt: 50, cuFtWithWaste: 65, cuYd: 1.85, cuYdWithWaste: 2.41, tons: 3.25, bags: 130 } },
  ],
};

export function sandCalculatorPage(opts) {
  return diyToolPage(sandCalculatorPost, opts);
}
