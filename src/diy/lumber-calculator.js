// Lumber / Board Foot Calculator — board feet and cost for a board size.
// Live pattern follows src/diy/roofing-shingle-calculator.js.
// Maths (hand-verified in node, see tests below):
//  boardFeetPerBoard = thickness(in) x width(in) x length(ft) / 12,
//                      rounded to 2 dp.
//  totalBoardFeet    = boardFeetPerBoard x quantity, rounded to 2 dp.
//  estimatedCost     = totalBoardFeet x pricePerBoardFoot, rounded to 2 dp.
//  One board foot is 144 cubic inches: a board 1 in thick, 12 in wide and
//  1 ft long. Dividing by 12 converts in x in x ft into board feet.
//  Zero or negative thickness, width, length or quantity returns all
//  zeros. Price is optional and defaults to 0 (cost 0).
//  Check case 10 boards, 2x6x8 ft, $1.20 per board foot:
//  per board 2 x 6 x 8 / 12 = 8; total 8 x 10 = 80; cost 80 x 1.20 = $96.
// Board feet are counted on the NOMINAL size the yard bills by (a 2x4
// counts as 2 by 4 even though it measures 1.5 by 3.5 in) under the
// American Softwood Lumber Standard PS 20; hardwood is usually priced on
// actual measured size, so confirm which basis your supplier uses before
// ordering. Waste for cuts is NOT added here — add it to your quantity.

import { diyToolPage } from './template.js';

export function calcLumber(lengthFt, spacingFt, heightFt, style, gates) {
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
  var thick = Math.max(0, Number(heightFt) || 0);
  var qty = Math.max(0, Number(style) || 0);
  var price = Number(gates); price = isNaN(price) ? 0 : Math.max(0, price);
  if (len <= 0 || wid <= 0 || thick <= 0 || qty <= 0) return { boardFeetPerBoard: 0, totalBoardFeet: 0, estimatedCost: 0 };
  var perBoard = Math.round(thick * wid * len / 12 * 100) / 100;
  var unrounded = thick * wid * len * qty / 12;
  var total = Math.round(unrounded * 100) / 100;
  var cost = Math.round(unrounded * price * 100) / 100;
  return {
    boardFeetPerBoard: perBoard,
    totalBoardFeet: total,
    estimatedCost: cost,
  };
}

