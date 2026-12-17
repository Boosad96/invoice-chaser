// Siding Calculator — how many squares of siding for a house.
// Live pattern follows src/diy/roofing-shingle-calculator.js.
// Maths (hand-verified in node, see tests below):
//  perimeter     = 2 x (length + width) (ft).
//  grossArea     = perimeter x wall height (sq ft).
//  openingsSqFt  = grossArea x openingsPct/100, rounded to 2 dp.
//  netArea       = grossArea - openingsSqFt, rounded to 2 dp.
//  wasteSqFt     = netArea x wastePct/100, rounded to 2 dp.
//  totalSqFt     = netArea + wasteSqFt, rounded to 2 dp.
//  squares       = ceil(totalSqFt / 100) — 1 siding square = 100 sq ft.
//  Zero or negative length, width or height returns all zeros.
//  Openings defaults to 15% and waste to 10% when not given; both clamp
//  to 0-50. The 15% openings figure is a planning allowance, not a
//  manufacturer rule: CertainTeed's estimating guide measures walls
//  including doors and windows and subtracts only large uncovered areas,
//  so measure your own openings for an exact deduction. The 10% waste
//  figure is CertainTeed's own suggestion for a large project.
//  Check case 40 ft x 30 ft, 9 ft walls, 15% openings, 10% waste:
//  perimeter 140; grossArea 1260; openingsSqFt 189; netArea 1071;
//  wasteSqFt 107.1; totalSqFt 1178.1; squares 12.
// Per-type coverage (all types share 1 square = 100 sq ft):
//  vinyl double-4 panel, 12 ft x 8 in exposure = 8 sq ft per panel,
//  12.5 panels per square; fiber cement HardiePlank 8.25 in, 7 in
//  exposure, 12 ft = 7 sq ft per plank, 15 planks per square (James
//  Hardie coverage chart). Wood clapboard coverage varies by board
//  width and overlap — check the mill's spec sheet, do not assume.
//  Siding type changes the price per square, not the square footage,
//  so the type is a price choice in the calculator UI, not in calcFn.

import { diyToolPage } from './template.js';

export function calcSiding(lengthFt, spacingFt, heightFt, style, gates) {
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
  var height = Number(heightFt); height = isNaN(height) ? 0 : Math.max(0, height);
  var openingsPct = Number(style); openingsPct = isNaN(openingsPct) ? 15 : Math.max(0, Math.min(50, openingsPct));
  var wastePct = Number(gates); wastePct = isNaN(wastePct) ? 10 : Math.max(0, Math.min(50, wastePct));
  if (len <= 0 || wid <= 0 || height <= 0) return { grossArea: 0, openingsSqFt: 0, netArea: 0, wasteSqFt: 0, totalSqFt: 0, squares: 0 };
  var grossArea = Math.round(2 * (len + wid) * height * 100) / 100;
  var openingsSqFt = Math.round(grossArea * openingsPct / 100 * 100) / 100;
  var netArea = Math.round((grossArea - openingsSqFt) * 100) / 100;
  var wasteSqFt = Math.round(netArea * wastePct / 100 * 100) / 100;
  var totalSqFt = Math.round((netArea + wasteSqFt) * 100) / 100;
  var squares = Math.ceil(2 * (len + wid) * height * (1 - openingsPct / 100) * (1 + wastePct / 100) / 100 - 1e-9);
  return {
    grossArea: grossArea,
    openingsSqFt: openingsSqFt,
    netArea: netArea,
    wasteSqFt: wasteSqFt,
    totalSqFt: totalSqFt,
    squares: squares,
  };
}

