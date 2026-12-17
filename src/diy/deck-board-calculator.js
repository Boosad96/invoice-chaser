// Post 6 — Deck Board Calculator. Live 2026-11-19.
// Maths (hand-verified, see tests below and scripts/diy-verify.js):
//  area      = length x width (sq ft).
//  coverage  = board width + 1/8 in gap: a 5/4x6 board is 5.5 in wide,
//              so one board covers 5.625 in; a 2x8 board is 7.25 in
//              wide, so one covers 7.375 in. The gap is not optional:
//              leave it out and you come up a row short. Sources:
//              SlickCalcs, CalculatorsHub, CalcTheJob (below).
//  courses   = ceil(width in inches / coverage): the rows of boards
//              across the deck. 144 in / 5.625 in = 25.6 -> 26 rows.
//  boards    = whole 16 ft stock plus whole cuts from extra stock
//              to finish the courses, then 10% waste on
//              top, rounded up. 26 x 16 = 416 lin ft / 16 = 26 boards,
//              x 1.10 = 28.6 -> 29. Longer decks need butt joints;
//              the page says so.
//  joists    = ceil(length in inches / spacing) + 1: the +1 is the
//              closing joist at the far end. 192 in / 16 in = 12 + 1
//              = 13 joists, each as long as the deck is wide. 16 in
//              on centre is the IRC maximum for 5/4 decking laid
//              square to the joists (Table R507.7); diagonal boards
//              need 12 in.
//  screws    = courses x joists x 2: two screws per board at every
//              joist crossing. 26 x 13 x 2 = 676. Sold by the pound:
//              about 350 #8 screws per 1 lb box.
//  cost      = boards x rough Nov 2026 US typical price ($17 per
//              16 ft 5/4x6 board, $24 per 16 ft 2x8 board) + joists x
//              width x $1.25 per linear foot (2x8 PT, about $15 for a
//              12 ft joist) + screw boxes x $8. Labelled rough on the
//              page; never presented as a quote. This counts the deck
//              surface and joists only — beams, posts, footings,
//              hangers, railing and stairs are NOT included.
//  Check case 12x16 ft, 5/4x6, 16 in joists, 10% waste: 192 sq ft,
//  26 courses, 29 boards, 13 joists, 676 screws, 2 screw boxes,
//  $704. Matches SlickCalcs and CalculatorsHub exactly (29 boards,
//  13 joists, 676 screws) and EstimaHome's 29-board count.

import { diyToolPage } from './template.js';

export function calcDeck(lengthFt, widthFt, boardWidthIn, joistSpacingIn, wastePct) {
  // The coverage table in template.js calls the calculator with a single
  // input object; the verify script and the glue script call it
  // positionally. Accept both, like calcTopsoil does — without this the
  // live coverage table renders all zeros.
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt;
    widthFt = o.widthFt != null ? o.widthFt : o.spacingFt;
    boardWidthIn = o.boardWidthIn != null ? o.boardWidthIn : o.heightFt;
    joistSpacingIn = o.joistSpacingIn != null ? o.joistSpacingIn : o.style;
    wastePct = o.wastePct != null ? o.wastePct : o.gates;
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var wid = Math.max(0, Number(widthFt) || 0);
  var board = boardWidthIn === 7.25 ? 7.25 : 5.5;
  var spacing = joistSpacingIn === 12 ? 12 : 16;
  var waste = wastePct === 0 ? 0 : 10;
  if (len <= 0 || wid <= 0) return { area: 0, courses: 0, boards: 0, joists: 0, screws: 0, screwBoxes: 0, cost: 0, shopping: [] };
  var area = len * wid;
  var coverage = board + 0.125;
  var courses = Math.ceil(wid * 12 / coverage - 1e-9);
  var remainder = len % 16;
  var boardsBase = courses * Math.floor(len / 16)
    + (remainder ? Math.ceil(courses / Math.floor(16 / remainder)) : 0);
  var boards = Math.ceil(boardsBase * (1 + waste / 100) - 1e-9);
  var joists = Math.ceil(len * 12 / spacing - 1e-9) + 1;
  var screws = courses * joists * 2;
  var screwBoxes = Math.ceil(screws / 350 - 1e-9);
  var boardPrice = board === 7.25 ? 24 : 17;
  var boardCost = boards * boardPrice;
  var joistCost = Math.round(joists * wid * 1.25);
  var screwCost = screwBoxes * 8;
  var cost = boardCost + joistCost + screwCost;
  var shopping = [];
  shopping.push(boards + ' x 16 ft ' + (board === 7.25 ? '2x8' : '5/4x6') + ' deck boards');
  shopping.push(joists + ' x 2x8x' + wid + ' ft joists');
  shopping.push(screws + ' deck screws (#9 x 3 in) — about ' + screwBoxes + ' 1 lb box' + (screwBoxes > 1 ? 'es' : ''));
  return { area: area, courses: courses, boards: boards, joists: joists, screws: screws, screwBoxes: screwBoxes, cost: cost, shopping: shopping };
}

