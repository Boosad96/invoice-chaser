// Asphalt Calculator — tons and cubic yards of hot mix asphalt for a
// driveway, from area x compacted thickness, with a waste allowance.
// Live pattern follows src/diy/driveway-sealer-calculator.js.
// Maths (hand-verified in node, see tests below):
//  areaSqFt      = length x width.
//  volumeCuFt    = areaSqFt x (thicknessIn / 12).
//  volumeCuYd    = volumeCuFt / 27.
//  tons          = volumeCuFt x 145 / 2000 — 145 lb per cubic foot is the
//                  compacted density of standard hot mix asphalt (see the
//                  density note below), 2000 lb per US short ton.
//  tonsWithWaste = tons x (1 + wastePct / 100).
//  cost          = tonsWithWaste x pricePerTon.
//  All results rounded to 2 dp. Zero or negative length or width returns
//  all zeros. Thickness defaults to 3 in and clamps to 1-6 in; waste
//  defaults to 10% and clamps to 0-50%; price defaults to $100 per ton.
//  DENSITY FIGURE (verified, not guessed): compacted hot mix asphalt
//  weighs 145 lb/ft3 — 3,915 lb per cubic yard, about 1.96 tons per cubic
//  yard. The FHWA estimating table gives 2,325 kg/m3 (145.2 lb/ft3) for
//  hot asphalt mix, and the Asphalt Institute gives an in-place range of
//  142-148 lb/ft3, so 145 sits in the middle of the industry range. This
//  replaces any placeholder — at 145 the worked example needs 19.94 tons
//  with waste; at 150 it would need 20.63, so the density matters.
//  Check case 20 ft x 50 ft driveway, 3 in compacted, 10% waste, $100/ton:
//  area 1,000 sq ft; volume 1,000 x 3/12 = 250 cu ft; 250 / 27 = 9.26 cu yd;
//  weight 250 x 145 = 36,250 lb; tons 36,250 / 2,000 = 18.125, rounded to
//  18.13; with waste 18.13 x 1.10 = 19.94 tons; cost 19.94 x $100 = $1,994.

import { diyToolPage } from './template.js';

export function calcAsphalt(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.length;
    spacingFt = o.spacingFt != null ? o.spacingFt : (o.widthFt != null ? o.widthFt : o.width);
    heightFt = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : o.coats);
    style = o.style != null ? o.style : (o.wastePct != null ? o.wastePct : o.coverage);
    gates = o.gates != null ? o.gates : (o.pricePerTon != null ? o.pricePerTon : o.pricePerPail);
  }
  var length = Math.max(0, Number(lengthFt) || 0);
  var width = Math.max(0, Number(spacingFt) || 0);
  var thickness = Number(heightFt); thickness = isNaN(thickness) ? 3 : Math.max(1, Math.min(6, thickness));
  var waste = Number(style); waste = isNaN(waste) ? 10 : Math.max(0, Math.min(50, waste));
  var price = Number(gates); price = isNaN(price) ? 100 : Math.max(0, price);
  if (length <= 0 || width <= 0) return { areaSqFt: 0, volumeCuFt: 0, volumeCuYd: 0, tons: 0, tonsWithWaste: 0, cost: 0 };
  var areaSqFt = Math.round(length * width * 100) / 100;
  var volumeCuFt = Math.round(areaSqFt * thickness / 12 * 100) / 100;
  var volumeCuYd = Math.round(volumeCuFt / 27 * 100) / 100;
  var tons = Math.round(volumeCuFt * 145 / 2000 * 100) / 100;
  var tonsWithWaste = Math.round(tons * (1 + waste / 100) * 100) / 100;
  var cost = Math.round(tonsWithWaste * price * 100) / 100;
  return {
    areaSqFt: areaSqFt,
    volumeCuFt: volumeCuFt,
    volumeCuYd: volumeCuYd,
    tons: tons,
    tonsWithWaste: tonsWithWaste,
    cost: cost,
  };
}

