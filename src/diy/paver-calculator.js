// Post 7 — Paver Calculator. Live 2026-11-20.
// Maths (hand-verified, see tests below and scripts/diy-verify.js):
//  area        = length x width (sq ft).
//  perSqFt     = 144 / (paver length in inches x paver width in inches):
//                a 4x8 in paver covers 32 sq in, so 144 / 32 = 4.5 per
//                sq ft; 6x6 = 4.0, 6x9 = 2.67, 12x12 = 1.0. Nominal
//                sizes are used — the 1/8 in joints are absorbed by the
//                waste allowance, as the sources below do. Sources:
//                ConstructionCalcHQ, CalcMyProject.
//  pavers      = ceil(area x 144 / paverSqIn x (1 + waste/100)).
//                Waste 10% for a straight or running-bond pattern, 15%
//                for a diagonal pattern — the standard supplier figures
//                (SolveTutor, Platinum Pavers). A 12x16 ft patio in 4x8
//                pavers: 192 x 4.5 x 1.10 = 950.4 -> 951.
//  beddingSand = area x 1 in deep / 12 / 27 cu yd, x (1 + waste/100),
//                rounded to 2 dp. One inch of coarse concrete sand is
//                the CMHA standard bedding depth (see the paver-base
//                calculator); the waste allowance covers compaction and
//                uneven ground, as it does there. 192 sq ft: 16 cu ft
//                x 1.10 = 17.6 / 27 = 0.65 cu yd.
//  jointBags   = ceil(area x (1 + waste/100) / sqFtPerBag). A 50 lb bag
//                of polymeric sand covers 65-85 sq ft on narrow joints
//                (Alliance Gator Maxx G2 data sheet, midpoint 75) and
//                22-42 sq ft on wide joints (midpoint 32). Sources:
//                PonderLoop, YardCalculator. 192 sq ft: 211.2 / 75 =
//                2.8 -> 3 bags.
//  cost        = pavers x rough Nov 2026 US typical price per piece
//                ($0.85 for 4x8, $1.00 for 6x6, $1.50 for 6x9, $3.00
//                for 12x12 — each inside the $2.50-$5.00 per sq ft
//                basic-concrete range, CalculatorsPlanet) + sandCuYd x
//                $40 per cu yd + jointBags x $25 per 50 lb bag.
//                Labelled rough on the page; never presented as a quote.
//                This counts pavers and sand only — the gravel base is
//                NOT included; see the paver base calculator for that.
//  Check case 12x16 ft, 4x8, 10% waste, narrow joints: 192 sq ft,
//  951 pavers, 0.65 cu yd bedding sand, 3 joint-sand bags, $909.

import { diyToolPage } from './template.js';

export function calcPaver(lengthFt, widthFt, size, wastePct, jointCoverage) {
  // The coverage table in template.js calls the calculator with a single
  // input object; the verify script and the glue script call it
  // positionally. Accept both, like calcDeck does — without this the
  // live coverage table renders all zeros.
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt;
    widthFt = o.widthFt != null ? o.widthFt : o.spacingFt;
    size = o.size != null ? o.size : (o.thicknessIn != null ? o.thicknessIn : o.heightFt);
    wastePct = o.wastePct != null ? o.wastePct : (o.bagLb != null ? o.bagLb : o.style);
    jointCoverage = o.jointCoverage != null ? o.jointCoverage : o.gates;
  }
  var SIZES = { '4x8': { sqIn: 32, price: 0.85 }, '6x6': { sqIn: 36, price: 1.00 }, '6x9': { sqIn: 54, price: 1.50 }, '12x12': { sqIn: 144, price: 3.00 } };
  var s = SIZES[size] || SIZES['4x8'];
  var waste = wastePct === 15 ? 15 : (wastePct === 0 ? 0 : 10);
  var joint = jointCoverage === 32 ? 32 : 75;
  var len = Math.max(0, Number(lengthFt) || 0);
  var wid = Math.max(0, Number(widthFt) || 0);
  if (len <= 0 || wid <= 0) return { area: 0, pavers: 0, sandCuYd: 0, jointBags: 0, cost: 0, shopping: [] };
  var area = len * wid;
  var pavers = Math.ceil(area * 144 / s.sqIn * (1 + waste / 100) - 1e-9);
  var sandCuYd = Math.round(area * (1 / 12) / 27 * (1 + waste / 100) * 100) / 100;
  var jointBags = Math.ceil(area * (1 + waste / 100) / joint - 1e-9);
  var cost = Math.round(pavers * s.price + sandCuYd * 40 + jointBags * 25);
  var shopping = [];
  shopping.push(pavers + ' x ' + size + ' in concrete pavers');
  shopping.push(sandCuYd + ' cu yd coarse bedding sand (1 in deep)');
  shopping.push(jointBags + ' x 50 lb bags polymeric joint sand');
  return { area: area, pavers: pavers, sandCuYd: sandCuYd, jointBags: jointBags, cost: cost, shopping: shopping };
}

