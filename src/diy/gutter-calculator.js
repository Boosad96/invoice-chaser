// Gutter Calculator — how many linear feet of gutter, downspouts and
// corners for a house.
// Live pattern follows src/diy/roofing-shingle-calculator.js.
// Maths (hand-verified in node, see tests below):
//  perimeter        = 2 x (length + width) (ft) — the roof-edge length.
//  flatArea         = length x width (sq ft).
//  pitchFactor      = sqrt(1 + (rise/12)^2), rounded to 2 dp for display;
//                     the full-precision factor is used for the sloped
//                     area, not the rounded one (same rule as the roofing
//                     calculator).
//  slopedArea       = flatArea x pitchFactor, rounded to 2 dp.
//  gutterFt         = perimeter. This is the full roof perimeter — the
//                     length to order for a hip roof or a house guttered
//                     on all four sides. On a simple gable roof only the
//                     two eave sides carry gutters, so the gutter length
//                     is twice the long side instead; the formula section
//                     says so in plain words.
//  sections         = ceil(gutterFt / 10) — sectional gutters are sold in
//                     10 ft lengths (Amerimax 5 in x 10 ft at Home Depot).
//  areaPerDownspout = 600 sq ft for 5 in gutters (2x3 downspout, 6 sq in),
//                     1200 sq ft for 6 in gutters (3x4 downspout, 12 sq
//                     in) — the SMACNA rule of 1 sq in of downspout per
//                     100 sq ft of roof.
//  downspouts       = max(ceil(gutterFt / spacingFt),
//                     ceil(slopedArea / areaPerDownspout)) — the spacing
//                     test and the roof-area test, whichever needs more.
//                     Spacing defaults to 40 ft and clamps to 20-50 ft,
//                     the range the US DOE Building America Solution
//                     Center gives ("install downspouts every 20 to 50
//                     feet along the gutter").
//  corners          = 4 for a rectangular house.
//  Zero or negative length or width returns all zeros. Pitch rise 0 is a
//  flat roof (factor 1) and is allowed; negative rise clamps to 0.
//  Check case 40 ft x 30 ft, 6/12 pitch, 5 in gutters, 40 ft spacing:
//  perimeter 140; flatArea 1200; pitchFactor 1.12; slopedArea 1341.64;
//  gutterFt 140; sections 14; spacing test ceil(140/40) = 4; area test
//  ceil(1341.64/600) = 3; downspouts 4; corners 4.
// Gutter capacity (This Old House measuring guide): a 5 in K-style gutter
// handles up to 5,520 sq ft of drainage area at 1 in/hr of rain, a 6 in
// K-style up to 7,960 sq ft — so the worked example's 1341.64 sq ft is
// well inside a 5 in gutter. The pitch factor here is the exact
// Pythagorean slope factor, the same one the roofing calculator uses;
// This Old House's banded pitch multipliers (1.0 to 1.3) are
// approximations of the same thing for wind-driven rain.

import { diyToolPage } from './template.js';

