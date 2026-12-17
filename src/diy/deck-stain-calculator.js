// Deck Stain Calculator — how many gallons of stain for a deck. Live 2026-11-17.
// Built for the 2-day traffic challenge, following the DIY template pattern.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  deckArea  = length x width. A 16 x 12 ft deck is 16 x 12 = 192 sq ft.
//  totalArea = deckArea x coats. Two coats: 192 x 2 = 384 sq ft to cover.
//  exact     = totalArea / coverage per gallon (2 dp). Default coverage
//              is 200 sq ft/gal — the mid-range for semi-transparent stain
//              on weathered wood (150-250 sq ft/gal depending on wood
//              condition; rough weathered boards drink more, smooth new
//              wood stretches further). 384 / 200 = 1.92 gal.
//  buy       = ceil(unrounded gallons) — stain is sold by the whole gallon.
//  Check case 16 x 12 ft, 2 coats, 200 sq ft/gal: area 192; total 384;
//  exact 1.92 gal; buy 2 gal.
//
// Positional-arg mapping (the verify script calls calcDeckStain with the
// generic five slots lengthFt, spacingFt, heightFt, style, gates):
//  lengthFt  = deck length (ft)
//  spacingFt = deck width (ft) — alias widthFt
//  heightFt  = coats — alias thicknessIn
//  style     = coverage (sq ft per gallon) — alias bagLb
//  gates     = unused
// The object form takes { lengthFt, widthFt, coats, coverage } with the
// same aliases, so both call forms agree exactly.

import { diyToolPage } from './template.js';

export function calcDeckStain(lengthFt, spacingFt, heightFt, style, gates, coats, coverage) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : (o.length != null ? o.length : o.deckLength);
    spacingFt = o.widthFt != null ? o.widthFt : (o.spacingFt != null ? o.spacingFt : (o.width != null ? o.width : o.deckWidth));
    heightFt = o.coats != null ? o.coats : (o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : o.numberOfCoats));
    style = o.coverage != null ? o.coverage : (o.style != null ? o.style : (o.bagLb != null ? o.bagLb : (o.coveragePerGallon != null ? o.coveragePerGallon : o.coverageSqFtPerGal)));
    coats = o.coats;
    coverage = o.coverage != null ? o.coverage : o.coveragePerGallon;
  }
  var L = Math.max(0, Number(lengthFt) || 0);
  var W = Math.max(0, Number(spacingFt) || 0);
  var ct = Number(coats != null ? coats : heightFt);
  ct = isNaN(ct) ? 2 : Math.min(10, Math.max(0, ct));
  var cov = Number(coverage != null ? coverage : style);
  cov = isNaN(cov) || cov <= 0 ? 200 : cov;
  if (L <= 0 || W <= 0) return { deckArea: 0, totalArea: 0, exact: 0, buy: 0 };
  var deckArea = Math.round(L * W * 100) / 100;
  var totalArea = Math.round(deckArea * ct * 100) / 100;
  if (totalArea <= 0) return { deckArea: deckArea, totalArea: 0, exact: 0, buy: 0 };
  var exact = Math.round(totalArea / cov * 100) / 100;
  var buy = Math.ceil(L * W * ct / cov - 1e-10);
  return { deckArea: deckArea, totalArea: totalArea, exact: exact, buy: buy };
}

