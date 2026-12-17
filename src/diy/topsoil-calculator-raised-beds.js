// Post 5 — Topsoil Calculator for Raised Beds. Live 2026-11-18.
// Maths (hand-verified, see tests below and scripts/diy-verify.js):
//  area      = length x width (sq ft).
//  cuFt      = area x depth/12 (depth in inches -> feet).
//  cuFtWaste = cuFt x (1 + waste/100); default waste 10% for settling
//              and uneven ground. Rounded to 2 dp before bag division so
//              a mathematically exact count never rounds up on
//              floating-point noise (epsilon guard).
//  cuYd      = cuFtWaste / 27 (1 cubic yard = 27 cubic feet).
//  bags      = ceil(cuFtWaste / bag size): 0.75 cu ft is the standard
//              bag (about 40 lb), 1 cu ft the larger size. 36 x 0.75 cu ft
//              bags per cubic yard, 27 x 1 cu ft bags. One 0.75 cu ft bag
//              covers 0.75 sq ft at 12 in deep; one cubic yard covers
//              27 sq ft at 12 in.
//  weightLb  = cuYd x 2,100 lb (dry screened topsoil per cubic yard;
//              up to 2,700 lb wet — the page says to plan on the wet
//              number for wheelbarrow trips).
//  cost      = bags x rough Nov 2026 US typical price: 0.75 cu ft $3,
//              1 cu ft $4. Labelled rough on the page; never a quote.
//  bulkCost  = cuYd x $35 (typical bulk screened topsoil per cubic
//              yard). Delivery ($50-100) is NOT included — the page says
//              so, and bulk only clearly wins past ~2 cu yd once delivery
//              is added.
//  Check case 4x8 ft, 12 in, 10% waste: 32 cu ft, 35.2 with waste,
//  1.30 cu yd, 47 x 0.75 cu ft bags (36 x 1 cu ft), 2,730 lb, $141.
//  Matches the independent worked examples in the sources below exactly
//  (PonderLoop: 1.19 cu yd + 10% = 1.30 cu yd -> 47 bags;
//  HomeYardMath: 1.30 cu yd, 2,730 lb, 47 bags).

import { diyToolPage } from './template.js';

export function calcTopsoil(lengthFt, widthFt, depthIn, bagCuFt, wastePct) {
  // The coverage table in template.js calls the calculator with a single
  // input object; the verify script and the glue script call it
  // positionally. Accept both, like calcMulch does — without this the
  // live coverage table renders all zeros.
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt;
    widthFt = o.widthFt != null ? o.widthFt : o.spacingFt;
    depthIn = o.depthIn != null ? o.depthIn : o.heightFt;
    bagCuFt = o.bagCuFt != null ? o.bagCuFt : o.style;
    wastePct = o.wastePct != null ? o.wastePct : o.gates;
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var wid = Math.max(0, Number(widthFt) || 0);
  var depth = Number(depthIn) || 12;
  depth = depth >= 18 ? 18 : (depth >= 12 ? 12 : 6);
  var bag = bagCuFt === 1 ? 1 : 0.75;
  var waste = wastePct === 0 ? 0 : 10;
  if (len <= 0 || wid <= 0) return { area: 0, cuFt: 0, cuFtWaste: 0, cuYd: 0, bags075: 0, bags1: 0, bags: 0, weightLb: 0, cost: 0, bulkCost: 0, shopping: [] };
  var area = len * wid;
  var cuFt = Math.round(area * depth / 12 * 100) / 100;
  var cuFtWaste = Math.round(area * depth / 12 * (1 + waste / 100) * 100) / 100;
  var cuYd = Math.round(cuFtWaste / 27 * 100) / 100;
  var bags075 = Math.ceil(area * depth / 12 * (1 + waste / 100) / 0.75 - 1e-9);
  var bags1 = Math.ceil(area * depth / 12 * (1 + waste / 100) / 1 - 1e-9);
  var bags = bag === 1 ? bags1 : bags075;
  var price = bag === 1 ? 4 : 3;
  var cost = Math.round(bags * price);
  var bulkCost = Math.round(cuYd * 35);
  var weightLb = Math.round(cuYd * 2100);
  var shopping = [];
  shopping.push(bags + ' x ' + bag + ' cu ft bags topsoil');
  shopping.push(cuYd + ' cu yd bulk topsoil if you order a truck instead');
  shopping.push(area + ' sq ft of landscape fabric for the bed bottom (optional)');
  return { area: area, cuFt: cuFt, cuFtWaste: cuFtWaste, cuYd: cuYd, bags075: bags075, bags1: bags1, bags: bags, weightLb: weightLb, cost: cost, bulkCost: bulkCost, shopping: shopping };
}