export function calcGutter(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.length;
    spacingFt = o.spacingFt != null ? o.spacingFt : o.widthFt;
    heightFt = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : o.pitchRise);
    style = o.style != null ? o.style : (o.bagLb != null ? o.bagLb : o.gutterSize);
    gates = o.gates != null ? o.gates : (o.wastePct != null ? o.wastePct : o.spacingFt);
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var wid = Math.max(0, Number(spacingFt) || 0);
  var rise = Number(heightFt); rise = isNaN(rise) ? 6 : Math.max(0, rise);
  var size = Number(style); size = (size === 6) ? 6 : 5;
  var spacing = Number(gates); spacing = isNaN(spacing) ? 40 : Math.max(20, Math.min(50, spacing));
  if (len <= 0 || wid <= 0) return { perimeter: 0, flatArea: 0, pitchFactor: 0, slopedArea: 0, gutterFt: 0, sections: 0, downspouts: 0, corners: 0, areaPerDownspout: 0 };
  var perimeter = Math.round(2 * (len + wid) * 100) / 100;
  var flatArea = Math.round(len * wid * 100) / 100;
  var factor = Math.sqrt(1 + Math.pow(rise / 12, 2));
  var pitchFactor = Math.round(factor * 100) / 100;
  var slopedArea = Math.round(flatArea * factor * 100) / 100;
  var gutterFt = perimeter;
  var sections = Math.ceil(gutterFt / 10);
  var areaPerDownspout = size === 6 ? 1200 : 600;
  var bySpacing = Math.ceil(gutterFt / spacing);
  var byArea = Math.ceil(len * wid * factor / areaPerDownspout - 1e-9);
  var downspouts = Math.max(bySpacing, byArea);
  return {
    perimeter: perimeter,
    flatArea: flatArea,
    pitchFactor: pitchFactor,
    slopedArea: slopedArea,
    gutterFt: gutterFt,
    sections: sections,
    downspouts: downspouts,
    corners: 4,
    areaPerDownspout: areaPerDownspout,
  };
}

