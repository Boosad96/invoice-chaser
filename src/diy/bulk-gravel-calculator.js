// Bulk Gravel Calculator — generic bulk gravel ordering for any project
// (garden beds, paths, drainage, fill), NOT driveway-specific.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  area      = length x width (sq ft).
//  cuFt      = area x depth/12 (depth in inches -> feet). Depth is ANY
//              number of inches here, unlike the driveway calculator,
//              which snaps depth to 2/4/6 in — a garden bed at 3 in and
//              a drainage trench at 6 in are both ordinary orders.
//  cuFtWaste = cuFt x (1 + waste/100); default waste 10% for compaction,
//              settling and uneven ground. Rounded to 2 dp before the
//              yard/ton division so a mathematically exact count never
//              rounds up on floating-point noise (epsilon guard).
//  cuYd      = cuFtWaste / 27 (1 cubic yard = 27 cubic feet).
//  tons      = cuFtWaste / 27 x 1.4: one cubic yard of crushed stone
//              weighs about 1.4 tons (2,800 lb) — the standard density
//              across the sources below, same as the driveway calculator.
//  bags      = ceil(cuFtWaste / 0.5): one standard 50-lb bag holds
//              0.5 cu ft, so 54 bags make one cubic yard (27 / 0.5).
//  cost      = tons x rough Nov 2026 US typical bulk price: crusher run
//              $25/ton, #57 crushed stone $35/ton, pea gravel $40/ton
//              — the same planning prices the driveway calculator uses.
//              Delivery ($50-200) is NOT included — the page says so.
//  Check case 10x20 ft, 3 in, crusher run, 10% waste: 200 sq ft,
//  50 cu ft, 55 with waste, 2.04 cu yd, 2.85 tons, 110 bags, $71.

import { diyToolPage } from './template.js';

export function calcBulkGravel(lengthFt, widthFt, depthIn, gravelType, wastePct) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.length;
    widthFt = o.spacingFt != null ? o.spacingFt : (o.widthFt != null ? o.widthFt : o.width);
    depthIn = o.heightFt != null ? o.heightFt : (o.depthIn != null ? o.depthIn : (o.thicknessIn != null ? o.thicknessIn : o.depth));
    gravelType = o.style != null ? o.style : (o.bagLb != null ? o.bagLb : (o.gravelType != null ? o.gravelType : o.type));
    wastePct = o.gates != null ? o.gates : (o.wastePct != null ? o.wastePct : (o.waste != null ? o.waste : o.wastePct));
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var wid = Math.max(0, Number(widthFt) || 0);
  var depth = Number(depthIn); depth = isNaN(depth) ? 3 : Math.max(0, depth);
  var type = String(gravelType == null ? 'crusher-run' : gravelType).toLowerCase();
  type = (type === '57' || type === '#57' || type === '57-stone' || type === 'crushed-stone' || type === 'crushed') ? '57' : (type === 'pea' || type === 'pea-gravel' ? 'pea' : 'crusher-run');
  var price = type === '57' ? 35 : (type === 'pea' ? 40 : 25);
  var waste = Number(wastePct); waste = isNaN(waste) ? 10 : Math.max(0, waste);
  if (len <= 0 || wid <= 0 || depth <= 0) return { area: 0, cuFt: 0, cuFtWaste: 0, cuYd: 0, tons: 0, bags: 0, cost: 0 };
  var area = len * wid;
  var cuFt = Math.round(area * depth / 12 * 100) / 100;
  var cuFtWaste = Math.round(area * depth / 12 * (1 + waste / 100) * 100) / 100;
  var cuYd = Math.round(cuFtWaste / 27 * 100) / 100;
  var tons = Math.round(cuFtWaste / 27 * 1.4 * 100) / 100;
  var bags = Math.ceil(area * depth / 12 * (1 + waste / 100) / 0.5 - 1e-9);
  var cost = Math.round(tons * price);
  return { area: area, cuFt: cuFt, cuFtWaste: cuFtWaste, cuYd: cuYd, tons: tons, bags: bags, cost: cost };
}

