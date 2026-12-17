// Fence Stain Calculator — how many gallons of stain for a fence. Live 2026-11-17.
// Built for the 2-day traffic challenge, following the DIY template pattern.
// Maths (hand-verified in node, see tests below):
//  fenceArea = length x height x sides. A 100 ft fence, 6 ft high, both
//              sides: 100 x 6 x 2 = 1,200 sq ft.
//  totalArea = fenceArea x coats. Two coats: 1,200 x 2 = 2,400 sq ft.
//  exact     = totalArea / coverage per gallon (2 dp). Default coverage
//              is 200 sq ft/gal — a conservative planning figure for rough,
//              weathered fence boards. Behr's own data is higher on paper:
//              its Solid Color House & Fence stain lists 200-400 sq ft/gal,
//              and its DECKplus Semi-Transparent lists 250-300 sq ft/gal on
//              the first coat (500-600 on the second); Thompson's WaterSeal
//              lists 150-400 sq ft/gal. Field tests on weathered wood land
//              near the low end, so 200 keeps you from running short.
//              2,400 / 200 = 12 gal.
//  buy       = ceil(unrounded gallons) — stain is sold by the whole gallon.
//  Check case 100 ft, 6 ft high, both sides, 2 coats, 200 sq ft/gal:
//  area 1,200; total 2,400; exact 12 gal; buy 12 gal.
//
// Positional-arg mapping (the verify script calls calcFenceStain with the
// generic five slots lengthFt, spacingFt, heightFt, style, gates):
//  lengthFt  = fence length (ft)
//  spacingFt = fence height (ft) — alias widthFt
//  heightFt  = coats — alias thicknessIn
//  style     = coverage (sq ft per gallon) — alias bagLb
//  gates     = sides, 1 or 2 — alias wastePct
// The object form takes { lengthFt, spacingFt, heightFt, style, gates }
// or the friendly aliases { fenceLength, fenceHeight, coats, coverage,
// sides }, so both call forms agree exactly.

import { diyToolPage } from './template.js';

export function calcFenceStain(lengthFt, spacingFt, heightFt, style, gates) {
  var coats, coverage, sides;
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : (o.length != null ? o.length : o.fenceLength);
    spacingFt = o.spacingFt != null ? o.spacingFt : (o.fenceHeight != null ? o.fenceHeight : (o.widthFt != null ? o.widthFt : (o.height != null ? o.height : o.fenceHeight)));
    coats = o.heightFt != null ? o.heightFt : (o.coats != null ? o.coats : (o.thicknessIn != null ? o.thicknessIn : o.numberOfCoats));
    coverage = o.style != null ? o.style : (o.coverage != null ? o.coverage : (o.bagLb != null ? o.bagLb : (o.coveragePerGallon != null ? o.coveragePerGallon : o.coverageSqFtPerGal)));
    sides = o.gates != null ? o.gates : (o.sides != null ? o.sides : o.wastePct);
    heightFt = coats;
    style = coverage;
    gates = sides;
  }
  var L = Math.max(0, Number(lengthFt) || 0);
  var H = Math.max(0, Number(spacingFt) || 0);
  var ct = Number(coats != null ? coats : heightFt);
  ct = isNaN(ct) ? 2 : Math.min(10, Math.max(0, ct));
  var cov = Number(coverage != null ? coverage : style);
  cov = isNaN(cov) || cov <= 0 ? 200 : cov;
  var sd = Number(sides != null ? sides : gates);
  sd = isNaN(sd) || sd <= 0 ? 2 : Math.min(2, Math.max(1, sd));
  if (L <= 0 || H <= 0) return { fenceArea: 0, totalArea: 0, exact: 0, buy: 0 };
  var fenceArea = Math.round(L * H * sd * 100) / 100;
  var totalArea = Math.round(fenceArea * ct * 100) / 100;
  if (totalArea <= 0) return { fenceArea: fenceArea, totalArea: 0, exact: 0, buy: 0 };
  var exact = Math.round(totalArea / cov * 100) / 100;
  var buy = Math.ceil(L * H * sd * ct / cov - 1e-10);
  return { fenceArea: fenceArea, totalArea: totalArea, exact: exact, buy: buy };
}

