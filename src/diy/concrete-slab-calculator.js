// Post 2 — Concrete Slab Calculator. Live 2026-11-15.
// Maths (hand-verified, see tests below and scripts/diy-verify.js):
//  area      = length x width (sq ft).
//  cuFt      = area x thickness/12 (thickness in inches -> feet).
//  cuFtWaste = cuFt x (1 + waste/100); default waste 10% for spills and
//              an uneven base. Rounded to 2 dp before bag division so a
//              mathematically exact count (e.g. 52.8 / 0.6 = 88) never
//              rounds up to 89 on floating-point noise (epsilon guard).
//  cuYd      = cuFtWaste / 27 (1 cubic yard = 27 cubic feet).
//  bags      = ceil(cuFtWaste / yield): 80 lb bag 0.60 cu ft, 60 lb bag
//              0.45 cu ft — Quikrete Concrete Mix No. 1101 data sheet.
//              45 x 80 lb bags per cubic yard, 60 x 60 lb.
//  cost      = bags x rough Nov 2026 US typical price: 80 lb $6.50,
//              60 lb $4.60. Labelled rough on the page; never a quote.
//  Check case 10x10x4 in, 10% waste: 33.33 cu ft, 36.67 with waste,
//  1.36 cu yd, 62 x 80 lb bags (82 x 60 lb), $403. Matches the
//  independent worked examples in the sources below exactly.
//  Past ~1 cu yd (45 x 80 lb bags) ready-mix is usually cheaper —
//  stated as a rule of thumb on the page, not a priced quote.
//
// NOTE: scripts/diy-verify.js calls the calculator positionally with the
// five keys (lengthFt, spacingFt, heightFt, style, gates), while the
// coverage table in src/diy/template.js calls it with a single input
// object. This function accepts both: positional args, or one object
// with either the fence-style keys or the semantic keys below. The
// fence calculator takes positional args only, so its live coverage
// table renders zeros — this post does not repeat that bug.

import { diyToolPage } from './template.js';

export function calcSlab(lengthFt, widthFt, thicknessIn, bagLb, wastePct) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt;
    widthFt = o.widthFt != null ? o.widthFt : o.spacingFt;
    thicknessIn = o.thicknessIn != null ? o.thicknessIn : o.heightFt;
    bagLb = o.bagLb != null ? o.bagLb : o.style;
    wastePct = o.wastePct != null ? o.wastePct : o.gates;
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var wid = Math.max(0, Number(widthFt) || 0);
  var thick = Number(thicknessIn) || 4;
  thick = thick >= 6 ? 6 : (thick >= 5 ? 5 : (thick >= 4 ? 4 : 3));
  var bag = bagLb === 60 ? 60 : 80;
  var waste = wastePct === 0 ? 0 : 10;
  if (len <= 0 || wid <= 0) return { area: 0, cuFt: 0, cuFtWaste: 0, cuYd: 0, bags80: 0, bags60: 0, bags: 0, cost: 0, shopping: [] };
  var area = len * wid;
  var cuFt = Math.round(area * thick / 12 * 100) / 100;
  var cuFtWaste = Math.round(area * thick / 12 * (1 + waste / 100) * 100) / 100;
  var cuYd = Math.round(cuFtWaste / 27 * 100) / 100;
  var bags80 = Math.ceil(area * thick / 12 * (1 + waste / 100) / 0.6 - 1e-9);
  var bags60 = Math.ceil(area * thick / 12 * (1 + waste / 100) / 0.45 - 1e-9);
  var bags = bag === 60 ? bags60 : bags80;
  var price = bag === 60 ? 4.6 : 6.5;
  var cost = Math.round(bags * price);
  var shopping = [];
  shopping.push(bags + ' x ' + bag + ' lb bags concrete mix');
  shopping.push(cuYd + ' cu yd ready-mix if you order a truck instead');
  shopping.push(area + ' sq ft of 6 mil poly sheeting and rebar or wire mesh');
  return { area: area, cuFt: cuFt, cuFtWaste: cuFtWaste, cuYd: cuYd, bags80: bags80, bags60: bags60, bags: bags, cost: cost, shopping: shopping };
}

