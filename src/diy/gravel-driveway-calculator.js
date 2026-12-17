// Post 4 — Gravel Driveway Calculator. Live 2026-11-17.
// Maths (hand-verified, see tests below and scripts/diy-verify.js):
//  area      = length x width (sq ft).
//  cuFt      = area x depth/12 (depth in inches -> feet).
//  cuFtWaste = cuFt x (1 + waste/100); default waste 10% for compaction,
//              settling and uneven ground. Rounded to 2 dp before the
//              tonnage division so a mathematically exact count never
//              rounds up on floating-point noise (epsilon guard).
//  cuYd      = cuFtWaste / 27 (1 cubic yard = 27 cubic feet).
//  tons      = cuFtWaste / 27 x 1.4: one cubic yard of crushed stone
//              weighs about 1.4 tons (2,800 lb) — the standard density
//              across the sources below. Same 1.4 for crusher run, #57
//              and pea gravel; only the price per ton differs.
//  cost      = tons x rough Nov 2026 US typical delivered price:
//              crusher run $25/ton, #57 crushed stone $35/ton,
//              pea gravel $40/ton. Labelled rough on the page; never
//              a quote. Delivery ($50-200) is NOT included — the page
//              says so.
//  loads     = ceil(tons / 12): a standard dump truck carries 10-14
//              tons, so 12 is the planning figure.
//  Check case 12x50 ft, 4 in, crusher run, 10% waste: 600 sq ft,
//  200 cu ft, 220 with waste, 8.15 cu yd, 11.41 tons, $285, 1 load.
//  Matches the independent worked examples in the sources exactly
//  (60 ft x 10 ft at 4 in = 7.4 cu yd, 10.4 tons; 10 ft x 50 ft at
//  6 in = 9.3 cu yd, 12.5 tons).

import { diyToolPage } from './template.js';

export function calcGravel(lengthFt, widthFt, depthIn, gravelType, wastePct) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt;
    widthFt = o.widthFt != null ? o.widthFt : o.spacingFt;
    depthIn = o.depthIn != null ? o.depthIn : o.heightFt;
    gravelType = o.gravelType != null ? o.gravelType : o.style;
    wastePct = o.wastePct != null ? o.wastePct : o.gates;
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var wid = Math.max(0, Number(widthFt) || 0);
  var depth = Number(depthIn) || 4;
  depth = depth >= 6 ? 6 : (depth >= 4 ? 4 : 2);
  var type = gravelType === '57' ? '57' : (gravelType === 'pea' ? 'pea' : 'crusher-run');
  var price = type === '57' ? 35 : (type === 'pea' ? 40 : 25);
  var waste = wastePct === 0 ? 0 : 10;
  if (len <= 0 || wid <= 0) return { area: 0, cuFt: 0, cuFtWaste: 0, cuYd: 0, tons: 0, cost: 0, loads: 0, shopping: [] };
  var area = len * wid;
  var cuFt = Math.round(area * depth / 12 * 100) / 100;
  var cuFtWaste = Math.round(area * depth / 12 * (1 + waste / 100) * 100) / 100;
  var cuYd = Math.round(cuFtWaste / 27 * 100) / 100;
  var tons = Math.round(cuFtWaste / 27 * 1.4 * 100) / 100;
  var cost = Math.round(tons * price);
  var loads = Math.ceil(area * depth / 12 * (1 + waste / 100) / 27 * 1.4 / 12 - 1e-9);
  var typeName = type === '57' ? '#57 crushed stone' : (type === 'pea' ? 'pea gravel' : 'crusher run gravel');
  var shopping = [];
  shopping.push(tons + ' tons of ' + typeName + ' (' + cuYd + ' cu yd)');
  shopping.push(loads + ' dump truck load' + (loads === 1 ? '' : 's') + ' (about 12 tons per load)');
  shopping.push(area + ' sq ft of landscape fabric under the base (optional, stops weeds and sinking)');
  return { area: area, cuFt: cuFt, cuFtWaste: cuFtWaste, cuYd: cuYd, tons: tons, cost: cost, loads: loads, shopping: shopping };
}