export const lumberPost = {
  slug: 'lumber-calculator',
  path: '/diy/lumber-calculator',
  title: 'Board Foot Calculator: Lumber Board Feet and Cost',
  h1: 'Board foot calculator: how many board feet are in a 2×6×8 board?',
  keyword: 'board foot calculator',
  description: 'Free board foot calculator: turn lumber thickness, width, length and quantity into board feet per board, total board feet and estimated cost.',
  toolName: 'Lumber Board Foot Calculator',
  featureList: 'Board feet per board from thickness, width and length, total board feet for any quantity, estimated cost per board foot, worked example and common board size table',
  crumb: 'Lumber board foot calculator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'Ten 2 by 6 by 8 foot boards hold 80 board feet, or 8 board feet per board, and cost 96 dollars at 1 dollar 20 per board foot. A board foot is a piece of wood 1 inch thick, 12 inches wide and 1 foot long, found by multiplying thickness by width by length and dividing by 12. Enter your board size, quantity and price below and the calculator works out your board feet and cost for you.',
  intro: 'A board foot calculator turns a board size into lumber volume and cost: thickness in inches times width in inches times length in feet, divided by 12, gives the board feet in one board. Ten 2 by 6 boards that are 8 feet long hold 8 board feet each, 80 board feet in total, and cost $96 at $1.20 per board foot. This calculator does that maths for any board size and quantity, so you can compare lumber yards and order the right amount without guessing.',
  calcFn: calcLumber,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Thickness (in)<br><input id="s-thick" type="number" min="0" step="0.25" value="2" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Width (in)<br><input id="s-width" type="number" min="0" step="0.25" value="6" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Length (ft)<br><input id="s-length" type="number" min="0" step="0.5" value="8" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Quantity (boards)<br><input id="s-qty" type="number" min="0" value="10" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Price per board foot ($) — optional, check locally<br><input id="s-price" type="number" min="0" step="0.01" value="1.20" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcLumberUI()">Calculate my board feet</button></p>',
  glueScript: 'function rnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcLumberUI(){'
    + 'var thick=rnum("s-thick",2);var wid=rnum("s-width",6);var len=rnum("s-length",8);var qty=rnum("s-qty",10);var price=rnum("s-price",1.2);var res=document.getElementById("diy-results");'
    + 'if(!thick||thick<=0||!wid||wid<=0||!len||len<=0||!qty||qty<=0){res.innerHTML="<p>Enter your board thickness, width, length and quantity to calculate your board feet.</p>";return;}'
    + 'var r=calcLumber(len,wid,thick,qty,price);'
    + 'var html="<h3>Your lumber</h3><p><b>"+r.totalBoardFeet.toLocaleString()+" board feet in total — "+r.boardFeetPerBoard.toLocaleString()+" board feet per board</b></p><p>Board size: <b>"+thick+" in × "+wid+" in × "+len+" ft</b><br>Quantity: <b>"+qty+" boards</b><br>Estimated cost at $"+price+" per board foot: <b>$"+r.estimatedCost.toLocaleString()+"</b></p><p>Board feet are counted on the nominal size your yard bills by, so a 2×4 counts as 2 by 4 even though it measures less. Confirm whether your supplier prices by nominal or actual size before ordering, and add extra boards for cuts and waste.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcLumberUI();',
  formulaH2: 'How do you calculate board feet?',
  formulaHtml: '<p>Three steps, all from your board size:</p><ul>'
    + '<li><b>Board feet per board.</b> Thickness in inches × width in inches × length in feet ÷ 12. A 2 by 6 board that is 8 feet long is 2 × 6 × 8 ÷ 12 = 8 board feet. The 12 converts inches × inches × feet into board feet, because one board foot is a board 1 inch thick, 12 inches wide and 1 foot long — 144 cubic inches.</li>'
    + '<li><b>Total board feet.</b> Board feet per board × quantity. 8 board feet × 10 boards = 80 board feet. Multiply by the number of identical boards only; different sizes need their own calculation, added together at the end.</li>'
    + '<li><b>Estimated cost.</b> Total board feet × price per board foot. 80 board feet × $1.20 = $96. If your yard quotes a price per piece instead, divide that price by the board feet in the piece to get the price per board foot.</li></ul>'
    + '<p>If you measure length in inches instead of feet, divide by 144 rather than 12 — the same formula, since 144 cubic inches make one board foot. Do not mix the two: dividing by 144 while the length is in feet understates the volume twelvefold.</p>',
  exampleH2: 'How many board feet are in ten 2 by 6 by 8 foot boards?',
  workedExampleHtml: '<p>Ten boards, each 2 in thick, 6 in wide and 8 ft long, at $1.20 per board foot:</p><ul>'
    + '<li>Board feet per board: 2 × 6 × 8 ÷ 12 = <b>8 board feet</b></li>'
    + '<li>Total board feet: 8 × 10 = <b>80 board feet</b></li>'
    + '<li>Estimated cost: 80 × $1.20 = <b>$96</b></li></ul>'
    + '<p>Order 10 boards for $96 before tax and delivery. If you expect offcuts, add a few extra boards to the quantity — this calculator does not add waste, because the right allowance depends on your project.</p>',
  coverageH2: 'How many board feet do common board sizes hold?',
  coverageColumns: [
    { key: 'label', head: 'Board size and quantity' },
    { key: 'boardFeetPerBoard', head: 'Board feet per board' },
    { key: 'totalBoardFeet', head: 'Total board feet' },
    { key: 'estimatedCost', head: 'Estimated cost ($)' },
  ],
  coverageRows: [
    { label: '2 × 4 × 8 ft, 10 boards at $1.20 per board foot', input: { lengthFt: 8, spacingFt: 4, heightFt: 2, style: 10, gates: 1.2 } },
    { label: '2 × 6 × 8 ft, 10 boards at $1.20 per board foot', input: { lengthFt: 8, spacingFt: 6, heightFt: 2, style: 10, gates: 1.2 } },
    { label: '1 × 6 × 8 ft, 12 boards at $0.90 per board foot', input: { lengthFt: 8, spacingFt: 6, heightFt: 1, style: 12, gates: 0.9 } },
    { label: '4 × 4 × 8 ft, 6 boards at $2.50 per board foot', input: { lengthFt: 8, widthFt: 4, thicknessIn: 4, bagLb: 6, wastePct: 2.5 } },
    { label: '2 × 8 × 10 ft, 8 boards at $1.50 per board foot', input: { lengthFt: 10, spacingFt: 8, heightFt: 2, style: 8, gates: 1.5 } },
  ],
  coverageNote: 'The 2 by 4 row is the most common framing board; the 2 by 6 row is the worked example; the 1 by 6 row is a typical fence or trim board; the 4 by 4 row is a fence post; the 2 by 8 row is a longer joist board. Change any of them in the calculator above for your exact board size and price.',
  costH2: 'How much does lumber cost per board foot?',
  costHtml: '<p>It depends on species, grade and your local yard, but softwood framing lumber often runs about $1 to $2 per board foot, while hardwoods such as oak, walnut and cherry run several dollars per board foot. The worked example above uses $1.20 per board foot, so ten 2 by 6 boards at 8 feet cost about $96 before tax and delivery.</p>'
    + '<p>That per-board-foot price is not the whole job cost. Delivery, tax, cutting, and waste from offcuts all sit on top of it, and hardwood prices swing with grade — clear, knot-free boards cost far more than common grade. A quote that lists only a per-piece price hides the comparison, so convert every quote to a price per board foot before choosing a supplier.</p>'
    + '<p>Use the price box in the calculator above to test your own numbers: enter the per-board-foot price your yard quotes and it multiplies it by your total board feet. Prices vary by region, species and season, so treat any national range as a planning figure and get two or three local quotes before ordering.</p>',
  faqs: [
    { q: 'How do you calculate board feet for a board?', a: 'Multiply thickness in inches by width in inches by length in feet, then divide by 12. A 2 by 6 board 8 feet long is 2 times 6 times 8 divided by 12, or 8 board feet. Multiply that by the number of identical boards for the total, then multiply by your price per board foot for the cost.' },
    { q: 'Do I use nominal or actual lumber sizes?', a: 'Use the nominal size your lumber yard bills by, because board feet are counted on nominal thickness and width. A 2 by 4 is billed as 2 by 4 even though it measures 1 and a half by 3 and a half inches. Hardwood is priced by actual measured size, so measure each board and use those numbers instead.' },
    { q: 'How many board feet are in a 2 by 4 that is 8 feet long?', a: 'A 2 by 4 that is 8 feet long holds 5 and a third board feet, usually written as 5.33. The maths is 2 times 4 times 8 divided by 12, which is 64 divided by 12. Ten of those boards hold 53.33 board feet, and at 1 dollar 20 per board foot they cost about 64 dollars before tax.' },
    { q: 'How much does lumber cost per board foot?', a: 'It depends on species, grade and your yard, but softwood framing lumber runs about 1 to 2 dollars per board foot, while hardwoods such as oak, walnut and cherry run several dollars per board foot. Ask your yard for its per-board-foot price, enter it above, and compare two or three suppliers before you order, since prices move with the market.' },
  ],
  sources: [
    { text: 'Board foot formula — thickness × width × length ÷ 12, one board foot = 144 cubic inches', url: 'https://www.boardcalculate.com/board-footage-calculator', note: 'BoardCalculate — board foot formula and the divide-by-144 rule for all-inch measurements' },
    { text: 'Board foot formula — how to calculate wood volume, nominal vs actual sizes', url: 'https://woodworkingadvisor.com/wood-calculation-formula/', note: 'Woodworking Advisor — formula, nominal vs actual pricing, and the most common ordering mistake' },
    { text: 'Board foot calculator — board feet on the nominal size under the American Softwood Lumber Standard PS 20', url: 'https://kitpine.com/en/lumber-calculator/', note: 'KitPine — PS 20 nominal-size rule and the board foot definition' },
  ],
  related: [
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'measure a fence the same way — length, spacing and materials per section' },
    { title: 'Deck stain calculator', path: '/diy/deck-stain-calculator', note: 'gallons of stain for a deck, by coats' },
    { title: 'Roofing shingle calculator', path: '/diy/roofing-shingle-calculator', note: 'squares and bundles of shingles for a roof, by size, pitch and waste' },
    { title: 'Laminate flooring calculator', path: '/diy/laminate-flooring-calculator', note: 'flooring by the box, with waste for cuts at the edges' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcLumber positionally
  // (lengthFt=length, spacingFt=width, heightFt=thickness, style=quantity,
  // gates=price per board foot), and the coverage table runs it with a
  // single object — including the alias keys widthFt/thicknessIn/bagLb/
  // wastePct on the 4x4 row — so both forms must agree exactly.
  tests: [
    { name: 'worked example — 10 boards, 2x6x8 ft, $1.20 per board foot', input: { lengthFt: 8, spacingFt: 6, heightFt: 2, style: 10, gates: 1.2 }, expected: { boardFeetPerBoard: 8, totalBoardFeet: 80, estimatedCost: 96 } },
    { name: 'single 2x4x8 ft board, no price', input: { lengthFt: 8, spacingFt: 4, heightFt: 2, style: 1, gates: 0 }, expected: { boardFeetPerBoard: 5.33, totalBoardFeet: 5.33, estimatedCost: 0 } },
    { name: '20 boards, 1x6x8 ft, $0.85 per board foot', input: { lengthFt: 8, spacingFt: 6, heightFt: 1, style: 20, gates: 0.85 }, expected: { boardFeetPerBoard: 4, totalBoardFeet: 80, estimatedCost: 68 } },
    { name: '6 posts, 4x4x8 ft, $2.50 per board foot', input: { lengthFt: 8, spacingFt: 4, heightFt: 4, style: 6, gates: 2.5 }, expected: { boardFeetPerBoard: 10.67, totalBoardFeet: 64, estimatedCost: 160 } },
    { name: '5 boards, 2x8x12 ft, $1.50 per board foot', input: { lengthFt: 12, spacingFt: 8, heightFt: 2, style: 5, gates: 1.5 }, expected: { boardFeetPerBoard: 16, totalBoardFeet: 80, estimatedCost: 120 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 6, heightFt: 2, style: 10, gates: 1.2 }, expected: { boardFeetPerBoard: 0, totalBoardFeet: 0, estimatedCost: 0 } },
    { name: '8 boards, 2x8x10 ft, $1.50 per board foot', input: { lengthFt: 10, spacingFt: 8, heightFt: 2, style: 8, gates: 1.5 }, expected: { boardFeetPerBoard: 13.33, totalBoardFeet: 106.67, estimatedCost: 160 } },
  ],
};

export function lumberCalculatorPage(opts) {
  return diyToolPage(lumberPost, opts);
}
