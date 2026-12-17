// Driveway Sealer Calculator — how much sealer, in gallons and 5-gallon
// pails, a driveway needs, and what it costs.
// Live pattern follows src/diy/retainer-rate-calculator.js.
// Maths (hand-verified in node, see tests below):
//  areaSqFt        = length x width.
//  totalCoverageSqFt = areaSqFt x coats.
//  gallons         = ceil(totalCoverageSqFt / coveragePerGallon).
//  pails           = ceil(gallons / 5) — 5-gallon pails, round up.
//  cost            = pails x pricePerPail, rounded to 2 dp.
//  Zero or negative length or width returns all zeros. Coats clamps to
//  1-3 (minimum 1, default 2). Coverage defaults to 95 sq ft per gallon
//  when missing — see the coverage note below.
//  COVERAGE FIGURE (verified, not guessed): Latex-ite Airport Grade
//  technical data sheet (Dalton Enterprises, hosted on Home Depot):
//  smooth and previously sealed driveways average 400-500 sq ft per
//  4.75-gallon pail; rough and unsealed surfaces average 300-400 sq ft
//  per pail. The 95 sq ft/gal default is the midpoint of the smooth
//  range: 450 sq ft / 4.75 gal = 94.7, rounded to 95. This replaces the
//  100 sq ft/gal placeholder — at 100 the worked example would need
//  20 gallons, at the verified 95 it needs 22.
//  Check case 20 ft x 50 ft driveway, 2 coats, 95 sq ft/gal, $25/pail:
//  area 1,000 sq ft; total 2,000 sq ft; gallons ceil(2000/95) = 22;
//  pails ceil(22/5) = 5; cost 5 x $25 = $125.

import { diyToolPage } from './template.js';

export function calcSealer(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.length;
    spacingFt = o.spacingFt != null ? o.spacingFt : (o.widthFt != null ? o.widthFt : o.width);
    heightFt = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : o.coats);
    style = o.style != null ? o.style : (o.bagLb != null ? o.bagLb : o.coverage);
    gates = o.gates != null ? o.gates : (o.wastePct != null ? o.wastePct : o.pricePerPail);
  }
  var length = Math.max(0, Number(lengthFt) || 0);
  var width = Math.max(0, Number(spacingFt) || 0);
  var coats = Number(heightFt); coats = isNaN(coats) ? 2 : Math.max(1, Math.min(3, Math.round(coats)));
  var coverage = Number(style); coverage = (isNaN(coverage) || coverage <= 0) ? 95 : coverage;
  var price = Number(gates); price = isNaN(price) ? 25 : Math.max(0, price);
  if (length <= 0 || width <= 0) return { areaSqFt: 0, totalCoverageSqFt: 0, gallons: 0, pails: 0, cost: 0 };
  var areaSqFt = Math.round(length * width * 100) / 100;
  var totalCoverageSqFt = Math.round(areaSqFt * coats * 100) / 100;
  var gallons = Math.ceil(length * width * coats / coverage - 1e-9);
  var pails = Math.ceil(gallons / 5);
  var cost = Math.round(pails * price * 100) / 100;
  return {
    areaSqFt: areaSqFt,
    totalCoverageSqFt: totalCoverageSqFt,
    gallons: gallons,
    pails: pails,
    cost: cost,
  };
}

