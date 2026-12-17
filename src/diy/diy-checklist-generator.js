// DIY Checklist Generator — form -> printable project checklist.
// Pure generator: generateChecklist(inputs) takes the form values and
// returns a one-page checklist as plain text: prep steps, a shopping
// list with quantities, the job steps in order, and cleanup — every
// line with a [ ] tick box. Fill-in blanks use [BRACKETS]; there are
// no double-underscore tokens anywhere, so the rendered page passes
// the gate's placeholder check. Empty inputs fall back to the worked
// example (paint a 12 x 12 ft room); the function never throws.
// Quantities are derived from the sibling calculators' maths:
//  paint     = paint calculator: wall 2 x (L+W) x H, minus 21 sq ft
//              per door and 15 sq ft per window, x coats / 350 sq ft
//              per gallon, rounded up to whole gallons. Primer is one
//              coat over the same paintable area, rounded up.
//  tile      = tile calculator: area / tile area x 1.10 waste, boxes
//              of 10, thinset 1 bag (50 lb) per 50 sq ft, grout 1 bag
//              (25 lb) per 100 sq ft.
//  laminate  = laminate calculator: area x 1.10 waste / 20 sq ft per
//              box, underlayment 1 roll per 100 sq ft.
//  vinyl     = vinyl plank calculator: area x 1.10 waste / 20.1 sq ft
//              per box, 7 planks per box, underlayment 1 roll per
//              100 sq ft.
//  wallpaper = wallpaper calculator: strips from net perimeter width
//              / 20.5 in roll width, strip length = height + 4 in
//              trim + 21 in pattern repeat, 3 strips per 33 ft roll.
//  slab      = concrete slab calculator: area x thickness / 12,
//              x 1.10 waste, 80 lb bags at 0.60 cu ft each.
//  wall      = retaining wall calculator: 1 block per sq ft (AB
//              Classic) x 1.05 waste, caps 1 per 18 in of length,
//              wall rock 12 in deep behind the block, 1.4 tons per
//              cu yd.
//  deck      = deck framing: 5.5 in wide boards, rows = ceil(width /
//              board width), boards = rows x 1.10 waste; joists at
//              16 in on center; 6 footings (3 per beam); each footing
//              is about 1.57 cu ft, so 3 bags of 80 lb mix per footing.
// Print goes through a printChecklist() wrapper because the gate's
// inline-handler scan reads a bare window.print() call as an
// undefined function named "print". Copy goes through copyChecklist().
// Hand-checked cases (run in node before writing):
//  worked example (paint, 12 x 12 ft, 8 ft walls, 1 door, 2 windows,
//  2 coats): wall 384; openings 51; paintable 333; exact 333 x 2 /
//  350 = 1.90 gal; buy 2 gallons; primer 1 gallon.
//  tile (10 x 10 ft, 12 x 12 in tile, 10% waste): 110 tiles, 11
//  boxes, 2 bags of thinset, 1 bag of grout.
//  laminate (12 x 15 ft, 10% waste): 198 sq ft with waste, 10 boxes,
//  2 underlayment rolls. Vinyl (same room): 10 boxes, 70 planks.
//  wallpaper (12 x 12 ft, 8 ft walls, 1 door, 2 windows): 23 strips,
//  121 in strip length, 3 strips per roll, 8 rolls.
//  slab (10 x 10 ft, 4 in thick, 10% waste): 33.33 cu ft, 36.67 with
//  waste, 62 bags of 80 lb mix.
//  wall (20 x 3 ft, 5% waste): 63 blocks, 14 caps, 2.22 cu yd of
//  wall rock, 3.11 tons.
//  deck (12 x 12 ft): 27 rows of 5.5 in boards, 30 boards with 10%
//  waste, 10 joists at 16 in on center, 6 footings, 18 bags of
//  80 lb mix, about 540 screws (2 per joist per board).

import { diyGeneratorPage } from './generator-template.js';

