// Brick Calculator — how many modular bricks, mortar bags and cap bricks for a wall.
// Live pattern follows src/diy/roofing-shingle-calculator.js.
// Maths (hand-verified in node, see tests below):
//  wallArea    = length x height (sq ft).
//  baseBricks  = ceil(wallArea x 7 x wythe) — 7 modular bricks per sq ft of a
//                single-wythe wall (see the rounding note below); a double
//                wythe is two bricks thick, so it takes twice as many.
//  bricks      = ceil(baseBricks x (1 + wastePct/100)).
//  mortarBags  = ceil(bricks / 37) — one 80 lb bag of Quikrete Mortar Mix
//                lays up to 37 standard bricks (data sheet No. 1102).
//  capBricks   = ceil(lengthFt x 12 / 8 x wythe) — one cap brick per 8 in of
//                wall length, per wythe, along the top of the wall.
//  Zero or negative length or height returns all zeros. Waste clamps to
//  0-50. Wythe is 1 (single) or 2 (double); anything else defaults to 1.
//  Check case 20 ft x 4 ft, single wythe, 5% waste:
//  wallArea 80; baseBricks 560; bricks 588; mortarBags 16; capBricks 30.
//  Rounding note (verified live, 17 Nov 2026): the brief said a standard
//  modular brick is 8 in long — that is the NOMINAL length including the
//  3/8 in mortar joint. The brick itself measures 7-5/8 x 2-1/4 x 3-5/8 in
//  (Glen-Gery), so one brick plus its joint fills 8 x 2-5/8 in = 21 sq in
//  of face, and 144 / 21 = 6.86 bricks per sq ft. The Brick Industry
//  Association's Table 4 lists 6.75 (675 per 100 sq ft, three courses to
//  8 in). This calculator uses the trade shorthand of 7 per sq ft, as the
//  brief's worked example does — it over-orders by about 2% against the
//  exact 6.86 figure, which is the safe side for a DIY order. Mortar:
//  Quikrete lists up to 37 bricks per 80 lb bag; Sakrete lists 35. The
//  calculator uses Quikrete's 37, matching the concrete block calculator,
//  and the Sakrete figure is noted wherever the bag count is explained,
//  so a Sakrete buyer adds about one bag per 17 bags. The wave-3 note is
//  confirmed: the ~35 figure belongs to BRICKS per bag, not blocks —
//  blocks are 13 per bag (Quikrete) or 12 (Sakrete).

import { diyToolPage } from './template.js';

export function calcBrick(lengthFt, spacingFt, heightFt, style, gates) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : o.length;
    if (o.wythe != null || o.wastePct != null) {
      spacingFt = o.heightFt != null ? o.heightFt : (o.spacingFt != null ? o.spacingFt : o.widthFt);
      heightFt = o.wythe;
      style = o.wastePct != null ? o.wastePct : o.style;
    } else {
      spacingFt = o.spacingFt != null ? o.spacingFt : o.widthFt;
      heightFt = o.heightFt != null ? o.heightFt : o.thicknessIn;
      style = o.style != null ? o.style : o.bagLb;
    }
    gates = o.gates != null ? o.gates : 0;
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var hei = Math.max(0, Number(spacingFt) || 0);
  var wytheRaw = heightFt;
  var wythe = 1;
  if (typeof wytheRaw === 'string') {
    wythe = /double/i.test(wytheRaw) ? 2 : 1;
  } else {
    var w = Number(wytheRaw);
    wythe = (w === 2) ? 2 : 1;
  }
  var wastePct = Number(style); wastePct = isNaN(wastePct) ? 0 : Math.max(0, Math.min(50, wastePct));
  if (len <= 0 || hei <= 0) return { wallArea: 0, baseBricks: 0, bricks: 0, mortarBags: 0, capBricks: 0 };
  var wallArea = Math.round(len * hei * 100) / 100;
  var baseBricks = Math.ceil(len * hei * 7 * wythe - 1e-9);
  var bricks = Math.ceil(baseBricks * (1 + wastePct / 100) - 1e-9);
  var mortarBags = Math.ceil(bricks / 37 - 1e-9);
  var capBricks = Math.ceil(len * 1.5 * wythe - 1e-9);
  return {
    wallArea: wallArea,
    baseBricks: baseBricks,
    bricks: bricks,
    mortarBags: mortarBags,
    capBricks: capBricks,
  };
}

