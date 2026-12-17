// Wallpaper Calculator — how many rolls of wallpaper for a room. Live 2026-11-17.
// Built for the 2-day traffic challenge, following the DIY template pattern.
// Maths (hand-verified in node, see tests below and scripts/diy-verify.js):
//  wallArea  = 2 x (length + width) x height. A 12 x 15 ft room with 8 ft
//              walls: 2 x 27 x 8 = 432 sq ft.
//  openings  = doors x 21 + windows x 15. A standard interior door is
//              3 x 7 ft = 21 sq ft; a standard window is 3 x 5 ft = 15 sq ft
//              (Graham & Brown installation guide: subtract 21 sq ft per
//              door, 15 sq ft per window).
//  netArea   = wallArea - openings, never below 0. 432 - 51 = 381 sq ft.
//  strips    = ceil(net width in inches / roll width). Net width is the
//              perimeter minus 3 ft per door and per window: 54 - 9 = 45 ft
//              = 540 in; 540 / 20.5 = 26.34, so 27 strips.
//  stripLen  = wall height + 4 in trim + pattern repeat. 96 + 4 + 21 = 121 in.
//              The repeat is added because each strip must start at the same
//              point in the pattern; a 21 in repeat is a common large repeat.
//  perRoll   = floor(roll length / strip length). 396 / 121 = 3.27, so 3.
//  rolls     = ceil(strips / perRoll). 27 / 3 = 9 rolls.
//  cost      = rolls x price per roll. 9 x $50 = $450.
//  Defaults: standard packaged roll 20.5 in x 33 ft (about 56 sq ft),
//  pattern repeat 21 in, $50 per roll.
//  NOTE on roll naming: 20.5 in x 33 ft is technically a DOUBLE roll — two
//  16.5 ft singles joined, about 56 sq ft. A true single roll is 16.5 ft
//  long, about 28 sq ft. Retailers price per single roll but ship double
//  rolls, so this calculator counts packaged 33 ft rolls; enter your own
//  roll length if your paper is sold as singles.
//  Check case 12 x 15 ft, 8 ft walls, 1 door, 2 windows, 20.5 in x 33 ft
//  roll, 21 in repeat, $50/roll: wall 432; openings 51; net 381;
//  strips 27; strip length 121 in; 3 strips per roll; 9 rolls; cost $450.

import { diyToolPage } from './template.js';

export function calcWallpaper(lengthFt, spacingFt, heightFt, style, gates, rollWidthIn, rollLengthFt, repeatIn, pricePerRoll) {
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt != null ? o.lengthFt : (o.length != null ? o.length : o.roomLength);
    spacingFt = o.widthFt != null ? o.widthFt : (o.spacingFt != null ? o.spacingFt : (o.width != null ? o.width : o.roomWidth));
    heightFt = o.heightFt != null ? o.heightFt : (o.thicknessIn != null ? o.thicknessIn : (o.height != null ? o.height : o.wallHeight));
    style = o.doors != null ? o.doors : (o.style != null ? o.style : (o.bagLb != null ? o.bagLb : o.doorCount));
    gates = o.windows != null ? o.windows : (o.gates != null ? o.gates : (o.wastePct != null ? o.wastePct : o.windowCount));
    rollWidthIn = o.rollWidthIn != null ? o.rollWidthIn : (o.rollWidth != null ? o.rollWidth : o.rollWidthInches);
    rollLengthFt = o.rollLengthFt != null ? o.rollLengthFt : (o.rollLength != null ? o.rollLength : o.rollLengthFeet);
    repeatIn = o.repeatIn != null ? o.repeatIn : (o.patternRepeat != null ? o.patternRepeat : (o.repeat != null ? o.repeat : o.repeatInches));
    pricePerRoll = o.price != null ? o.price : (o.pricePerRoll != null ? o.pricePerRoll : o.rollPrice);
  }
  var L = Math.max(0, Number(lengthFt) || 0);
  var W = Math.max(0, Number(spacingFt) || 0);
  var H = Math.max(0, Number(heightFt) || 0);
  var doors = Math.max(0, Math.floor(Number(style) || 0));
  var windows = Math.max(0, Math.floor(Number(gates) || 0));
  var rw = Number(rollWidthIn); rw = isNaN(rw) || rw <= 0 ? 20.5 : rw;
  var rl = Number(rollLengthFt); rl = isNaN(rl) || rl <= 0 ? 33 : rl;
  var rep = Number(repeatIn); rep = isNaN(rep) ? 21 : Math.max(0, rep);
  var pr = Number(pricePerRoll); pr = isNaN(pr) ? 50 : Math.max(0, pr);
  if (L <= 0 || W <= 0 || H <= 0) return { wallArea: 0, openings: 0, netArea: 0, strips: 0, stripLengthIn: 0, stripsPerRoll: 0, rolls: 0, cost: 0 };
  var wallArea = 2 * (L + W) * H;
  var openings = doors * 21 + windows * 15;
  var netArea = Math.max(0, wallArea - openings);
  var netWidthIn = Math.max(0, (2 * (L + W) - (doors + windows) * 3)) * 12;
  var strips = Math.ceil(netWidthIn / rw);
  var stripLengthIn = Math.round(H * 12 + 4 + rep);
  var stripsPerRoll = Math.floor(rl * 12 / stripLengthIn);
  var rolls = stripsPerRoll ? Math.ceil(strips / stripsPerRoll) : 0;
  var cost = Math.round(rolls * pr);
  return { wallArea: wallArea, openings: openings, netArea: netArea, strips: strips, stripLengthIn: stripLengthIn, stripsPerRoll: stripsPerRoll, rolls: rolls, cost: cost };
}