export const paverPost = {
  slug: 'paver-calculator',
  path: '/diy/paver-calculator',
  title: 'Paver Calculator: Pavers & Sand for Your Patio',
  h1: 'Paver calculator: how many pavers and how much sand for a patio?',
  keyword: 'paver calculator',
  description: 'Paver calculator: work out how many pavers, bedding sand and joint sand bags any patio needs, with a shopping list and a worked example for a 12×16 patio.',
  toolName: 'Paver Calculator',
  featureList: 'Pavers by size, bedding sand in cubic yards, polymeric joint sand bags, material cost estimate, shopping list',
  crumb: 'Paver calculator',
  lastUpdated: 'November 20, 2026',
  quickAnswer: 'A 12×16 ft patio with standard 4×8 in pavers needs 951 pavers, about two-thirds of a cubic yard of bedding sand and 3 bags of polymeric joint sand. That is the full bill of materials for the most common US backyard patio — running bond, with 10% extra for cuts. Enter your own patio size below and the calculator builds your shopping list.',
  intro: 'Pavers are sold by the piece, bedding sand by the cubic yard and joint sand by the 50 lb bag — three different units for one shopping trip. A 12×16 ft patio takes 951 pavers, about two-thirds of a cubic yard of bedding sand and 3 bags of polymeric sand, and buying any of them wrong means a stalled project or a pallet of spares in the driveway.',
  calcFn: calcPaver,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Length (feet)<br><input id="p-length" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Width (feet)<br><input id="p-width" type="number" min="0" value="16" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Paver size<br><select id="p-size" style="width:100%;padding:10px;margin:6px 0 12px"><option value="4x8" selected>4×8 in — 4.5 per sq ft</option><option value="6x6">6×6 in — 4.0 per sq ft</option><option value="6x9">6×9 in — 2.67 per sq ft</option><option value="12x12">12×12 in — 1.0 per sq ft</option></select></label>'
    + '<label style="flex:1">Pattern<br><select id="p-pattern" style="width:100%;padding:10px;margin:6px 0 12px"><option value="10" selected>Straight / running bond — 10% waste</option><option value="15">Diagonal / herringbone — 15% waste</option></select></label>'
    + '<label style="flex:1">Joint width<br><select id="p-joint" style="width:100%;padding:10px;margin:6px 0 12px"><option value="75" selected>Narrow joints — 75 sq ft per bag</option><option value="32">Wide joints — 32 sq ft per bag</option></select></label></span>'
    + '<p><button class="btn" onclick="calcPaverUI()">Calculate paver materials</button></p>'
    + '<label>Your shopping list<br><textarea id="p-list" rows="4" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copyPaverList()">Copy shopping list</button> <span id="p-copied" style="color:#0b6b5e"></span></p>',
  glueScript: 'function pnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcPaverUI(){'
    + 'var len=pnum("p-length",12);var wid=pnum("p-width",16);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter a length and a width in feet to calculate.</p>";document.getElementById("p-list").value="";return;}'
    + 'var r=calcPaver(len,wid,document.getElementById("p-size").value,pnum("p-pattern",10),pnum("p-joint",75));'
    + 'var html="<h3>Your paver materials</h3><p>Area: <b>"+r.area+" sq ft</b><br>Pavers: <b>"+r.pavers+"</b><br>Bedding sand (1 in deep): <b>"+r.sandCuYd+" cu yd</b><br>Polymeric joint sand: <b>"+r.jointBags+" 50 lb bags</b><br>Rough material cost: <b>$"+r.cost.toLocaleString()+"</b> (November 2026 prices — check your store)</p>";'
    + 'res.innerHTML=html;'
    + 'document.getElementById("p-list").value=r.shopping.join("\\n");document.getElementById("p-copied").textContent="";}'
    + 'function copyPaverList(){var el=document.getElementById("p-list");el.select();try{navigator.clipboard.writeText(el.value);}catch(e){document.execCommand("copy");}document.getElementById("p-copied").textContent="Shopping list copied.";}'
    + 'calcPaverUI();',
  formulaH2: 'How do you calculate how many pavers and how much sand you need?',
  formulaHtml: '<p>Four pieces of arithmetic, all from the size of your patio:</p><ul>'
    + '<li><b>Pavers per square foot.</b> Divide 144 by the paver\'s face area in square inches — a 4×8 in paver covers 32 sq in, so 144 ÷ 32 = 4.5 pavers per sq ft. A 6×6 is 4.0, a 6×9 is 2.67 and a 12×12 is exactly 1.0. Nominal sizes are used: the ⅛ in joints are absorbed by the waste allowance.</li>'
    + '<li><b>Pavers.</b> Area × pavers per sq ft × (1 + waste). 192 sq ft × 4.5 × 1.10 = 950.4, so 951 pavers. Use 10% waste for a straight or running-bond pattern and 15% for a diagonal pattern or herringbone — angled cuts at every edge waste far more.</li>'
    + '<li><b>Bedding sand.</b> Area × 1 in deep ÷ 12 ÷ 27, × (1 + waste). 192 × (1 ÷ 12) = 16 cu ft, × 1.10 = 17.6 cu ft ÷ 27 = 0.65 cu yd. One inch of coarse concrete sand is the standard bedding depth; the waste allowance covers compaction and uneven ground.</li>'
    + '<li><b>Joint sand.</b> Area × (1 + waste) ÷ the square feet one 50 lb bag covers. 192 × 1.10 = 211.2 sq ft ÷ 75 = 2.8, so 3 bags. Narrow joints take 65–85 sq ft per bag, wide joints only 22–42 — check the chart on the bag you buy.</li>'
    + '<li><b>Cost.</b> Pavers × $0.85 each for 4×8 ($1.00 for 6×6, $1.50 for 6×9, $3.00 for 12×12), bedding sand × $40 per cu yd, joint-sand bags × $25 each. Rough November 2026 US prices — check your store.</li></ul>'
    + '<p>This counts pavers and sand only. The gravel base underneath — 4 inches for a patio, 6 for a driveway — is a separate order; work it out with the paver base calculator before you call the stone yard.</p>',
  exampleH2: 'How many pavers and how much sand does a 12×16 patio need?',
  workedExampleHtml: '<p>A 12×16 ft patio, standard 4×8 in pavers, running bond, 10% waste, narrow joints:</p><ul>'
    + '<li>Area: 12 × 16 = <b>192 sq ft</b></li>'
    + '<li>Pavers: 192 × 144 ÷ 32 = 864, × 1.10 = 950.4 → <b>951 pavers</b></li>'
    + '<li>Bedding sand: 192 × (1 ÷ 12) = 16 cu ft, × 1.10 = 17.6 cu ft ÷ 27 = <b>0.65 cu yd</b></li>'
    + '<li>Joint sand: 192 × 1.10 = 211.2 sq ft ÷ 75 = 2.8 → <b>3 bags</b> of 50 lb polymeric sand</li>'
    + '<li>Rough material cost: 951 pavers × $0.85 + 0.65 cu yd × $40 + 3 bags × $25 = $808.35 + $26 + $75 = <b>$909</b></li></ul>'
    + '<p>Order all the pavers in one delivery — dye lots vary between production runs, and a second order may not match the colour exactly. Keep the spare pavers: they are the repair stock for a cracked or settled stone later.</p>',
  coverageH2: 'How many pavers for common patio sizes?',
  coverageColumns: [
    { key: 'label', head: 'Patio size' },
    { key: 'pavers', head: 'Pavers (4×8 in)' },
    { key: 'sandCuYd', head: 'Bedding sand (cu yd)' },
    { key: 'jointBags', head: 'Joint sand (50 lb bags)' },
    { key: 'cost', head: 'Rough cost' },
  ],
  coverageRows: [
    { label: '8×10 ft', input: { lengthFt: 8, widthFt: 10, thicknessIn: '4x8', style: 10, gates: 75 } },
    { label: '10×10 ft', input: { lengthFt: 10, widthFt: 10, thicknessIn: '4x8', style: 10, gates: 75 } },
    { label: '10×12 ft', input: { lengthFt: 10, widthFt: 12, thicknessIn: '4x8', style: 10, gates: 75 } },
    { label: '12×16 ft', input: { lengthFt: 12, widthFt: 16, thicknessIn: '4x8', style: 10, gates: 75 } },
    { label: '16×20 ft', input: { lengthFt: 16, widthFt: 20, thicknessIn: '4x8', style: 10, gates: 75 } },
  ],
  coverageNote: 'All rows: 4×8 in pavers, straight / running-bond pattern with 10% waste, 1 in of bedding sand, narrow joints at 75 sq ft per 50 lb bag. Change any of those in the calculator above for your exact patio.',
  costH2: 'What does a paver patio cost in materials?',
  costHtml: '<p>Roughly <b>$909</b> in materials for the 12×16 example above, at typical November 2026 US prices: 951 pavers at $0.85, 0.65 cu yd of bedding sand at $40, 3 bags of polymeric joint sand at $25. Basic concrete pavers run $2.50–$5.00 per sq ft, so a tumbled or textured paver — or natural stone at $10–$25 per sq ft — pushes the same patio well past $1,500. Prices vary by store and region — check your supplier\'s current price before ordering.</p>'
    + '<p>That figure covers pavers and sand only. It does not include the gravel base, edge restraints, landscape fabric, a plate compactor hire, delivery, or labour — and it does not include a permit, which most towns do not require for a patio but some neighbourhood associations restrict.</p>',
  faqs: [
    { q: 'How many pavers do I need for a 10×10 patio?', a: '495 standard 4×8 inch pavers, including 10% extra for cuts. A 10×10 patio is 100 square feet, and each 4×8 paver covers 0.222 square feet, so 100 × 4.5 = 450 pavers before waste. The extra 45 cover edge cuts, broken pieces and spares — order them with the first delivery, because dye lots vary between batches.' },
    { q: 'How much sand do I need under pavers?', a: 'About 0.34 cubic yards of bedding sand for a 100 square foot patio — one inch deep, plus 10% for compaction and uneven ground. That is a third of a cubic yard, or nine cubic feet. Order it as coarse concrete sand, screeded to one inch and never more than one and a half inches, over a compacted gravel base.' },
    { q: 'How many bags of polymeric sand do I need for a patio?', a: 'Two 50 lb bags for a 100 square foot patio with narrow joints — one bag covers 65 to 85 square feet, so use 75 as the planning figure. Wide joints take far more: the same patio needs about six bags at 32 square feet per bag. Always check the coverage chart on the bag you buy, because brands differ.' },
    { q: 'What waste allowance should I add when ordering pavers?', a: 'Add 10% for a straight or running-bond pattern on a rectangular patio, and 15% for a diagonal pattern or herringbone. Curves, circles, borders and cutouts push waste to 15–20%, because nearly every edge paver is cut on an angle and the offcuts rarely fit elsewhere. First-time installers should use 15% even on a simple rectangle.' },
    { q: 'Do pavers need a gravel base as well as sand?', a: 'Yes — pavers sit on two layers, not one. A compacted gravel base, 4 inches deep for a patio and 6 inches for a driveway, carries the load, and the 1 inch of bedding sand is the setting bed the pavers are laid into. Without the base, pavers sink and shift. Work out the gravel with the paver base calculator.' },
  ],
  sources: [
    { text: 'Pavers per square foot by size — 4×8 in is 4.5 per sq ft, 6×6 is 4.0, 6×9 is 2.67, 12×12 is 1.0', url: 'https://www.constructioncalchq.com/guides/how-to-estimate-pavers/', note: 'ConstructionCalcHQ — paver counts and worked examples' },
    { text: 'Paver calculator — 144 ÷ (length × width) gives pavers per sq ft; 4×8 in Holland paver is 4.5', url: 'https://www.calcmyproject.com/pavers.html', note: 'CalcMyProject — formula and per-size table' },
    { text: 'Polymeric sand coverage — 50 lb bag covers 65–85 sq ft on narrow joints, 22–42 sq ft on wide joints', url: 'https://www.ponderloop.com/calculators/polymeric-sand/', note: 'PonderLoop — Alliance Gator Maxx G2 data-sheet figures' },
    { text: 'Paver waste allowance — 10% for straight patterns, 15–20% for diagonal or complex layouts', url: 'https://www.solvetutor.com/paver/', note: 'SolveTutor — waste by pattern' },
    { text: '2026 paver pricing — basic concrete $2.50–$5.00 per sq ft, $0.55–$1.25 per 4×8 paver', url: 'https://www.calculatorsplanet.com/calculator/paver-calculator', note: 'Calculators Planet — 2026 material prices' },
  ],
  related: [
    { title: 'Paver base calculator', path: '/diy/paver-base-calculator', note: 'gravel base and bedding sand under the pavers — 4 in for a patio, 6 in for a driveway' },
    { title: 'Gravel driveway calculator', path: '/diy/gravel-driveway-calculator', note: 'same volume maths for a driveway — tons, cubic yards and truckloads' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'a slab instead of pavers — concrete mix bags by slab size' },
  ],
  // Hand-computed expectations. The verify script runs each input through
  // calcPaver positionally (lengthFt, spacingFt, heightFt, style, gates)
  // and fails the deploy if any listed value differs. heightFt carries
  // the paver size code, style carries the waste percentage and gates
  // carries the joint-sand coverage (sq ft per 50 lb bag), matching the
  // generic five-slot call form the other calculators use.
  tests: [
    { name: 'known check — 12x16, 4x8, 10% waste, narrow joints', input: { lengthFt: 12, spacingFt: 16, heightFt: '4x8', style: 10, gates: 75 }, expected: { area: 192, pavers: 951, sandCuYd: 0.65, jointBags: 3, cost: 909 } },
    { name: '10x10, 4x8, 10% waste, narrow joints', input: { lengthFt: 10, spacingFt: 10, heightFt: '4x8', style: 10, gates: 75 }, expected: { area: 100, pavers: 495, sandCuYd: 0.34, jointBags: 2, cost: 484 } },
    { name: '12x12, 6x9, 15% waste, wide joints', input: { lengthFt: 12, spacingFt: 12, heightFt: '6x9', style: 15, gates: 32 }, expected: { area: 144, pavers: 442, sandCuYd: 0.51, jointBags: 6, cost: 833 } },
    { name: '8x10, 12x12, 10% waste, narrow joints', input: { lengthFt: 8, spacingFt: 10, heightFt: '12x12', style: 10, gates: 75 }, expected: { area: 80, pavers: 88, sandCuYd: 0.27, jointBags: 2, cost: 325 } },
    { name: '20x20, 6x6, no waste, narrow joints', input: { lengthFt: 20, spacingFt: 20, heightFt: '6x6', style: 0, gates: 75 }, expected: { area: 400, pavers: 1600, sandCuYd: 1.23, jointBags: 6, cost: 1799 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 16, heightFt: '4x8', style: 10, gates: 75 }, expected: { area: 0, pavers: 0, sandCuYd: 0, jointBags: 0, cost: 0 } },
    { name: 'coverage row 8x10 ft', input: { lengthFt: 8, spacingFt: 10, heightFt: '4x8', style: 10, gates: 75 }, expected: { pavers: 396, sandCuYd: 0.27, jointBags: 2, cost: 397 } },
    { name: 'coverage row 10x10 ft', input: { lengthFt: 10, spacingFt: 10, heightFt: '4x8', style: 10, gates: 75 }, expected: { pavers: 495, sandCuYd: 0.34, jointBags: 2, cost: 484 } },
    { name: 'coverage row 10x12 ft', input: { lengthFt: 10, spacingFt: 12, heightFt: '4x8', style: 10, gates: 75 }, expected: { pavers: 594, sandCuYd: 0.41, jointBags: 2, cost: 571 } },
    { name: 'coverage row 12x16 ft', input: { lengthFt: 12, spacingFt: 16, heightFt: '4x8', style: 10, gates: 75 }, expected: { pavers: 951, sandCuYd: 0.65, jointBags: 3, cost: 909 } },
    { name: 'coverage row 16x20 ft', input: { lengthFt: 16, spacingFt: 20, heightFt: '4x8', style: 10, gates: 75 }, expected: { pavers: 1584, sandCuYd: 1.09, jointBags: 5, cost: 1515 } },
  ],
};

export function paverCalculatorPage(opts) {
  return diyToolPage(paverPost, opts);
}