export const gutterPost = {
  slug: 'gutter-calculator',
  path: '/diy/gutter-calculator',
  title: 'Gutter Calculator: How Many Feet and Downspouts?',
  h1: 'Gutter calculator: how many feet of gutter and downspouts does my house need?',
  keyword: 'gutter calculator',
  description: 'Free gutter calculator: turn house length, width, roof pitch and gutter size into linear feet of gutter, downspout count, corners and materials cost.',
  toolName: 'Gutter Calculator',
  featureList: 'Gutter linear feet from house length, width and roof pitch, downspout count by spacing and roof area, 5 inch and 6 inch K-style sizing, corners, 10 foot sections and materials cost',
  crumb: 'Gutter calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 40 foot by 30 foot house with a 6 in 12 pitch needs 140 feet of gutter and 4 downspouts with 5 inch gutters. That comes from a 140 foot roof perimeter and 1342 square feet of sloped roof area, with one downspout for every 40 feet of gutter or every 600 square feet of roof. Enter your length, width, pitch and gutter size below to get your own gutter length, downspouts and corners.',
  intro: 'A gutter calculator turns your house footprint into an order: twice the length plus width gives the roof perimeter, the pitch stretches the flat roof area onto the slope, and two tests decide the downspouts — one per 40 feet of gutter and one per 600 square feet of roof for 5 inch gutters. A 40 foot by 30 foot house with a 6 in 12 pitch has a 140 foot perimeter and 1341.64 square feet of sloped roof area, and needs 140 feet of gutter, 14 ten-foot sections and 4 downspouts. This calculator does that maths for any house size, pitch and gutter size, so you order enough gutter and enough downspouts without buying a whole extra pallet you do not need.',
  calcFn: calcGutter,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">House length (ft)<br><input id="s-length" type="number" min="0" value="40" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">House width (ft)<br><input id="s-width" type="number" min="0" value="30" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Roof pitch (rise in 12)<br><select id="s-pitch" style="width:100%;padding:10px;margin:6px 0 12px"><option value="4">4/12 — factor 1.05</option><option value="6" selected>6/12 — factor 1.12</option><option value="8">8/12 — factor 1.20</option><option value="10">10/12 — factor 1.30</option><option value="12">12/12 — factor 1.41</option></select></label>'
    + '<label style="flex:1">Gutter size<br><select id="s-size" style="width:100%;padding:10px;margin:6px 0 12px"><option value="5" selected>5 inch K-style — 2x3 downspouts</option><option value="6">6 inch K-style — 3x4 downspouts</option></select></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Downspout spacing (ft, 20-50)<br><input id="s-spacing" type="number" min="20" max="50" value="40" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Gutter price per linear foot ($) — materials<br><input id="s-price" type="number" min="0" value="6" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcGutterUI()">Calculate my gutters</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcGutterUI(){'
    + 'var len=rnum("s-length",40);var wid=rnum("s-width",30);var pitch=rnum("s-pitch",6);var size=rnum("s-size",5);var spacing=rnum("s-spacing",40);var price=rnum("s-price",6);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter your house length and width to calculate your gutters.</p>";return;}'
    + 'var r=calcGutter(len,wid,pitch,size,spacing);'
    + 'var dsp=size===6?"3x4 inch":"2x3 inch";'
    + 'var html="<h3>Your gutters</h3><p><b>"+r.gutterFt+" ft of gutter — "+r.sections+" ten-foot sections — "+r.downspouts+" downspouts</b></p><p>Roof perimeter: <b>"+r.perimeter.toLocaleString()+" ft</b><br>Flat roof area: <b>"+r.flatArea.toLocaleString()+" sq ft</b><br>Pitch factor ("+pitch+"/12): <b>"+r.pitchFactor+"</b><br>Sloped roof area: <b>"+r.slopedArea.toLocaleString()+" sq ft</b><br>Corners: <b>"+r.corners+"</b><br>Downspout size: <b>"+dsp+"</b> — each drains up to "+r.areaPerDownspout.toLocaleString()+" sq ft of roof</p><p>Estimated materials cost at $"+price+" per linear foot: <b>$"+(r.gutterFt*price).toLocaleString()+"</b> for gutter lengths alone. Downspouts, elbows, miters, end caps, hangers and sealant are sold separately, and a 6 inch system costs about $3 to $5 more per linear foot than 5 inch.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcGutterUI();',
  formulaH2: 'How do you calculate gutters for a house?',
  formulaHtml: '<p>Six steps, all from your house footprint, pitch and gutter size:</p><ul>'
    + '<li><b>Perimeter.</b> Twice the length plus width. 2 × (40 ft + 30 ft) = 140 ft. This is the roof-edge length all the way around the house.</li>'
    + '<li><b>Flat roof area.</b> Length × width. 40 ft × 30 ft = 1200 sq ft. This is the footprint, not the roof surface — the slope makes the real surface bigger.</li>'
    + '<li><b>Pitch factor.</b> The square root of 1 plus (rise ÷ 12) squared. For a 6 in 12 pitch that is the square root of 1.25, or 1.12. A 4 in 12 pitch gives 1.05, an 8 in 12 pitch gives 1.20, a 10 in 12 pitch gives 1.30, and a 12 in 12 pitch gives 1.41.</li>'
    + '<li><b>Sloped roof area.</b> Flat area × pitch factor. 1200 × 1.118034 = 1341.64 sq ft. Use the full factor here, not the rounded 1.12, or the total drifts by a few square feet.</li>'
    + '<li><b>Gutter length and sections.</b> The gutter length is the perimeter, 140 ft, and sectional gutters are sold in 10 ft lengths, so 140 ÷ 10 = 14 sections. This is the full perimeter — the length to order for a hip roof or a house guttered on all four sides. On a simple gable roof only the two eave sides carry gutters, so the gutter length is twice the long side instead, and a rectangular house has 4 corners where the gutter turns.</li>'
    + '<li><b>Downspouts — two tests, take the larger number.</b> The spacing test divides the gutter length by the downspout spacing: 140 ÷ 40 = 3.5, rounded up to 4. The roof-area test divides the sloped roof area by what one downspout drains: 1341.64 ÷ 600 = 2.24, rounded up to 3, because a 2x3 downspout drains about 600 sq ft of roof and a 3x4 drains about 1200 sq ft. Four beats three, so the house needs 4 downspouts.</li></ul>'
    + '<p>Why two tests? Spacing alone misses a big steep roof, and roof area alone misses a long low roof, so the larger of the two keeps the gutters from overflowing in a storm. The 20 to 50 foot spacing range comes from the US Department of Energy Building America Solution Center, and the 600 and 1200 square foot figures come from the rule of 1 square inch of downspout opening per 100 square feet of roof. A 5 inch K-style gutter handles up to 5520 square feet of drainage area at 1 inch of rain per hour, and a 6 inch K-style up to 7960, so the worked example is well inside a 5 inch gutter.</p>',
  exampleH2: 'What does a 40 by 30 foot house need at a 6 in 12 pitch?',
  workedExampleHtml: '<p>A 40 ft by 30 ft house with a 6 in 12 pitch, 5 inch gutters and 40 ft downspout spacing:</p><ul>'
    + '<li>Perimeter: 2 × (40 + 30) = <b>140 ft</b></li>'
    + '<li>Flat roof area: 40 × 30 = <b>1200 sq ft</b></li>'
    + '<li>Pitch factor: square root of (1 + (6 ÷ 12) squared) = square root of 1.25 = <b>1.12</b></li>'
    + '<li>Sloped roof area: 1200 × 1.118034 = <b>1341.64 sq ft</b></li>'
    + '<li>Gutter length: <b>140 ft</b>, or <b>14 ten-foot sections</b></li>'
    + '<li>Downspouts by spacing: 140 ÷ 40 = 3.5, rounded up to <b>4</b></li>'
    + '<li>Downspouts by roof area: 1341.64 ÷ 600 = 2.24, rounded up to <b>3</b></li>'
    + '<li>Downspouts: the larger of 4 and 3 = <b>4 downspouts</b> (2x3 inch)</li>'
    + '<li>Corners: <b>4</b></li></ul>'
    + '<p>Order 140 feet of 5 inch K-style gutter in 14 ten-foot sections, 4 downspouts with elbows, 4 corner miters and end caps, plus hangers and sealant. At $6 a linear foot for seamless aluminum materials, the gutter lengths cost about $840 before downspouts, fittings and labour.</p>',
  coverageH2: 'How many downspouts do different houses need?',
  coverageColumns: [
    { key: 'label', head: 'House' },
    { key: 'gutterFt', head: 'Gutter (ft)' },
    { key: 'sections', head: '10 ft sections' },
    { key: 'downspouts', head: 'Downspouts' },
    { key: 'corners', head: 'Corners' },
    { key: 'slopedArea', head: 'Sloped roof area (sq ft)' },
  ],
  coverageRows: [
    { label: '24 × 18 ft, 4/12 pitch, 5 in, 40 ft spacing', input: { lengthFt: 24, spacingFt: 18, heightFt: 4, style: 5, gates: 40 } },
    { label: '40 × 30 ft, 6/12 pitch, 5 in, 40 ft spacing', input: { lengthFt: 40, spacingFt: 30, heightFt: 6, style: 5, gates: 40 } },
    { label: '50 × 40 ft, 8/12 pitch, 6 in, 30 ft spacing', input: { lengthFt: 50, spacingFt: 40, heightFt: 8, style: 6, gates: 30 } },
    { label: '30 × 24 ft, 12/12 pitch, 5 in, 20 ft spacing', input: { lengthFt: 30, widthFt: 24, thicknessIn: 12, bagLb: 5, wastePct: 20 } },
  ],
  coverageNote: 'The 24 by 18 foot row is a small one-storey house; the 40 by 30 foot row is the worked example; the 50 by 40 foot row is a large house on 6 inch gutters with tighter spacing; the 30 by 24 foot row is a steep 12 in 12 roof with downspouts every 20 feet. Change any of them in the calculator above for your exact house.',
  costH2: 'How much do gutters cost per linear foot?',
  costHtml: '<p>Seamless aluminum gutter materials run about $4 to $9 per linear foot in 2026, according to <a href="https://www.angi.com/articles/seamless-gutters-cost.htm">Angi cost data updated in October 2026</a>, and a K-style system installed runs about $8 to $15 per linear foot. The 140 foot worked example therefore costs about $560 to $1,260 for materials alone, or about $1,120 to $2,100 installed, before downspouts, fittings and old-gutter removal.</p>'
    + '<p>Moving from 5 inch to 6 inch gutters adds about $3 to $5 per linear foot, so the same 140 feet costs about $420 to $700 more in 6 inch. Angi puts the national average seamless gutter job at $1,150, with most homeowners paying between $900 and $1,400, and old gutter removal and debris hauling at $150 to $550 on top.</p>'
    + '<p>That per-foot price is not a finished job price. It leaves out downspouts, elbows, miters, end caps, hangers, sealant, gutter guards and fascia repair, and a two-storey house costs more to install than a one-storey house of the same gutter length. Use the price box in the calculator above to test your own numbers: enter your local per-foot price and it multiplies it by your gutter length.</p>',
  faqs: [
    { q: 'How many downspouts do I need for my gutters?', a: 'Count two ways and take the larger number. First, divide your gutter length by your downspout spacing, which the US Department of Energy puts at every 20 to 50 feet, and round up. Second, divide your sloped roof area by 600 square feet for 2 by 3 downspouts or 1200 for 3 by 4. Use the larger number.' },
    { q: 'How do I measure my roof for gutters?', a: 'Measure each roof edge that will carry a gutter at the fascia board and add the lengths together. For a rectangular house that is twice the length plus twice the width, and this calculator uses that full perimeter. On a simple gable roof only the two long eave sides need gutters, so measure just those two sides.' },
    { q: 'Do I need 5 inch or 6 inch gutters?', a: 'Most houses are fine with 5 inch K-style gutters, which handle up to 5520 square feet of roof drainage area at one inch of rain per hour. Move to 6 inch gutters, which handle up to 7960 square feet, when your roof is large or steep, when one gutter run is very long, or when your area gets heavy downpours.' },
    { q: 'How much slope do gutters need?', a: 'Gutters need a slight slope toward the downspout. The US Department of Energy calls for at least 1/16 inch of fall per foot of run, and installers commonly use 1/4 inch per 10 feet. On a run longer than 40 feet, put the high point in the middle and slope toward a downspout at each end.' },
  ],
  sources: [
    { text: 'US DOE Building America Solution Center — Gutters and Downspouts: install downspouts every 20 to 50 feet, slope at least 1/16 inch per foot, terminate at least 5 feet from the foundation', url: 'https://basc.pnnl.gov/resource-guides/gutters-and-downspouts', note: 'US Department of Energy — downspout spacing and slope' },
    { text: 'This Old House — How to Measure Your Gutters: 5 inch K-style handles up to 5,520 sq ft, 6 inch up to 7,960 sq ft, 6 inch costs about $1 more per linear foot', url: 'https://www.thisoldhouse.com/gutters/how-to-measure-gutters', note: 'This Old House — gutter capacity by size' },
    { text: 'GutterSupply — How to Measure and Price Out a Gutter Installation: drainage area times pitch factor times rainfall, K-style capacity table', url: 'https://www.guttersupply.com/blog/whats-the-best-way-to-measure-and-price-out-a-gutter-installation/', note: 'GutterSupply — measuring method and capacity table' },
    { text: 'Angi — How Much Do Seamless Gutters Cost? (2026 data): seamless aluminum $4 to $9 per linear foot, K-style installed $8 to $15, national average job $1,150', url: 'https://www.angi.com/articles/seamless-gutters-cost.htm', note: 'Angi — 2026 gutter cost per linear foot' },
  ],
  related: [
    { title: 'Roofing shingle calculator', path: '/diy/roofing-shingle-calculator', note: 'squares and bundles for the same roof — length, width, pitch and waste' },
    { title: 'Siding calculator', path: '/diy/siding-calculator', note: 'squares of siding from the same house perimeter and wall height' },
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'how much paint a room needs, with coats and waste included' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'measure a fence the same way — length, spacing and materials per section' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcGutter positionally
  // (lengthFt=length, spacingFt=width, heightFt=pitch rise,
  // style=gutter size, gates=downspout spacing), and the coverage table
  // runs it with a single object — including the alias keys
  // widthFt/thicknessIn/bagLb/wastePct on the last row — so both forms
  // must agree exactly.
  tests: [
    { name: 'worked example — 40x30 ft, 6/12 pitch, 5 in, 40 ft spacing', input: { lengthFt: 40, spacingFt: 30, heightFt: 6, style: 5, gates: 40 }, expected: { perimeter: 140, flatArea: 1200, pitchFactor: 1.12, slopedArea: 1341.64, gutterFt: 140, sections: 14, downspouts: 4, corners: 4, areaPerDownspout: 600 } },
    { name: 'small house — 24x18 ft, 4/12 pitch, 5 in, 40 ft spacing', input: { lengthFt: 24, spacingFt: 18, heightFt: 4, style: 5, gates: 40 }, expected: { perimeter: 84, flatArea: 432, pitchFactor: 1.05, slopedArea: 455.37, gutterFt: 84, sections: 9, downspouts: 3, corners: 4, areaPerDownspout: 600 } },
    { name: 'large house — 50x40 ft, 8/12 pitch, 6 in, 30 ft spacing', input: { lengthFt: 50, spacingFt: 40, heightFt: 8, style: 6, gates: 30 }, expected: { perimeter: 180, flatArea: 2000, pitchFactor: 1.2, slopedArea: 2403.7, gutterFt: 180, sections: 18, downspouts: 6, corners: 4, areaPerDownspout: 1200 } },
    { name: 'flat roof — 20x20 ft, 0 pitch, 5 in, 40 ft spacing', input: { lengthFt: 20, spacingFt: 20, heightFt: 0, style: 5, gates: 40 }, expected: { perimeter: 80, flatArea: 400, pitchFactor: 1, slopedArea: 400, gutterFt: 80, sections: 8, downspouts: 2, corners: 4, areaPerDownspout: 600 } },
    { name: 'steep roof — 30x24 ft, 12/12 pitch, 5 in, 20 ft spacing', input: { lengthFt: 30, spacingFt: 24, heightFt: 12, style: 5, gates: 20 }, expected: { perimeter: 108, flatArea: 720, pitchFactor: 1.41, slopedArea: 1018.23, gutterFt: 108, sections: 11, downspouts: 6, corners: 4, areaPerDownspout: 600 } },
    { name: 'area test dominates — 60x40 ft, 6/12 pitch, 5 in, 50 ft spacing', input: { lengthFt: 60, spacingFt: 40, heightFt: 6, style: 5, gates: 50 }, expected: { perimeter: 200, flatArea: 2400, pitchFactor: 1.12, slopedArea: 2683.28, gutterFt: 200, sections: 20, downspouts: 5, corners: 4, areaPerDownspout: 600 } },
    { name: 'spacing clamps at 50 ft — 60x20 ft, 4/12 pitch, 5 in, 60 ft spacing', input: { lengthFt: 60, spacingFt: 20, heightFt: 4, style: 5, gates: 60 }, expected: { perimeter: 160, flatArea: 1200, pitchFactor: 1.05, slopedArea: 1264.91, gutterFt: 160, sections: 16, downspouts: 4, corners: 4, areaPerDownspout: 600 } },
    { name: 'spacing clamps at 20 ft — 40x30 ft, 6/12 pitch, 5 in, 10 ft spacing', input: { lengthFt: 40, spacingFt: 30, heightFt: 6, style: 5, gates: 10 }, expected: { perimeter: 140, flatArea: 1200, pitchFactor: 1.12, slopedArea: 1341.64, gutterFt: 140, sections: 14, downspouts: 7, corners: 4, areaPerDownspout: 600 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 30, heightFt: 6, style: 5, gates: 40 }, expected: { perimeter: 0, flatArea: 0, pitchFactor: 0, slopedArea: 0, gutterFt: 0, sections: 0, downspouts: 0, corners: 0, areaPerDownspout: 0 } },
  ],
};

export function gutterCalculatorPage(opts) {
  return diyToolPage(gutterPost, opts);
}