export const brickPost = {
  slug: 'brick-calculator',
  path: '/diy/brick-calculator',
  title: 'Brick Calculator: How Many Bricks for Your Wall?',
  h1: 'Brick calculator: how many bricks does my wall need?',
  keyword: 'brick calculator',
  description: 'Free brick calculator: work out how many modular bricks, 80 lb mortar bags and cap bricks your wall needs, with waste and a double-wythe option.',
  toolName: 'Brick Calculator',
  featureList: 'Modular bricks from wall area at 7 bricks per square foot, 80 lb mortar bags at 37 bricks per bag, cap bricks, waste allowance, single and double wythe, worked example and comparison table',
  crumb: 'Brick calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A 20 foot long, 4 foot high single-wythe garden wall needs 588 bricks and 16 bags of 80-pound mortar, including 5 percent waste. That is 80 square feet of wall at 7 bricks per square foot, plus a spare allowance for cuts and breakage. Enter your wall length, height, wythe and waste below and the calculator works out your bricks, mortar and cap bricks the same way.',
  intro: 'A brick calculator turns your wall size into an order: length times height gives the wall area, 7 modular bricks cover each square foot of a single-wythe wall, waste is added, and the final brick count divided by 37 gives the 80 lb mortar bags. A 20 foot by 4 foot garden wall is 80 square feet, needs 560 bricks before waste and 588 with 5 percent waste, plus 16 bags of mortar and 30 cap bricks. This calculator does that maths for any wall size, wythe and waste allowance, so you order enough bricks without a second trip for a matching batch.',
  calcFn: calcBrick,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Wall length (ft)<br><input id="b-length" type="number" min="0" value="20" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Wall height (ft)<br><input id="b-height" type="number" min="0" value="4" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Wythe (wall thickness)<br><select id="b-wythe" style="width:100%;padding:10px;margin:6px 0 12px"><option value="1" selected>Single wythe — 1 brick thick (about 4 in)</option><option value="2">Double wythe — 2 bricks thick (about 8 in)</option></select></label>'
    + '<label style="flex:1">Waste (%)<br><input id="b-waste" type="number" min="0" max="50" value="5" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Brick price each ($) — check locally<br><input id="b-bprice" type="number" min="0" step="0.01" value="0.65" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Mortar price per 80-lb bag ($) — check locally<br><input id="b-mprice" type="number" min="0" step="0.01" value="9" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcBrickUI()">Calculate my bricks</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcBrickUI(){'
    + 'var len=rnum("b-length",20);var hei=rnum("b-height",4);var wythe=rnum("b-wythe",1);var waste=rnum("b-waste",5);var bp=rnum("b-bprice",0.65);var mp=rnum("b-mprice",9);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!hei||hei<=0){res.innerHTML="<p>Enter your wall length and height to calculate your bricks.</p>";return;}'
    + 'var r=calcBrick(len,hei,wythe,waste,0);'
    + 'var html="<h3>Your bricks</h3><p><b>Buy "+r.bricks+" bricks — "+r.mortarBags+" bags of 80-lb mortar</b></p><p>Wall area: <b>"+r.wallArea.toLocaleString()+" sq ft</b><br>Bricks before waste: <b>"+r.baseBricks.toLocaleString()+"</b><br>Bricks with "+waste+"% waste: <b>"+r.bricks.toLocaleString()+"</b><br>Mortar: <b>"+r.mortarBags+" 80-lb bags</b> (one bag lays up to 37 standard bricks)<br>Cap bricks: <b>"+r.capBricks+"</b> (one per 8 in of wall length, per wythe)</p><p>Estimated materials cost at $"+bp+" per brick and $"+mp+" per bag: <b>$"+(r.bricks*bp+r.mortarBags*mp).toLocaleString()+"</b> before caps, footing and delivery. A double-wythe wall needs twice the bricks and twice the mortar of a single-wythe wall the same size, and this count does not subtract doors, windows or other openings — measure each opening, multiply its area by 7, and subtract that from the bricks before waste.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcBrickUI();',
  formulaH2: 'How do you calculate how many bricks you need?',
  formulaHtml: '<p>Four steps, all from your wall size and wythe:</p><ul>'
    + '<li><b>Wall area.</b> Wall length × wall height. 20 ft × 4 ft = 80 sq ft. This is the face of the wall, not its thickness — the wythe decides how many bricks fill that face.</li>'
    + '<li><b>Bricks before waste.</b> Wall area × 7 bricks per square foot × wythe. 80 × 7 × 1 = 560 bricks for a single-wythe wall, and 80 × 7 × 2 = 1120 for a double-wythe wall the same size. The 7 is the trade shorthand: the exact figure is 6.86 per square foot, because a modular brick measures 7-5/8 by 2-1/4 inches and, with its 3/8 inch mortar joint, fills 8 by 2-5/8 inches of wall face, or 21 square inches, and 144 divided by 21 is 6.86. Rounding to 7 over-orders by about 2 percent, which is the safe side.</li>'
    + '<li><b>Waste.</b> Multiply the bricks before waste by 1 plus the waste percent divided by 100, and round up. 560 × 1.05 = 588 bricks at 5 percent waste. Waste covers bricks broken in transit, bricks cut at ends and corners, and rejects with chips or cracks.</li>'
    + '<li><b>Mortar bags.</b> Final bricks ÷ 37, rounded up — one 80 lb bag of Quikrete Mortar Mix lays up to 37 standard bricks. 588 ÷ 37 = 15.89, so buy 16 bags. Sakrete lists 35 bricks per 80 lb bag instead, so a Sakrete buyer needs 17 bags for the same wall; check the bag you buy.</li>'
    + '<li><b>Cap bricks.</b> Wall length in inches ÷ 8, per wythe, rounded up. 20 ft is 240 inches, so 240 ÷ 8 = 30 cap bricks for a single-wythe wall, and 60 for a double-wythe wall. Cap bricks close the top of the wall, keep rain out of the cores and give a finished edge.</li></ul>'
    + '<p>Measure each wall section separately if the heights differ, and add the brick counts together. Openings are not subtracted here: measure a door or window, multiply its area by 7, and subtract that from the bricks before waste, or let the waste allowance absorb a small opening.</p>',
  exampleH2: 'What does a 20 by 4 foot garden wall need?',
  workedExampleHtml: '<p>A 20 ft long, 4 ft high single-wythe garden wall with 5 percent waste:</p><ul>'
    + '<li>Wall area: 20 × 4 = <b>80 sq ft</b></li>'
    + '<li>Bricks before waste: 80 × 7 = <b>560 bricks</b></li>'
    + '<li>Bricks with 5% waste: 560 × 1.05 = <b>588 bricks</b></li>'
    + '<li>Mortar: 588 ÷ 37 = 15.89, round up to <b>16 bags of 80-lb mortar</b></li>'
    + '<li>Cap bricks: 240 in ÷ 8 in = <b>30 cap bricks</b></li></ul>'
    + '<p>Buy 588 bricks, 16 bags of 80 lb mortar and 30 cap bricks. At 65 cents a brick and $9 a bag, the bricks cost $382.20 and the mortar $144, or $526.20 before caps, footing and delivery — check your local prices, because brick prices vary by colour, region and supplier.</p>',
  coverageH2: 'How many bricks do different walls need?',
  coverageColumns: [
    { key: 'label', head: 'Wall' },
    { key: 'wallArea', head: 'Wall area (sq ft)' },
    { key: 'baseBricks', head: 'Bricks before waste' },
    { key: 'bricks', head: 'Bricks to buy' },
    { key: 'mortarBags', head: 'Mortar bags (80 lb)' },
    { key: 'capBricks', head: 'Cap bricks' },
  ],
  coverageRows: [
    { label: '10 × 3 ft, single wythe, 10% waste', input: { lengthFt: 10, spacingFt: 3, heightFt: 1, style: 10, gates: 0 } },
    { label: '20 × 4 ft, single wythe, 5% waste', input: { lengthFt: 20, spacingFt: 4, heightFt: 1, style: 5, gates: 0 } },
    { label: '30 × 6 ft, double wythe, 10% waste', input: { lengthFt: 30, spacingFt: 6, heightFt: 2, style: 10, gates: 0 } },
    { label: '15 × 3.5 ft, single wythe, 5% waste', input: { lengthFt: 15, widthFt: 3.5, thicknessIn: 1, bagLb: 5, gates: 0 } },
  ],
  coverageNote: 'The 10 by 3 foot row is a small planter wall; the 20 by 4 foot row is the worked example; the 30 by 6 foot row is a tall double-wythe wall, which needs twice the bricks of a single-wythe wall the same size; the 15 by 3.5 foot row uses the alias input keys to show the calculator accepts them. Change any of them in the calculator above for your exact wall.',
  costH2: 'How much does a brick wall cost?',
  costHtml: '<p>Price it from the counts above: bricks to buy times your local price per brick, plus mortar bags times your local bag price, plus caps, footing and delivery. At 65 cents a brick and $9 an 80 lb bag, the worked example costs $382.20 for bricks and $144 for mortar, or $526.20 before caps, footing and delivery. Those are example prices to check locally, not a market rate — brick prices vary by colour, region and supplier, and a double-wythe wall doubles the brick and mortar bill.</p>'
    + '<p>The footing is the next line and is not counted here: a garden wall still needs a concrete footing below frost line, and a retaining or load-bearing wall needs that footing engineered. Delivery is usually charged per pallet, and a pallet holds about 500 modular bricks, so the worked example is just over one pallet. Use the price boxes in the calculator above to test your own numbers: enter the per-brick and per-bag prices your supplier quotes and it totals them for you.</p>',
  faqs: [
    { q: 'How many bricks do I need per square foot of wall?', a: 'Plan on 7 modular bricks per square foot for a single-wythe wall with 3/8 inch joints. That is the trade shorthand for the exact 6.86 figure Glen-Gery publishes, rounded up so you never run short. A double-wythe wall needs twice as many, so 14 per square foot, because it is two bricks thick.' },
    { q: 'How many 80 pound bags of mortar do I need for a brick wall?', a: 'Divide your final brick count by 37 and round up. One 80 pound bag of Quikrete Mortar Mix lays up to 37 standard bricks, so the worked example needs 16 bags for 588 bricks. Sakrete lists 35 bricks per bag instead, so check the bag you buy and add one spare bag on your first wall.' },
    { q: 'What is the difference between a single-wythe and a double-wythe wall?', a: 'A single-wythe wall is one brick thick, about 4 inches, and suits garden walls, planters and veneer. A double-wythe wall is two bricks thick, about 8 inches, and suits freestanding walls that need real strength. Doubling the wythe doubles the bricks and the mortar, so pick the wythe before you order anything.' },
    { q: 'How much waste should I add when ordering bricks?', a: 'Add 5 percent for a plain straight wall with few cuts, and 10 percent if the wall has corners, piers, curves or many cut bricks. Waste covers bricks broken in transit, bricks cut at ends and corners, and a few rejects with chips or cracks. Ordering a few extra bricks beats a second trip to the yard for a batch.' },
  ],
  sources: [
    { text: 'Glen-Gery modular brick — 3-5/8 × 2-1/4 × 7-5/8 in, 6.86 bricks per sq ft', url: 'https://www.glengery.com/brick-catalog/53dd', note: 'Glen-Gery — modular brick size and exact bricks per square foot' },
    { text: 'Quikrete Mortar Mix data sheet No. 1102 — each 80 lb bag lays up to 37 standard bricks or 13 standard blocks', url: 'https://assets.goblueteam.com/267/ITEM/DOC/QUIKRETE_110260_Specification_Sheet.pdf', note: 'Quikrete — mortar coverage behind the 37-bricks-per-bag figure' },
    { text: 'Sakrete Type S Mortar Mix — mortar yield per 80 lb bag: lay 35 standard bricks', url: 'https://www.sakrete.com/product/mortar-mix-type-s/', note: 'Sakrete — the 35-bricks-per-bag figure, for comparison with Quikrete' },
  ],
  related: [
    { title: 'Concrete block calculator', path: '/diy/concrete-block-calculator', note: 'blocks and mortar for a garden or retaining wall, the same way' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'how much concrete the footing under the wall needs' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'measure a fence the same way — length, spacing and materials per section' },
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'how much paint a room needs, with coats and waste included' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcBrick positionally
  // (lengthFt=length, spacingFt=height, heightFt=wythe, style=wastePct,
  // gates=unused), and the coverage table runs it with a single object —
  // including the alias keys widthFt/thicknessIn/bagLb on the last row —
  // so both forms must agree exactly. The natural-object form
  // { lengthFt, heightFt, wythe, wastePct } is also supported.
  tests: [
    { name: 'worked example — 20x4 ft, single, 5% waste', input: { lengthFt: 20, spacingFt: 4, heightFt: 1, style: 5, gates: 0 }, expected: { wallArea: 80, baseBricks: 560, bricks: 588, mortarBags: 16, capBricks: 30 } },
    { name: 'small wall — 10x3 ft, single, 10% waste', input: { lengthFt: 10, spacingFt: 3, heightFt: 1, style: 10, gates: 0 }, expected: { wallArea: 30, baseBricks: 210, bricks: 231, mortarBags: 7, capBricks: 15 } },
    { name: 'double wythe — 30x6 ft, double, 10% waste', input: { lengthFt: 30, spacingFt: 6, heightFt: 2, style: 10, gates: 0 }, expected: { wallArea: 180, baseBricks: 2520, bricks: 2772, mortarBags: 75, capBricks: 90 } },
    { name: 'fractional height — 15x3.5 ft, single, 5% waste', input: { lengthFt: 15, spacingFt: 3.5, heightFt: 1, style: 5, gates: 0 }, expected: { wallArea: 52.5, baseBricks: 368, bricks: 387, mortarBags: 11, capBricks: 23 } },
    { name: 'no waste — 12x8 ft, single, 0% waste', input: { lengthFt: 12, spacingFt: 8, heightFt: 1, style: 0, gates: 0 }, expected: { wallArea: 96, baseBricks: 672, bricks: 672, mortarBags: 19, capBricks: 18 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 4, heightFt: 1, style: 5, gates: 0 }, expected: { wallArea: 0, baseBricks: 0, bricks: 0, mortarBags: 0, capBricks: 0 } },
    { name: 'waste clamps at 50% — 20x4 ft, single, 60% waste', input: { lengthFt: 20, spacingFt: 4, heightFt: 1, style: 60, gates: 0 }, expected: { wallArea: 80, baseBricks: 560, bricks: 840, mortarBags: 23, capBricks: 30 } },
  ],
};

export function brickCalculatorPage(opts) {
  return diyToolPage(brickPost, opts);
}