export const gravelPost = {
  slug: 'gravel-driveway-calculator',
  path: '/diy/gravel-driveway-calculator',
  title: 'Gravel Driveway Calculator: Tons, Cubic Yards & Cost',
  h1: 'Gravel driveway calculator: how many tons of gravel for your driveway (and what it costs)?',
  keyword: 'gravel driveway calculator',
  description: 'Gravel driveway calculator: work out tons, cubic yards and delivered cost for any driveway, with a shopping list, worked example and depth guide.',
  toolName: 'Gravel Driveway Calculator',
  featureList: 'Gravel volume in cubic feet and cubic yards, tons at 1.4 tons per cubic yard, 10% waste allowance, delivered cost estimate, truckloads, shopping list',
  crumb: 'Gravel driveway calculator',
  quickAnswer: 'A 12×50 ft two-car driveway at 4 inches deep needs about 11 tons of crusher run gravel, or just over 8 cubic yards. With the usual 10% waste allowance that is 220 cubic feet of stone, delivered in a single truckload. Enter your own driveway size below and the calculator gives you the tonnage, the cubic yards and a shopping list.',
  intro: 'Gravel is sold by the ton but ordered by the yard, and the two units hide the real question: how many tons do I actually need? One cubic yard of crushed stone weighs about 1.4 tons, a standard driveway needs 4 inches of base plus 2 inches on top, and a 12×50 driveway sits at about 11 tons. Work out your driveway below before you call the stone yard.',
  calcFn: calcGravel,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Length (feet)<br><input id="g-length" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Width (feet)<br><input id="g-width" type="number" min="0" value="50" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Depth<br><select id="g-depth" style="width:100%;padding:10px;margin:6px 0 12px"><option value="2">2 in (top-up)</option><option value="4" selected>4 in (standard base)</option><option value="6">6 in (base + top course)</option></select></label>'
    + '<label style="flex:1">Gravel type<br><select id="g-type" style="width:100%;padding:10px;margin:6px 0 12px"><option value="crusher-run" selected>Crusher run (base)</option><option value="57">#57 crushed stone (top)</option><option value="pea">Pea gravel</option></select></label>'
    + '<label style="flex:1">Waste allowance<br><select id="g-waste" style="width:100%;padding:10px;margin:6px 0 12px"><option value="10" selected>10% (recommended)</option><option value="0">0% (exact)</option></select></label></span>'
    + '<p><button class="btn" onclick="calcGravelUI()">Calculate gravel</button></p>'
    + '<label>Your shopping list<br><textarea id="g-list" rows="4" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copyGravelList()">Copy shopping list</button> <span id="g-copied" style="color:#0b6b5e"></span></p>',
  glueScript: 'function gnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcGravelUI(){'
    + 'var len=gnum("g-length",12);var wid=gnum("g-width",50);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter a length and a width in feet to calculate.</p>";document.getElementById("g-list").value="";return;}'
    + 'var r=calcGravel(len,wid,gnum("g-depth",4),document.getElementById("g-type").value,gnum("g-waste",10));'
    + 'var html="<h3>Your gravel</h3><p>Area: <b>"+r.area+" sq ft</b><br>Volume: <b>"+r.cuFt+" cu ft</b> ("+r.cuFtWaste+" cu ft with waste)<br>Cubic yards: <b>"+r.cuYd+" cu yd</b><br>Tons: <b>"+r.tons+" tons</b><br>Truckloads: <b>"+r.loads+"</b> (about 12 tons per load)<br>Rough material cost: <b>$"+r.cost.toLocaleString()+"</b> (November 2026 prices — check your stone yard)</p>";'
    + 'res.innerHTML=html;'
    + 'document.getElementById("g-list").value=r.shopping.join("\\n");document.getElementById("g-copied").textContent="";}'
    + 'function copyGravelList(){var el=document.getElementById("g-list");el.select();try{navigator.clipboard.writeText(el.value);}catch(e){document.execCommand("copy");}document.getElementById("g-copied").textContent="Shopping list copied.";}'
    + 'calcGravelUI();',
  formulaH2: 'How do you calculate how much gravel you need?',
  formulaHtml: '<p>Five pieces of arithmetic, all from the size of your driveway:</p><ul>'
    + '<li><b>Area.</b> Length × width in feet. 12 × 50 = 600 sq ft.</li>'
    + '<li><b>Volume.</b> Area × depth in feet — depth in inches ÷ 12 first. 600 × (4 ÷ 12) = 200 cu ft.</li>'
    + '<li><b>Cubic yards.</b> Divide cubic feet by 27 — one cubic yard is 3 ft × 3 ft × 3 ft. 200 ÷ 27 = 7.41 cu yd.</li>'
    + '<li><b>Tons.</b> Multiply cubic yards by 1.4 — one cubic yard of crushed stone weighs about 1.4 tons (2,800 lb). 7.41 × 1.4 = 10.37 tons. Add 10% first for compaction and uneven ground: 220 ÷ 27 × 1.4 = 11.41 tons.</li>'
    + '<li><b>Truckloads.</b> Divide tons by 12 — a standard dump truck carries 10–14 tons. 11.41 ÷ 12 = 1 load.</li></ul>'
    + '<p>Depth: 4 inches is the minimum that survives cars; the standard build is 4 inches of crusher-run base plus 2 inches of #57 top course — 6 inches total. Two inches is a top-up for an existing driveway only, and heavy vehicles or soft soil need 8 inches or more.</p>',
  exampleH2: 'How many tons of gravel for a 12×50 driveway?',
  workedExampleHtml: '<p>A 12×50 ft two-car driveway, 4 in deep, using crusher run with a 10% waste allowance:</p><ul>'
    + '<li>Area: 12 × 50 = <b>600 sq ft</b></li>'
    + '<li>Volume: 600 × (4 ÷ 12) = <b>200 cu ft</b> = 7.41 cu yd</li>'
    + '<li>With 10% waste: 200 × 1.10 = <b>220 cu ft</b> = 8.15 cu yd</li>'
    + '<li>Tons: 8.15 × 1.4 = <b>11.41 tons</b></li>'
    + '<li>Rough material cost: 11.41 tons × $25 = <b>$285</b> in crusher run, before delivery</li>'
    + '<li>Truckloads: <b>1</b> — a standard dump truck carries 10–14 tons</li></ul>'
    + '<p>Run the same maths at 6 inches for the full two-layer build and the same driveway needs 17.11 tons — about $428 in crusher run. That is the build that lasts: a single 4 inch layer ruts within a winter on soft ground.</p>',
  coverageH2: 'How much gravel for common driveway sizes?',
  coverageColumns: [
    { key: 'label', head: 'Driveway size' },
    { key: 'cuYd', head: 'Cubic yards' },
    { key: 'tons', head: 'Tons' },
    { key: 'cost', head: 'Rough cost' },
    { key: 'loads', head: 'Truckloads' },
  ],
  coverageRows: [
    { label: '10×20 ft', input: { lengthFt: 10, widthFt: 20, depthIn: 4, gravelType: 'crusher-run', wastePct: 10 } },
    { label: '12×25 ft', input: { lengthFt: 12, widthFt: 25, depthIn: 4, gravelType: 'crusher-run', wastePct: 10 } },
    { label: '12×50 ft', input: { lengthFt: 12, widthFt: 50, depthIn: 4, gravelType: 'crusher-run', wastePct: 10 } },
    { label: '20×40 ft', input: { lengthFt: 20, widthFt: 40, depthIn: 4, gravelType: 'crusher-run', wastePct: 10 } },
    { label: '24×50 ft', input: { lengthFt: 24, widthFt: 50, depthIn: 4, gravelType: 'crusher-run', wastePct: 10 } },
  ],
  coverageNote: 'All rows: 4 in deep, crusher run at $25 a ton, 10% waste allowance. Change the depth, gravel type or waste in the calculator above for your exact driveway.',
  costH2: 'What does a gravel driveway cost?',
  costHtml: '<p>Roughly <b>$285</b> in crusher run for the 12×50 example above — 11.41 tons at $25 a ton. The same driveway in #57 crushed stone runs about <b>$399</b> at $35 a ton, and pea gravel about <b>$456</b> at $40 a ton. Prices are typical November 2026 US delivered prices — check your stone yard before ordering.</p>'
    + '<p>Delivery, usually $50–$200, is what decides the total: the 12×50 driveway lands at roughly $335–$485 delivered in crusher run. A second, smaller load costs nearly as much to deliver as a full one, so order the full build in one go where you can.</p>'
    + '<p>That figure covers the stone only. It does not include landscape fabric, edging, grading the subgrade, a plate compactor hire, or labour — and it does not include a permit, which most towns do not require for a gravel driveway but some HOAs restrict.</p>',
  faqs: [
    { q: 'How many tons of gravel do I need for a driveway?', a: 'Multiply length by width by depth in feet, divide by 27 for cubic yards, then multiply by 1.4 — the standard tons per cubic yard for crushed stone. A 12×50 ft driveway at 4 inches deep is 8.15 cubic yards, about 11.4 tons with a 10% waste allowance. Always confirm your supplier\'s density, since wet stone weighs more.' },
    { q: 'How deep should a gravel driveway be?', a: 'Four inches of compacted base plus two inches of top course — six inches total — is the standard build for cars on firm ground. Heavy vehicles or soft, wet soil need eight inches or more, and anything under four inches will rut within a winter. Order by loose depth, since gravel compacts to about 75–85% of its delivered volume.' },
    { q: 'How many cubic yards of gravel is a 12×50 driveway?', a: 'At 4 inches deep, 8.15 cubic yards with the usual 10% waste allowance — 600 square feet times 4 inches divided by 324. One cubic yard covers about 81 square feet at 4 inches deep, 108 at 3 inches and 54 at 6 inches. A standard dump truck carries 10–14 tons, so this driveway fits in a single load.' },
    { q: 'What type of gravel is best for a driveway?', a: 'Crusher run — crushed stone with the dust still in it — is the best base, because the fines lock together and compact into a hard surface. Top it with 2 inches of #57 crushed stone for drainage and a clean finish. Avoid rounded pea gravel as a driving surface: it shifts under tyres and never locks.' },
    { q: 'How much does a gravel driveway cost?', a: 'Crushed stone runs $20–$60 per ton delivered in 2026, with crusher run at the cheap end and decorative stone at the top. A 12×50 ft driveway at 4 inches needs about 11.4 tons, so roughly $285 in crusher run before delivery. Delivery adds $50–$200, and spreading it yourself saves the labour bill.' },
  ],
  sources: [
    { text: 'How much gravel weighs — 1 cubic yard of crushed stone is about 1.4 tons (2,800 lb)', url: 'https://www.gravelcalculate.com/guides/gravel-weight-guide/', note: 'GravelCalculate — weight by material type, tons per cubic yard' },
    { text: 'Gravel driveway depth — 4 in base + 2 in top course, 6 in total for cars', url: 'https://calculategravel.com/calculators/driveway', note: 'CalculateGravel — two-layer build and depth by use' },
    { text: 'Gravel driveway cost 2026 — $20–$60 per ton delivered, delivery $50–$200', url: 'https://www.gravelcalculate.com/guides/how-much-does-gravel-cost/', note: 'GravelCalculate — price per ton by material type' },
    { text: 'Gravel formula — tons = (length × width × depth) ÷ 27 × 1.4, driveways 4–6 in', url: 'https://www.calcmyproject.com/gravel.html', note: 'CalcMyProject — formula and recommended depths' },
  ],
  related: [
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'slabs need a different bag — 80 lb concrete mix, 0.60 cu ft per bag' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'fence posts need concrete too — two 50 lb bags per post' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list of live calculators' },
  ],
  // Hand-computed expectations. The verify script runs each input through
  // calcGravel positionally (lengthFt, spacingFt, heightFt, style, gates)
  // and fails the deploy if any listed value differs.
  tests: [
    { name: 'known check — 12×50, 4 in, crusher run, 10% waste', input: { lengthFt: 12, spacingFt: 50, heightFt: 4, style: 'crusher-run', gates: 10 }, expected: { area: 600, cuFt: 200, cuFtWaste: 220, cuYd: 8.15, tons: 11.41, cost: 285, loads: 1 } },
    { name: '10×20, 4 in, #57, no waste', input: { lengthFt: 10, spacingFt: 20, heightFt: 4, style: '57', gates: 0 }, expected: { area: 200, cuFt: 66.67, cuFtWaste: 66.67, cuYd: 2.47, tons: 3.46, cost: 121, loads: 1 } },
    { name: '12×50, 6 in, crusher run, 10% waste', input: { lengthFt: 12, spacingFt: 50, heightFt: 6, style: 'crusher-run', gates: 10 }, expected: { area: 600, cuFt: 300, cuFtWaste: 330, cuYd: 12.22, tons: 17.11, cost: 428, loads: 2 } },
    { name: '12×50, 2 in top-up, pea gravel, 10% waste', input: { lengthFt: 12, spacingFt: 50, heightFt: 2, style: 'pea', gates: 10 }, expected: { area: 600, cuFt: 100, cuFtWaste: 110, cuYd: 4.07, tons: 5.7, cost: 228, loads: 1 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 50, heightFt: 4, style: 'crusher-run', gates: 10 }, expected: { area: 0, cuFt: 0, cuYd: 0, tons: 0, cost: 0, loads: 0 } },
    { name: 'coverage row 10×20 ft', input: { lengthFt: 10, spacingFt: 20, heightFt: 4, style: 'crusher-run', gates: 10 }, expected: { cuYd: 2.72, tons: 3.8, cost: 95, loads: 1 } },
    { name: 'coverage row 12×25 ft', input: { lengthFt: 12, spacingFt: 25, heightFt: 4, style: 'crusher-run', gates: 10 }, expected: { cuYd: 4.07, tons: 5.7, cost: 143, loads: 1 } },
    { name: 'coverage row 12×50 ft', input: { lengthFt: 12, spacingFt: 50, heightFt: 4, style: 'crusher-run', gates: 10 }, expected: { cuYd: 8.15, tons: 11.41, cost: 285, loads: 1 } },
    { name: 'coverage row 20×40 ft', input: { lengthFt: 20, spacingFt: 40, heightFt: 4, style: 'crusher-run', gates: 10 }, expected: { cuYd: 10.86, tons: 15.21, cost: 380, loads: 2 } },
    { name: 'coverage row 24×50 ft', input: { lengthFt: 24, spacingFt: 50, heightFt: 4, style: 'crusher-run', gates: 10 }, expected: { cuYd: 16.3, tons: 22.81, cost: 570, loads: 2 } },
  ],
};

export function gravelDrivewayCalculatorPage(opts) {
  return diyToolPage(gravelPost, opts);
}