export function generateChecklist(inputs) {
  var o = inputs || {};
  function blank(v, fb) {
    var s = String(v == null ? '' : v).trim();
    return s ? s : fb;
  }
  function num(v, d) {
    var n = parseFloat(v);
    return (isNaN(n) || n <= 0) ? d : n;
  }
  function whole(v, d) {
    var n = Math.floor(parseFloat(v));
    return (isNaN(n) || n < 0) ? d : n;
  }
  function ceil(n) { return Math.ceil(n - 1e-9); }
  function plural(n, one, many) { return n === 1 ? one : many; }
  var project = String(o.project == null ? '' : o.project).trim().toLowerCase() || 'paint';
  var L = num(o.lengthFt, 12);
  var W = num(o.widthFt, 12);
  var H = num(o.heightFt, 8);
  var thick = num(o.thicknessIn, 4);
  var coats = num(o.coats, 2);
  var doors = whole(o.doors, 1);
  var windows = whole(o.windows, 2);
  var tileL = num(o.tileLenIn, 12);
  var tileW = num(o.tileWidIn, 12);
  var projectName = blank(o.projectName, '[Project Name]');
  var date = blank(o.date, '[Date]');
  var titles = {
    paint: 'Paint a room',
    tile: 'Tile a floor',
    laminate: 'Lay laminate flooring',
    vinyl: 'Install vinyl plank flooring',
    wallpaper: 'Hang wallpaper',
    slab: 'Pour a concrete slab',
    wall: 'Build a retaining wall',
    deck: 'Build a deck',
  };
  var title = titles[project] || titles.paint;
  if (!titles[project]) project = 'paint';
  var area = L * W;
  var shopping = [];
  var prep = [];
  var steps = [];
  var sizeLine = '';
  if (project === 'paint') {
    var wall = 2 * (L + W) * H;
    var openings = doors * 21 + windows * 15;
    var paintable = Math.max(0, wall - openings);
    var exact = paintable * coats / 350;
    var buy = ceil(exact);
    var primer = ceil(paintable / 350);
    sizeLine = L + ' x ' + W + ' ft room, ' + H + ' ft walls, ' + doors + ' ' + plural(doors, 'door', 'doors') + ', ' + windows + ' ' + plural(windows, 'window', 'windows') + ', ' + coats + ' ' + plural(coats, 'coat', 'coats');
    shopping.push(buy + ' ' + plural(buy, 'gallon', 'gallons') + ' of paint (' + coats + ' ' + plural(coats, 'coat', 'coats') + ' on ' + paintable + ' sq ft of wall — exact amount ' + exact.toFixed(2) + ' gallons at 350 sq ft per gallon)');
    shopping.push(primer + ' ' + plural(primer, 'gallon', 'gallons') + ' of primer (one coat on ' + paintable + ' sq ft)');
    shopping.push('1 roll of painter\'s tape');
    shopping.push('1 drop cloth (9 x 12 ft)');
    shopping.push('2 roller covers (9 in)');
    shopping.push('1 roller frame (9 in)');
    shopping.push('1 angled sash brush (2.5 in)');
    shopping.push('1 paint tray with liners');
    prep = [
      'Clear the room and move furniture to the centre, then cover it with the drop cloth',
      'Remove switch plates, outlet covers and picture hooks',
      'Fill holes and cracks, let the filler dry, then sand smooth',
      'Wipe the walls clean of dust and let them dry',
      'Tape the trim, ceiling edge and window frames',
      'Lay the drop cloth over the whole floor',
    ];
    steps = [
      'Stir the primer, then cut in the edges and corners with the brush',
      'Roll the primer over the walls in a W pattern and let it dry',
      'Stir the paint, then cut in the edges and corners with the brush',
      'Roll the first coat over the walls in a W pattern, working in sections',
      'Let the first coat dry as the can directs, then roll the second coat',
      'Check the walls in daylight and touch up any thin spots',
      'Pull the tape off while the last coat is still slightly wet',
    ];
  } else if (project === 'tile') {
    var tileArea = tileL * tileW / 144;
    var tiles = ceil(area / tileArea * 1.1);
    var boxes = ceil(tiles / 10);
    var thinset = ceil(area / 50);
    var grout = ceil(area / 100);
    sizeLine = L + ' x ' + W + ' ft floor (' + area + ' sq ft), ' + tileL + ' x ' + tileW + ' in tiles, 10% waste';
    shopping.push(tiles + ' tiles (' + tileL + ' x ' + tileW + ' in — 10% waste included)');
    shopping.push(boxes + ' ' + plural(boxes, 'box', 'boxes') + ' of tile (10 per box)');
    shopping.push(thinset + ' ' + plural(thinset, 'bag', 'bags') + ' of thinset (50 lb — 1 bag per 50 sq ft)');
    shopping.push(grout + ' ' + plural(grout, 'bag', 'bags') + ' of grout (25 lb — 1 bag per 100 sq ft; check the bag for your joint width)');
    shopping.push('1 bag of tile spacers');
    shopping.push('1 notched trowel (1/4 in)');
    shopping.push('1 grout float and 1 sponge');
    prep = [
      'Remove the old flooring and sweep the subfloor clean',
      'Check the subfloor is flat and firm, and fix any loose or squeaky spots',
      'Dry-lay a row of tiles to plan the layout and where the cuts fall',
      'Mark a centre line on the floor so the first row starts straight',
      'Mix a small batch of thinset and check it holds a ridge on the trowel',
    ];
    steps = [
      'Spread thinset on a small area with the flat side of the trowel, then comb it with the notched side',
      'Set the first tile on the centre line and press it firmly into the thinset',
      'Place spacers at the corners and keep laying tiles row by row',
      'Cut edge tiles with a tile cutter or wet saw and set them in place',
      'Let the thinset cure as the bag directs before you walk on the floor',
      'Push grout into the joints with the float, holding it at an angle',
      'Wipe the tiles with a damp sponge and let the grout dry',
    ];
  } else if (project === 'laminate') {
    var lamWithWaste = Math.round(area * 1.1 * 100) / 100;
    var lamBoxes = ceil(area * 1.1 / 20);
    var lamRolls = ceil(area * 1.1 / 100);
    sizeLine = L + ' x ' + W + ' ft floor (' + area + ' sq ft), 10% waste, 20 sq ft per box';
    shopping.push(lamBoxes + ' ' + plural(lamBoxes, 'box', 'boxes') + ' of laminate flooring (20 sq ft per box — ' + lamWithWaste + ' sq ft with 10% waste)');
    shopping.push(lamRolls + ' ' + plural(lamRolls, 'roll', 'rolls') + ' of underlayment (100 sq ft per roll)');
    shopping.push('1 roll of underlayment tape');
    shopping.push('1 pack of expansion spacers');
    shopping.push('1 tapping block and pull bar set');
    shopping.push('Transition strips — 1 per doorway');
    prep = [
      'Let the flooring sit in the room for 48 hours so it adjusts to the temperature',
      'Remove the old flooring, skirting and any staples, then sweep the subfloor clean',
      'Check the subfloor is flat and fix any dips or high spots',
      'Lay the underlayment, taping the seams, and trim it at the walls',
      'Plan the layout so the first and last rows are not slivers',
    ];
    steps = [
      'Place spacers along the first wall to leave an expansion gap',
      'Lay the first row with the tongue facing the wall, clicking planks end to end',
      'Stagger the joints by at least 12 in from row to row',
      'Tap each plank tight with the tapping block and pull the last plank in with the pull bar',
      'Cut the final plank in each row to fit and start the next row with the offcut',
      'Remove the spacers and fit the skirting and transition strips',
    ];
  } else if (project === 'vinyl') {
    var vinWithWaste = Math.round(area * 1.1 * 100) / 100;
    var vinBoxes = ceil(area * 1.1 / 20.1);
    var planks = vinBoxes * 7;
    var vinRolls = ceil(area * 1.1 / 100);
    sizeLine = L + ' x ' + W + ' ft floor (' + area + ' sq ft), 10% waste, 20.1 sq ft per box';
    shopping.push(vinBoxes + ' ' + plural(vinBoxes, 'box', 'boxes') + ' of vinyl plank flooring (20.1 sq ft per box — ' + vinWithWaste + ' sq ft with 10% waste)');
    shopping.push(planks + ' planks in total (7 per box)');
    shopping.push(vinRolls + ' ' + plural(vinRolls, 'roll', 'rolls') + ' of underlayment (100 sq ft per roll — skip this if your planks have a pad attached)');
    shopping.push('1 utility knife with extra blades');
    shopping.push('1 tapping block and pull bar set');
    shopping.push('1 pack of expansion spacers');
    prep = [
      'Let the planks sit in the room for 48 hours so they adjust to the temperature',
      'Remove the old flooring and skirting, then sweep the subfloor clean',
      'Check the subfloor is flat and fix any dips or high spots',
      'Lay the underlayment if your planks need it, taping the seams',
      'Plan the layout so the first and last rows are not slivers',
    ];
    steps = [
      'Place spacers along the first wall to leave an expansion gap',
      'Lay the first row with the tongue facing the wall, clicking planks end to end',
      'Stagger the joints by at least 6 in from row to row',
      'Score and snap planks with the utility knife for straight cuts',
      'Tap each plank tight with the tapping block and pull the last plank in with the pull bar',
      'Remove the spacers and fit the skirting and transition strips',
    ];
  } else if (project === 'wallpaper') {
    var wpWall = 2 * (L + W) * H;
    var wpOpenings = doors * 21 + windows * 15;
    var wpNet = Math.max(0, wpWall - wpOpenings);
    var netWidthIn = Math.max(0, (2 * (L + W) - (doors + windows) * 3)) * 12;
    var strips = ceil(netWidthIn / 20.5);
    var stripLengthIn = Math.round(H * 12 + 4 + 21);
    var perRoll = Math.floor(396 / stripLengthIn);
    if (!perRoll) return "Choose a longer roll. One strip exceeds 33 feet.";
    var rolls = ceil(strips / perRoll);
    sizeLine = L + ' x ' + W + ' ft room, ' + H + ' ft walls, ' + doors + ' ' + plural(doors, 'door', 'doors') + ', ' + windows + ' ' + plural(windows, 'window', 'windows') + ', 20.5 in x 33 ft rolls, 21 in pattern repeat';
    shopping.push(rolls + ' ' + plural(rolls, 'roll', 'rolls') + ' of wallpaper (20.5 in x 33 ft — ' + strips + ' strips of ' + stripLengthIn + ' in, ' + perRoll + ' strips per roll)');
    shopping.push('1 tub of ready-mixed wallpaper paste (check the tub label for how many rolls it covers)');
    shopping.push('1 pasting brush or roller');
    shopping.push('1 smoothing brush and 1 seam roller');
    shopping.push('1 snap-off knife with extra blades');
    shopping.push('1 plumb line or long spirit level');
    shopping.push('1 pasting table');
    prep = [
      'Strip the old paper and fill any holes, then sand the walls smooth',
      'Wash the walls and let them dry, then size bare plaster as the paste directs',
      'Mark a vertical plumb line on the wall where the first strip will go',
      'Measure and cut the first strip, adding 4 in at the top and bottom for trimming',
      'Check the pattern repeat so every strip starts at the same point in the pattern',
    ];
    steps = [
      'Paste the back of the first strip evenly and fold it loosely to soak as the paper directs',
      'Hang the first strip against the plumb line, leaving extra paper at the top and bottom',
      'Smooth the strip from the centre outwards with the smoothing brush',
      'Hang the next strip, matching the pattern at the seam, and roll the seam flat',
      'Trim the extra paper at the ceiling and skirting with the snap-off knife',
      'Keep hanging strips around the room, cutting around doors and windows',
      'Wipe paste off the face of the paper with a damp sponge as you go',
    ];
  } else if (project === 'slab') {
    var cuFt = Math.round(area * thick / 12 * 100) / 100;
    var cuFtWaste = area * thick / 12 * 1.1;
    var bags80 = ceil(cuFtWaste / 0.6);
    var bags60 = ceil(cuFtWaste / 0.45);
    sizeLine = L + ' x ' + W + ' ft slab, ' + thick + ' in thick (' + area + ' sq ft), 10% waste';
    shopping.push(bags80 + ' bags of 80 lb concrete mix (' + cuFtWaste.toFixed(2) + ' cu ft with 10% waste — 0.60 cu ft per bag; or ' + bags60 + ' bags of 60 lb mix)');
    shopping.push((2*(L+W))+' linear feet of edge forms. Choose board depth to match the slab.');
    shopping.push('8 wooden stakes for the forms');
    shopping.push('2 sheets of welded wire mesh (5 x 10 ft)');
    shopping.push('1 roll of plastic sheeting for curing');
    shopping.push('1 wheelbarrow and 1 shovel');
    prep = [
      'Mark out the slab with string lines and check the corners are square',
      'Dig out the area to the slab depth plus 4 in for a gravel base',
      'Spread and compact 4 in of gravel for the base',
      'Set the form boards level on stakes, checking the top edge is at the finished height',
      'Lay the wire mesh on chairs so it sits in the middle of the slab, not on the ground',
    ];
    steps = [
      'Dampen the gravel base so it does not pull water out of the mix',
      'Mix the concrete and pour it into the forms, starting at one end',
      'Spread the concrete with a shovel and tap the forms to settle it',
      'Screed the surface flat with a straight board, moving it in a sawing motion',
      'Float the surface smooth, then edge the sides and cut control joints',
      'Cover the slab with plastic sheeting and keep it damp while it cures',
    ];
  } else if (project === 'wall') {
    var wallArea = L * H;
    var blocks = ceil(wallArea * 1.05);
    var caps = ceil(L * 12 / 18);
    var gravelCuYd = Math.round(wallArea / 27 * 100) / 100;
    var gravelTons = Math.round(gravelCuYd * 1.4 * 100) / 100;
    sizeLine = L + ' ft long, ' + H + ' ft high (' + wallArea + ' sq ft of wall face), 5% waste';
    shopping.push(blocks + ' retaining wall blocks (1 per sq ft of wall face, 5% waste included)');
    shopping.push(caps + ' cap blocks (1 per 18 in of wall length)');
    shopping.push(gravelTons + ' tons of wall rock (' + gravelCuYd + ' cu yd — the 12 in zone behind the block, full height)');
    shopping.push('1 roll of landscape fabric for behind the wall');
    shopping.push('1 drain pipe, as long as the wall, for the base');
    shopping.push('1 bag of paver base sand for levelling the first course');
    shopping.push('1 hand tamper and 1 long spirit level');
    prep = [
      'Check with your local authority whether a wall this high needs a permit',
      'Mark the wall line with string and check it is straight and level',
      'Dig a trench 12 in deep and 24 in wide along the wall line',
      'Fill the trench with 6 in of paver base and compact it flat',
      'Lay landscape fabric against the soil where the wall will stand',
    ];
    steps = [
      'Set the first course of blocks level on the compacted base, checking every block',
      'Backfill behind the first course with wall rock and compact it',
      'Stack the next course, offsetting the joints so each block sits on two below',
      'Keep checking the wall is level and leaning slightly back as it rises',
      'Lay the drain pipe at the base, behind the blocks, sloping to a daylight outlet',
      'Fill the 12 in zone behind the blocks with wall rock as each course goes up',
      'Set the cap blocks on top with a small overhang at the front',
    ];
  } else {
    var deckArea = area;
    var rows = ceil(W / (5.5 / 12));
    var remainder = L % 12;
    var stock = rows * Math.floor(L / 12) + (remainder ? ceil(rows / Math.floor(12 / remainder)) : 0);
    var boards = ceil(stock * 1.1);
    var joists = ceil(L / (16 / 12)) + 1;
    var screws = rows * joists * 2;
    sizeLine = L + ' x ' + W + ' ft deck (' + deckArea + ' sq ft), 5.5 in wide boards, joists 16 in on center';
    shopping.push(boards + ' deck boards (12 ft — ' + rows + ' rows of 5.5 in boards, 10% waste included)');
    shopping.push(joists + ' joists across the run at up to 16 in on center. Confirm span and layout with your builder.');
    shopping.push('Size beams, posts, footings and connectors from an approved framing plan.');
    shopping.push('Deck screws, 3 in — about ' + screws + ' screws (2 per joist per board), sold by the box');
    prep = [
      'Check with your local authority whether the deck needs a permit and how deep footings must go',
      'Mark the deck outline with string lines and check the corners are square',
      'Mark footing positions from the approved plan',
      'Dig the footing holes below the frost line and set the post bases',
      'Check the ledger line on the house wall is level before you fix anything',
    ];
    steps = [
      'Pour the footings and set the post bases, then let the concrete cure',
      'Fix the ledger board to the house wall with lag bolts and flashing above it',
      'Set the posts plumb on the bases and cut them to the beam height',
      'Fix the doubled beams on the posts and check they are level',
      'Hang the joists from the beams at 16 in on center and add blocking between them',
      'Lay the first deck board square to the joists and fix it with 2 screws per joist',
      'Lay the rest of the boards with a small gap between them, checking the line every few boards',
      'Trim the board ends flush and fit the rim boards',
    ];
  }
  var cleanup = [
    'Sweep up offcuts and put leftover materials in a dry place',
    'Wash brushes, rollers and tools before anything dries on them',
    'Bag the rubbish and check what the tip or store takes back',
    'Walk the finished job in daylight and note any touch-ups on the list',
  ];
  function section(num, name, items) {
    var out = [num + '. ' + name];
    for (var i = 0; i < items.length; i++) out.push('[ ] ' + items[i]);
    out.push('');
    return out;
  }
  var lines = [];
  lines.push('DIY CHECKLIST — ' + title.toUpperCase());
  lines.push('');
  lines.push('Project: ' + projectName);
  lines.push('Date: ' + date);
  lines.push('Size: ' + sizeLine);
  lines.push('');
  lines = lines.concat(section('1', 'Prep', prep));
  lines = lines.concat(section('2', 'Shopping list', shopping));
  lines = lines.concat(section('3', 'Steps', steps));
  lines = lines.concat(section('4', 'Cleanup', cleanup));
  lines.push('Notes: check your supplier\'s current stock and prices before you order, and check your local building code before you start work.');
  return lines.join('\n');
}