export const topsoilPost = {
  slug: 'topsoil-calculator-raised-beds',
  path: '/diy/topsoil-calculator-raised-beds',
  title: 'Topsoil Calculator for Raised Beds: Soil for a 4×8 Bed',
  h1: 'Topsoil calculator for raised beds: how much soil for a 4×8 bed?',
  keyword: 'topsoil calculator for raised beds',
  description: 'Topsoil calculator for raised beds: work out cubic yards, 0.75 cu ft bags and bulk cost for any bed, with a shopping list and worked example.',
  toolName: 'Topsoil Calculator for Raised Beds',
  featureList: 'Topsoil volume in cubic feet and cubic yards, 0.75 cu ft and 1 cu ft bag counts, 10% settling allowance, soil weight, bulk-vs-bags cost comparison, shopping list',
  crumb: 'Topsoil calculator for raised beds',
  lastUpdated: 'November 18, 2026',
  quickAnswer: 'A standard 4×8 ft raised bed filled 12 inches deep needs 47 bags of topsoil, or about a cubic yard and a third in bulk. With the usual 10% settling allowance that is about 35 cubic feet — 36 bags if you buy the larger 1 cu ft size. Enter your own bed size below and the calculator gives you the bag count, the bulk price and a shopping list.',
  intro: 'Topsoil is sold by the bag but priced by the yard, and the two units hide the real question: how many bags do I actually need for this bed? One 0.75 cu ft bag covers less than a square foot at 12 inches deep, one cubic yard covers 27, and a single 4×8 bed sits right where bulk starts to look tempting. Work out your bed below before you load the cart.',
  calcFn: calcTopsoil,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Length (feet)<br><input id="t-length" type="number" min="0" value="4" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Width (feet)<br><input id="t-width" type="number" min="0" value="8" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Fill depth<br><select id="t-depth" style="width:100%;padding:10px;margin:6px 0 12px"><option value="6">6 in (shallow roots)</option><option value="12" selected>12 in (standard)</option><option value="18">18 in (deep roots)</option></select></label>'
    + '<label style="flex:1">Bag size<br><select id="t-bag" style="width:100%;padding:10px;margin:6px 0 12px"><option value="0.75" selected>0.75 cu ft bags</option><option value="1">1 cu ft bags</option></select></label>'
    + '<label style="flex:1">Settling allowance<br><select id="t-waste" style="width:100%;padding:10px;margin:6px 0 12px"><option value="10" selected>10% (recommended)</option><option value="0">0% (exact)</option></select></label></span>'
    + '<p><button class="btn" onclick="calcTopsoilUI()">Calculate topsoil</button></p>'
    + '<label>Your shopping list<br><textarea id="t-list" rows="4" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copyTopsoilList()">Copy shopping list</button> <span id="t-copied" style="color:#0b6b5e"></span></p>',
  glueScript: 'function tnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcTopsoilUI(){'
    + 'var len=tnum("t-length",4);var wid=tnum("t-width",8);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter a length and a width in feet to calculate.</p>";document.getElementById("t-list").value="";return;}'
    + 'var r=calcTopsoil(len,wid,tnum("t-depth",12),tnum("t-bag",0.75),tnum("t-waste",10));'
    + 'var html="<h3>Your topsoil</h3><p>Area: <b>"+r.area+" sq ft</b><br>Volume: <b>"+r.cuFt+" cu ft</b> ("+r.cuFtWaste+" cu ft with settling)<br>Cubic yards: <b>"+r.cuYd+" cu yd</b><br>0.75 cu ft bags: <b>"+r.bags075+"</b><br>1 cu ft bags: <b>"+r.bags1+"</b><br>Weight: <b>about "+r.weightLb.toLocaleString()+" lb</b><br>Rough cost in bags: <b>$"+r.cost.toLocaleString()+"</b> (November 2026 prices — check your store)<br>Same amount in bulk: <b>about $"+r.bulkCost.toLocaleString()+"</b> in material, before delivery</p>";'
    + 'res.innerHTML=html;'
    + 'document.getElementById("t-list").value=r.shopping.join("\\n");document.getElementById("t-copied").textContent="";}'
    + 'function copyTopsoilList(){var el=document.getElementById("t-list");el.select();try{navigator.clipboard.writeText(el.value);}catch(e){document.execCommand("copy");}document.getElementById("t-copied").textContent="Shopping list copied.";}'
    + 'calcTopsoilUI();',
  formulaH2: 'How do you calculate how much topsoil a raised bed needs?',
  formulaHtml: '<p>Four pieces of arithmetic, all from the size of your bed:</p><ul>'
    + '<li><b>Area.</b> Length × width in feet. 4 × 8 = 32 sq ft.</li>'
    + '<li><b>Volume.</b> Area × depth in feet — depth in inches ÷ 12 first. 32 × (12 ÷ 12) = 32 cu ft.</li>'
    + '<li><b>Cubic yards.</b> Divide cubic feet by 27 — one cubic yard is 3 ft × 3 ft × 3 ft. 32 ÷ 27 = 1.19 cu yd.</li>'
    + '<li><b>Bags.</b> Divide cubic feet by the bag size — 0.75 cu ft for the standard bag, 1 cu ft for the larger one — and round up. 32 ÷ 0.75 = 42.7, so 43 bags of 0.75 cu ft, or 32 bags of 1 cu ft. Add 10% first for settling and uneven ground: 35.2 ÷ 0.75 = 46.9, so 47 bags.</li></ul>'
    + '<p>Depth: 12 inches is the standard for a raised vegetable bed; 6 inches for shallow-rooted greens and herbs, 18 inches for deep-rooted crops like carrots and parsnips — or for any bed sitting on concrete, where roots cannot reach into the ground below. Soil settles 10 to 15% in its first year, so a bed filled to the brim ends up a few inches short — the 10% allowance covers that.</p>',
  exampleH2: 'How much soil does a 4×8 raised bed need?',
  workedExampleHtml: '<p>A 4×8 ft raised bed, 12 in deep, using 0.75 cu ft bags with a 10% settling allowance:</p><ul>'
    + '<li>Area: 4 × 8 = <b>32 sq ft</b></li>'
    + '<li>Volume: 32 × (12 ÷ 12) = <b>32 cu ft</b> = 1.19 cu yd</li>'
    + '<li>With 10% settling: 32 × 1.10 = <b>35.2 cu ft</b> = 1.30 cu yd</li>'
    + '<li>0.75 cu ft bags: 35.2 ÷ 0.75 = 46.9 → <b>47 bags</b></li>'
    + '<li>1 cu ft bags: 35.2 ÷ 1 = <b>36 bags</b></li>'
    + '<li>Weight: 1.30 cu yd × 2,100 lb = <b>about 2,730 lb</b> — plan on the wet weight, up to 3,500 lb after rain</li>'
    + '<li>Rough material cost: 47 bags × $3 = <b>$141</b> — or about $46 in bulk at $35 a cubic yard, before delivery</li></ul>'
    + '<p>Forty-seven bags weigh roughly 1,900 lb and fill most of a pickup bed — more than a car trunk holds, so plan several trips or a delivery. Past about 2 cubic yards, ask your landscape supplier for a bulk quote — the same soil costs roughly a third as much per yard.</p>',
  coverageH2: 'How much topsoil for common raised bed sizes?',
  coverageColumns: [
    { key: 'label', head: 'Bed size' },
    { key: 'cuYd', head: 'Cubic yards' },
    { key: 'bags075', head: '0.75 cu ft bags' },
    { key: 'bags1', head: '1 cu ft bags' },
    { key: 'weightLb', head: 'Weight (lb)' },
    { key: 'cost', head: 'Rough cost (bags)' },
  ],
  coverageRows: [
    { label: '2×4 ft', input: { lengthFt: 2, widthFt: 4, depthIn: 12, bagCuFt: 0.75, wastePct: 10 } },
    { label: '3×6 ft', input: { lengthFt: 3, widthFt: 6, depthIn: 12, bagCuFt: 0.75, wastePct: 10 } },
    { label: '4×4 ft', input: { lengthFt: 4, widthFt: 4, depthIn: 12, bagCuFt: 0.75, wastePct: 10 } },
    { label: '4×8 ft', input: { lengthFt: 4, widthFt: 8, depthIn: 12, bagCuFt: 0.75, wastePct: 10 } },
    { label: '4×12 ft', input: { lengthFt: 4, widthFt: 12, depthIn: 12, bagCuFt: 0.75, wastePct: 10 } },
  ],
  coverageNote: 'All rows: 12 in deep, 10% settling allowance, cost column for 0.75 cu ft bags at $3. Change the depth, bag size or waste in the calculator above for your exact bed.',
  costH2: 'What does topsoil for a raised bed cost — and when does bulk beat bags?',
  costHtml: '<p>Roughly <b>$141</b> in bags for the 4×8 example above — 47 bags of 0.75 cu ft topsoil at $3. The same 1.30 cubic yards in bulk costs about <b>$46</b> in material at $35 a yard, before delivery. Prices are typical November 2026 US prices — check your supplier before ordering.</p>'
    + '<p>Delivery, usually $50–100, is what decides it: for one 4×8 bed the two routes land close — bags at $141 against bulk at roughly $96–146 delivered — so bags win if you can haul them yourself. Bulk pulls clearly ahead past about 2 cubic yards, roughly two 4×8 beds, where the delivered bulk total is well under the bag price.</p>'
    + '<p>That figure covers the topsoil only. It does not include compost or garden mix to blend with it, landscape fabric, tools, or delivery — and it does not include the time to fill and level the bed, which is the real cost of a big one. Do not fill a bed with topsoil alone: on its own it compacts and drains poorly, so blend in compost — about 70% topsoil to 30% compost is a common starting mix.</p>',
  faqs: [
    { q: 'How much soil do I need for a 4×8 raised bed?', a: 'A 4×8 ft raised bed filled 12 inches deep needs 32 cubic feet of soil, or 1.19 cubic yards before waste. Add the usual 10% settling allowance and that becomes 35.2 cubic feet — 1.3 cubic yards, or 47 bags of the standard 0.75 cu ft size. At 6 inches deep the same bed needs exactly half that amount.' },
    { q: 'How deep should soil be in a raised bed?', a: 'Twelve inches is the standard depth for a raised vegetable bed — enough for tomatoes, peppers, beans and squash, whose roots mostly sit in the top foot of soil. Leafy greens and herbs manage with 6 to 8 inches, while deep-rooted crops like carrots and parsnips want 18 inches. Beds on concrete need the full 18 inches.' },
    { q: 'How many bags of topsoil make a cubic yard?', a: 'Thirty-six bags of the standard 0.75 cu ft size make one cubic yard, or 27 bags of the larger 1 cu ft size. With the usual 10% waste allowance, plan on 40 bags of 0.75 cu ft per yard instead. Go by the cubic-foot figure printed on the bag, not the weight.' },
    { q: 'Should I buy topsoil in bags or in bulk?', a: 'Bags win for a single small bed: no delivery fee, no minimum order, and you can carry a few at a time. Bulk wins once you pass about 1.1 cubic yards — roughly 40 bags — because a yard of bulk topsoil costs about $35 against $107 for the same volume in bags. Compare delivered totals, not per-yard prices.' },
    { q: 'How heavy is a cubic yard of topsoil?', a: 'About 2,100 lb dry, or roughly a ton, and up to 2,700 lb after rain — soil weight moves with moisture, so plan wheelbarrow trips on the wet number. A 4×8 bed at 12 inches deep weighs about 2,730 lb in bulk, which is why most people order a delivery rather than hauling 47 bags home in a car trunk.' },
  ],
  sources: [
    { text: 'Topsoil calculator — 4×8 bed at 12 in is 1.19 cu yd, 47 bags with 10% waste; 10–12 in for raised beds', url: 'https://www.ponderloop.com/calculators/topsoil/', note: 'PonderLoop — formula, bag counts and depth guidance' },
    { text: 'Topsoil calculator — 0.75 cu ft bags at $2.98, bulk $35 per cu yd, 2,100 lb per cu yd, break-even near 1.1 cu yd', url: 'https://homeyardmath.com/mulch-soil/topsoil-calculator', note: 'HomeYardMath — bag and bulk prices, weight, break-even' },
    { text: 'Raised beds work best at 12 to 18 inches deep for most vegetables', url: 'https://www.gardenary.com/blog/raised-beds-garden-design-questions', note: 'Gardenary — depth guidance by crop and surface' },
    { text: 'Soil calculator — a 4×8 bed at 12 in needs about 1.2 cu yd (32 cu ft); do not fill with topsoil alone', url: 'https://eartheasy.com/pages/soil-calculator', note: 'Eartheasy — bed sizes, bag sizes and blend advice' },
  ],
  related: [
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'slabs need a different bag — 80 lb concrete mix, 0.60 cu ft per bag' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list of live calculators' },
  ],
  // Hand-computed expectations. The verify script runs each input through
  // calcTopsoil positionally (lengthFt, spacingFt, heightFt, style, gates)
  // and fails the deploy if any listed value differs.
  tests: [
    { name: 'known check — 4×8, 12 in, 0.75 cu ft, 10% waste', input: { lengthFt: 4, spacingFt: 8, heightFt: 12, style: 0.75, gates: 10 }, expected: { area: 32, cuFt: 32, cuFtWaste: 35.2, cuYd: 1.3, bags075: 47, bags1: 36, bags: 47, weightLb: 2730, cost: 141, bulkCost: 46 } },
    { name: '4×8, 12 in, 1 cu ft, 10% waste', input: { lengthFt: 4, spacingFt: 8, heightFt: 12, style: 1, gates: 10 }, expected: { area: 32, cuFt: 32, cuFtWaste: 35.2, cuYd: 1.3, bags075: 47, bags1: 36, bags: 36, weightLb: 2730, cost: 144, bulkCost: 46 } },
    { name: '4×8, 12 in, 0.75 cu ft, no waste', input: { lengthFt: 4, spacingFt: 8, heightFt: 12, style: 0.75, gates: 0 }, expected: { area: 32, cuFt: 32, cuFtWaste: 32, cuYd: 1.19, bags075: 43, bags1: 32, bags: 43, weightLb: 2499, cost: 129, bulkCost: 42 } },
    { name: '4×4, 6 in, 0.75 cu ft, 10% waste', input: { lengthFt: 4, spacingFt: 4, heightFt: 6, style: 0.75, gates: 10 }, expected: { area: 16, cuFt: 8, cuFtWaste: 8.8, cuYd: 0.33, bags075: 12, bags1: 9, bags: 12, weightLb: 693, cost: 36, bulkCost: 12 } },
    { name: '8×8, 18 in, 0.75 cu ft, 10% waste', input: { lengthFt: 8, spacingFt: 8, heightFt: 18, style: 0.75, gates: 10 }, expected: { area: 64, cuFt: 96, cuFtWaste: 105.6, cuYd: 3.91, bags075: 141, bags1: 106, bags: 141, weightLb: 8211, cost: 423, bulkCost: 137 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 8, heightFt: 12, style: 0.75, gates: 10 }, expected: { area: 0, cuFt: 0, cuYd: 0, bags075: 0, bags1: 0, bags: 0, weightLb: 0, cost: 0, bulkCost: 0 } },
    { name: 'coverage row 2×4 ft', input: { lengthFt: 2, spacingFt: 4, heightFt: 12, style: 0.75, gates: 10 }, expected: { cuYd: 0.33, bags075: 12, bags1: 9, weightLb: 693, cost: 36, bulkCost: 12 } },
    { name: 'coverage row 3×6 ft', input: { lengthFt: 3, spacingFt: 6, heightFt: 12, style: 0.75, gates: 10 }, expected: { cuYd: 0.73, bags075: 27, bags1: 20, weightLb: 1533, cost: 81, bulkCost: 26 } },
    { name: 'coverage row 4×4 ft', input: { lengthFt: 4, spacingFt: 4, heightFt: 12, style: 0.75, gates: 10 }, expected: { cuYd: 0.65, bags075: 24, bags1: 18, weightLb: 1365, cost: 72, bulkCost: 23 } },
    { name: 'coverage row 4×8 ft', input: { lengthFt: 4, spacingFt: 8, heightFt: 12, style: 0.75, gates: 10 }, expected: { cuYd: 1.3, bags075: 47, bags1: 36, weightLb: 2730, cost: 141, bulkCost: 46 } },
    { name: 'coverage row 4×12 ft', input: { lengthFt: 4, spacingFt: 12, heightFt: 12, style: 0.75, gates: 10 }, expected: { cuYd: 1.96, bags075: 71, bags1: 53, weightLb: 4116, cost: 213, bulkCost: 69 } },
  ],
};

export function topsoilCalculatorPage(opts) {
  return diyToolPage(topsoilPost, opts);
}