export const fenceStainPost = {
  slug: 'fence-stain-calculator',
  path: '/diy/fence-stain-calculator',
  title: 'Fence Stain Calculator: How Many Gallons for Your Fence?',
  h1: 'Fence stain calculator: how many gallons of stain does my fence need?',
  keyword: 'fence stain calculator',
  description: 'Free fence stain calculator: find how many gallons of stain your fence needs from its length, height, sides and coats — plus a worked example and cost guide.',
  toolName: 'Fence Stain Calculator',
  featureList: 'Gallons of fence stain from fence length, height, sides, coats and coverage per gallon, whole-gallon buy quantity, fence area and total area to cover',
  crumb: 'Fence stain calculator',
  quickAnswer: 'A 100 foot fence that is 6 feet high is 1,200 square feet counting both sides, and two coats at 200 square feet per gallon need 12 gallons, so buy 12 gallons. Rough weathered boards drink more stain, so use 150 square feet per gallon for them and 250 for smooth new wood. Enter your fence length below for your exact number.',
  intro: 'A gallon of fence stain covers about 200 square feet per coat on rough weathered wood — 150 on thirsty boards, 250 to 300 on smooth new wood — so the question is really how many square feet your fence is, counting both sides. Measure the length and height, multiply by sides and coats, and divide by the coverage on the can. A 100 foot fence, 6 feet high, both sides, needs 12 gallons for two coats, and this calculator does the same maths for any fence.',
  calcFn: calcFenceStain,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Fence length (ft)<br><input id="d-length" type="number" min="0" value="100" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Fence height (ft)<br><input id="d-height" type="number" min="0" value="6" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Sides<br><select id="d-sides" style="width:100%;padding:10px;margin:6px 0 12px"><option value="1">1 side</option><option value="2" selected>2 sides</option></select></label>'
    + '<label style="flex:1">Coats<br><input id="d-coats" type="number" min="0" max="10" value="2" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Coverage per gallon (sq ft)<br><input id="d-coverage" type="number" min="1" value="200" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcFenceStainUI()">Calculate my stain</button></p>',
  glueScript: 'function pnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcFenceStainUI(){'
    + 'var L=pnum("d-length",100);var res=document.getElementById("diy-results");'
    + 'if(!L||L<=0||!pnum("d-height",6)||pnum("d-height",6)<=0){res.innerHTML="<p>Enter your fence length and height to calculate your stain.</p>";return;}'
    + 'var r=calcFenceStain(L,pnum("d-height",6),pnum("d-coats",2),pnum("d-coverage",200),pnum("d-sides",2));'
    + 'var html="<h3>Your fence stain</h3><p style=\\"font-size:22px\\"><b>Buy "+r.buy+" gallon"+(r.buy===1?"":"s")+"</b></p><p>Exact amount needed: <b>"+r.exact.toFixed(2)+" gallons</b><br>Fence area: <b>"+r.fenceArea.toLocaleString()+" sq ft</b><br>Total area to cover ("+pnum("d-coats",2)+" coats): <b>"+r.totalArea.toLocaleString()+" sq ft</b></p><p style=\\"font-size:14px\\">Stain is sold by the whole gallon, so the buy figure rounds the exact amount up. That covers the fence boards only — posts, rails and caps are extra, and the second coat usually goes further than the first, so expect a little left over.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcFenceStainUI();',
  formulaH2: 'How do you work out how many gallons of fence stain you need?',
  formulaHtml: '<p>Three pieces of arithmetic, all from the fence itself:</p><ul>'
    + '<li><b>Fence area.</b> Length times height, times sides. A 100 × 6 ft fence, both sides, is 100 × 6 × 2 = 1,200 sq ft. Staining one side only is half that: 600 sq ft.</li>'
    + '<li><b>Total area to cover.</b> Fence area times coats. Two coats on that fence is 1,200 × 2 = 2,400 sq ft.</li>'
    + '<li><b>Gallons.</b> Total area divided by the coverage per gallon printed on the can, then round up to whole gallons — stain is sold by the gallon, not the tenth. 2,400 ÷ 200 = 12 gallons, so buy 12 gallons.</li></ul>'
    + '<p>The 200 sq ft per gallon default is a conservative planning figure for rough, weathered fence boards. Behr lists 200 to 400 sq ft per gallon for its Solid Color House &amp; Fence stain, and 250 to 300 for a first coat of its DECKplus Semi-Transparent, while Thompson’s WaterSeal lists 150 to 400. Always check the coverage printed on your own can and type it in if it differs — the label beats any default.</p>'
    + '<p>One honest caveat: this calculator counts every coat the same, but a second coat usually goes further than the first, because the first coat has already filled the open wood fibres. Field guides put the second coat at 30 to 50 percent further on penetrating oil stains, so the buy figure here is deliberately conservative — expect a little stain left over for touch-ups rather than running short mid-fence.</p>',
  exampleH2: 'How much stain does a 100 foot fence need?',
  workedExampleHtml: '<p>A 100 ft fence, 6 ft high, both sides, 2 coats, 200 sq ft per gallon:</p><ul>'
    + '<li>Fence area: 100 × 6 × 2 = <b>1,200 sq ft</b></li>'
    + '<li>Total area to cover: 1,200 × 2 = <b>2,400 sq ft</b></li>'
    + '<li>Exact gallons: 2,400 ÷ 200 = <b>12 gallons</b></li>'
    + '<li>Buy: round 12 up to <b>12 gallons</b></li></ul>'
    + '<p>Twelve gallons is exact here, so there is no spare — if your boards are rougher than average, drop the coverage to 150 sq ft per gallon in the calculator, which takes the same fence to 16 gallons. That is the honest reason to plan on the low end of the coverage range: a shortfall means a second trip to the store and a visible difference between batches on a drying fence.</p>',
  coverageH2: 'How many gallons of stain do different fence lengths need?',
  coverageColumns: [
    { key: 'label', head: 'Fence' },
    { key: 'fenceArea', head: 'Fence area (sq ft)' },
    { key: 'totalArea', head: 'Total to cover (sq ft)' },
    { key: 'exact', head: 'Exact gallons' },
    { key: 'buy', head: 'Buy (gallons)' },
  ],
  coverageRows: [
    { label: '50 ft × 6 ft fence', input: { lengthFt: 50, spacingFt: 6, heightFt: 2, style: 200, gates: 2 } },
    { label: '100 ft × 6 ft fence', input: { lengthFt: 100, spacingFt: 6, heightFt: 2, style: 200, gates: 2 } },
    { label: '150 ft × 6 ft fence', input: { lengthFt: 150, spacingFt: 6, heightFt: 2, style: 200, gates: 2 } },
    { label: '200 ft × 6 ft fence', input: { lengthFt: 200, spacingFt: 6, heightFt: 2, style: 200, gates: 2 } },
  ],
  coverageNote: 'All rows: 6 ft high, 2 sides, 2 coats, 200 sq ft per gallon, fence boards only — posts, rails and caps are extra. Change any of them in the calculator above for your exact fence.',
  costH2: 'How much does it cost to stain a fence?',
  costHtml: '<p>The stain is the main cost: multiply your gallons by the shelf price of the can you buy. A 2026 hands-on test found Behr Premium Semi-Transparent at $41.84 a gallon at Home Depot, so the worked example — 12 gallons for a 100 foot fence, both sides, two coats — is about 12 × $42 = $504 of stain. Other brands run $30 to $50 a gallon, so check your own store, because prices vary by brand and region.</p>'
    + '<p>On top of the stain, budget for prep: fence cleaner, a brush or sprayer, and tape or sheeting for anything you do not want stained. Prep is what makes the stain stick, so clean the fence and let it dry fully before the first coat — staining a dirty or damp fence is how a new job starts peeling within a year.</p>'
    + '<p>Buying a 5-gallon pail instead of single gallons usually costs less per gallon, so it is worth pricing both ways when your fence needs 5 gallons or more — a 100 foot fence at 12 gallons is three pails with two gallons spare. Keep the leftover stain labelled with the brand and colour for touch-ups later — a half-used can is far cheaper than a new one when a board needs a spot fix.</p>',
  faqs: [
    { q: 'How many gallons of stain do I need for a 100 foot fence?', a: 'A 100 foot fence that is 6 feet high is 1,200 square feet counting both sides. Two coats at 200 square feet per gallon is 2,400 square feet to cover, so buy 12 gallons. On rough weathered wood use 150 square feet per gallon, which needs 16 gallons, while smooth new wood at 250 needs 10 gallons.' },
    { q: 'Should I stain both sides of my fence?', a: 'Yes, if you can reach both sides, because the back face weathers as fast as the front and unprotected boards cup, crack and grey sooner. Staining both sides doubles the area: a 100 foot fence is 1,200 square feet, not 600. If a neighbour owns the other side, ask first — you cannot stain wood you do not own.' },
    { q: 'How many coats of fence stain should I apply?', a: 'Two coats is the standard for a fence: the first coat soaks into the wood and the second builds colour and protection. One coat is enough only for a one-coat product or a light refresh over sound stain. Let the first coat dry, 24 to 48 hours, before the second, and never apply stain in sun or before rain.' },
    { q: 'What coverage rate should I use for a rough fence?', a: 'Use 150 square feet per gallon for rough, weathered or pressure-treated fence boards, because open fibres drink stain fast and label figures assume smoother wood. Behr lists 200 to 400 for its solid fence stain and 250 to 300 for a first coat of semi-transparent. When in doubt, plan on the lower figure and keep the spare can for touch-ups.' },
  ],
  sources: [
    { text: 'Behr DECKplus Semi-Transparent Waterproofing Wood Stain — 1st coat 250-300 sq ft, 2nd coat 500-600 sq ft, for decks, fences and siding', url: 'https://www.behr.com/pro/products/wood-stains-finishes-cleaners-and-strippers/semi-transparent-wood-stains/behr-deckplus-semi-transparent-waterproofing-wood-stain', note: 'Behr — manufacturer coverage data' },
    { text: 'Thompson’s WaterSeal Solid Color Wood Sealer — approximate coverage 150-400 sq ft per gallon, for decks and fences', url: 'https://paintdocs.com/docs/webPDF.jsp?SITEID=THOM&lang=2&doctype=PDS&prodno=032053000652', note: 'Thompson’s WaterSeal — manufacturer data sheet' },
    { text: 'Fence stain calculator — typically one gallon of paint or stain covers 250-350 square feet of fence', url: 'https://www.inchcalculator.com/fence-stain-calculator/', note: 'Inch Calculator — fence stain guide' },
  ],
  related: [
    { title: 'Deck stain calculator', path: '/diy/deck-stain-calculator', note: 'the same coats-and-coverage maths for a deck floor' },
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'the same coats-and-coverage maths for interior walls' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'how many posts, pickets, rails and bags of concrete for a fence' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcFenceStain positionally
  // (lengthFt, spacingFt, heightFt, style, gates) with height in spacingFt,
  // coats in heightFt, coverage in style and sides in gates, and fails the
  // deploy if any listed value differs.
  tests: [
    { name: 'worked example — 100x6, 2 sides, 2 coats, 200 sq ft/gal', input: { lengthFt: 100, spacingFt: 6, heightFt: 2, style: 200, gates: 2 }, expected: { fenceArea: 1200, totalArea: 2400, exact: 12, buy: 12 } },
    { name: '50 ft fence, 6 ft, 2 sides, 2 coats, 200 sq ft/gal', input: { lengthFt: 50, spacingFt: 6, heightFt: 2, style: 200, gates: 2 }, expected: { fenceArea: 600, totalArea: 1200, exact: 6, buy: 6 } },
    { name: '80 ft fence, 6 ft, 1 side, 2 coats, 200 sq ft/gal', input: { lengthFt: 80, spacingFt: 6, heightFt: 2, style: 200, gates: 1 }, expected: { fenceArea: 480, totalArea: 960, exact: 4.8, buy: 5 } },
    { name: '100 ft fence, 6 ft, 2 sides, 1 coat, 200 sq ft/gal', input: { lengthFt: 100, spacingFt: 6, heightFt: 1, style: 200, gates: 2 }, expected: { fenceArea: 1200, totalArea: 1200, exact: 6, buy: 6 } },
    { name: '100 ft fence, 6 ft, 2 sides, 2 coats, 150 sq ft/gal (weathered wood)', input: { lengthFt: 100, spacingFt: 6, heightFt: 2, style: 150, gates: 2 }, expected: { fenceArea: 1200, totalArea: 2400, exact: 16, buy: 16 } },
    { name: '100 ft fence, 6 ft, 2 sides, 2 coats, 250 sq ft/gal (smooth new wood)', input: { lengthFt: 100, spacingFt: 6, heightFt: 2, style: 250, gates: 2 }, expected: { fenceArea: 1200, totalArea: 2400, exact: 9.6, buy: 10 } },
    { name: '200 ft fence, 6 ft, 2 sides, 2 coats, 200 sq ft/gal', input: { lengthFt: 200, spacingFt: 6, heightFt: 2, style: 200, gates: 2 }, expected: { fenceArea: 2400, totalArea: 4800, exact: 24, buy: 24 } },
    { name: 'zero-length fence', input: { lengthFt: 0, spacingFt: 6, heightFt: 2, style: 200, gates: 2 }, expected: { fenceArea: 0, totalArea: 0, exact: 0, buy: 0 } },
    { name: '100 ft fence, 6 ft, 2 sides, 0 coats', input: { lengthFt: 100, spacingFt: 6, heightFt: 0, style: 200, gates: 2 }, expected: { fenceArea: 1200, totalArea: 0, exact: 0, buy: 0 } },
  ],
  lastUpdated: 'November 17, 2026',
};

export function fenceStainCalculatorPage(opts) {
  return diyToolPage(fenceStainPost, opts);
}