export const deckStainPost = {
  slug: 'deck-stain-calculator',
  path: '/diy/deck-stain-calculator',
  title: 'Deck Stain Calculator: How Many Gallons for Your Deck?',
  h1: 'Deck stain calculator: how many gallons of stain does my deck need?',
  keyword: 'deck stain calculator',
  description: 'Free deck stain calculator: find how many gallons of stain your deck needs from its size, coats and coverage — plus a worked example and cost guide.',
  toolName: 'Deck Stain Calculator',
  featureList: 'Gallons of deck stain from deck size, coats and coverage per gallon, whole-gallon buy quantity, deck area and total area to cover',
  crumb: 'Deck stain calculator',
  quickAnswer: 'A 16 by 12 foot deck is 192 square feet, and two coats at 200 square feet per gallon need just under 2 gallons, so buy 2 gallons. Weathered wood drinks more stain, so use 150 square feet per gallon for rough boards and 250 for smooth new wood. Enter your deck size below for your exact number.',
  intro: 'A gallon of semi-transparent deck stain covers about 200 square feet per coat on weathered wood — 150 on rough boards, 250 on smooth new ones — so the question is really how many square feet your deck is. Measure the length and width, multiply by coats, and divide by the coverage on the can. A 16 by 12 foot deck needs 2 gallons for two coats, and this calculator does the same maths for any deck.',
  calcFn: calcDeckStain,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Deck length (ft)<br><input id="d-length" type="number" min="0" value="16" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Deck width (ft)<br><input id="d-width" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Coats<br><input id="d-coats" type="number" min="0" max="10" value="2" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Coverage per gallon (sq ft)<br><input id="d-coverage" type="number" min="1" value="200" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcDeckStainUI()">Calculate my stain</button></p>',
  glueScript: 'function pnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcDeckStainUI(){'
    + 'var L=pnum("d-length",16);var res=document.getElementById("diy-results");'
    + 'if(!L||L<=0||!pnum("d-width",12)||pnum("d-width",12)<=0){res.innerHTML="<p>Enter your deck length and width to calculate your stain.</p>";return;}'
    + 'var r=calcDeckStain(L,pnum("d-width",12),pnum("d-coats",2),pnum("d-coverage",200));'
    + 'var html="<h3>Your deck stain</h3><p style=\\"font-size:22px\\"><b>Buy "+r.buy+" gallon"+(r.buy===1?"":"s")+"</b></p><p>Exact amount needed: <b>"+r.exact.toFixed(2)+" gallons</b><br>Deck area: <b>"+r.deckArea.toLocaleString()+" sq ft</b><br>Total area to cover ("+pnum("d-coats",2)+" coats): <b>"+r.totalArea.toLocaleString()+" sq ft</b></p><p style=\\"font-size:14px\\">Stain is sold by the whole gallon, so the buy figure rounds the exact amount up. That covers the deck floor only — railings, steps and fascia boards are extra, and the second coat usually goes further than the first, so expect a little left over.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcDeckStainUI();',
  formulaH2: 'How do you work out how many gallons of deck stain you need?',
  formulaHtml: '<p>Three pieces of arithmetic, all from the deck itself:</p><ul>'
    + '<li><b>Deck area.</b> Length times width. A 16 × 12 ft deck is 16 × 12 = 192 sq ft.</li>'
    + '<li><b>Total area to cover.</b> Deck area times coats. Two coats on that deck is 192 × 2 = 384 sq ft.</li>'
    + '<li><b>Gallons.</b> Total area divided by the coverage per gallon printed on the can, then round up to whole gallons — stain is sold by the gallon, not the tenth. 384 ÷ 200 = 1.92 gallons, so buy 2 gallons.</li></ul>'
    + '<p>The 200 sq ft per gallon default is the mid-range for semi-transparent stain on weathered wood. Rough, weathered boards drink more stain, so use 150 sq ft per gallon for them; smooth new wood stretches a gallon to about 250 sq ft. Always check the coverage printed on your own can and type it in if it differs — the label beats any default.</p>'
    + '<p>One honest caveat: this calculator counts every coat the same, but a second coat usually goes further than the first, because the first coat has already filled the open wood fibres. Field guides put the second coat at 30 to 50 percent further on penetrating oil stains, so the buy figure here is deliberately conservative — expect a little stain left over for touch-ups rather than running short mid-deck.</p>',
  exampleH2: 'How much stain does a 16 by 12 foot deck need?',
  workedExampleHtml: '<p>A 16 × 12 ft deck, 2 coats, 200 sq ft per gallon:</p><ul>'
    + '<li>Deck area: 16 × 12 = <b>192 sq ft</b></li>'
    + '<li>Total area to cover: 192 × 2 = <b>384 sq ft</b></li>'
    + '<li>Exact gallons: 384 ÷ 200 = <b>1.92 gallons</b></li>'
    + '<li>Buy: round 1.92 up to <b>2 gallons</b></li></ul>'
    + '<p>The second gallon is mostly spare — you use 1.92 gallons and keep about a tenth of a gallon for touch-ups. That is the honest reason to round up rather than down: a shortfall means a second trip to the store and a visible difference between batches on a drying deck.</p>',
  coverageH2: 'How many gallons of stain do different deck sizes need?',
  coverageColumns: [
    { key: 'label', head: 'Deck' },
    { key: 'deckArea', head: 'Deck area (sq ft)' },
    { key: 'totalArea', head: 'Total to cover (sq ft)' },
    { key: 'exact', head: 'Exact gallons' },
    { key: 'buy', head: 'Buy (gallons)' },
  ],
  coverageRows: [
    { label: '10 × 10 ft deck', input: { lengthFt: 10, spacingFt: 10, heightFt: 2, style: 200 } },
    { label: '12 × 12 ft deck', input: { lengthFt: 12, spacingFt: 12, heightFt: 2, style: 200 } },
    { label: '12 × 16 ft deck', input: { lengthFt: 12, spacingFt: 16, heightFt: 2, style: 200 } },
    { label: '16 × 16 ft deck', input: { lengthFt: 16, spacingFt: 16, heightFt: 2, style: 200 } },
    { label: '20 × 20 ft deck', input: { lengthFt: 20, spacingFt: 20, heightFt: 2, style: 200 } },
  ],
  coverageNote: 'All rows: 2 coats, 200 sq ft per gallon, deck floor only — railings, steps and fascia boards are extra. Change any of them in the calculator above for your exact deck.',
  costH2: 'How much does it cost to stain a deck?',
  costHtml: '<p>The stain is the main cost: multiply your gallons by the shelf price of the can you buy. One hands-on review found Behr Premium semi-transparent at $39 to $49.99 a gallon, so a 16 by 12 foot deck needing 2 gallons is roughly $78 to $100 of stain at that price — but check your own store, because prices vary by brand and region.</p>'
    + '<p>On top of the stain, budget for prep: deck cleaner and brightener, a brush or roller and tray, and tape for the house wall. Prep is what makes the stain stick, so clean the deck and let it dry fully before the first coat — staining a dirty or damp deck is how a new job starts peeling within a year.</p>'
    + '<p>Buying a 5-gallon pail instead of single gallons usually costs less per gallon, so it is worth pricing both ways when your deck needs 3 gallons or more. Keep the leftover stain labelled with the brand and colour for touch-ups later — a half-used can is far cheaper than a new one when a board needs a spot fix.</p>',
  faqs: [
    { q: 'How many gallons of stain do I need for a 16 by 12 foot deck?', a: 'A 16 by 12 foot deck is 192 square feet. Two coats at 200 square feet per gallon is 384 square feet to cover, which is 1.92 gallons, so buy 2 gallons. On rough weathered wood use 150 square feet per gallon instead, which needs 3 gallons. Smooth new wood at 250 needs 2 gallons.' },
    { q: 'How many coats of deck stain should I apply?', a: 'Two coats is the standard for a deck floor: the first coat soaks into the wood and the second builds even colour and protection. New wood under a year old takes one coat only, since it is still sealed with mill glaze and will not absorb a second. Check the label, because some products are made to be applied once.' },
    { q: 'Does the second coat of stain go further than the first?', a: 'Yes. The first coat fills the open fibres of bare wood, so the second coat lands on partly sealed wood and spreads further, typically 30 to 50 percent further on penetrating oil stains. This calculator counts every coat the same, which is deliberately conservative: expect a little stain left over rather than running short.' },
    { q: 'Do I need extra stain for railings and steps?', a: 'Yes. The deck floor is only part of the job. Railings, spindles, steps and fascia boards all take stain, and they add up fast because both sides of every board need coating. Measure each railing run separately: length times height, counted twice for the two faces, then add that area to the deck floor before dividing by coverage.' },
  ],
  sources: [
    { text: 'Deck stain calculator — semi-transparent oil-based stain covers 150 to 250 sq ft per gallon; second coat covers up to 50% farther', url: 'https://www.deckstainhelp.com/deck-stain-calculator-how-much-deck-stain-do-you-need/', note: 'Deck Stain Help — coverage rates by stain type' },
    { text: 'How much deck stain do I need — penetrating oil stain 150 to 250 sq ft per gallon on weathered wood, 250 to 400 on smooth new wood', url: 'https://www.thehonestreviewers.com/how-much-deck-stain-do-i-need/', note: 'The Honest Reviewers — coverage by wood condition' },
    { text: 'Timber Pro coverage chart — older weathered decks 200 sq ft per gallon per coat, new decks 250', url: 'http://www.timberprocoatings.com/Canada/pdf/TimberPro-Coverage-Chart.pdf', note: 'Timber Pro — manufacturer coverage chart' },
  ],
  related: [
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'the same coats-and-coverage maths for interior walls' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'how many posts, pickets, rails and bags of concrete for a fence' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcDeckStain positionally
  // (lengthFt, spacingFt, heightFt, style, gates) with coats in heightFt
  // and coverage in style, and fails the deploy if any listed value differs.
  tests: [
    { name: 'worked example — 16x12, 2 coats, 200 sq ft/gal', input: { lengthFt: 16, spacingFt: 12, heightFt: 2, style: 200 }, expected: { deckArea: 192, totalArea: 384, exact: 1.92, buy: 2 } },
    { name: '12x10 deck, 2 coats, 200 sq ft/gal', input: { lengthFt: 12, spacingFt: 10, heightFt: 2, style: 200 }, expected: { deckArea: 120, totalArea: 240, exact: 1.2, buy: 2 } },
    { name: '10x10 deck, 1 coat, 200 sq ft/gal', input: { lengthFt: 10, spacingFt: 10, heightFt: 1, style: 200 }, expected: { deckArea: 100, totalArea: 100, exact: 0.5, buy: 1 } },
    { name: '20x16 deck, 2 coats, 200 sq ft/gal', input: { lengthFt: 20, spacingFt: 16, heightFt: 2, style: 200 }, expected: { deckArea: 320, totalArea: 640, exact: 3.2, buy: 4 } },
    { name: '16x12 deck, 2 coats, 150 sq ft/gal (weathered wood)', input: { lengthFt: 16, spacingFt: 12, heightFt: 2, style: 150 }, expected: { deckArea: 192, totalArea: 384, exact: 2.56, buy: 3 } },
    { name: '16x12 deck, 2 coats, 250 sq ft/gal (smooth new wood)', input: { lengthFt: 16, spacingFt: 12, heightFt: 2, style: 250 }, expected: { deckArea: 192, totalArea: 384, exact: 1.54, buy: 2 } },
    { name: 'zero deck', input: { lengthFt: 0, spacingFt: 12, heightFt: 2, style: 200 }, expected: { deckArea: 0, totalArea: 0, exact: 0, buy: 0 } },
    { name: '12x12 deck, 0 coats', input: { lengthFt: 12, spacingFt: 12, heightFt: 0, style: 200 }, expected: { deckArea: 144, totalArea: 0, exact: 0, buy: 0 } },
  ],
};

export function deckStainCalculatorPage(opts) {
  return diyToolPage(deckStainPost, opts);
}