export const wallpaperPost = {
  slug: 'wallpaper-calculator',
  path: '/diy/wallpaper-calculator',
  title: 'Free Wallpaper Calculator: How Many Rolls Do I Need?',
  h1: 'Wallpaper calculator: how many rolls do I need for this room?',
  keyword: 'wallpaper calculator',
  description: 'Free wallpaper calculator: how many rolls of wallpaper a room needs from its size, doors, windows, roll size and pattern repeat — plus the cost.',
  toolName: 'Wallpaper Calculator',
  featureList: 'Rolls of wallpaper from room size, doors and windows deducted, roll size, pattern repeat, strips per roll, wallpaper cost',
  crumb: 'Wallpaper calculator',
  quickAnswer: 'A 12 by 15 foot room with 8 foot walls, one door and two windows needs 9 rolls of standard wallpaper at 21 inches of pattern repeat, and the paper costs about $450 at $50 a roll. Count the strips around the room, divide by the 3 strips each roll yields, and round up to whole rolls. Enter your room below for your exact number.',
  intro: 'A standard roll of wallpaper is 20.5 inches wide and 33 feet long, about 56 square feet of paper — but you never get 56 square feet onto the wall. The paper hangs in vertical strips, each strip is cut longer than the wall to allow for the pattern repeat, and doors and windows come off the count. A 12 by 15 foot room with 8 foot walls needs 9 rolls at a 21 inch repeat — $450 at $50 a roll — and this calculator does the same maths for any room.',
  calcFn: calcWallpaper,
  calculatorHtml: '<span style="display:flex;gap:8px"><label style="flex:1">Room length (ft)<br><input id="w-length" type="number" min="0" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Room width (ft)<br><input id="w-width" type="number" min="0" value="15" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Wall height (ft)<br><input id="w-height" type="number" min="0" value="8" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Doors<br><input id="w-doors" type="number" min="0" value="1" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Windows<br><input id="w-windows" type="number" min="0" value="2" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Roll width (in)<br><input id="w-rollwidth" type="number" min="1" value="20.5" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Roll length (ft)<br><input id="w-rolllength" type="number" min="1" value="33" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Pattern repeat (in)<br><input id="w-repeat" type="number" min="0" value="21" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Price per roll ($)<br><input id="w-price" type="number" min="0" value="50" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcWallpaperUI()">Calculate my wallpaper</button></p>',
  glueScript: 'function pnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcWallpaperUI(){'
    + 'var L=pnum("w-length",12);var res=document.getElementById("diy-results");'
    + 'if(!L||L<=0||!pnum("w-width",15)||pnum("w-width",15)<=0||!pnum("w-height",8)||pnum("w-height",8)<=0){res.innerHTML="<p>Enter your room length, width and wall height to calculate your wallpaper.</p>";return;}'
    + 'var r=calcWallpaper(L,pnum("w-width",15),pnum("w-height",8),pnum("w-doors",1),pnum("w-windows",2),pnum("w-rollwidth",20.5),pnum("w-rolllength",33),pnum("w-repeat",21),pnum("w-price",50));if(r.stripsPerRoll===0){res.textContent="One strip will not fit. Check the wall height and choose a longer roll.";return;}'
    + 'var html="<h3>Your wallpaper</h3><p style=\\"font-size:22px\\"><b>Buy "+r.rolls+" roll"+(r.rolls===1?"":"s")+" — $"+r.cost.toLocaleString()+"</b></p><p>Strips needed: <b>"+r.strips+"</b> at "+r.stripLengthIn+" inches each<br>Strips per roll: <b>"+r.stripsPerRoll+"</b><br>Wall area: <b>"+r.wallArea.toLocaleString()+" sq ft</b><br>Minus doors and windows: <b>"+r.openings.toLocaleString()+" sq ft</b><br>Net area to paper: <b>"+r.netArea.toLocaleString()+" sq ft</b></p><p style=\\"font-size:14px\\">Wallpaper is sold by the whole roll, so the buy figure rounds the strips up. That covers the walls only — and it is a minimum: order one spare roll for bad cuts, mistakes and future patches, and buy every roll from the same dye lot so the colour matches.</p>";'
    + 'res.innerHTML=html;}'
    + 'calcWallpaperUI();',
  formulaH2: 'How do you work out how many rolls of wallpaper a room needs?',
  formulaHtml: '<p>Five pieces of arithmetic, all from the room and the roll itself. Dividing wall area by roll area alone always underestimates, because wallpaper hangs in strips, not square feet:</p><ul>'
    + '<li><b>Wall area.</b> The perimeter of the room times the wall height: 2 × (length + width) × height. A 12 × 15 ft room with 8 ft walls is 2 × 27 × 8 = 432 sq ft of wall.</li>'
    + '<li><b>Openings.</b> Subtract what you will not paper: 21 sq ft per door (a standard 3 × 7 ft door) and 15 sq ft per window (a standard 3 × 5 ft window). One door and two windows is 21 + 30 = 51 sq ft, leaving 381 sq ft to paper.</li>'
    + '<li><b>Strips.</b> The paper hangs in vertical strips 20.5 inches wide. Take the perimeter, subtract 3 ft of width per door and per window, and divide by the roll width: 54 − 9 = 45 ft = 540 in, and 540 ÷ 20.5 = 26.34, so 27 strips.</li>'
    + '<li><b>Strips per roll.</b> Each strip is cut longer than the wall: height plus 4 inches of trim plus the pattern repeat, because every strip must start at the same point in the pattern. 96 + 4 + 21 = 121 inches per strip, and a 33 ft roll is 396 inches, so 396 ÷ 121 = 3.27 — 3 strips per roll, rounded down.</li>'
    + '<li><b>Rolls and cost.</b> Strips divided by strips per roll, rounded up: 27 ÷ 3 = 9 rolls. At $50 a roll that is $450.</li></ul>'
    + '<p>One naming trap: a 20.5 in × 33 ft roll, about 56 sq ft, is technically a double roll — two 16.5 ft singles joined together. A true single roll is only 16.5 ft long and covers about 28 sq ft. Retailers price per single roll but ship double rolls, so this calculator counts packaged 33 ft rolls; if your paper is sold as singles, type 16.5 as the roll length and the roll count doubles.</p>',
  exampleH2: 'How many rolls of wallpaper does a 12 by 15 foot room need?',
  workedExampleHtml: '<p>A 12 × 15 ft room, 8 ft walls, 1 door, 2 windows, standard 20.5 in × 33 ft roll, 21 in pattern repeat, $50 per roll:</p><ul>'
    + '<li>Wall area: 2 × (12 + 15) × 8 = <b>432 sq ft</b></li>'
    + '<li>Openings: 1 × 21 + 2 × 15 = <b>51 sq ft</b></li>'
    + '<li>Net area to paper: 432 − 51 = <b>381 sq ft</b></li>'
    + '<li>Strips: (54 − 9) ft = 540 in ÷ 20.5 in = 26.34, round up to <b>27 strips</b></li>'
    + '<li>Strip length: 96 + 4 + 21 = <b>121 inches</b></li>'
    + '<li>Strips per roll: 396 ÷ 121 = 3.27, round down to <b>3 strips</b></li>'
    + '<li>Rolls: 27 ÷ 3 = <b>9 rolls</b></li>'
    + '<li>Cost: 9 × $50 = <b>$450</b></li></ul>'
    + '<p>Without the pattern repeat the same room still needs 27 strips, but each roll would yield 3 strips anyway at this height — the repeat bites hardest on taller walls, where it drops a roll from 4 strips to 3 or even 2. With no repeat at all (a plain or random-match paper), the strip length is just 100 inches and the roll still yields 3 strips here.</p>',
  coverageH2: 'How many rolls of wallpaper do different room sizes need?',
  coverageColumns: [
    { key: 'label', head: 'Room' },
    { key: 'wallArea', head: 'Wall area (sq ft)' },
    { key: 'netArea', head: 'Net area (sq ft)' },
    { key: 'strips', head: 'Strips' },
    { key: 'stripsPerRoll', head: 'Strips per roll' },
    { key: 'rolls', head: 'Buy (rolls)' },
    { key: 'cost', head: 'Cost' },
  ],
  coverageRows: [
    { label: '10 × 10 ft bedroom', input: { lengthFt: 10, spacingFt: 10, heightFt: 8, style: 1, gates: 2 } },
    { label: '12 × 12 ft bedroom', input: { lengthFt: 12, spacingFt: 12, heightFt: 8, style: 1, gates: 2 } },
    { label: '12 × 15 ft bedroom', input: { lengthFt: 12, spacingFt: 15, heightFt: 8, style: 1, gates: 2 } },
    { label: '15 × 20 ft living room', input: { lengthFt: 15, spacingFt: 20, heightFt: 8, style: 1, gates: 2 } },
    { label: '20 × 20 ft great room', input: { lengthFt: 20, spacingFt: 20, heightFt: 8, style: 1, gates: 2 } },
  ],
  coverageNote: 'All rows: 8 ft walls, 1 door, 2 windows, standard 20.5 in × 33 ft roll, 21 in pattern repeat, $50 per roll. Change any of them in the calculator above for your exact room.',
  costH2: 'How much does it cost to wallpaper a room?',
  costHtml: '<p>The paper is most of the bill: a 12 × 15 ft bedroom is $450 of paper at $50 a roll, a 10 × 10 ft bedroom is $350, and a 20 × 20 ft great room is $700. What the calculator does not count is everything around the paper — paste or adhesive, primer or lining paper, brushes, a pasting table and a sharp trimming knife.</p>'
    + '<p>Order one spare roll on top of the calculated figure. It covers bad cuts, a strip hung the wrong way round, and patches years later — and paper from a later batch can be a visibly different shade, so buy every roll in one order from the same dye lot. That spare roll adds $50 to the 12 × 15 ft room, taking the order to $500.</p>'
    + '<p>Pattern repeat is what moves the price most. A plain paper with no repeat gives longer usable strips per roll, while a large repeat on a tall wall can drop a roll from 4 strips to 2, nearly doubling the paper. If the repeat on your label is bigger than 21 inches, type it in — the roll count is the honest place to find out, not the shop floor.</p>',
  faqs: [
    { q: 'How many rolls of wallpaper do I need for a 12 by 15 foot room?', a: 'A 12 by 15 foot room with 8 foot walls has 432 square feet of wall. Subtract one door and two windows to leave 381 square feet, or 27 strips of 20.5 inch paper. At 3 strips per roll with a 21 inch pattern repeat, that is 9 rolls. At $50 a roll, the paper costs $450.' },
    { q: 'What is a standard roll of wallpaper?', a: 'The standard roll in the United States is 20.5 inches wide and 33 feet long, about 56 square feet of paper. It is priced per single roll but shipped as a double roll, which is two 16.5 foot singles joined together. A single roll is only 16.5 feet long and covers about 28 square feet, so always read the label.' },
    { q: 'How does pattern repeat change how many rolls I need?', a: 'Pattern repeat is the vertical distance before the design starts again, printed on the label. Each strip must start at the same point in the pattern, so the cut length grows: an 8 foot wall with a 21 inch repeat needs a 121 inch strip, not 96 inches. A 33 foot roll then yields 3 strips instead of 4.' },
    { q: 'Should I subtract doors and windows when measuring for wallpaper?', a: 'Yes, but only their width. This calculator deducts 3 feet of wall width per door and per window, the width of a standard 3 by 7 foot door and a 3 by 5 foot window. The strips above a door or window still need paper, so the result is a minimum: order one spare roll for mistakes and future patches.' },
  ],
  sources: [
    { text: 'Graham & Brown installation guide — subtract 21 sq ft per door and 15 sq ft per window; usable yield per roll by pattern repeat', url: 'https://www.manualshelf.com/manual/graham-brown/20-598/installation-guide-english.html', note: 'Graham & Brown (manufacturer) installation guide' },
    { text: 'How many rolls do I need? — cut length is ceiling height plus pattern repeat; subtract a roll per door, half a roll per window; add 10–15%', url: 'https://www.murallwallpaper.com/journal/how-many-rolls-do-i-need', note: 'Murall — retailer measuring guide' },
    { text: 'Wallpaper calculator — the strip method, single vs double roll sizes, how pattern repeat adds rolls', url: 'https://calcsummit.com/calculators/construction/wallpaper/', note: 'CalcSummit — roll sizes and repeat method' },
  ],
  related: [
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'how many gallons of paint the same room needs, walls minus doors and windows' },
    { title: 'Drywall calculator', path: '/diy/drywall-calculator', note: 'sheets, screws and joint compound for the walls before you paper them' },
    { title: 'Tile calculator', path: '/diy/tile-calculator', note: 'tiles, boxes and thinset bags for the floor of the same room' },
    { title: 'Laminate flooring calculator', path: '/diy/laminate-flooring-calculator', note: 'boxes, planks and underlayment for the floor under the wallpaper' },
  ],
  // Hand-computed expectations, verified in node before writing. The verify
  // script runs each input through calcWallpaper positionally
  // (lengthFt, spacingFt, heightFt, style, gates) with the roll 20.5 in x
  // 33 ft, repeat 21 in and price $50/roll as defaults, and fails the
  // deploy if any listed value differs.
  tests: [
    { name: 'worked example — 12x15, 8ft, 1 door, 2 windows', input: { lengthFt: 12, spacingFt: 15, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 432, openings: 51, netArea: 381, strips: 27, stripLengthIn: 121, stripsPerRoll: 3, rolls: 9, cost: 450 } },
    { name: '10x10 bedroom', input: { lengthFt: 10, spacingFt: 10, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 320, openings: 51, netArea: 269, strips: 19, stripLengthIn: 121, stripsPerRoll: 3, rolls: 7, cost: 350 } },
    { name: '12x12 with 9 ft walls', input: { lengthFt: 12, spacingFt: 12, heightFt: 9, style: 1, gates: 2 }, expected: { wallArea: 432, openings: 51, netArea: 381, strips: 23, stripLengthIn: 133, stripsPerRoll: 2, rolls: 12, cost: 600 } },
    { name: '12x12 no doors or windows', input: { lengthFt: 12, spacingFt: 12, heightFt: 8, style: 0, gates: 0 }, expected: { wallArea: 384, openings: 0, netArea: 384, strips: 29, stripLengthIn: 121, stripsPerRoll: 3, rolls: 10, cost: 500 } },
    { name: '20x20 great room', input: { lengthFt: 20, spacingFt: 20, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 640, openings: 51, netArea: 589, strips: 42, stripLengthIn: 121, stripsPerRoll: 3, rolls: 14, cost: 700 } },
    { name: 'zero room', input: { lengthFt: 0, spacingFt: 12, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 0, openings: 0, netArea: 0, strips: 0, stripLengthIn: 0, stripsPerRoll: 0, rolls: 0, cost: 0 } },
    { name: 'tiny room — openings bigger than the wall', input: { lengthFt: 1, spacingFt: 1, heightFt: 8, style: 1, gates: 2 }, expected: { wallArea: 32, openings: 51, netArea: 0, strips: 0, stripLengthIn: 121, stripsPerRoll: 3, rolls: 0, cost: 0 } },
  ],
};

export function wallpaperCalculatorPage(opts) {
  return diyToolPage(wallpaperPost, opts);
}
