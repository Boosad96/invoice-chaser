// Insulation Calculator — how deep, and how many bags, for an attic or wall.
// Live pattern follows src/diy/roofing-shingle-calculator.js.
// Maths (hand-verified in node, see tests below):
//  area          = length x width (sq ft).
//  depthIn       = the manufacturer's chart depth for the target R-value
//                  (blown-in fiberglass, cellulose and batts), or
//                  targetR / 6.5 rounded to 1 dp for closed-cell spray
//                  foam. R-value per inch is NOT constant with thickness
//                  (FTC R-Value Rule), so blown-in depths come from the
//                  bag chart, not from dividing R by a single figure:
//                  AttiCat reaches R-49 at 17.0 in (2.88/in) but R-38 at
//                  13.5 in (2.81/in); cellulose reaches R-49 at 13.3 in
//                  settled (3.68/in).
//  blowDepthIn   = installed depth. Same as depthIn except cellulose,
//                  which settles: blow to 14.3 in to settle at 13.3 in
//                  for R-49 (GreenFiber SANCTUARY Rev K).
//  coveragePerBag = sq ft one bag / roll / kit covers at that R-value,
//                  from the same chart. Coverage shrinks as R rises.
//  bags          = ceil(area x allowance / coveragePerBag), where the
//                  allowance is 1.05 for an attic floor and 1.10 for a
//                  wall (planning allowances for cutting around joists,
//                  outlets and obstructions — not manufacturer figures).
//  Zero or negative length, width or target R returns all zeros. An
//  unknown type defaults to blown-in fiberglass; an unknown application
//  defaults to the attic allowance. A target R not on the chart uses
//  the nearest chart row.
//  Check case 40 ft x 30 ft attic, R-49, blown-in fiberglass:
//  area 1200; depth 17.0 in; coverage 39.9 sq ft/bag; 1200 x 1.05 / 39.9
//  = 31.58, rounded up to 32 bags. At the November 2026 Home Depot
//  price of $67.58 a bag that is 32 x 67.58 = $2,162.56 for materials.
//  (PonderLoop's independent worked example for the same attic also
//  gives 32 bags, which cross-checks the count.)
//  Batts R-49/R-60 coverage is the one derived figure on the page:
//  an R-38 batt bag holds 42.7 sq ft x 12 in = 512.4 sq ft-in of batt,
//  so at 14 in (R-49) it covers 512.4 / 14 = 36.6 sq ft, and at
//  18.75 in (R-60) it covers 512.4 / 18.75 = 27.33 sq ft. R-60 in
//  batts is normally two layers in practice; the calculator treats it
//  as one 18.75 in layer for the count.

import { diyToolPage } from './template.js';