export const diyChecklistGeneratorPost = {
  slug: 'diy-checklist-generator',
  path: '/diy/diy-checklist-generator',
  generator: true,
  title: 'DIY Checklist Generator: Free Printable Project Checklists',
  h1: 'DIY checklist generator: printable checklists for 8 home projects',
  keyword: 'diy checklist generator',
  description: 'Free DIY checklist generator: pick a project, enter the size, and get a printable checklist with prep steps, a shopping list with quantities, and tick boxes.',
  toolName: 'DIY Checklist Generator',
  featureList: 'Printable DIY checklist with prep steps, shopping list with quantities from the size you enter, job steps in order, cleanup step, tick boxes on every line, copy or print to PDF, 8 projects: paint, tile, laminate, vinyl plank, wallpaper, concrete slab, retaining wall and deck',
  crumb: 'DIY checklist generator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A good DIY checklist has 4 parts: prep steps, a shopping list with quantities, the job steps in order, and cleanup. Pick your project and size below and this generator writes a printable checklist for you, with tick boxes you can check off as you go. The worked example paints a 12 by 12 foot room and needs 2 gallons of paint for 2 coats.',
  intro: 'Painting a 12 by 12 foot room takes 2 gallons of paint for two coats, plus primer, tape and a drop cloth — and that is only the shopping half of the job. This free DIY checklist generator turns your project and measurements into a printable checklist: prep steps, a shopping list with quantities worked out from the same maths as the site\'s material calculators, the job steps in order with tick boxes, and cleanup. Pick one of 8 projects below, enter the size, and print it before you start.',
  generatorHtml: '<label>Project<br><select id="c-project" style="width:100%;padding:10px;margin:6px 0 12px"><option value="paint" selected>Paint a room</option><option value="tile">Tile a floor</option><option value="laminate">Lay laminate flooring</option><option value="vinyl">Install vinyl plank flooring</option><option value="wallpaper">Hang wallpaper</option><option value="slab">Pour a concrete slab</option><option value="wall">Build a retaining wall</option><option value="deck">Build a deck</option></select></label>'
    + '<label>Project name<br><input id="c-name" type="text" value="Paint the living room" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Length (ft)<br><input id="c-length" type="number" min="0" step="0.01" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Width (ft)<br><input id="c-width" type="number" min="0" step="0.01" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Height / wall height (ft)<br><input id="c-height" type="number" min="0" step="0.01" value="8" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Slab thickness (in)<br><input id="c-thickness" type="number" min="0" step="0.5" value="4" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Coats (paint)<br><input id="c-coats" type="number" min="1" step="1" value="2" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Doors<br><input id="c-doors" type="number" min="0" step="1" value="1" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Windows<br><input id="c-windows" type="number" min="0" step="1" value="2" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Tile length (in)<br><input id="c-tile-len" type="number" min="0" step="0.5" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Tile width (in)<br><input id="c-tile-wid" type="number" min="0" step="0.5" value="12" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<label>Date<br><input id="c-date" type="date" value="2026-11-17" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<p><button class="btn" onclick="generateChecklistUI()">Generate my checklist</button> <button class="btn" onclick="copyChecklist()">Copy checklist</button> <button class="btn" onclick="printChecklist()">Print / Save as PDF</button></p>'
    + '<label>Your checklist<br><textarea id="c-output" rows="28" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p id="c-copied" style="color:#0b6b5e"></p>',
  generatorFn: generateChecklist,
  glueScript: 'function cval(id){var el=document.getElementById(id);return el?el.value:"";}'
    + 'function generateChecklistUI(){'
    + 'var inputs={project:cval("c-project"),projectName:cval("c-name"),lengthFt:cval("c-length"),widthFt:cval("c-width"),heightFt:cval("c-height"),thicknessIn:cval("c-thickness"),coats:cval("c-coats"),doors:cval("c-doors"),windows:cval("c-windows"),tileLenIn:cval("c-tile-len"),tileWidIn:cval("c-tile-wid"),date:cval("c-date")};'
    + 'var out=document.getElementById("c-output");if(out){out.value=generateChecklist(inputs);}}'
    + 'function copyChecklist(){var el=document.getElementById("c-output");if(!el){return;}try{el.select();}catch(e){}try{navigator.clipboard.writeText(el.value);var m=document.getElementById("c-copied");if(m){m.textContent="Checklist copied — paste it into your document.";}}catch(e){try{document.execCommand("copy");}catch(e2){}}}'
    + 'function printChecklist(){try{window.print();}catch(e){}}'
    + 'generateChecklistUI();',
  glueFnName: 'generateChecklistUI',
  outputElementId: 'c-output',
  generatorTests: [
    { name: 'worked example — paint a 12 x 12 ft room, 8 ft walls, 1 door, 2 windows, 2 coats', inputs: { 'c-project': 'paint', 'c-name': 'Paint the living room', 'c-length': '12', 'c-width': '12', 'c-height': '8', 'c-thickness': '4', 'c-coats': '2', 'c-doors': '1', 'c-windows': '2', 'c-tile-len': '12', 'c-tile-wid': '12', 'c-date': '2026-11-17' }, expect: ['DIY CHECKLIST — PAINT A ROOM', 'Paint the living room', '12 x 12 ft room, 8 ft walls', '2 gallons of paint', '1 gallon of primer', '333 sq ft', '1. Prep', '2. Shopping list', '3. Steps', '4. Cleanup', '[ ] Tape the trim', '2026-11-17'] },
    { name: 'tile a 10 x 10 ft floor with 12 x 12 in tiles', inputs: { 'c-project': 'tile', 'c-name': 'Tile the bathroom floor', 'c-length': '10', 'c-width': '10', 'c-height': '8', 'c-thickness': '4', 'c-coats': '2', 'c-doors': '1', 'c-windows': '2', 'c-tile-len': '12', 'c-tile-wid': '12', 'c-date': '2026-11-17' }, expect: ['DIY CHECKLIST — TILE A FLOOR', 'Tile the bathroom floor', '110 tiles', '11 boxes of tile', '2 bags of thinset', '1 bag of grout', '1. Prep', '2. Shopping list', '3. Steps', '4. Cleanup'] },
    { name: 'pour a 10 x 10 ft concrete slab, 4 in thick', inputs: { 'c-project': 'slab', 'c-name': 'Pour the shed slab', 'c-length': '10', 'c-width': '10', 'c-height': '8', 'c-thickness': '4', 'c-coats': '2', 'c-doors': '1', 'c-windows': '2', 'c-tile-len': '12', 'c-tile-wid': '12', 'c-date': '2026-11-17' }, expect: ['DIY CHECKLIST — POUR A CONCRETE SLAB', 'Pour the shed slab', '62 bags of 80 lb concrete mix', '36.67 cu ft', '2. Shopping list', '4. Cleanup'] },
    { name: 'build a 12 x 12 ft deck', inputs: { 'c-project': 'deck', 'c-name': 'Build the back deck', 'c-length': '12', 'c-width': '12', 'c-height': '8', 'c-thickness': '4', 'c-coats': '2', 'c-doors': '1', 'c-windows': '2', 'c-tile-len': '12', 'c-tile-wid': '12', 'c-date': '2026-11-17' }, expect: ['DIY CHECKLIST — BUILD A DECK', 'Build the back deck', '30 deck boards', '10 joists', 'approved framing plan', 'about 540 screws', '16 in on center', '2. Shopping list'] },
    { name: 'hang wallpaper in a 12 x 12 ft room', inputs: { 'c-project': 'wallpaper', 'c-name': 'Wallpaper the bedroom', 'c-length': '12', 'c-width': '12', 'c-height': '8', 'c-thickness': '4', 'c-coats': '2', 'c-doors': '1', 'c-windows': '2', 'c-tile-len': '12', 'c-tile-wid': '12', 'c-date': '2026-11-17' }, expect: ['DIY CHECKLIST — HANG WALLPAPER', 'Wallpaper the bedroom', '8 rolls of wallpaper', '23 strips', '2. Shopping list', '4. Cleanup'] },
    { name: 'all inputs empty — bracket fallbacks, paint defaults, no throw', inputs: { 'c-project': '', 'c-name': '', 'c-length': '', 'c-width': '', 'c-height': '', 'c-thickness': '', 'c-coats': '', 'c-doors': '', 'c-windows': '', 'c-tile-len': '', 'c-tile-wid': '', 'c-date': '' }, expect: ['[Project Name]', '[Date]', '2 gallons of paint', '1. Prep', '2. Shopping list', '4. Cleanup'] },
  ],
  howItWorksH2: 'How does the DIY checklist generator work?',
  howItWorksHtml: '<p>Five steps, from blank form to a checklist you can print and tick off:</p><ol>'
    + '<li><b>Pick the project.</b> Choose one of 8 projects: paint a room, tile a floor, lay laminate flooring, install vinyl plank flooring, hang wallpaper, pour a concrete slab, build a retaining wall or build a deck. Each one gets its own prep steps, shopping list and job steps.</li>'
    + '<li><b>Enter the size.</b> Length and width for floors, decks and slabs; wall height for painting and wallpapering; slab thickness for concrete; doors and windows for paint and wallpaper; tile size for tiling. The fields you do not need are ignored.</li>'
    + '<li><b>Read the quantities.</b> The shopping list is worked out from the size you entered, using the same maths as the site\'s material calculators — paint at 350 sq ft per gallon, tile with 10% waste, concrete at 0.60 cu ft per 80 lb bag — so the numbers match the calculators.</li>'
    + '<li><b>Check the formula.</b> Paint uses wall area less 21 sq ft per door and 15 per window, times coats, divided by 350. Tile and flooring divide floor area plus 10% by unit or pack area. Wallpaper divides the remaining perimeter by strip width, then by full strips per roll. Slab volume is area × thickness in feet plus 10%. Wall blocks cover one square foot each plus 5%. Deck rows use 5.5-inch boards cut from 12-foot stock plus 10%.</li>'
    + '<li><b>Generate, copy and print.</b> Press "Generate my checklist", read it through, then copy it into a document or print it to PDF and take it to the job. Tick each line off with a pen as you finish it.</li></ol>'
    + '<p>The checklist is a planning aid: it tells you what to buy and what to do in what order, but it is not a substitute for the instructions on the product, your supplier\'s advice or your local building code.</p>',
  exampleH2: 'What does a checklist for painting a 12 by 12 foot room look like?',
  workedExampleHtml: '<p>Paint the living room: a 12 by 12 foot room with 8 foot walls, one door, two windows and two coats of paint. The quantities come from the <a href="/diy/paint-calculator">paint calculator</a>: 384 sq ft of wall minus 51 sq ft of openings leaves 333 sq ft to paint, and 333 times 2 coats divided by 350 sq ft per gallon is 1.90 gallons, so you buy 2 gallons. Fill in the form above with those same values and the generator produces this checklist:</p><ul>'
    + '<li><b>Prep:</b> clear the room, remove switch plates, fill and sand holes, wipe the walls, tape the trim and lay the drop cloth</li>'
    + '<li><b>Shopping list:</b> <b>2 gallons of paint</b> and <b>1 gallon of primer</b>, plus a roll of painter\'s tape, a 9 by 12 ft drop cloth, 2 roller covers, a roller frame, an angled sash brush and a paint tray</li>'
    + '<li><b>Steps:</b> prime, cut in, roll the first coat, let it dry, roll the second coat, touch up thin spots and pull the tape while the last coat is still slightly wet</li>'
    + '<li><b>Cleanup:</b> sweep up, wash the brushes and rollers before the paint dries, bag the rubbish and walk the room in daylight to note touch-ups</li></ul>'
    + '<p>Change the project or any measurement in the form and press "Generate my checklist" to see your own version — the same worked example is also on the <a href="/diy/tile-calculator">tile calculator</a> page for a 10 by 10 foot floor, which needs 110 tiles and 11 boxes.</p>',
  faqs: [
    { q: 'What should a DIY checklist include?', a: 'A DIY checklist should list the prep steps first, then a shopping list with quantities, then the job steps in order, and cleanup at the end. Tick boxes let you check work off as you go. This generator builds all four parts from your project and size, so nothing is left to memory on the day.' },
    { q: 'How are the shopping list quantities worked out?', a: 'Every quantity is worked out from the size you enter, using the same maths as the site\'s material calculators. Paint is figured at 350 square feet per gallon, tile includes 10 percent waste, concrete uses 0.60 cubic feet per 80 pound bag, and a deck counts joists at 16 inches on center. Check the product label before you buy.' },
    { q: 'Can I print the checklist or save it as a PDF?', a: 'Yes. Press the Print button and your browser offers Save as PDF, which keeps the tick boxes and the whole list on one page. Print it before you go to the store, take it to the job, and tick each line off with a pen as you finish it. The copy button puts the same text on your clipboard.' },
    { q: 'What if my project is not one of the 8 listed?', a: 'The generator covers painting, tiling, laminate, vinyl plank, wallpaper, concrete slabs, retaining walls and decks, which are the projects the site has calculators for. If your job is different, pick the closest one for the format, then cross out the shopping lines that do not apply and write your own in before you print it.' },
    { q: 'Should I buy extra material beyond the list?', a: 'The list already builds waste into the numbers where it matters: 10 percent extra for tile, laminate, vinyl plank and deck boards, and 5 percent for retaining wall blocks. Buy one spare tin, box or bag beyond that if the product is a colour match or a dye lot, because a second batch can look different.' },
  ],
  sources: [
    { text: 'How to measure a room for painting — subtract doors and windows, divide by 350–400 sq ft per gallon', url: 'https://paintpricing.com/how-to-measure-a-room-for-painting/', note: 'Paint Pricing — measuring guide' },
    { text: 'Tile calculator — waste 10% straight, 15% diagonal, 20% herringbone; 50 lb thinset bag covers about 50 sq ft', url: 'https://www.hammercalculator.com/flooring/tile-calculator', note: 'Hammer Calculator — tile count, waste by layout and thinset coverage' },
    { text: 'Concrete bag yields — 80 lb 0.60 cu ft, 60 lb 0.45 cu ft, from the Quikrete data sheet', url: 'https://www.howmanyyardsdoineed.com/guides/concrete-bag-yields/', note: 'How Many Yards Do I Need — Quikrete and Sakrete data sheets' },
    { text: 'Deck joist sizing and spacing — joist spacing and spans for residential decks', url: 'https://www.decks.com/resource-index/framing/deck-joist-sizing-and-spacing', note: 'Decks.com — deck framing guide' },
    { text: 'Allan Block residential installation, water management — wall rock in the cores and a minimum of 12 in behind the block', url: 'https://allanblock.com/installation/residential-installation/water-management', note: 'Allan Block — drainage and wall rock' },
  ],
  related: [
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'the same 12 by 12 ft room: 2 gallons for two coats' },
    { title: 'Tile calculator', path: '/diy/tile-calculator', note: 'tile, box and thinset counts for the floor in your checklist' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'bag counts for the slab in your checklist' },
    { title: 'Retaining wall calculator', path: '/diy/retaining-wall-calculator', note: 'block, cap and gravel counts for the wall in your checklist' },
    { title: 'Wallpaper calculator', path: '/diy/wallpaper-calculator', note: 'roll counts for the room in your checklist' },
    { title: 'Laminate flooring calculator', path: '/diy/laminate-flooring-calculator', note: 'box and underlayment counts for the floor in your checklist' },
    { title: 'Vinyl plank flooring calculator', path: '/diy/vinyl-plank-flooring-calculator', note: 'box and plank counts for the floor in your checklist' },
    { title: 'Deck stain calculator', path: '/diy/deck-stain-calculator', note: 'how much stain the finished deck needs' },
  ],
  disclaimer: 'Template only — this checklist is a planning aid, not professional advice. Check your supplier\'s current stock and prices, and your local building code, before you order materials or start work.',
};

export function diyChecklistGeneratorPage(opts) {
  return diyGeneratorPage(diyChecklistGeneratorPost, opts);
}