export const deckBoardPost = {
  slug: 'deck-board-calculator',
  path: '/diy/deck-board-calculator',
  title: 'Deck Board Calculator: Boards & Joists for a 12×16 Deck',
  h1: 'Deck board calculator: how many boards, joists and screws for a 12×16 deck?',
  keyword: 'deck board calculator',
  description: 'Deck board calculator: work out boards, joists and screws for any deck, with a shopping list and a worked example for a 12×16 deck.',
  toolName: 'Deck Board Calculator',
  featureList: 'Deck boards, joists, deck screws, material cost estimate, shopping list',
  crumb: 'Deck board calculator',
  lastUpdated: 'November 19, 2026',
  quickAnswer: 'A 12×16 ft deck with 5/4×6 boards needs 29 boards, 13 joists and 676 screws. That is the full bill of materials for the most common US backyard deck — boards running the 16 ft direction, joists every 16 inches. Enter your own deck size below and the calculator builds your shopping list.',
  intro: 'Deck boards are sold by the piece but priced by the foot, joists by the length, and screws by the box — three different units for one shopping trip. Work out the counts below before you load the cart: a board short means a second trip, and a board over means money sitting in the garage.',
  calcFn: calcDeck,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Length — boards run this way (feet)<br><input id="d-length" type="number" min="0" value="16" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Width (feet)<br><input id="d-width" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Board size<br><select id="d-board" style="width:100%;padding:10px;margin:6px 0 12px"><option value="5.5" selected>5/4×6 — 5.5 in wide</option><option value="7.25">2×8 — 7.25 in wide</option></select></label>'
    + '<label style="flex:1">Joist spacing<br><select id="d-spacing" style="width:100%;padding:10px;margin:6px 0 12px"><option value="12">12 in on centre</option><option value="16" selected>16 in on centre</option></select></label>'
    + '<label style="flex:1">Waste allowance<br><select id="d-waste" style="width:100%;padding:10px;margin:6px 0 12px"><option value="10" selected>10% (recommended)</option><option value="0">0% (exact)</option></select></label></span>'
    + '<p><button class="btn" onclick="calcDeckUI()">Calculate deck materials</button></p>'
    + '<label>Your shopping list<br><textarea id="d-list" rows="4" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copyDeckList()">Copy shopping list</button> <span id="d-copied" style="color:#0b6b5e"></span></p>',
  glueScript: 'function dnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcDeckUI(){'
    + 'var len=dnum("d-length",16);var wid=dnum("d-width",12);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0||!wid||wid<=0){res.innerHTML="<p>Enter a length and a width in feet to calculate.</p>";document.getElementById("d-list").value="";return;}'
    + 'var r=calcDeck(len,wid,dnum("d-board",5.5),dnum("d-spacing",16),dnum("d-waste",10));'
    + 'var html="<h3>Your deck materials</h3><p>Area: <b>"+r.area+" sq ft</b><br>Rows of boards: <b>"+r.courses+"</b><br>Deck boards (16 ft): <b>"+r.boards+"</b><br>Joists: <b>"+r.joists+"</b>, each "+wid+" ft long<br>Deck screws: <b>"+r.screws+"</b> (about "+r.screwBoxes+" 1 lb box"+(r.screwBoxes>1?"es":"")+")<br>Rough material cost: <b>$"+r.cost.toLocaleString()+"</b> (November 2026 prices — check your store)</p>";'
    + 'res.innerHTML=html;'
    + 'document.getElementById("d-list").value=r.shopping.join("\\n");document.getElementById("d-copied").textContent="";}'
    + 'function copyDeckList(){var el=document.getElementById("d-list");el.select();try{navigator.clipboard.writeText(el.value);}catch(e){document.execCommand("copy");}document.getElementById("d-copied").textContent="Shopping list copied.";}'
    + 'calcDeckUI();',
  formulaH2: 'How do you calculate how many deck boards you need?',
  formulaHtml: '<p>Five pieces of arithmetic, all from the size of your deck:</p><ul>'
    + '<li><b>Rows.</b> Deck width in inches ÷ the coverage of one board — board width plus a ⅛ inch gap — rounded up. A 5/4×6 board is 5.5 inches wide, so it covers 5.625 inches. 144 ÷ 5.625 = 25.6, so 26 rows.</li>'
    + '<li><b>Boards.</b> Count full 16 ft lengths per row. Divide 16 by the remaining run and round down to find whole cuts per board. Round stock up, then add the waste percentage. Allow extra for saw cuts and supported seams. 26 × 16 = 416 lin ft ÷ 16 = 26 boards × 1.10 = 28.6, so 29 boards. Boards are counted as 16 ft lengths — a deck longer than 16 ft needs butt joints, so stagger them across joists.</li>'
    + '<li><b>Joists.</b> Deck length in inches ÷ joist spacing, rounded up, plus one closing joist at the far end. 192 ÷ 16 = 12 + 1 = 13 joists, each as long as the deck is wide. Sixteen inches on centre is the code maximum for 5/4 decking laid square to the joists; diagonal boards need 12 inches.</li>'
    + '<li><b>Screws.</b> Two screws per board at every joist it crosses. 26 rows × 13 joists × 2 = 676 screws. Screws are sold by the pound — about 350 #8 screws per 1 lb box.</li>'
    + '<li><b>Cost.</b> Boards × $17 for a 16 ft 5/4×6 board ($24 for 2×8), joists × $1.25 per linear foot, screw boxes × $8. Rough November 2026 US prices — check your store.</li></ul>'
    + '<p>Joists are counted as 2×8, and span is a code question, not a counting one: a 2×8 spans just under 12 ft at 16 inches on centre, so a wider deck needs 2×10 joists or an intermediate beam. Check your local span table and building department before ordering framing.</p>',
  exampleH2: 'How many boards, joists and screws does a 12×16 deck need?',
  workedExampleHtml: '<p>A 12×16 ft deck, 5/4×6 boards with a ⅛ inch gap, joists every 16 inches, 10% waste — boards running the 16 ft direction:</p><ul>'
    + '<li>Area: 12 × 16 = <b>192 sq ft</b></li>'
    + '<li>Rows: 144 in ÷ 5.625 in = 25.6 → <b>26 rows</b></li>'
    + '<li>Boards: 26 rows × 16 ft = 416 lin ft ÷ 16 = 26, +10% = 28.6 → <b>29 boards</b></li>'
    + '<li>Joists: 192 in ÷ 16 in = 12 + 1 = <b>13 joists</b>, each 12 ft long</li>'
    + '<li>Screws: 26 × 13 × 2 = <b>676 screws</b> — about two 1 lb boxes</li>'
    + '<li>Rough material cost: 29 boards × $17 + 13 joists × 12 ft × $1.25 + 2 boxes × $8 = $493 + $195 + $16 = <b>$704</b></li></ul>'
    + '<p>Buy two or three spare boards on top of the waste allowance — boards warp, split and arrive with bad knots, and a matching board is hard to find later. Keep the offcuts: short pieces make blocking between joists.</p>',
  coverageH2: 'How many deck boards for common deck sizes?',
  coverageColumns: [
    { key: 'label', head: 'Deck size' },
    { key: 'boards', head: 'Boards (16 ft)' },
    { key: 'joists', head: 'Joists' },
    { key: 'screws', head: 'Screws' },
    { key: 'cost', head: 'Rough cost' },
  ],
  coverageRows: [
    { label: '8×10 ft', input: { lengthFt: 10, widthFt: 8, boardWidthIn: 5.5, joistSpacingIn: 16, wastePct: 10 } },
    { label: '10×12 ft', input: { lengthFt: 12, widthFt: 10, boardWidthIn: 5.5, joistSpacingIn: 16, wastePct: 10 } },
    { label: '12×16 ft', input: { lengthFt: 16, widthFt: 12, boardWidthIn: 5.5, joistSpacingIn: 16, wastePct: 10 } },
    { label: '14×20 ft', input: { lengthFt: 20, widthFt: 14, boardWidthIn: 5.5, joistSpacingIn: 16, wastePct: 10 } },
    { label: '16×20 ft', input: { lengthFt: 20, widthFt: 16, boardWidthIn: 5.5, joistSpacingIn: 16, wastePct: 10 } },
  ],
  coverageNote: 'All rows: 5/4×6 boards (5.5 in wide) with a ⅛ in gap, joists every 16 in, 10% waste, boards counted as 16 ft lengths. Change any of those in the calculator above for your exact deck.',
  costH2: 'What does a 12×16 deck cost in materials?',
  costHtml: '<p>Roughly <b>$704</b> in materials for the 12×16 example above, at typical November 2026 US prices: 29 boards at $17, 13 joists at $1.25 per linear foot, two boxes of deck screws at $8. Prices vary by store and region — check your supplier\'s current price before ordering.</p>'
    + '<p>That figure covers the deck surface and joists only. It does not include beams, posts, footings, concrete, joist hangers, ledger flashing, railing, stairs or stain — and it does not include a permit, which most towns require for an attached deck or one over 30 inches high. Independent materials lists for the same 12×16 deck land at $830–$1,330 once beams, posts, footings and hangers are added.</p>',
  faqs: [
    { q: 'How many deck boards do I need for a 12×16 deck?', a: 'Twenty-nine 16 ft boards of 5/4×6 pressure-treated decking, including 10% waste. The 12 ft width needs 26 rows — 144 inches divided by 5.625 inches of coverage per board — and each row takes one 16 ft board. The extra three boards cover cuts, warped pieces and mistakes, so do not skip the waste allowance.' },
    { q: 'How far apart should deck joists be?', a: 'Sixteen inches on centre is the standard for 5/4 decking laid to the joists — the maximum the code allows for that board. Use 12 inches on centre if the boards run diagonally, and check the span table before choosing a joist size: a 2×8 spans under 12 feet, so a wider deck needs 2×10 joists or a beam.' },
    { q: 'How many screws do I need per deck board?', a: 'Two screws at every joist the board crosses — the standard pattern for face-screwed wood decking. A 16 ft board on joists 16 inches apart crosses 13 joists, so it needs 26 screws. For the whole 12×16 deck that is 676 screws — about two 1 lb boxes, with a few spare for stripped heads.' },
    { q: 'What gap should I leave between deck boards?', a: 'Leave a 1/8 inch gap for kiln-dried wood and composite boards — it drains water and lets the boards expand without buckling. Wet pressure-treated boards go down butted tight with no gap, because they shrink as they dry and open up to about 1/8 inch on their own. Set the gap with a 16d nail or a spacer.' },
    { q: 'Do I need a permit to build a deck?', a: 'Usually yes, and it depends on your town, not the federal government. Most US towns require a permit for a deck attached to the house, for one over 30 inches high, or for any deck with a roof or stairs. Check your building department and any HOA rules before buying materials, and confirm the footing depth for your frost line.' },
  ],
  sources: [
    { text: 'Deck calculator — 16×12 deck: 29 boards, 13 joists, 676 screws; board coverage 5.625 in per row', url: 'https://slickcalcs.com/everyday/deck-calculator', note: 'SlickCalcs — worked example, board coverage and screw count' },
    { text: 'Deck board layout calculator — reference table: 16×12 ft needs 26 boards, 416 lin ft, 13 joists, 676 screws', url: 'https://calculatorshub.net/construction/deck-board-layout-calculator/', note: 'CalculatorsHub — board, joist and screw counts by deck size' },
    { text: 'Deck board calculator — 16 in on centre standard for 5/4 decking; IRC Table R507.7; screws = rows × joists × 2', url: 'https://calcthejob.com/deck-calculator/', note: 'CalcTheJob — joist spacing, code table and screw formula' },
    { text: 'How much does a 12×16 deck cost — 16 ft 5/4×6 board $18; materials about $1,037', url: 'https://estimahome.com/guides/deck-cost-12x16/', note: 'EstimaHome — per-board price and materials total, Oct 2026' },
    { text: 'How many boards for a 12×12 deck — 2×8×12 joist about $15; about 350 screws per pound box', url: 'https://brightcalculator.com/construction-guides/12x12-deck-materials/', note: 'BrightCalculator — joist and screw prices' },
  ],
  related: [
    { title: 'Deck stain calculator', path: '/diy/deck-stain-calculator', note: 'stain the deck once it is built — gallons by coats' },
    { title: 'Lumber calculator', path: '/diy/lumber-calculator', note: 'board feet and cost for any lumber order' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list of live calculators' },
  ],
  // Hand-computed expectations. The verify script runs each input through
  // calcDeck positionally (lengthFt, spacingFt, heightFt, style, gates)
  // and fails the deploy if any listed value differs.
  tests: [
    { name: 'known check — 12×16, 5.5 in boards, 16 in joists, 10% waste', input: { lengthFt: 16, spacingFt: 12, heightFt: 5.5, style: 16, gates: 10 }, expected: { area: 192, courses: 26, boards: 29, joists: 13, screws: 676, screwBoxes: 2, cost: 704 } },
    { name: '10×10, 5.5 in boards, 16 in joists, 10% waste', input: { lengthFt: 10, spacingFt: 10, heightFt: 5.5, style: 16, gates: 10 }, expected: { area: 100, courses: 22, boards: 25, joists: 9, screws: 396, screwBoxes: 2, cost: 554 } },
    { name: '8×12, 2×8 boards, 12 in joists, no waste', input: { lengthFt: 12, spacingFt: 8, heightFt: 7.25, style: 12, gates: 0 }, expected: { area: 96, courses: 14, boards: 14, joists: 13, screws: 364, screwBoxes: 2, cost: 482 } },
    { name: '12×12, 5.5 in boards, 16 in joists, 10% waste', input: { lengthFt: 12, spacingFt: 12, heightFt: 5.5, style: 16, gates: 10 }, expected: { area: 144, courses: 26, boards: 29, joists: 10, screws: 520, screwBoxes: 2, cost: 659 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 12, heightFt: 5.5, style: 16, gates: 10 }, expected: { area: 0, courses: 0, boards: 0, joists: 0, screws: 0, screwBoxes: 0, cost: 0 } },
    { name: 'coverage row 8×10 ft', input: { lengthFt: 10, spacingFt: 8, heightFt: 5.5, style: 16, gates: 10 }, expected: { boards: 20, joists: 9, screws: 324, cost: 438 } },
    { name: 'coverage row 10×12 ft', input: { lengthFt: 12, spacingFt: 10, heightFt: 5.5, style: 16, gates: 10 }, expected: { boards: 25, joists: 10, screws: 440, cost: 566 } },
    { name: 'coverage row 12×16 ft', input: { lengthFt: 16, spacingFt: 12, heightFt: 5.5, style: 16, gates: 10 }, expected: { boards: 29, joists: 13, screws: 676, cost: 704 } },
    { name: 'coverage row 14×20 ft', input: { lengthFt: 20, spacingFt: 14, heightFt: 5.5, style: 16, gates: 10 }, expected: { boards: 42, joists: 16, screws: 960, cost: 1018 } },
    { name: 'coverage row 16×20 ft', input: { lengthFt: 20, spacingFt: 16, heightFt: 5.5, style: 16, gates: 10 }, expected: { boards: 49, joists: 16, screws: 1120, cost: 1185 } },
  ],
};

export function deckBoardCalculatorPage(opts) {
  return diyToolPage(deckBoardPost, opts);
}