export function calcInsulation(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.length;
    spacingFt = o.spacingFt != null ? o.spacingFt : o.widthFt;
    heightFt = o.heightFt != null ? o.heightFt : o.thicknessIn;
    style = o.style != null ? o.style : o.bagLb;
    gates = o.gates != null ? o.gates : o.wastePct;
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var wid = Math.max(0, Number(spacingFt) || 0);
  var targetR = Number(heightFt); targetR = isNaN(targetR) ? 0 : Math.max(0, targetR);
  var type = typeof style === 'string' ? style.toLowerCase() : 'blown-fiberglass';
  if (type === 'blown-in-fiberglass' || type === 'fiberglass' || type === 'blown-fibreglass') type = 'blown-fiberglass';
  else if (type === 'batt' || type === 'fiberglass-batts' || type === 'fiberglass-batt') type = 'batts';
  else if (type === 'blown-cellulose' || type === 'blown-in-cellulose') type = 'cellulose';
  else if (type === 'sprayfoam' || type === 'closed-cell' || type === 'foam') type = 'spray-foam';
  // Each row: [depthIn, coveragePerBag (sq ft), blowDepthIn]. Blown-in
  // fiberglass: Owens Corning AttiCat 27.5 lb bag, PDS 10011273-L.
  // Cellulose: GreenFiber SANCTUARY 25 lb bag, Rev K 05/26, settled
  // depth with the deeper blow-to depth in the third slot. Batts:
  // Owens Corning EcoTouch, 16 in spacing, thickness and bag coverage
  // from distributor listings; R-49/R-60 coverage derived from the
  // R-38 bag volume (see header). Spray foam: closed-cell at R-6.5/in,
  // 600 board-foot kit, so coverage = 600 / depth.
  var TABLES = {
    'batts': { 13: [3.5, 106.56, 3.5], 19: [6.25, 77.5, 6.25], 30: [9.5, 53.33, 9.5], 38: [12, 42.7, 12], 49: [14, 36.6, 14], 60: [18.75, 27.33, 18.75] },
    'blown-fiberglass': { 13: [5, 169.8, 5], 19: [7, 110.7, 7], 30: [10.75, 68.5, 10.75], 38: [13.5, 52.6, 13.5], 49: [17, 39.9, 17], 60: [20.5, 31.8, 20.5] },
    'cellulose': { 13: [3.6, 65.8, 3.9], 19: [5.3, 44.2, 5.7], 30: [8.3, 25.9, 8.9], 38: [10.4, 19, 11.2], 49: [13.3, 14.1, 14.3], 60: [16.1, 11.6, 17.3] },
    'spray-foam': { 13: [2, 300, 2], 19: [2.9, 206.9, 2.9], 30: [4.6, 130.43, 4.6], 38: [5.8, 103.45, 5.8], 49: [7.5, 80, 7.5], 60: [9.2, 65.22, 9.2] },
  };
  if (!TABLES[type]) type = 'blown-fiberglass';
  var factor = 1.05;
  if (typeof gates === 'string') { factor = gates.toLowerCase() === 'wall' ? 1.10 : 1.05; }
  else { var w = Number(gates); if (!isNaN(w)) factor = 1 + Math.max(0, Math.min(50, w)) / 100; }
  if (len <= 0 || wid <= 0 || targetR <= 0) return { area: 0, targetR: 0, depthIn: 0, blowDepthIn: 0, coveragePerBag: 0, bags: 0 };
  var table = TABLES[type];
  var keys = Object.keys(table).map(Number);
  var nearest = keys[0];
  for (var i = 0; i < keys.length; i++) {
    if (Math.abs(keys[i] - targetR) < Math.abs(nearest - targetR)) nearest = keys[i];
  }
  var row = table[nearest];
  var area = Math.round(len * wid * 100) / 100;
  var bags = Math.ceil(len * wid * factor / row[1] - 1e-9);
  return {
    area: area,
    targetR: targetR,
    depthIn: row[0],
    blowDepthIn: row[2],
    coveragePerBag: row[1],
    bags: bags,
  };
}