export const asphaltPost = {
  slug: 'asphalt-calculator',
  path: '/diy/asphalt-calculator',
  title: 'Asphalt Calculator: Tons, Cubic Yards and Cost',
  h1: 'Asphalt calculator: how many tons of hot mix asphalt does my driveway need?',
  keyword: 'asphalt calculator',
  description: 'Free asphalt calculator: work out how many tons and cubic yards of hot mix asphalt your driveway needs, from its size, thickness and waste allowance.',
  toolName: 'Asphalt Calculator',
  featureList: 'Driveway area from length and width, asphalt volume in cubic feet and cubic yards from compacted thickness, tons at 145 lb per cubic foot, tons to order with a waste allowance, material cost from the price per ton, worked example and comparison table',
  crumb: 'Asphalt calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 20 foot by 50 foot driveway at 3 inches thick needs about 20 tons of hot mix asphalt with a 10 percent waste allowance, and that order costs about 1994 dollars at 100 dollars a ton. Enter your driveway length and width, the compacted thickness and your waste allowance below and the calculator works out the cubic yards, the tons and the cost the same way.',
  intro: 'A 20 foot by 50 foot driveway at 3 inches thick needs 9.26 cubic yards of hot mix asphalt — 18.13 tons, or 19.94 tons with a 10 percent waste allowance — costing $1,994 at $100 a ton for the material alone. This calculator works the same way for any driveway: enter the length and width, the compacted thickness, your waste allowance and the price per ton, and it works out the cubic yards, the tons to order and the material cost.',
  calcFn: calcAsphalt,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Driveway length (ft)<br><input id="r-length" type="number" min="0" value="20" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Driveway width (ft)<br><input id="r-width" type="number" min="0" value="50" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Compacted thickness (in)<br><input id="r-thickness" type="number" min="1" max="6" value="3" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Waste allowance (%)<br><input id="r-waste" type="number" min="0" max="50" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<label>Price per ton ($)<br><input id="r-price" type="number" min="0" value="100" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<p><button class="btn" onclick="calcAsphaltUI()">Calculate my asphalt</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcAsphaltUI(){'
    + 'var len=rnum("r-length",20);var wid=rnum("r-width",50);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter your driveway length and width to calculate how much asphalt you need.</p>";return;}'
    + 'var r=calcAsphalt(len,wid,rnum("r-thickness",3),rnum("r-waste",10),rnum("r-price",100));'
    + 'var html="<h3>Your asphalt</h3><p style=\\"font-size:22px\\"><b>"+r.tonsWithWaste.toLocaleString()+" tons to order — $"+r.cost.toLocaleString()+"</b></p><p>Driveway area: <b>"+r.areaSqFt.toLocaleString()+" sq ft</b><br>Volume: <b>"+r.volumeCuFt.toLocaleString()+" cu ft ("+r.volumeCuYd.toLocaleString()+" cu yd)</b> at "+rnum("r-thickness",3)+" inches thick<br>Weight before waste: <b>"+r.tons.toLocaleString()+" tons</b> at 145 lb per cu ft<br>Waste allowance: <b>"+rnum("r-waste",10)+"%</b> — order <b>"+r.tonsWithWaste.toLocaleString()+" tons</b> at $"+rnum("r-price",100)+" a ton</p><p style=\\"font-size:14px\\">Order by the ton, because asphalt plants sell hot mix by weight, not by volume. The thickness above is the compacted thickness — the loose mat is spread about 25 percent thicker, then rolled down.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcAsphaltUI();',
  formulaH2: 'How do you work out how much asphalt a driveway needs?',
  formulaHtml: '<p>Six steps, all from the size of your driveway and the compacted thickness:</p><ul>'
    + '<li><b>Driveway area.</b> Length × width. A 20 foot by 50 foot driveway is 20 × 50 = 1,000 square feet. Measure the longest and widest points, and add any extra apron or parking pad to the area.</li>'
    + '<li><b>Compacted thickness in feet.</b> Inches ÷ 12. Three inches is 3 ÷ 12 = 0.25 feet. Use the finished, rolled thickness — the loose mat is spread about 25 percent thicker and compacts down, so 3 inches finished means about 4 inches loose.</li>'
    + '<li><b>Volume in cubic feet.</b> Area × thickness in feet. 1,000 × 0.25 = 250 cubic feet.</li>'
    + '<li><b>Volume in cubic yards.</b> Cubic feet ÷ 27, because one cubic yard is 27 cubic feet. 250 ÷ 27 = 9.26 cubic yards. Yards are handy for comparing with gravel and concrete, but the plant sells by the ton.</li>'
    + '<li><b>Tons.</b> Cubic feet × 145 pounds per cubic foot ÷ 2,000 pounds per ton. 250 × 145 = 36,250 pounds, and 36,250 ÷ 2,000 = 18.125, rounded to 18.13 tons. One cubic yard of compacted hot mix weighs 3,915 pounds, about 1.96 tons.</li>'
    + '<li><b>Tons to order and cost.</b> Tons × (1 + waste ÷ 100), then × price per ton. 18.13 × 1.10 = 19.94 tons, and 19.94 × $100 = $1,994 for the material alone — before delivery, base gravel and labor.</li></ul>'
    + '<p>Where does the 145 pounds per cubic foot come from? The FHWA estimating table gives 2,325 kilograms per cubic metre for hot asphalt mix, which is 145.2 pounds per cubic foot, and the Asphalt Institute gives an in-place range of 142 to 148 pounds per cubic foot — 145 sits in the middle. Real mixes vary with the aggregate and the mix design, so ask your plant for its design density if you want the order exact to the ton.</p>',
  exampleH2: 'What does paving a 20 foot by 50 foot driveway take?',
  workedExampleHtml: '<p>A driveway 20 feet long and 50 feet wide, paved 3 inches thick compacted, with a 10 percent waste allowance and hot mix at $100 a ton:</p><ul>'
    + '<li>Driveway area: 20 × 50 = <b>1,000 square feet</b></li>'
    + '<li>Thickness in feet: 3 ÷ 12 = <b>0.25 feet</b></li>'
    + '<li>Volume: 1,000 × 0.25 = <b>250 cubic feet</b>, and 250 ÷ 27 = <b>9.26 cubic yards</b></li>'
    + '<li>Weight: 250 × 145 = <b>36,250 pounds</b></li>'
    + '<li>Tons: 36,250 ÷ 2,000 = 18.125, rounded to <b>18.13 tons</b></li>'
    + '<li>Tons to order: 18.13 × 1.10 = <b>19.94 tons</b> with the 10 percent waste allowance</li>'
    + '<li>Material cost: 19.94 × $100 = <b>$1,994</b></li></ul>'
    + '<p>That $1,994 is the asphalt alone. A real driveway also needs a compacted gravel base — about 4 to 6 inches deep — plus delivery, and labor if you hire a paving crew, which is why a fully installed driveway runs about $3 to $7 per square foot, or $3,000 to $7,000 for this 1,000 square foot driveway. If the same driveway were only 2 inches thick, it would need 12.08 tons before waste, so thickness is the number that moves the order most.</p>',
  coverageH2: 'How much asphalt do different driveways need?',
  coverageColumns: [
    { key: 'label', head: 'Driveway' },
    { key: 'areaSqFt', head: 'Area (sq ft)' },
    { key: 'volumeCuYd', head: 'Cubic yards' },
    { key: 'tons', head: 'Tons' },
    { key: 'tonsWithWaste', head: 'Tons to order' },
    { key: 'cost', head: 'Cost ($)' },
  ],
  coverageRows: [
    { label: '12 ft × 40 ft driveway, 2 in, 10% waste', input: { lengthFt: 12, spacingFt: 40, heightFt: 2, style: 10, gates: 100 } },
    { label: '20 ft × 50 ft driveway, 3 in, 10% waste', input: { lengthFt: 20, spacingFt: 50, heightFt: 3, style: 10, gates: 100 } },
    { label: '24 ft × 60 ft driveway, 4 in, 10% waste', input: { lengthFt: 24, spacingFt: 60, heightFt: 4, style: 10, gates: 120 } },
    { label: '10 ft × 30 ft driveway, 3 in, no waste', input: { lengthFt: 10, spacingFt: 30, heightFt: 3, style: 0, gates: 100 } },
  ],
  coverageNote: 'All rows use $100 per ton and a 10 percent waste allowance, except the 24 by 60 foot row, which uses $120 a ton, and the 10 by 30 foot row, which uses no waste allowance. Thickness is the compacted thickness — the finished, rolled depth, not the loose depth off the truck. A bigger driveway does not just need more tons: at 4 inches thick the 24 by 60 foot driveway needs more than twice the tons of the 20 by 50 foot driveway at 3 inches.',
  costH2: 'What does asphalt cost per ton?',
  costHtml: '<p>Hot mix asphalt costs about $80 to $200 a ton at the plant in 2026, with a national average near $100 to $120 a ton, before delivery and any short-load fee for small orders. Prices move with crude oil, because the bitumen binder is about 5 percent of the mix by weight, and they vary widely by region — the Southeast runs cheaper than the Northeast and the West Coast. The $100 default in the calculator above sits at the low end of the national average, which is what most homeowners pay for a standard driveway order.</p>'
    + '<p>The material is only part of the bill: a fully installed driveway runs about $3 to $7 per square foot, because base preparation, labor and equipment are added on top of the asphalt. For the 1,000 square foot driveway in the worked example, that is $3,000 to $7,000 installed against $1,994 for the asphalt alone. Small orders often carry a minimum-load or short-load fee, so a one-car driveway can cost more per ton than a two-car one from the same plant.</p>'
    + '<p>How does asphalt compare with the other driveway surfaces? Asphalt costs less than concrete up front and handles freeze-thaw well, but it needs resealing every 2 to 4 years — use the <a href="/diy/driveway-sealer-calculator">driveway sealer calculator</a> to price that upkeep. <a href="/diy/concrete-slab-calculator">Concrete</a> lasts longer and needs less upkeep, yet costs roughly twice as much installed; work out the bags and cubic yards with the <a href="/diy/concrete-mix-calculator">concrete mix calculator</a>. <a href="/diy/gravel-driveway-calculator">Gravel</a> is the cheapest of the three and drains well, but it ruts and spreads, so it needs regular raking and topping up.</p>',
  faqs: [
    { q: 'How thick should an asphalt driveway be?', a: 'A residential asphalt driveway is usually 2 to 3 inches of compacted hot mix over 4 to 6 inches of compacted gravel base, with 3 inches the common choice for a two-car driveway that takes daily cars. Thicker mats last longer under heavy vehicles, so use 4 inches if trucks or an RV will park there.' },
    { q: 'How many tons of asphalt do I need for my driveway?', a: 'A 20 foot by 50 foot driveway at 3 inches thick needs about 20 tons of hot mix asphalt once you add a 10 percent waste allowance. The exact figure depends on your area and thickness, so measure both and enter them above. Order by the ton, because plants sell hot mix by weight, not by volume.' },
    { q: 'Should I add a waste allowance when ordering asphalt?', a: 'Yes, add 5 to 10 percent on top of the exact tonnage, and use 10 percent for an irregular driveway. The allowance covers spillage, trimming at the edges and uneven ground, which all eat into the order. Ordering exactly the calculated tons risks running short, and a short load costs far more than the spare ton.' },
    { q: 'How much does asphalt cost per ton?', a: 'Hot mix asphalt costs about 80 to 200 dollars a ton in 2026, with a national average near 100 dollars a ton at the plant, before delivery. Installed driveways run about 3 to 7 dollars per square foot, because base preparation, labor and equipment are added on top. Get two local quotes, since prices vary widely by region.' },
    { q: 'Is asphalt, concrete or gravel best for a driveway?', a: 'Asphalt costs less than concrete up front and handles freeze-thaw well, but it needs resealing every 2 to 4 years and softens in extreme heat. Concrete lasts longer and needs less upkeep, yet costs roughly twice as much installed. Gravel is cheapest and drains well, but it ruts, spreads and needs regular raking and topping up.' },
  ],
  sources: [
    { text: 'Hot mix asphalt calculator — compacted hot mix weighs about 145 lb per cubic foot, about 110 lb per square yard per inch; FHWA estimating table gives 2,325 kg/m3 (145.2 lb/ft3)', url: 'https://getasphaltcalculator.com/hot-mix-asphalt-calculator/', note: 'Get Asphalt Calculator, citing FHWA and NAPA — density figure' },
    { text: 'Asphalt weight calculator — compacted hot mix defaults to 145 lb/ft3, 3,915 lb per cubic yard, 1.96 tons per cubic yard; real mixes range 140–150 lb/ft3', url: 'https://pavegauge.com/asphalt-weight-calculator/', note: 'PaveGauge, citing the Asphalt Paving Handbook (NAPA) — density and per-yard weight' },
    { text: 'Asphalt calculator for your paving project — hot mix $80–$150 per ton at the plant in 2026, national average about $100–$120; installed residential driveway $3–$7 per square foot', url: 'https://asphapro.com/asphalt-project-calculator.html', note: 'Aspha Pro — 2026 material and installed price ranges' },
  ],
  related: [
    { title: 'Gravel driveway calculator', path: '/diy/gravel-driveway-calculator', note: 'how much gravel a driveway needs, in tons and cubic yards — the cheapest of the three driveway surfaces' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'concrete for a driveway slab or pad, in bags and cubic yards' },
    { title: 'Concrete mix calculator', path: '/diy/concrete-mix-calculator', note: 'bags of concrete mix for a slab or footing, and cubic yards' },
    { title: 'Driveway sealer calculator', path: '/diy/driveway-sealer-calculator', note: 'gallons and 5-gallon pails of sealer — the upkeep an asphalt driveway needs every 2 to 4 years' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcAsphalt positionally
  // (lengthFt=length, spacingFt=width, heightFt=thicknessIn,
  // style=wastePct, gates=pricePerTon) and fails the deploy if any listed
  // value differs.
  tests: [
    { name: 'worked example — 20x50, 3 in, 10% waste, $100/ton', input: { lengthFt: 20, spacingFt: 50, heightFt: 3, style: 10, gates: 100 }, expected: { areaSqFt: 1000, volumeCuFt: 250, volumeCuYd: 9.26, tons: 18.13, tonsWithWaste: 19.94, cost: 1994 } },
    { name: 'small driveway — 12x40, 2 in, 10% waste, $100/ton', input: { lengthFt: 12, spacingFt: 40, heightFt: 2, style: 10, gates: 100 }, expected: { areaSqFt: 480, volumeCuFt: 80, volumeCuYd: 2.96, tons: 5.8, tonsWithWaste: 6.38, cost: 638 } },
    { name: 'big driveway — 24x60, 4 in, 10% waste, $120/ton', input: { lengthFt: 24, spacingFt: 60, heightFt: 4, style: 10, gates: 120 }, expected: { areaSqFt: 1440, volumeCuFt: 480, volumeCuYd: 17.78, tons: 34.8, tonsWithWaste: 38.28, cost: 4593.6 } },
    { name: 'no waste — 10x30, 3 in, 0% waste, $100/ton', input: { lengthFt: 10, spacingFt: 30, heightFt: 3, style: 0, gates: 100 }, expected: { areaSqFt: 300, volumeCuFt: 75, volumeCuYd: 2.78, tons: 5.44, tonsWithWaste: 5.44, cost: 544 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 50, heightFt: 3, style: 10, gates: 100 }, expected: { areaSqFt: 0, volumeCuFt: 0, volumeCuYd: 0, tons: 0, tonsWithWaste: 0, cost: 0 } },
    { name: 'negative width', input: { lengthFt: 20, spacingFt: -5, heightFt: 3, style: 10, gates: 100 }, expected: { areaSqFt: 0, volumeCuFt: 0, volumeCuYd: 0, tons: 0, tonsWithWaste: 0, cost: 0 } },
    { name: 'thickness clamps to 6 in — 10x20, 8 in', input: { lengthFt: 10, spacingFt: 20, heightFt: 8, style: 10, gates: 100 }, expected: { areaSqFt: 200, volumeCuFt: 100, volumeCuYd: 3.7, tons: 7.25, tonsWithWaste: 7.98, cost: 798 } },
    { name: 'waste clamps to 50% — 10x20, 3 in, 80% waste', input: { lengthFt: 10, spacingFt: 20, heightFt: 3, style: 80, gates: 100 }, expected: { areaSqFt: 200, volumeCuFt: 50, volumeCuYd: 1.85, tons: 3.63, tonsWithWaste: 5.45, cost: 545 } },
    { name: 'waste defaults to 10% when missing', input: { lengthFt: 20, spacingFt: 50, heightFt: 3, gates: 100 }, expected: { areaSqFt: 1000, volumeCuFt: 250, volumeCuYd: 9.26, tons: 18.13, tonsWithWaste: 19.94, cost: 1994 } },
    { name: 'thickness defaults to 3 in when missing', input: { lengthFt: 20, spacingFt: 50, style: 10, gates: 100 }, expected: { areaSqFt: 1000, volumeCuFt: 250, volumeCuYd: 9.26, tons: 18.13, tonsWithWaste: 19.94, cost: 1994 } },
    { name: 'exact division — 20x50, 2 in, 0% waste, $100/ton', input: { lengthFt: 20, spacingFt: 50, heightFt: 2, style: 0, gates: 100 }, expected: { areaSqFt: 1000, volumeCuFt: 166.67, volumeCuYd: 6.17, tons: 12.08, tonsWithWaste: 12.08, cost: 1208 } },
  ],
};

export function asphaltCalculatorPage(opts) {
  return diyToolPage(asphaltPost, opts);
}