export const sidingPost = {
  slug: 'siding-calculator',
  path: '/diy/siding-calculator',
  title: 'Siding Calculator: How Many Squares Does Your House Need?',
  h1: 'Siding calculator: how many squares of siding does my house need?',
  keyword: 'siding calculator',
  description: 'Free siding calculator: turn house length, width, wall height, openings and waste into net square feet, squares to buy and materials cost, by siding type.',
  toolName: 'Siding Calculator',
  featureList: 'Siding squares from house length, width and wall height, windows and doors deduction, waste allowance, vinyl, fiber cement and wood prices per square, worked example and comparison table',
  crumb: 'Siding calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 40 foot by 30 foot house with 9 foot walls needs 12 squares of siding once 15 percent is taken off for windows and doors and 10 percent waste is added. That comes from 1260 square feet of gross wall area shrinking to 1071 square feet net, then growing to about 1178 square feet to buy. Enter your house length, width, wall height and waste below and the calculator works out your squares and cost the same way.',
  intro: 'A siding calculator turns your house footprint into an order: twice the length plus width gives the perimeter, times the wall height gives the gross wall area, windows and doors come off, waste goes on, and the total divided by 100 gives squares. A 40 foot by 30 foot house with 9 foot walls has 1260 square feet of gross wall area and 1071 square feet net after a 15 percent deduction for openings, and with 10 percent waste it needs 12 squares of siding. This calculator does that maths for any house size, wall height and waste allowance, so you order enough siding without buying a whole extra pallet you do not need.',
  calcFn: calcSiding,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">House length (ft)<br><input id="s-length" type="number" min="0" value="40" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">House width (ft)<br><input id="s-width" type="number" min="0" value="30" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Wall height (ft)<br><input id="s-height" type="number" min="0" value="9" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Windows and doors (%)<br><input id="s-openings" type="number" min="0" max="50" value="15" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Waste (%)<br><input id="s-waste" type="number" min="0" max="50" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Siding type — materials price per square ($)<br><select id="s-price" style="width:100%;padding:10px;margin:6px 0 12px"><option value="220" selected>Vinyl — $220 per square</option><option value="200">Fiber cement — $200 per square</option><option value="350">Wood — $350 per square</option></select></label></span>'
    + '<p><button class="btn" onclick="calcSidingUI()">Calculate my siding</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcSidingUI(){'
    + 'var len=rnum("s-length",40);var wid=rnum("s-width",30);var height=rnum("s-height",9);var open=rnum("s-openings",15);var waste=rnum("s-waste",10);var price=rnum("s-price",220);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0||!height||height<=0){res.innerHTML="<p>Enter your house length, width and wall height to calculate your siding.</p>";return;}'
    + 'var r=calcSiding(len,wid,height,open,waste);'
    + 'var html="<h3>Your siding</h3><p><b>"+r.squares+" squares</b></p><p>Gross wall area: <b>"+r.grossArea.toLocaleString()+" sq ft</b><br>Windows and doors ("+open+"%): <b>−"+r.openingsSqFt.toLocaleString()+" sq ft</b><br>Net wall area: <b>"+r.netArea.toLocaleString()+" sq ft</b><br>Waste ("+waste+"%): <b>"+r.wasteSqFt.toLocaleString()+" sq ft</b><br>Total to buy: <b>"+r.totalSqFt.toLocaleString()+" sq ft</b></p><p>Estimated materials cost at $"+price+" per square: <b>$"+(r.squares*price).toLocaleString()+"</b> for siding alone. Trim, starter strips, J-channel, housewrap and fasteners are sold separately, and wood at $350 a square is a planning figure — get a local quote, because wood prices vary the most by species and grade.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcSidingUI();',
  formulaH2: 'How do you calculate how much siding you need?',
  formulaHtml: '<p>Five steps, all from your house footprint and wall height:</p><ul>'
    + '<li><b>Perimeter.</b> Twice the length plus width. 2 × (40 ft + 30 ft) = 140 ft. This is the distance around the house at the base, gables not included.</li>'
    + '<li><b>Gross wall area.</b> Perimeter × wall height. 140 ft × 9 ft = 1260 sq ft. Measure the height from the foundation to the eaves, and work out gable triangles separately as half the base times the height.</li>'
    + '<li><b>Windows and doors.</b> Gross area × openings percent ÷ 100. 1260 × 15 ÷ 100 = 189 sq ft. The 15 percent figure is a planning allowance for a typical house; CertainTeed instead measures walls including openings and subtracts only large uncovered areas, so measure your own windows and doors for an exact deduction.</li>'
    + '<li><b>Waste.</b> Net area × waste percent ÷ 100. 1071 × 10 ÷ 100 = 107.1 sq ft. CertainTeed suggests a 10 percent waste allowance for a large project, and 15 percent fits a house with gables, dormers or many short walls.</li>'
    + '<li><b>Squares.</b> Add waste to the net area, divide by 100 and round up to whole squares. 1178.1 sq ft ÷ 100 = 11.78, rounded up to 12 squares. One square is 100 square feet of finished wall, the unit siding is sold and quoted in.</li></ul>'
    + '<p>Why round squares up? Siding is sold by the square, so a house needing 11.78 squares still needs 12 squares ordered. The square itself is the same unit across materials: a vinyl double-4 panel at 12 feet long with an 8 inch exposure covers 8 square feet, so 12.5 panels make a square, while a HardiePlank fiber cement board at 8.25 inches wide with a 7 inch exposure covers 7 square feet, so 15 planks make a square.</p>',
  exampleH2: 'What does a 40 by 30 foot house need with 9 foot walls?',
  workedExampleHtml: '<p>A 40 ft by 30 ft house with 9 ft walls, a 15 percent deduction for windows and doors, and 10 percent waste:</p><ul>'
    + '<li>Perimeter: 2 × (40 + 30) = <b>140 ft</b></li>'
    + '<li>Gross wall area: 140 × 9 = <b>1260 sq ft</b></li>'
    + '<li>Windows and doors: 1260 × 15 ÷ 100 = <b>189 sq ft</b></li>'
    + '<li>Net wall area: 1260 − 189 = <b>1071 sq ft</b></li>'
    + '<li>Waste: 1071 × 10 ÷ 100 = <b>107.1 sq ft</b></li>'
    + '<li>Total to buy: 1071 + 107.1 = <b>1178.1 sq ft</b></li>'
    + '<li>Squares: 1178.1 ÷ 100 = 11.78, rounded up to <b>12 squares</b></li></ul>'
    + '<p>Order 12 squares of siding, plus starter strips, J-channel, corner posts and housewrap, which are sold separately. At $220 a square for vinyl materials, the siding for this house costs about $2,640 before trim, underlayment and labour.</p>',
  coverageH2: 'How many squares do different houses need?',
  coverageColumns: [
    { key: 'label', head: 'House' },
    { key: 'grossArea', head: 'Gross wall area (sq ft)' },
    { key: 'netArea', head: 'Net wall area (sq ft)' },
    { key: 'wasteSqFt', head: 'Waste (sq ft)' },
    { key: 'totalSqFt', head: 'Total to buy (sq ft)' },
    { key: 'squares', head: 'Squares' },
  ],
  coverageRows: [
    { label: '24 × 18 ft, 8 ft walls, 15% openings, 10% waste', input: { lengthFt: 24, spacingFt: 18, heightFt: 8, style: 15, gates: 10 } },
    { label: '40 × 30 ft, 9 ft walls, 15% openings, 10% waste', input: { lengthFt: 40, spacingFt: 30, heightFt: 9, style: 15, gates: 10 } },
    { label: '50 × 40 ft, 10 ft walls, 15% openings, 5% waste', input: { lengthFt: 50, spacingFt: 40, heightFt: 10, style: 15, gates: 5 } },
    { label: '30 × 24 ft, 8 ft walls, 10% openings, 15% waste', input: { lengthFt: 30, widthFt: 24, thicknessIn: 8, bagLb: 10, wastePct: 15 } },
  ],
  coverageNote: 'The 24 by 18 foot row is a small one-storey house; the 40 by 30 foot row is the worked example; the 50 by 40 foot row is a large house with only 5 percent waste; the 30 by 24 foot row has fewer openings but 15 percent waste for a cut-up design. Change any of them in the calculator above for your exact house.',
  costH2: 'How much does siding cost per square?',
  costHtml: '<p>Standard vinyl siding materials run about $2.20 per square foot, or $220 per square, according to <a href="https://www.costimated.com/calculators/siding-replacement-calculator/">verified national supplier pricing checked in October 2026</a>, with installation on top of that at about $6.50 per square foot. The 12-square worked example therefore costs about $2,640 for vinyl siding materials alone, or about $7,800 installed before tear-off and trim.</p>'
    + '<p>Fiber cement materials run about $150 to $250 per square, so the same 12 squares cost about $1,800 to $3,000 for HardiePlank boards alone, before the higher labour that comes with cutting and handling heavy planks. Wood is the most variable of the three: the $350 per square figure in the calculator above is a planning figure only, because species, grade and local supply move it more than vinyl or fiber cement.</p>'
    + '<p>That materials price is not a finished job price. It leaves out tear-off of old siding, housewrap, starter strips, J-channel, corner posts, flashing, fasteners, disposal and labour, and a two-storey house costs more to install than a one-storey house of the same wall area. Use the siding-type box in the calculator above to test your own numbers: pick your material and it multiplies its price per square by your squares.</p>',
  faqs: [
    { q: 'How many squares of siding do I need for my house?', a: 'Measure the perimeter of your house, multiply by the wall height, take off windows and doors, then add waste and divide by 100. A 40 foot by 30 foot house with 9 foot walls has 1260 square feet gross and 1071 net, and needs 12 squares with 10 percent waste.' },
    { q: 'How much waste should I add when ordering siding?', a: 'Add 10 percent for a simple rectangular house with few openings, which is the allowance CertainTeed suggests for a large project in its vinyl siding installation guide. Use 15 percent for a house with gables, dormers, many windows or short walls that create more offcuts. Fiber cement breaks more easily when cut, so order at the higher end for HardiePlank.' },
    { q: 'How do I measure my walls for siding?', a: 'Measure the length of each outside wall at the base and add them together for the perimeter, then multiply by the wall height from the foundation to the eaves. Measure gable triangles separately as half the base times the height. Enter the total length and width of your house in the calculator and it works out the perimeter for you.' },
    { q: 'Do I subtract windows and doors before ordering siding?', a: 'Yes, subtract the area of every window and door, because siding does not cover openings. This calculator takes off a percentage you choose, with 15 percent as the starting figure for a typical house. Count your openings if you want an exact figure: measure each window and door, multiply width by height, and add the areas together before subtracting.' },
  ],
  sources: [
    { text: 'CertainTeed vinyl siding installation guide — add a waste allowance of 10 percent for a large project; measure walls including doors and windows', url: 'https://inspectapedia.com/exterior/Vinyl-Polymer-Siding-Installation-Guide-Certainteed.pdf', note: 'CertainTeed — 10% waste allowance and estimating method' },
    { text: 'How to calculate how much James Hardie siding you need — 10 to 15 percent waste, HardiePlank pieces per 100 sq ft by width', url: 'https://www.perfectexteriorsmn.com/blog/siding/how-to-calculate-the-amount-of-james-hardie-siding-you-need/', note: 'Perfect Exteriors — HardiePlank coverage and waste factor' },
    { text: 'Siding replacement cost calculator — standard vinyl materials $2.20 per sq ft, $6.50 per sq ft installed, from verified national supplier pricing', url: 'https://www.costimated.com/calculators/siding-replacement-calculator/', note: 'Costimated — 2026 vinyl materials and installed price per square foot' },
  ],
  related: [
    { title: 'Roofing shingle calculator', path: '/diy/roofing-shingle-calculator', note: 'squares work the same way on a roof — length, width, pitch and waste' },
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'how much paint a room needs, with coats and waste included' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'measure a fence the same way — length, spacing and materials per section' },
    { title: 'Drywall calculator', path: '/diy/drywall-calculator', note: 'sheets, screws and joint compound for any wall' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcSiding positionally
  // (lengthFt=length, spacingFt=width, heightFt=wall height,
  // style=openingsPct, gates=wastePct), and the coverage table runs it
  // with a single object — including the alias keys
  // widthFt/thicknessIn/bagLb/wastePct on the last row — so both forms
  // must agree exactly.
  tests: [
    { name: 'worked example — 40x30 ft, 9 ft walls, 15% openings, 10% waste', input: { lengthFt: 40, spacingFt: 30, heightFt: 9, style: 15, gates: 10 }, expected: { grossArea: 1260, openingsSqFt: 189, netArea: 1071, wasteSqFt: 107.1, totalSqFt: 1178.1, squares: 12 } },
    { name: 'small house — 30x24 ft, 8 ft walls, 15% openings, 10% waste', input: { lengthFt: 30, spacingFt: 24, heightFt: 8, style: 15, gates: 10 }, expected: { grossArea: 864, openingsSqFt: 129.6, netArea: 734.4, wasteSqFt: 73.44, totalSqFt: 807.84, squares: 9 } },
    { name: 'large house — 50x40 ft, 10 ft walls, 15% openings, 10% waste', input: { lengthFt: 50, spacingFt: 40, heightFt: 10, style: 15, gates: 10 }, expected: { grossArea: 1800, openingsSqFt: 270, netArea: 1530, wasteSqFt: 153, totalSqFt: 1683, squares: 17 } },
    { name: 'no openings, no waste — 20x20 ft, 8 ft walls', input: { lengthFt: 20, spacingFt: 20, heightFt: 8, style: 0, gates: 0 }, expected: { grossArea: 640, openingsSqFt: 0, netArea: 640, wasteSqFt: 0, totalSqFt: 640, squares: 7 } },
    { name: 'high waste — 40x30 ft, 9 ft walls, 15% openings, 15% waste', input: { lengthFt: 40, spacingFt: 30, heightFt: 9, style: 15, gates: 15 }, expected: { grossArea: 1260, openingsSqFt: 189, netArea: 1071, wasteSqFt: 160.65, totalSqFt: 1231.65, squares: 13 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 30, heightFt: 9, style: 15, gates: 10 }, expected: { grossArea: 0, openingsSqFt: 0, netArea: 0, wasteSqFt: 0, totalSqFt: 0, squares: 0 } },
    { name: 'waste clamps at 50% — 40x30 ft, 9 ft walls, 15% openings, 60% waste', input: { lengthFt: 40, spacingFt: 30, heightFt: 9, style: 15, gates: 60 }, expected: { grossArea: 1260, openingsSqFt: 189, netArea: 1071, wasteSqFt: 535.5, totalSqFt: 1606.5, squares: 17 } },
    { name: 'openings clamp at 50% — 40x30 ft, 9 ft walls, 60% openings, 10% waste', input: { lengthFt: 40, spacingFt: 30, heightFt: 9, style: 60, gates: 10 }, expected: { grossArea: 1260, openingsSqFt: 630, netArea: 630, wasteSqFt: 63, totalSqFt: 693, squares: 7 } },
  ],
};

export function sidingCalculatorPage(opts) {
  return diyToolPage(sidingPost, opts);
}