export const insulationCalculatorPost = {
  slug: 'insulation-calculator',
  path: '/diy/insulation-calculator',
  title: 'Insulation Calculator: How Many Bags Does My Attic Need?',
  h1: 'Insulation calculator: how much insulation does my attic need, and how many bags is that?',
  keyword: 'insulation calculator',
  description: 'Free insulation calculator: turn attic size, target R-value and insulation type into depth in inches and bags needed, with the worked example and cost per bag.',
  toolName: 'Insulation Calculator',
  featureList: 'Insulation depth in inches and bags needed from attic or wall size, target R-value and insulation type, blown-in fiberglass and cellulose charts, batts and spray foam, worked example and cost per bag',
  crumb: 'Insulation calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 40 foot by 30 foot attic floor needs 32 bags of blown-in fiberglass to reach R-49, blown 17 inches deep. That is 1200 square feet with a 5 percent allowance divided by the coverage printed on one bag at that depth, rounded up. Enter your attic size, target R-value and insulation type below and the calculator works out your depth and bag count the same way.',
  intro: 'An insulation calculator turns your attic size and target R-value into a shopping list: how deep the insulation must be, and how many bags or kits that depth takes. A 40 foot by 30 foot attic floor is 1200 square feet, and at R-49 it needs 17 inches of blown-in fiberglass, which is 32 bags at $67.58 a bag, or about $2,163 for materials alone. Pick your insulation type below and the calculator does the same maths for batts, cellulose and spray foam, for attics and walls.',
  calcFn: calcInsulation,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Length (ft)<br><input id="i-length" type="number" min="0" value="40" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Width (ft)<br><input id="i-width" type="number" min="0" value="30" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Target R-value<br><select id="i-r" style="width:100%;padding:10px;margin:6px 0 12px"><option value="13">R-13 — wall</option><option value="19">R-19 — wall</option><option value="30">R-30 — attic</option><option value="38">R-38 — attic</option><option value="49" selected>R-49 — attic</option><option value="60">R-60 — attic</option></select></label>'
    + '<label style="flex:1">Insulation type<br><select id="i-type" onchange="setInsulationPrice()" style="width:100%;padding:10px;margin:6px 0 12px"><option value="blown-fiberglass" selected>Blown-in fiberglass (Owens Corning AttiCat)</option><option value="batts">Fiberglass batts (Owens Corning EcoTouch)</option><option value="cellulose">Blown-in cellulose (GreenFiber SANCTUARY)</option><option value="spray-foam">Closed-cell spray foam (600 board-foot kits)</option></select></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Application<br><select id="i-app" style="width:100%;padding:10px;margin:6px 0 12px"><option value="attic" selected>Attic floor — 5% allowance</option><option value="wall">Wall — 10% allowance</option></select></label>'
    + '<label style="flex:1">Price per bag or kit ($) — check locally<br><input id="i-price" type="number" min="0" value="67.58" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcInsulationUI()">Calculate my insulation</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function setInsulationPrice(){var t=document.getElementById("i-type").value;var p={batts:88.82,"blown-fiberglass":67.58,cellulose:15.97,"spray-foam":850};document.getElementById("i-price").value=p[t]||67.58;calcInsulationUI();}'
    + 'function calcInsulationUI(){'
    + 'var len=rnum("i-length",40);var wid=rnum("i-width",30);var r=parseInt(document.getElementById("i-r").value,10)||49;var type=document.getElementById("i-type").value;var app=document.getElementById("i-app").value;var price=rnum("i-price",67.58);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter your length and width to calculate your insulation.</p>";return;}'
    + 'var c=calcInsulation(len,wid,r,type,app);var unit=type==="spray-foam"?"kits":"bags";var per=type==="spray-foam"?"kit":"bag";'
    + 'var html="<h3>Your insulation</h3><p><b>"+c.bags+" "+unit+" — "+c.depthIn+" inches deep</b></p><p>Area: <b>"+c.area.toLocaleString()+" sq ft</b><br>Target: <b>R-"+c.targetR+"</b><br>Depth: <b>"+c.depthIn+" in</b>"+(c.blowDepthIn!==c.depthIn?" (blow to <b>"+c.blowDepthIn+" in</b> — it settles to "+c.depthIn+" in)":"")+"<br>Coverage: <b>"+c.coveragePerBag+" sq ft per "+per+"</b><br>Allowance ("+app+"): <b>"+(app==="wall"?"10%":"5%")+"</b></p><p>Estimated materials cost at $"+price+" per "+per+": <b>$"+(c.bags*price).toLocaleString()+"</b> for materials alone. Check the coverage chart on your own bag, because other brands cover a different area at the same R-value, and the R-value is only reached when you install the full bag count at no less than the chart depth.</p>";'
    + 'if(app==="wall"&&c.depthIn>5.5){html+="<p><b>That depth will not fit a wall cavity:</b> a 2 by 6 wall is only 5.5 inches deep and a 2 by 4 wall is 3.5 inches deep, so this R-value needs a different build-up — furring strips, exterior insulation, or spray foam — not a thicker batt in the same studs.</p>";}'
    + 'else if(app==="wall"&&c.depthIn>3.5){html+="<p><b>Check your framing:</b> that depth fits a 2 by 6 wall (5.5 inches deep) but not a 2 by 4 wall (3.5 inches deep).</p>";}'
    + 'res.innerHTML=html;}'
    + 'calcInsulationUI();',
  formulaH2: 'How do you calculate how much insulation you need?',
  formulaHtml: '<p>Four steps, all from your area, target R-value and insulation type:</p><ul>'
    + '<li><b>Area.</b> Length × width. 40 ft × 30 ft = 1200 sq ft of attic floor. For a wall, use the total wall length × height, and subtract doors and windows first.</li>'
    + '<li><b>Depth.</b> Read it off the manufacturer\'s coverage chart for your target R-value — do not just divide R by one R-per-inch figure, because R per inch changes with thickness. Blown-in fiberglass (Owens Corning AttiCat) needs 13.5 inches at R-38 and 17 inches at R-49; blown-in cellulose (GreenFiber SANCTUARY) needs 10.4 inches settled at R-38 and 13.3 inches at R-49; fiberglass batts (Owens Corning EcoTouch) are 12 inches thick at R-38 and 14 inches at R-49. Closed-cell spray foam is the exception: at R-6.5 per inch, depth is R ÷ 6.5, so R-49 needs 7.5 inches.</li>'
    + '<li><b>Allowance.</b> Add 5 percent for an attic floor or 10 percent for a wall, for cutting around joists, wires, outlets and obstructions. These are planning allowances, not manufacturer figures. 1200 × 1.05 = 1260 sq ft to cover.</li>'
    + '<li><b>Bags.</b> Divide the allowed area by the square feet one bag covers at your R-value, and round up — bags only come whole. 1260 ÷ 39.9 = 31.58, rounded up to 32 bags of AttiCat at R-49. Coverage shrinks as R rises: one AttiCat bag covers 169.8 sq ft at R-13 but only 39.9 sq ft at R-49, and one cellulose bag covers 65.8 sq ft at R-13 but only 14.1 sq ft at R-49.</li></ul>'
    + '<p>R-value per inch, for reference: fiberglass batts about R-3.2, blown-in fiberglass about R-2.9 on the AttiCat chart, blown-in cellulose about R-3.7 settled, and closed-cell spray foam R-6.5. Spray foam is counted in board feet — one board foot is one square foot at one inch thick — so a 600 board-foot kit covers 600 ÷ depth square feet: 80 sq ft at R-49 (7.5 inches). Cellulose settles, so blow it to the deeper installed depth (14.3 inches for R-49) and it sinks to the settled depth (13.3 inches) that carries the R-value. The R-49 and R-60 batt coverage figures are worked from the R-38 bag volume (42.7 sq ft × 12 in = 512.4 sq ft-in per bag), since distributors list no separate R-49 bag coverage — check your bag.</p>',
  exampleH2: 'What does a 1200 square foot attic need at R-49?',
  workedExampleHtml: '<p>A 40 ft by 30 ft attic floor, target R-49, blown-in fiberglass (Owens Corning AttiCat, 27.5 lb bags):</p><ul>'
    + '<li>Area: 40 × 30 = <b>1200 sq ft</b></li>'
    + '<li>Depth: the AttiCat chart gives <b>17 inches</b> minimum settled thickness at R-49</li>'
    + '<li>Coverage: one bag covers <b>39.9 sq ft</b> at R-49</li>'
    + '<li>Allowance: 1200 × 1.05 = <b>1260 sq ft</b> (5 percent for an attic floor)</li>'
    + '<li>Bags: 1260 ÷ 39.9 = 31.58, rounded up to <b>32 bags</b></li>'
    + '<li>Cost: 32 × $67.58 = <b>$2,162.56</b> for materials alone, at the November 2026 Home Depot bag price</li></ul>'
    + '<p>Buy 32 bags and blow them 17 inches deep — the R-value is only reached with the full bag count at no less than the chart depth. Home Depot lists a bulk price of $64.20 a bag on orders of 30 or more, which would make the same 32 bags $2,054.40, and the blower rental is free with 10 or more bags. The same attic in GreenFiber SANCTUARY cellulose needs 90 bags (1260 ÷ 14.1 = 89.36, rounded up), which costs $1,437.30 at $15.97 a bag.</p>',
  coverageH2: 'How many bags do different attics need?',
  coverageColumns: [
    { key: 'label', head: 'Project' },
    { key: 'area', head: 'Area (sq ft)' },
    { key: 'depthIn', head: 'Depth (in)' },
    { key: 'blowDepthIn', head: 'Installed depth (in)' },
    { key: 'coveragePerBag', head: 'Coverage per bag (sq ft)' },
    { key: 'bags', head: 'Bags' },
  ],
  coverageRows: [
    { label: '60 × 8 ft wall, R-13 batts', input: { lengthFt: 60, spacingFt: 8, heightFt: 13, style: 'batts', gates: 'wall' } },
    { label: '40 × 30 ft attic, R-49 blown fiberglass', input: { lengthFt: 40, spacingFt: 30, heightFt: 49, style: 'blown-fiberglass', gates: 'attic' } },
    { label: '40 × 25 ft attic, R-38 cellulose', input: { lengthFt: 40, spacingFt: 25, heightFt: 38, style: 'cellulose', gates: 'attic' } },
    { label: '30 × 40 ft attic, R-49 spray foam', input: { lengthFt: 30, widthFt: 40, thicknessIn: 49, bagLb: 'spray-foam', wastePct: 'attic' } },
  ],
  coverageNote: 'The 60 by 8 foot row is a wall, so it carries the 10 percent allowance; the other three rows are attic floors with the 5 percent allowance. The R-49 blown fiberglass row is the worked example, and the spray foam row uses the alias keys (widthFt, thicknessIn, bagLb, wastePct) to prove the calculator gives the same answer both ways. Cellulose shows two depths: blow to 11.2 inches and it settles to 10.4 inches at R-38.',
  costH2: 'How much does insulation cost per bag?',
  costHtml: '<p>At November 2026 retail prices, the worked example costs <b>$2,162.56</b> for materials alone: 32 bags of Owens Corning AttiCat at $67.58 a bag from Home Depot, or $2,054.40 at the $64.20 bulk price for 30 or more bags. The same 1200 square foot attic at R-49 in GreenFiber SANCTUARY cellulose needs 90 bags at $15.97 a bag, or <b>$1,437.30</b> — cheaper per bag, but you need nearly three times as many bags, and the blower is free with 10 or more bags at Home Depot either way.</p>'
    + '<p>Other types cost very differently. Fiberglass batts run about $1.68 per square foot for materials alone at R-38, from a Home Depot shelf reading in August 2026, so 1200 square feet costs about $2,016 before the R-49 upcharge. Closed-cell spray foam is the expensive one: a 600 board-foot Froth-Pak kit runs about $850 to $1,150, and the worked-example attic needs 16 kits, or $13,600 to $18,400 for materials alone — at that size a professional spray foam quote is often cheaper than the kits.</p>'
    + '<p>Installed prices tell a different story from bag prices. HomeGuide puts professionally installed blown-in insulation at $1.10 to $1.90 per square foot at R-49, or $1,320 to $2,280 for a 1200 square foot attic — inside the DIY materials cost for AttiCat at current bag prices, because the installer buys in bulk and brings the blower. Use the price box in the calculator above to test your own numbers: type the per-bag price your store quotes and it multiplies it by your bag count.</p>',
  faqs: [
    { q: 'How many bags of insulation do I need for my attic?', a: 'Divide your attic area, plus a 5 percent allowance, by the square feet one bag covers at your target R-value, then round up. A 1200 square foot attic at R-49 needs 32 bags of AttiCat, because one bag covers 39.9 square feet at that depth. Always use the coverage chart on your own bag, since other brands cover different areas.' },
    { q: 'How deep does insulation need to be for R-49?', a: 'It depends on the material: 17 inches of blown-in fiberglass, 13.3 inches of blown-in cellulose once settled, 14 inches of fiberglass batts, or 7.5 inches of closed-cell spray foam. Those depths come from the manufacturers coverage charts and the foam R-value of 6.5 per inch. Measure the settled depth, not the fresh depth, because cellulose sinks as it settles.' },
    { q: 'How do I choose between batts, blown-in fiberglass and cellulose?', a: 'Use batts for open joists and new walls, where you can lay pieces with no gaps. Use blown-in fiberglass or cellulose for topping up an existing attic, since the machine fills around joists, wires and odd corners. Cellulose needs less depth but far more bags, while fiberglass needs 17 inches at R-49 but only 32 bags for 1200 square feet.' },
    { q: 'What R-value should my attic have?', a: 'ENERGY STAR recommends R-49 for attics in climate zones 2 and 3, R-60 in zones 4 through 8, and R-30 in zone 1, with smaller top-ups where 3 to 4 inches already exist. Check your local code, since it sets the legal minimum. This calculator covers R-13 to R-60 for any target you pick.' },
  ],
  sources: [
    { text: 'Owens Corning AttiCat coverage chart and EcoTouch batt bag coverage — bags per 1,000 sq ft, sq ft per bag and minimum settled thickness at R-13 to R-60', url: 'https://www.ponderloop.com/calculators/insulation/', note: 'PonderLoop — reproduces the Owens Corning AttiCat PDS 10011273-L chart and EcoTouch batt listings' },
    { text: 'GreenFiber SANCTUARY cellulose coverage chart — blow-to and settled depth, sq ft per bag and bags per 1,000 sq ft at R-13 to R-60', url: 'https://specmyhouse.com/greenfiber-cellulose-coverage/', note: 'SpecMyHouse — from the GreenFiber SANCTUARY attic card, Rev K, May 2026' },
    { text: 'Owens Corning AttiCat blown-in insulation, 27.5 lb bag — $67.58 at Home Depot, November 2026', url: 'https://www.homedepot.com/p/Owens-Corning-R-19-R-60-AttiCat-PINK-Fiberglass-Blown-in-Insulation-27-5-lb-1-Bag-AC01/100541755?emt_ppr_vfpd', note: 'Home Depot — live bag price used in the worked example' },
    { text: 'Insulation thickness calculator — depth by material and R-value, closed-cell spray foam at R-6.5 per inch', url: 'https://www.insulationrvalues.com/insulation-thickness-calculator', note: 'Insulation R-Values — foam depths match R divided by 6.5 per inch' },
  ],
  related: [
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'measure a fence the same way — length, spacing and materials per section' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'how much concrete a slab needs, by the bag and the cubic yard' },
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'how much paint a room needs, with coats and waste included' },
    { title: 'Drywall calculator', path: '/diy/drywall-calculator', note: 'sheets, screws and joint compound for any wall — the same walls you insulate' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcInsulation positionally
  // (lengthFt=length, spacingFt=width, heightFt=target R, style=type,
  // gates=application), and the coverage table runs it with a single
  // object — including the alias keys widthFt/thicknessIn/bagLb/wastePct
  // on the spray-foam row — so both forms must agree exactly.
  tests: [
    { name: 'worked example — 40x30 ft attic, R-49 blown fiberglass', input: { lengthFt: 40, spacingFt: 30, heightFt: 49, style: 'blown-fiberglass', gates: 'attic' }, expected: { area: 1200, targetR: 49, depthIn: 17, blowDepthIn: 17, coveragePerBag: 39.9, bags: 32 } },
    { name: 'wall batts — 60x8 ft wall, R-13 batts', input: { lengthFt: 60, spacingFt: 8, heightFt: 13, style: 'batts', gates: 'wall' }, expected: { area: 480, targetR: 13, depthIn: 3.5, blowDepthIn: 3.5, coveragePerBag: 106.56, bags: 5 } },
    { name: 'cellulose — 40x25 ft attic, R-38', input: { lengthFt: 40, spacingFt: 25, heightFt: 38, style: 'cellulose', gates: 'attic' }, expected: { area: 1000, targetR: 38, depthIn: 10.4, blowDepthIn: 11.2, coveragePerBag: 19, bags: 56 } },
    { name: 'spray foam — 30x40 ft attic, R-49', input: { lengthFt: 30, spacingFt: 40, heightFt: 49, style: 'spray-foam', gates: 'attic' }, expected: { area: 1200, targetR: 49, depthIn: 7.5, blowDepthIn: 7.5, coveragePerBag: 80, bags: 16 } },
    { name: 'small attic — 20x20 ft, R-30 blown fiberglass', input: { lengthFt: 20, spacingFt: 20, heightFt: 30, style: 'blown-fiberglass', gates: 'attic' }, expected: { area: 400, targetR: 30, depthIn: 10.75, blowDepthIn: 10.75, coveragePerBag: 68.5, bags: 7 } },
    { name: 'large attic — 50x30 ft, R-60 cellulose', input: { lengthFt: 50, spacingFt: 30, heightFt: 60, style: 'cellulose', gates: 'attic' }, expected: { area: 1500, targetR: 60, depthIn: 16.1, blowDepthIn: 17.3, coveragePerBag: 11.6, bags: 136 } },
    { name: 'wall batts — 100x8 ft wall, R-19 batts', input: { lengthFt: 100, spacingFt: 8, heightFt: 19, style: 'batts', gates: 'wall' }, expected: { area: 800, targetR: 19, depthIn: 6.25, blowDepthIn: 6.25, coveragePerBag: 77.5, bags: 12 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 30, heightFt: 49, style: 'blown-fiberglass', gates: 'attic' }, expected: { area: 0, targetR: 0, depthIn: 0, blowDepthIn: 0, coveragePerBag: 0, bags: 0 } },
  ],
};

export function insulationCalculatorPage(opts) {
  return diyToolPage(insulationCalculatorPost, opts);
}