export const drivewaySealerPost = {
  slug: 'driveway-sealer-calculator',
  path: '/diy/driveway-sealer-calculator',
  title: 'Driveway Sealer Calculator: Gallons, Pails and Cost',
  h1: 'Driveway sealer calculator: how much sealer does my driveway need?',
  keyword: 'driveway sealer calculator',
  description: 'Free driveway sealer calculator: work out how many gallons and 5-gallon pails your driveway needs, and what it will cost, from its size and coats.',
  toolName: 'Driveway Sealer Calculator',
  featureList: 'Driveway area from length and width, sealer gallons from coats and coverage per gallon, 5-gallon pails rounded up, material cost from the price per pail, worked example and comparison table',
  crumb: 'Driveway sealer calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 20 foot by 50 foot driveway covers 1000 square feet and needs 2 coats, so it takes 22 gallons of sealer — 5 five-gallon pails costing 125 dollars at 25 dollars a pail. Enter your driveway length and width, the number of coats and your sealer coverage below and the calculator works out the gallons, pails and cost the same way.',
  intro: 'A 20 foot by 50 foot driveway is 1000 square feet, and with 2 coats at 95 square feet per gallon it needs 22 gallons of sealer — 5 five-gallon pails, costing 125 dollars at 25 dollars a pail. This calculator works the same way for any driveway: enter the length and width, the number of coats, your sealer coverage per gallon and the price of a pail, and it rounds the gallons and pails up so you never run short.',
  calcFn: calcSealer,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Driveway length (ft)<br><input id="r-length" type="number" min="0" value="20" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Driveway width (ft)<br><input id="r-width" type="number" min="0" value="50" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Coats (1-3)<br><input id="r-coats" type="number" min="1" max="3" value="2" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Coverage per gallon (sq ft)<br><input id="r-coverage" type="number" min="0" value="95" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<label>Price per 5-gallon pail ($)<br><input id="r-price" type="number" min="0" value="25" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<p><button class="btn" onclick="calcSealerUI()">Calculate my sealer</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcSealerUI(){'
    + 'var len=rnum("r-length",20);var wid=rnum("r-width",50);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter your driveway length and width to calculate how much sealer you need.</p>";return;}'
    + 'var r=calcSealer(len,wid,rnum("r-coats",2),rnum("r-coverage",95),rnum("r-price",25));'
    + 'var html="<h3>Your sealer</h3><p style=\\"font-size:22px\\"><b>"+r.pails+" five-gallon pails — $"+r.cost.toLocaleString()+"</b></p><p>Driveway area: <b>"+r.areaSqFt.toLocaleString()+" sq ft</b><br>Area to cover ("+rnum("r-coats",2)+" coats): <b>"+r.totalCoverageSqFt.toLocaleString()+" sq ft</b><br>Sealer needed: <b>"+r.gallons.toLocaleString()+" gallons</b> at "+rnum("r-coverage",95)+" sq ft per gallon<br>Pails: <b>"+r.pails+" × 5 gallons</b> at $"+rnum("r-price",25)+" a pail</p><p style=\\"font-size:14px\\">Gallons and pails are rounded up, so you buy a little extra rather than running short halfway down the driveway. Check the coverage on your own pail — rough asphalt needs more sealer than smooth asphalt.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcSealerUI();',
  formulaH2: 'How do you work out how much driveway sealer you need?',
  formulaHtml: '<p>Five steps, all from the size of your driveway and the coverage on your pail:</p><ul>'
    + '<li><b>Driveway area.</b> Length × width. A 20 foot by 50 foot driveway is 20 × 50 = 1,000 square feet. Measure the longest and widest points, and add any extra apron or parking pad to the area.</li>'
    + '<li><b>Area to cover.</b> Area × number of coats. Two coats on 1,000 square feet means covering 2,000 square feet in total. Two thin coats are the standard — one thick coat tracks and cures unevenly.</li>'
    + '<li><b>Gallons.</b> Area to cover ÷ coverage per gallon, rounded up. 2,000 ÷ 95 = 21.05, so 22 gallons. Always round up: you cannot buy part of a gallon, and running short mid-driveway leaves a visible join.</li>'
    + '<li><b>Pails.</b> Gallons ÷ 5, rounded up, because sealer is sold in 5-gallon pails. 22 ÷ 5 = 4.4, so 5 pails. That last pail is mostly spare — keep it sealed for touch-ups next year.</li>'
    + '<li><b>Cost.</b> Pails × price per pail. 5 pails × $25 = $125. The price per pail is the only number that varies by store, so check your local price and enter it above.</li></ul>'
    + '<p>Where does the 95 square feet per gallon come from? The Latex-ite Airport Grade data sheet says a 4.75-gallon pail covers 400 to 500 square feet on smooth, previously sealed asphalt. The midpoint of that range is 450 square feet per pail, and 450 ÷ 4.75 = 94.7, rounded to 95 square feet per gallon. Rough or unsealed asphalt only gets 300 to 400 square feet per pail — about 63 to 84 square feet per gallon — so enter a lower coverage if your driveway has never been sealed.</p>',
  exampleH2: 'What does sealing a 20 foot by 50 foot driveway take?',
  workedExampleHtml: '<p>A driveway 20 feet long and 50 feet wide, sealed with 2 coats at 95 square feet per gallon, with sealer at $25 per 5-gallon pail:</p><ul>'
    + '<li>Driveway area: 20 × 50 = <b>1,000 square feet</b></li>'
    + '<li>Area to cover: 1,000 × 2 coats = <b>2,000 square feet</b></li>'
    + '<li>Gallons: 2,000 ÷ 95 = 21.05, rounded up to <b>22 gallons</b></li>'
    + '<li>Pails: 22 ÷ 5 = 4.4, rounded up to <b>5 five-gallon pails</b></li>'
    + '<li>Cost: 5 × $25 = <b>$125</b></li></ul>'
    + '<p>Five pails is 25 gallons for a job that needs 22, so 3 gallons stay spare for touch-ups. If the same driveway had rough, never-sealed asphalt at 70 square feet per gallon, it would need 29 gallons — 6 pails and $150 — which is why the coverage figure on your own pail matters more than any other number in the calculation.</p>',
  coverageH2: 'How much sealer do different driveways need?',
  coverageColumns: [
    { key: 'label', head: 'Driveway' },
    { key: 'areaSqFt', head: 'Area (sq ft)' },
    { key: 'totalCoverageSqFt', head: 'To cover (sq ft)' },
    { key: 'gallons', head: 'Gallons' },
    { key: 'pails', head: '5-gal pails' },
    { key: 'cost', head: 'Cost ($)' },
  ],
  coverageRows: [
    { label: '12 ft × 40 ft driveway, 1 coat', input: { lengthFt: 12, spacingFt: 40, heightFt: 1, style: 95, gates: 25 } },
    { label: '20 ft × 50 ft driveway, 2 coats', input: { lengthFt: 20, spacingFt: 50, heightFt: 2, style: 95, gates: 25 } },
    { label: '24 ft × 60 ft driveway, 2 coats', input: { lengthFt: 24, spacingFt: 60, heightFt: 2, style: 95, gates: 25 } },
    { label: '10 ft × 30 ft driveway, 2 coats, rough asphalt', input: { lengthFt: 10, spacingFt: 30, heightFt: 2, style: 70, gates: 25 } },
  ],
  coverageNote: 'All rows use $25 per 5-gallon pail and 95 square feet per gallon, except the rough-asphalt row, which uses 70 square feet per gallon — the low end of the Latex-ite range for rough, unsealed asphalt. A bigger driveway does not just need more pails: the rounding on pails means the spare sealer grows too, so a 24 by 60 foot driveway ends up with 4 spare gallons. Change any row in the calculator above for your exact driveway.',
  costH2: 'What does driveway sealer cost per pail?',
  costHtml: '<p>A 5-gallon pail of driveway sealer costs $18 to $65 at a big-box store, depending on the type. Budget coal-tar emulsion runs $18 to $28 a pail, mid-range asphalt emulsion $28 to $42, and premium polymer-modified or acrylic sealer $45 to $65 — those ranges come from a 2026 retail price survey of Home Depot and Lowe\'s shelves. The $25 default in the calculator above sits inside the budget range, which is what most homeowners buy for a standard two-coat job.</p>'
    + '<p>The sticker price is not the whole story: a cheap pail that covers less can cost more per square foot than a dearer one. A $22 pail covering 250 square feet costs about 9 cents per square foot per coat, while a $48 pail covering 400 square feet costs about 12 cents — close enough that coverage, not price, should decide the buy. Always read the coverage on the pail you are holding, because the same brand sells several formulas with different coverage figures.</p>'
    + '<p>Check your local price before you buy, because sealer prices move with the store, the season and the region — spring stock at one Home Depot can be several dollars a pail more than the same pail at a Lowe\'s across town. Buy one spare pail if the calculator puts you close to a whole-pail boundary: an unopened pail keeps for next year, but a second trip mid-job costs more in time than the pail costs in money.</p>',
  faqs: [
    { q: 'How many coats of driveway sealer should I apply?', a: 'Two thin coats are the standard for a driveway. Thin coats cure evenly, while one thick coat can track and cure unevenly, so the Latex-ite data sheet recommends two thin coats with the second applied 24 hours after the first. A single coat is enough only on a recently sealed driveway in good shape.' },
    { q: 'How much driveway sealer do I need for a two-car driveway?', a: 'A typical two-car driveway is about 400 to 600 square feet. At 95 square feet per gallon, one coat needs about 5 to 7 gallons, and two coats need 9 to 13 gallons — that is 2 to 3 five-gallon pails. Measure your own driveway first, because rough asphalt drinks more sealer than smooth asphalt.' },
    { q: 'How long does driveway sealer take to dry?', a: 'Most driveway sealers need 24 to 48 hours to cure at 70 degrees and 50 percent humidity, and you should keep cars off for at least 24 hours. Rain within 36 hours of application can ruin the coat, and cool or damp weather stretches the wait. Apply only when the temperature is 55 degrees and rising.' },
    { q: 'When should I seal my driveway?', a: 'Seal asphalt when it is at least a year old, fully cured, and dry, ideally in late spring or early summer when daytime temperatures stay above 55 degrees. Reseal every 2 to 4 years, or sooner if the surface has faded to grey or shows hairline cracks. Never seal a new driveway in its first season.' },
  ],
  sources: [
    { text: 'Latex-ite Airport Grade technical data sheet — 400–500 sq ft per 4.75-gal pail on smooth, previously sealed asphalt; 300–400 sq ft on rough, unsealed surfaces; two thin coats, second coat after 24 hours, cure 24–48 hours, apply at 55°F and rising', url: 'https://images.homedepot-static.com/catalog/pdfImages/b7/b7b9b74b-e224-46c4-9bbc-13f5f5b1641a.pdf', note: 'Dalton Enterprises (Latex-ite) via Home Depot — coverage figure and application guidance' },
    { text: 'Asphalt sealer prices — 5-gallon pail $18–$65 by type; budget coal tar $18–$28, asphalt emulsion $28–$42, premium $45–$65; coverage 200–400 sq ft per pail', url: 'https://asphapro.com/blog/asphalt-sealer-prices.html', note: 'Aspha Pro — 2026 retail price and coverage ranges' },
    { text: 'Asphalt driveway sealcoating cost — sealer itself about $0.13–$0.26 per sq ft for two coats; two-coat rate 0.10–0.15 gal per sq yd per coat', url: 'https://getasphaltcalculator.com/blog/asphalt-driveway-sealcoating-cost/', note: 'Get Asphalt Calculator — material cost per square foot and two-coat application rate' },
  ],
  related: [
    { title: 'Gravel driveway calculator', path: '/diy/gravel-driveway-calculator', note: 'how much gravel a driveway needs, in tons and cubic yards' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'concrete for a driveway slab or pad, in bags and cubic yards' },
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'paint for walls and fences, in gallons and coats' },
    { title: 'Fence stain calculator', path: '/diy/fence-stain-calculator', note: 'stain for a fence, in gallons and coats — the same round-up maths' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcSealer positionally
  // (lengthFt=length, spacingFt=width, heightFt=coats, style=coverage,
  // gates=pricePerPail) and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — 20x50, 2 coats, 95 sq ft/gal, $25/pail', input: { lengthFt: 20, spacingFt: 50, heightFt: 2, style: 95, gates: 25 }, expected: { areaSqFt: 1000, totalCoverageSqFt: 2000, gallons: 22, pails: 5, cost: 125 } },
    { name: '1-coat job — 12x40, 95 sq ft/gal, $25/pail', input: { lengthFt: 12, spacingFt: 40, heightFt: 1, style: 95, gates: 25 }, expected: { areaSqFt: 480, totalCoverageSqFt: 480, gallons: 6, pails: 2, cost: 50 } },
    { name: 'low coverage — 10x30, 2 coats, 80 sq ft/gal, $20/pail', input: { lengthFt: 10, spacingFt: 30, heightFt: 2, style: 80, gates: 20 }, expected: { areaSqFt: 300, totalCoverageSqFt: 600, gallons: 8, pails: 2, cost: 40 } },
    { name: '3 coats — 24x60, 95 sq ft/gal, $30/pail', input: { lengthFt: 24, spacingFt: 60, heightFt: 3, style: 95, gates: 30 }, expected: { areaSqFt: 1440, totalCoverageSqFt: 4320, gallons: 46, pails: 10, cost: 300 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 50, heightFt: 2, style: 95, gates: 25 }, expected: { areaSqFt: 0, totalCoverageSqFt: 0, gallons: 0, pails: 0, cost: 0 } },
    { name: 'negative width', input: { lengthFt: 20, spacingFt: -5, heightFt: 2, style: 95, gates: 25 }, expected: { areaSqFt: 0, totalCoverageSqFt: 0, gallons: 0, pails: 0, cost: 0 } },
    { name: 'coats clamp to 3 — 10x20, 5 coats', input: { lengthFt: 10, spacingFt: 20, heightFt: 5, style: 95, gates: 25 }, expected: { areaSqFt: 200, totalCoverageSqFt: 600, gallons: 7, pails: 2, cost: 50 } },
    { name: 'coats clamp to 1 — 10x20, 0 coats', input: { lengthFt: 10, spacingFt: 20, heightFt: 0, style: 95, gates: 25 }, expected: { areaSqFt: 200, totalCoverageSqFt: 200, gallons: 3, pails: 1, cost: 25 } },
    { name: 'coverage defaults to 95 when missing', input: { lengthFt: 20, spacingFt: 50, heightFt: 2, gates: 25 }, expected: { areaSqFt: 1000, totalCoverageSqFt: 2000, gallons: 22, pails: 5, cost: 125 } },
    { name: 'exact division — 19x50, 1 coat, 95 sq ft/gal, $25/pail', input: { lengthFt: 19, spacingFt: 50, heightFt: 1, style: 95, gates: 25 }, expected: { areaSqFt: 950, totalCoverageSqFt: 950, gallons: 10, pails: 2, cost: 50 } },
    { name: 'rough asphalt row — 10x30, 2 coats, 70 sq ft/gal, $25/pail', input: { lengthFt: 10, spacingFt: 30, heightFt: 2, style: 70, gates: 25 }, expected: { areaSqFt: 300, totalCoverageSqFt: 600, gallons: 9, pails: 2, cost: 50 } },
  ],
};

export function drivewaySealerCalculatorPage(opts) {
  return diyToolPage(drivewaySealerPost, opts);
}