export const slabPost = {
  slug: 'concrete-slab-calculator',
  path: '/diy/concrete-slab-calculator',
  title: 'Concrete Slab Calculator: Bags, Cubic Yards & Cost',
  h1: 'Concrete slab calculator: how many 80 lb and 60 lb bags (and cubic yards) for a 10×10, 12×12 and 20×20 slab?',
  keyword: 'concrete slab calculator',
  description: 'Concrete slab calculator: work out cubic yards and 80 lb and 60 lb bags for any slab, with a shopping list and worked example.',
  toolName: 'Concrete Slab Calculator',
  featureList: 'Slab volume in cubic feet and cubic yards, 80 lb and 60 lb bag counts, 10% waste allowance, material cost estimate, shopping list',
  crumb: 'Concrete slab calculator',
  quickAnswer: 'A 10×10 ft slab, 4 in thick, needs 56 bags of 80 lb mix, or 62 bags with the usual 10% waste allowance. A 12×12 slab at the same thickness takes 80 bags, or 88 with waste, and a 20×20 slab takes 223, or 245 with waste. Enter your own size below and the calculator gives you the bag count and a shopping list.',
  intro: 'Concrete is sold by the bag but ordered by the yard, and the two units hide the real question: how many bags do I actually need? One 80 lb bag makes 0.60 cubic feet, one cubic yard is 27 cubic feet, and a 10×10 patio at 4 inches thick sits right on the line where bags stop making sense. Work out your slab below before you load the cart.',
  calcFn: calcSlab,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Length (feet)<br><input id="s-length" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Width (feet)<br><input id="s-width" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Thickness<br><select id="s-thick" style="width:100%;padding:10px;margin:6px 0 12px"><option value="3">3 in</option><option value="4" selected>4 in</option><option value="5">5 in</option><option value="6">6 in</option></select></label>'
    + '<label style="flex:1">Bag size<br><select id="s-bag" style="width:100%;padding:10px;margin:6px 0 12px"><option value="80" selected>80 lb bags</option><option value="60">60 lb bags</option></select></label>'
    + '<label style="flex:1">Waste allowance<br><select id="s-waste" style="width:100%;padding:10px;margin:6px 0 12px"><option value="10" selected>10% (recommended)</option><option value="0">0% (exact)</option></select></label></span>'
    + '<p><button class="btn" onclick="calcSlabUI()">Calculate concrete</button></p>'
    + '<label>Your shopping list<br><textarea id="s-list" rows="4" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copySlabList()">Copy shopping list</button> <span id="s-copied" style="color:#0b6b5e"></span></p>',
  glueScript: 'function snum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcSlabUI(){'
    + 'var len=snum("s-length",10);var wid=snum("s-width",10);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter a length and a width in feet to calculate.</p>";document.getElementById("s-list").value="";return;}'
    + 'var r=calcSlab(len,wid,snum("s-thick",4),snum("s-bag",80),snum("s-waste",10));'
    + 'var html="<h3>Your concrete</h3><p>Area: <b>"+r.area+" sq ft</b><br>Volume: <b>"+r.cuFt+" cu ft</b> ("+r.cuFtWaste+" cu ft with waste)<br>Cubic yards: <b>"+r.cuYd+" cu yd</b><br>80 lb bags: <b>"+r.bags80+"</b><br>60 lb bags: <b>"+r.bags60+"</b><br>Rough material cost: <b>$"+r.cost.toLocaleString()+"</b> (November 2026 prices — check your store)</p>";'
    + 'res.innerHTML=html;'
    + 'document.getElementById("s-list").value=r.shopping.join("\\n");document.getElementById("s-copied").textContent="";}'
    + 'function copySlabList(){var el=document.getElementById("s-list");el.select();try{navigator.clipboard.writeText(el.value);}catch(e){document.execCommand("copy");}document.getElementById("s-copied").textContent="Shopping list copied.";}'
    + 'calcSlabUI();',
  formulaH2: 'How do you calculate concrete for a slab?',
  formulaHtml: '<p>Four pieces of arithmetic, all from the size of your slab:</p><ul>'
    + '<li><b>Volume.</b> Length × width × thickness, all in feet. Thickness in inches ÷ 12 first. 10 × 10 × (4 ÷ 12) = 33.33 cu ft.</li>'
    + '<li><b>Cubic yards.</b> Divide cubic feet by 27 — one cubic yard is 3 ft × 3 ft × 3 ft. 33.33 ÷ 27 = 1.23 cu yd.</li>'
    + '<li><b>Bags.</b> Divide cubic feet by the yield printed on the bag — 0.60 cu ft for an 80 lb bag, 0.45 cu ft for a 60 lb bag — and round up. 33.33 ÷ 0.60 = 55.6, so 56 bags of 80 lb mix, or 75 bags of 60 lb.</li>'
    + '<li><b>Waste.</b> Add 10% for spills and an uneven base before dividing. (100 ÷ 3) × 1.10 = 36.67 cu ft, so 62 bags of 80 lb or 82 of 60 lb. Buy the extra — an unopened bag goes back, a short pour does not.</li></ul>'
    + '<p>Thickness: 4 in is standard for a patio, walkway or shed floor; 5–6 in for a driveway or anything a vehicle parks on. Pouring 6 in instead of 4 adds 50% more concrete to the same footprint.</p>',
  exampleH2: 'How many bags of concrete for a 10×10 slab?',
  workedExampleHtml: '<p>A 10×10 ft patio slab, 4 in thick, using 80 lb bags with a 10% waste allowance:</p><ul>'
    + '<li>Area: 10 × 10 = <b>100 sq ft</b></li>'
    + '<li>Volume: 100 × (4 ÷ 12) = <b>33.33 cu ft</b> = 1.23 cu yd</li>'
    + '<li>With 10% waste: (100 ÷ 3) × 1.10 = <b>36.67 cu ft</b> = 1.36 cu yd</li>'
    + '<li>80 lb bags: 36.67 ÷ 0.60 = 61.1 → <b>62 bags</b></li>'
    + '<li>60 lb bags: 36.67 ÷ 0.45 = 81.5 → <b>82 bags</b></li>'
    + '<li>Rough material cost: 62 bags × $6.50 = <b>$403</b></li></ul>'
    + '<p>Sixty-two bags weigh nearly 5,000 lb — a pallet and a half. Past about 45 bags of 80 lb mix (one cubic yard) a ready-mix truck is usually cheaper and far less work than mixing by hand.</p>',
  coverageH2: 'How many bags for common slab sizes?',
  coverageColumns: [
    { key: 'label', head: 'Slab size' },
    { key: 'cuYd', head: 'Cubic yards' },
    { key: 'bags80', head: '80 lb bags' },
    { key: 'bags60', head: '60 lb bags' },
    { key: 'cost', head: 'Rough cost (80 lb)' },
  ],
  coverageRows: [
    { label: '8×10 ft', input: { lengthFt: 8, widthFt: 10, thicknessIn: 4, bagLb: 80, wastePct: 10 } },
    { label: '10×10 ft', input: { lengthFt: 10, widthFt: 10, thicknessIn: 4, bagLb: 80, wastePct: 10 } },
    { label: '12×12 ft', input: { lengthFt: 12, widthFt: 12, thicknessIn: 4, bagLb: 80, wastePct: 10 } },
    { label: '12×16 ft', input: { lengthFt: 12, widthFt: 16, thicknessIn: 4, bagLb: 80, wastePct: 10 } },
    { label: '20×20 ft', input: { lengthFt: 20, widthFt: 20, thicknessIn: 4, bagLb: 80, wastePct: 10 } },
  ],
  coverageNote: 'All rows: 4 in thick, 10% waste allowance, cost column for 80 lb bags at $6.50. Change the thickness, bag size or waste in the calculator above for your exact slab.',
  costH2: 'What does a concrete slab cost in materials?',
  costHtml: '<p>Roughly <b>$403</b> in bags for the 10×10 example above — 62 bags of 80 lb mix at $6.50. A 12×12 slab runs about $572 in bags and a 20×20 about $1,593. Prices are typical November 2026 US store prices — check your supplier before ordering.</p>'
    + '<p>Past roughly one cubic yard — 45 bags of 80 lb mix — a ready-mix truck is usually cheaper per yard and far less work, though trucks add a short-load fee for small orders. Get a local quote either way.</p>'
    + '<p>That figure covers the mix only. It does not include the gravel base, rebar or wire mesh, formwork, poly sheeting, tools, or delivery — and it does not include a permit, which some towns require for a slab over a set size.</p>',
  faqs: [
    { q: 'How many 80 lb bags of concrete do I need for a 10×10 slab?', a: 'Fifty-six bags at 4 inches thick, or 62 bags once you add the usual 10% waste allowance. A 10×10 slab holds 33.33 cubic feet of concrete, and each 80 lb bag makes 0.60 cubic feet, so divide and round up. If you buy 60 lb bags instead, the same slab takes 75 bags, or 82 with waste.' },
    { q: 'How many cubic yards of concrete for a 10×10 slab?', a: 'A 10×10 slab at 4 inches thick needs 1.23 cubic yards, or 1.36 with a 10% waste allowance. Multiply length by width by thickness in feet — 10 × 10 × 0.333 — then divide by 27, since one cubic yard is 27 cubic feet. Order the waste allowance too: an uneven base eats more than the maths says.' },
    { q: 'How thick should a concrete slab be?', a: 'Four inches is the standard for a patio, walkway or shed floor, and it is what this calculator uses by default. Pour five or six inches for a driveway, and thicken the edges. Check your local building code first — some towns set a minimum, and cold climates need a deeper gravel base.' },
    { q: 'Is it cheaper to buy bags or order ready-mix concrete?', a: 'Bags win for small pours — up to about one cubic yard, or 45 bags of 80 lb mix. Past that, a ready-mix truck is usually cheaper per yard and far less work than mixing dozens of bags by hand. Get a local quote: trucks add a short-load fee for small orders, and bag prices vary by store.' },
    { q: 'How much does an 80 lb bag of concrete cover?', a: 'One 80 lb bag makes 0.60 cubic feet of concrete, which covers about 1.8 square feet at 4 inches thick. A 60 lb bag makes 0.45 cubic feet and covers about 1.35 square feet at the same thickness. That is why bag counts climb fast: a 20×20 patio needs 245 bags of 80 lb mix, including waste.' },
  ],
  sources: [
    { text: 'How much concrete for a 10×10 slab — 1.23 cubic yards, 56 bags of 80 lb mix', url: 'https://thecivilstudies.com/how-much-concrete-do-i-need/', note: 'The Civil Studies — worked 10×10 example, 62 bags with 10% waste' },
    { text: 'Concrete bag yields — 80 lb 0.60 cu ft, 60 lb 0.45 cu ft, from the Quikrete data sheet', url: 'https://www.howmanyyardsdoineed.com/guides/concrete-bag-yields/', note: 'How Many Yards Do I Need — Quikrete and Sakrete data sheets' },
    { text: 'Concrete bag calculator — 10×10 slab, 62 bags of 80 lb with waste, pallet counts', url: 'https://homeyardmath.com/concrete-masonry/concrete-bag-calculator-60-vs-80-lb', note: 'HomeYardMath — bag counts, cost and pallet counts' },
  ],
  related: [
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'fence posts need concrete too — two 50 lb bags per post' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list of live calculators' },
  ],
  // Hand-computed expectations. The verify script runs each input through
  // calcSlab positionally (lengthFt, spacingFt, heightFt, style, gates)
  // and fails the deploy if any listed value differs.
  tests: [
    { name: 'known check — 10×10, 4 in, 80 lb, 10% waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 4, style: 80, gates: 10 }, expected: { area: 100, cuFt: 33.33, cuFtWaste: 36.67, cuYd: 1.36, bags80: 62, bags60: 82, bags: 62, cost: 403 } },
    { name: '10×10, 4 in, 80 lb, no waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 4, style: 80, gates: 0 }, expected: { area: 100, cuFt: 33.33, cuYd: 1.23, bags80: 56, bags60: 75, bags: 56, cost: 364 } },
    { name: '12×12, 4 in, 80 lb, 10% waste', input: { lengthFt: 12, spacingFt: 12, heightFt: 4, style: 80, gates: 10 }, expected: { area: 144, cuFt: 48, cuYd: 1.96, bags80: 88, bags60: 118, cost: 572 } },
    { name: '20×20, 4 in, 80 lb, 10% waste', input: { lengthFt: 20, spacingFt: 20, heightFt: 4, style: 80, gates: 10 }, expected: { area: 400, cuFt: 133.33, cuYd: 5.43, bags80: 245, bags60: 326, cost: 1593 } },
    { name: '10×10, 6 in, 60 lb, 10% waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 6, style: 60, gates: 10 }, expected: { area: 100, cuFt: 50, cuYd: 2.04, bags80: 92, bags60: 123, bags: 123, cost: 566 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 10, heightFt: 4, style: 80, gates: 10 }, expected: { area: 0, cuFt: 0, cuYd: 0, bags80: 0, bags60: 0, bags: 0, cost: 0 } },
    { name: 'coverage row 8×10 ft', input: { lengthFt: 8, spacingFt: 10, heightFt: 4, style: 80, gates: 10 }, expected: { cuYd: 1.09, bags80: 49, bags60: 66, cost: 319 } },
    { name: 'coverage row 10×10 ft', input: { lengthFt: 10, spacingFt: 10, heightFt: 4, style: 80, gates: 10 }, expected: { cuYd: 1.36, bags80: 62, bags60: 82, cost: 403 } },
    { name: 'coverage row 12×12 ft', input: { lengthFt: 12, spacingFt: 12, heightFt: 4, style: 80, gates: 10 }, expected: { cuYd: 1.96, bags80: 88, bags60: 118, cost: 572 } },
    { name: 'coverage row 12×16 ft', input: { lengthFt: 12, spacingFt: 16, heightFt: 4, style: 80, gates: 10 }, expected: { cuYd: 2.61, bags80: 118, bags60: 157, cost: 767 } },
    { name: 'coverage row 20×20 ft', input: { lengthFt: 20, spacingFt: 20, heightFt: 4, style: 80, gates: 10 }, expected: { cuYd: 5.43, bags80: 245, bags60: 326, cost: 1593 } },
  ],
};

export function concreteSlabCalculatorPage(opts) {
  return diyToolPage(slabPost, opts);
}