export const bulkGravelPost = {
  slug: 'bulk-gravel-calculator',
  path: '/diy/bulk-gravel-calculator',
  title: 'Bulk Gravel Calculator: Cubic Yards, Tons & 50-lb Bags',
  h1: 'Bulk gravel calculator: how much gravel do I need for any project?',
  keyword: 'bulk gravel calculator',
  description: 'Bulk gravel calculator: work out cubic yards, tons and 50-lb bags for any garden bed, path or drainage project from length, width and depth.',
  toolName: 'Bulk Gravel Calculator',
  featureList: 'Gravel volume in cubic feet and cubic yards, tons at 1.4 tons per cubic yard, 50-lb bag count at 0.5 cu ft per bag, any depth in inches, waste percentage, bulk material cost',
  crumb: 'Bulk gravel calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 10 by 20 foot garden bed at 3 inches deep needs about 3 tons of gravel, or just over 2 cubic yards. That is 110 bags of 50 pound gravel with the usual 10 percent waste added, so bulk delivery beats bags on price once you pass about 1 cubic yard. Enter your own length, width and depth below for your exact order.',
  intro: 'Gravel is sold by the ton, by the cubic yard and by the 50 pound bag, and the three units hide the real question: how much do I actually need? One cubic yard weighs about 1.4 tons, one 50 pound bag holds 0.5 cubic feet, and a 10 by 20 foot bed at 3 inches deep sits at about 2.85 tons or 110 bags. Work out your own project below before you call the stone yard or load up a cart.',
  calcFn: calcBulkGravel,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Length (feet)<br><input id="b-length" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Width (feet)<br><input id="b-width" type="number" min="0" value="20" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Depth (inches)<br><input id="b-depth" type="number" min="0" value="3" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Gravel type<br><select id="b-type" style="width:100%;padding:10px;margin:6px 0 12px"><option value="crusher-run" selected>Crusher run (base / fill)</option><option value="57">#57 crushed stone (drainage)</option><option value="pea">Pea gravel (paths / beds)</option></select></label>'
    + '<label style="flex:1">Waste (%)<br><input id="b-waste" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcBulkGravelUI()">Calculate my gravel</button></p>',
  glueScript: 'function bnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcBulkGravelUI(){'
    + 'var len=bnum("b-length",10);var wid=bnum("b-width",20);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter a length and a width in feet to calculate.</p>";return;}'
    + 'var r=calcBulkGravel(len,wid,bnum("b-depth",3),document.getElementById("b-type").value,bnum("b-waste",10));'
    + 'var html="<h3>Your bulk gravel</h3><p style=\\"font-size:22px\\"><b>Order "+r.cuYd+" cu yd ("+r.tons+" tons) — or "+r.bags+" bags of 50 lb gravel</b></p><p>Area: <b>"+r.area+" sq ft</b><br>Volume: <b>"+r.cuFt+" cu ft</b> ("+r.cuFtWaste+" cu ft with waste)<br>Cubic yards: <b>"+r.cuYd+" cu yd</b><br>Tons: <b>"+r.tons+" tons</b><br>50-lb bags: <b>"+r.bags+" bags</b> (0.5 cu ft each, 54 bags per cubic yard)<br>Rough bulk material cost: <b>$"+r.cost.toLocaleString()+"</b> (November 2026 prices — check your stone yard)</p><p style=\\"font-size:14px\\">Bags are the dear way to buy gravel: at about $5 a bag, "+r.bags+" bags cost far more than the same stone in bulk. Order bulk once you need more than about 1 cubic yard, and keep bags for small top-ups.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcBulkGravelUI();',
  formulaH2: 'How do you calculate how much bulk gravel you need?',
  formulaHtml: '<p>Six pieces of arithmetic, all from the size of your project:</p><ul>'
    + '<li><b>Area.</b> Length × width in feet. 10 × 20 = 200 sq ft.</li>'
    + '<li><b>Volume.</b> Area × depth in feet — depth in inches ÷ 12 first. 200 × (3 ÷ 12) = 50 cu ft.</li>'
    + '<li><b>Waste.</b> Volume × (1 + waste ÷ 100), for compaction, settling and uneven ground. 50 × 1.10 = 55 cu ft with the usual 10% added.</li>'
    + '<li><b>Cubic yards.</b> Divide cubic feet by 27 — one cubic yard is 3 ft × 3 ft × 3 ft. 55 ÷ 27 = 2.04 cu yd.</li>'
    + '<li><b>Tons.</b> Multiply cubic yards by 1.4 — one cubic yard of crushed stone weighs about 1.4 tons (2,800 lb). 2.04 × 1.4 = 2.85 tons.</li>'
    + '<li><b>50-lb bags.</b> Divide cubic feet with waste by 0.5 — one standard 50 lb bag holds 0.5 cu ft — and round up to whole bags. 55 ÷ 0.5 = 110 bags. One cubic yard is 54 bags, so 2.04 cubic yards is about 110 bags either way you count it.</li></ul>'
    + '<p>Depth is the number people get wrong most often: measure it after your edging is in place, and use the loose depth, since gravel compacts to about 75–85% of its delivered volume. A decorative bed or light path needs 2–3 inches, a patio base needs 4 inches, and a drainage trench needs 6 inches of clean stone around the pipe.</p>',
  exampleH2: 'How much gravel for a 10 by 20 foot garden bed?',
  workedExampleHtml: '<p>A 10 × 20 ft garden bed, 3 in deep, using crusher run with a 10% waste allowance:</p><ul>'
    + '<li>Area: 10 × 20 = <b>200 sq ft</b></li>'
    + '<li>Volume: 200 × (3 ÷ 12) = <b>50 cu ft</b></li>'
    + '<li>With 10% waste: 50 × 1.10 = <b>55 cu ft</b> = 2.04 cu yd</li>'
    + '<li>Tons: 2.04 × 1.4 = <b>2.85 tons</b></li>'
    + '<li>50-lb bags: 55 ÷ 0.5 = <b>110 bags</b></li>'
    + '<li>Rough bulk material cost: 2.85 tons × $25 = <b>$71</b> in crusher run, before delivery</li></ul>'
    + '<p>Order 2.04 cubic yards, or 2.85 tons, or 110 bags — all three are the same pile of stone. In bags that order costs about $550 at $5 a bag, against $71 in bulk, which is why bags only make sense for top-ups under half a yard.</p>',
  coverageH2: 'How much gravel do common projects need?',
  coverageColumns: [
    { key: 'label', head: 'Project' },
    { key: 'area', head: 'Area (sq ft)' },
    { key: 'cuYd', head: 'Cubic yards' },
    { key: 'tons', head: 'Tons' },
    { key: 'bags', head: '50-lb bags' },
    { key: 'cost', head: 'Rough bulk cost ($)' },
  ],
  coverageRows: [
    { label: '4 × 10 ft path, 2 in, pea gravel', input: { lengthFt: 4, spacingFt: 10, heightFt: 2, style: 'pea', gates: 10 } },
    { label: '10 × 10 ft garden bed, 3 in, crusher run', input: { lengthFt: 10, spacingFt: 10, heightFt: 3, style: 'crusher-run', gates: 10 } },
    { label: '10 × 20 ft garden bed, 3 in, crusher run', input: { lengthFt: 10, spacingFt: 20, heightFt: 3, style: 'crusher-run', gates: 10 } },
    { label: '12 × 20 ft patio base, 4 in, #57 stone', input: { lengthFt: 12, spacingFt: 20, heightFt: 4, style: '57', gates: 10 } },
    { label: '20 × 30 ft fill area, 6 in, crusher run', input: { lengthFt: 20, spacingFt: 30, heightFt: 6, style: 'crusher-run', gates: 10 } },
  ],
  coverageNote: 'All rows: 10% waste allowance, bulk price by gravel type — crusher run $25 a ton, #57 stone $35 a ton, pea gravel $40 a ton. Change the depth, gravel type or waste in the calculator above for your exact project. This calculator covers any rectangular area; for a driveway, use the driveway calculator, which sizes truckloads and the two-layer base-plus-top build.',
  costH2: 'How much does bulk gravel cost?',
  costHtml: '<p>Roughly <b>$71</b> in crusher run for the 10×20 foot worked example above — 2.85 tons at $25 a ton. The same bed in #57 crushed stone runs about <b>$100</b> at $35 a ton, and in pea gravel about <b>$114</b> at $40 a ton. Prices are typical November 2026 US bulk prices — check your stone yard before ordering.</p>'
    + '<p>Delivery, usually $50–$200, is what decides the total on a small order: the worked example lands at roughly $121–$271 delivered in crusher run, so a small bulk order can cost more delivered than the stone itself. A second, smaller load costs nearly as much to deliver as a full one, so order the full project in one go where you can.</p>'
    + '<p>Bags are the expensive route: a standard 50 lb bag costs about $5 at a home centre, so the 110 bags in the worked example run about $550 — roughly eight times the $71 bulk price for the same stone. Buy bags only for top-ups under half a cubic yard, and order bulk for anything larger. That figure covers the stone only, not landscape fabric, edging, grading or labour.</p>',
  faqs: [
    { q: 'How many 50-lb bags of gravel do I need?', a: 'Divide your cubic feet by 0.5, because one 50 pound bag holds half a cubic foot of gravel. A 10 by 20 foot bed at 3 inches deep is 55 cubic feet with waste, so it needs 110 bags. Always round up to whole bags and add your waste allowance before you divide, never after.' },
    { q: 'How many tons is a cubic yard of gravel?', a: 'One cubic yard of crushed stone weighs about 1.4 tons, or 2,800 pounds, so multiply your cubic yards by 1.4 to get tons. A 10 by 20 foot bed at 3 inches deep is just over 2 cubic yards, which is about 3 tons with waste included. Wet stone weighs more, so confirm your supplier\'s density before ordering by weight.' },
    { q: 'How deep should gravel be for a garden bed or path?', a: 'Two to 3 inches is enough for a decorative garden bed or a light footpath, and it keeps weeds down while letting rain through. Use 4 inches for a patio base or any area that takes heavier traffic, and 6 inches for drainage trenches and French drains. Measure your depth after edging is in place, not before.' },
    { q: 'Is it cheaper to buy gravel in bags or in bulk?', a: 'Bulk gravel is far cheaper once you need more than about 1 cubic yard, which is 54 bags. At about 5 dollars a bag, those 54 bags cost roughly 270 dollars, while the same yard in bulk costs about 35 to 56 dollars. Buy bags only for small top-ups under half a yard, and order bulk for anything larger.' },
  ],
  sources: [
    { text: 'How much gravel weighs — 1 cubic yard of crushed stone is about 1.4 tons (2,800 lb)', url: 'https://www.gravelcalculate.com/guides/gravel-weight-guide/', note: 'GravelCalculate — weight by material type, tons per cubic yard' },
    { text: 'Pea gravel bag calculator — a standard 50-lb bag holds 0.5 cubic feet, 54 bags per cubic yard', url: 'https://peagravelcalculator.com/calculators/bags/', note: 'Pea Gravel Calculator — bag volume behind the 110-bag worked example' },
    { text: 'Gravel calculator — a 50 lb bag sold as 0.5 cubic foot works out to 100 lb per cubic foot', url: 'https://harvestmath.com/calculators/gravel-calculator/', note: 'HarvestMath — second source for the 0.5 cu ft bag volume' },
    { text: 'Gravel cost guide 2026 — most types run $20–$60 per ton before delivery', url: 'https://www.gravelcalculate.com/guides/how-much-does-gravel-cost/', note: 'GravelCalculate — price per ton behind the $25, $35 and $40 planning prices' },
  ],
  related: [
    { title: 'Gravel driveway calculator', path: '/diy/gravel-driveway-calculator', note: 'driveway-specific: truckloads and the 4 in base plus 2 in top build' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'slabs need a different bag — 80 lb concrete mix, 0.60 cu ft per bag' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'fence posts need concrete too — two 50 lb bags per post' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcBulkGravel positionally
  // (lengthFt, spacingFt, heightFt, style, gates) with the 10% waste
  // default, and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — 10x20, 3 in, crusher run, 10% waste', input: { lengthFt: 10, spacingFt: 20, heightFt: 3, style: 'crusher-run', gates: 10 }, expected: { area: 200, cuFt: 50, cuFtWaste: 55, cuYd: 2.04, tons: 2.85, bags: 110, cost: 71 } },
    { name: '4x10 path, 2 in, pea gravel, 10% waste', input: { lengthFt: 4, spacingFt: 10, heightFt: 2, style: 'pea', gates: 10 }, expected: { area: 40, cuFt: 6.67, cuFtWaste: 7.33, cuYd: 0.27, tons: 0.38, bags: 15, cost: 15 } },
    { name: '10x10 garden bed, 3 in, crusher run, 10% waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 3, style: 'crusher-run', gates: 10 }, expected: { area: 100, cuFt: 25, cuFtWaste: 27.5, cuYd: 1.02, tons: 1.43, bags: 55, cost: 36 } },
    { name: '12x20 patio base, 4 in, #57, 10% waste', input: { lengthFt: 12, spacingFt: 20, heightFt: 4, style: '57', gates: 10 }, expected: { area: 240, cuFt: 80, cuFtWaste: 88, cuYd: 3.26, tons: 4.56, bags: 176, cost: 160 } },
    { name: '20x30 fill, 6 in, crusher run, 10% waste', input: { lengthFt: 20, spacingFt: 30, heightFt: 6, style: 'crusher-run', gates: 10 }, expected: { area: 600, cuFt: 300, cuFtWaste: 330, cuYd: 12.22, tons: 17.11, bags: 660, cost: 428 } },
    { name: '10x20, 3 in, crusher run, 0% waste', input: { lengthFt: 10, spacingFt: 20, heightFt: 3, style: 'crusher-run', gates: 0 }, expected: { area: 200, cuFt: 50, cuFtWaste: 50, cuYd: 1.85, tons: 2.59, bags: 100, cost: 65 } },
    { name: '10x20, 3 in, pea gravel, 10% waste', input: { lengthFt: 10, spacingFt: 20, heightFt: 3, style: 'pea', gates: 10 }, expected: { area: 200, cuFt: 50, cuFtWaste: 55, cuYd: 2.04, tons: 2.85, bags: 110, cost: 114 } },
    { name: '5x5 bed, 2 in, crusher run, 10% waste', input: { lengthFt: 5, spacingFt: 5, heightFt: 2, style: 'crusher-run', gates: 10 }, expected: { area: 25, cuFt: 4.17, cuFtWaste: 4.58, cuYd: 0.17, tons: 0.24, bags: 10, cost: 6 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 20, heightFt: 3, style: 'crusher-run', gates: 10 }, expected: { area: 0, cuFt: 0, cuFtWaste: 0, cuYd: 0, tons: 0, bags: 0, cost: 0 } },
    { name: 'negative width', input: { lengthFt: 10, spacingFt: -20, heightFt: 3, style: 'crusher-run', gates: 10 }, expected: { area: 0, cuFt: 0, cuFtWaste: 0, cuYd: 0, tons: 0, bags: 0, cost: 0 } },
  ],
};

export function bulkGravelCalculatorPage(opts) {
  return diyToolPage(bulkGravelPost, opts);
}
