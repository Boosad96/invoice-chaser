// Post 1 — Fence Calculator. Live 2026-11-14.
// Maths (hand-verified, see tests below and scripts/diy-verify.js):
//  sections = ceil(length / spacing); a partial section still needs posts.
//  posts    = sections + 1 + gates (one extra post per gate opening).
//  pickets  = ceil(length in inches / 5.625): a 1x6 picket is 5.5 in wide
//             with a 1/8 in gap. Butted tight (no gap) it would be 219.
//  rails    = sections x 2 (4/6 ft fence) or x 3 (8 ft fence). Wood only.
//  concrete = 2 x 50 lb bags per post for a 4/6 ft fence, 3 per post for
//             8 ft. That is the makers' own figure, NOT the folk "one bag
//             per post" rule: a standard 10 in x 24 in hole holds ~0.9 cu ft
//             and a 50 lb bag of fast-setting mix makes 0.375 cu ft, so one
//             bag leaves the hole half empty. Sources: Quikrete/Sakrete data
//             sheets via Yard & Board; PonderLoop bag yields.
//             The playbook page audit's "15 bags" for the 100 ft check case
//             used the folk rule and is wrong — this post uses 30 bags and
//             says so on the page. Posts/pickets/rails still match the audit
//             exactly (15 / 214 / 26).
//  cost     = rough Nov 2026 US typical prices: post $12, rail $5, picket
//             $3.50, 50 lb bag $6, vinyl panel $95, vinyl post $30,
//             chain-link post $14, top rail + fabric $25 per section.
//             Labelled rough on the page; never presented as a quote.

import { diyToolPage } from './template.js';

export function calcFence(lengthFt, spacingFt, heightFt, style, gates) {
  // The coverage table in template.js calls the calculator with a single
  // input object; the verify script and the glue script call it
  // positionally. Accept both, like calcSlab does — without this the
  // live coverage table renders all zeros.
  if (lengthFt && typeof lengthFt === 'object') {
    var o = lengthFt;
    lengthFt = o.lengthFt;
    spacingFt = o.spacingFt;
    heightFt = o.heightFt;
    style = o.style;
    gates = o.gates;
  }
  var len = Math.max(0, Number(lengthFt) || 0);
  var spacing = spacingFt === 6 ? 6 : 8;
  var height = heightFt >= 8 ? 8 : (heightFt >= 6 ? 6 : 4);
  if (style !== 'privacy' && style !== 'picket' && style !== 'vinyl' && style !== 'chain-link') style = 'privacy';
  var g = Math.max(0, Math.floor(Number(gates) || 0));
  if (len <= 0) return { sections: 0, posts: 0, rails: 0, pickets: 0, panels: 0, topRails: 0, bags: 0, cost: 0, shopping: [] };
  var sections = Math.ceil(len / spacing);
  var posts = sections + 1 + g;
  var railsPerSection = height >= 8 ? 3 : 2;
  var rails = (style === 'privacy' || style === 'picket') ? sections * railsPerSection : 0;
  var pickets = 0, panels = 0, topRails = 0;
  if (style === 'privacy') pickets = Math.ceil(len * 12 / 5.625);
  else if (style === 'picket') pickets = Math.ceil(len * 12 / 6);
  else if (style === 'vinyl') panels = sections;
  else if (style === 'chain-link') topRails = sections;
  var bagsPerPost = height >= 8 ? 3 : 2;
  var bags = posts * bagsPerPost;
  var cost = 0;
  var shopping = [];
  if (style === 'privacy' || style === 'picket') {
    cost = posts * 12 + rails * 5 + pickets * 3.5 + bags * 6;
    shopping.push(posts + ' x 4x4x' + height + ' ft treated posts');
    shopping.push(rails + ' x 2x4x' + spacing + ' ft rails');
    shopping.push(pickets + ' x ' + height + ' ft ' + (style === 'privacy' ? 'dog-ear pickets (1x6)' : 'pickets (1x4)'));
    shopping.push(bags + ' x 50 lb bags fast-setting concrete');
  } else if (style === 'vinyl') {
    cost = posts * 30 + panels * 95 + bags * 6;
    shopping.push(posts + ' x 4x4x' + height + ' ft vinyl fence posts');
    shopping.push(panels + ' x ' + spacing + ' ft vinyl privacy panels');
    shopping.push(bags + ' x 50 lb bags fast-setting concrete');
  } else {
    cost = posts * 14 + topRails * 25 + bags * 6;
    shopping.push(posts + ' x chain-link fence posts');
    shopping.push(topRails + ' x ' + spacing + ' ft top rail lengths');
    shopping.push(len + ' ft chain-link fabric, ' + height + ' ft high');
    shopping.push(bags + ' x 50 lb bags fast-setting concrete');
  }
  return { sections: sections, posts: posts, rails: rails, pickets: pickets, panels: panels, topRails: topRails, bags: bags, cost: Math.round(cost), shopping: shopping };
}

export const fencePost = {
  slug: 'fence-calculator',
  path: '/diy/fence-calculator',
  title: 'Fence Calculator: Posts, Pickets, Rails & Concrete Bags',
  h1: 'Fence calculator: how many posts, pickets, rails and bags of concrete for your fence?',
  keyword: 'fence calculator',
  description: 'Fence calculator: work out posts, pickets, rails and concrete bags for any wood fence. Free, with a shopping list and worked example.',
  toolName: 'Fence Calculator',
  featureList: 'Fence posts, pickets, rails, post-hole concrete bags, material cost estimate, shopping list',
  crumb: 'Fence calculator',
  quickAnswer: 'A 100 ft wood privacy fence with posts every 8 ft needs 15 posts, 214 pickets, 26 rails and 30 bags of post-hole concrete. That is the full bill of materials for the most common US backyard fence — 6 ft high, with one gate. Enter your own length below and the calculator builds your shopping list.',
  intro: 'Before you drive to Home Depot or Lowe\'s, work out exactly what to buy. Fence material is sold in mixed units — posts by the piece, pickets by the board, concrete by the 50 lb bag — and buying wrong means a stalled project or a pile of spare boards in the driveway.',
  calcFn: calcFence,
  calculatorHtml: '<label>Fence length (feet)<br><input id="f-length" type="number" min="0" value="100" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Fence height<br><select id="f-height" style="width:100%;padding:10px;margin:6px 0 12px"><option value="4">4 ft</option><option value="6" selected>6 ft</option><option value="8">8 ft</option></select></label>'
    + '<label style="flex:1">Style<br><select id="f-style" style="width:100%;padding:10px;margin:6px 0 12px"><option value="privacy" selected>Wood privacy</option><option value="picket">Wood picket</option><option value="chain-link">Chain-link</option><option value="vinyl">Vinyl</option></select></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Post spacing<br><select id="f-spacing" style="width:100%;padding:10px;margin:6px 0 12px"><option value="6">6 ft</option><option value="8" selected>8 ft</option></select></label>'
    + '<label style="flex:1">Gates<br><input id="f-gates" type="number" min="0" value="1" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcFenceUI()">Calculate fence materials</button></p>'
    + '<label>Your shopping list<br><textarea id="f-list" rows="5" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copyFenceList()">Copy shopping list</button> <span id="f-copied" style="color:#0b6b5e"></span></p>',
  glueScript: 'function fnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function calcFenceUI(){'
    + 'var len=fnum("f-length",100);var res=document.getElementById("diy-results");'
    + 'if(!len||len<=0){res.innerHTML="<p>Enter a fence length in feet to calculate.</p>";document.getElementById("f-list").value="";return;}'
    + 'var r=calcFence(len,fnum("f-spacing",8),fnum("f-height",6),document.getElementById("f-style").value,fnum("f-gates",1));'
    + 'var html="<h3>Your fence materials</h3><p>Sections: <b>"+r.sections+"</b><br>Posts: <b>"+r.posts+"</b><br>";'
    + 'if(r.pickets>0){html+="Pickets: <b>"+r.pickets+"</b><br>";}'
    + 'if(r.panels>0){html+="Panels: <b>"+r.panels+"</b><br>";}'
    + 'if(r.topRails>0){html+="Top rail lengths: <b>"+r.topRails+"</b><br>";}'
    + 'if(r.rails>0){html+="Rails: <b>"+r.rails+"</b><br>";}'
    + 'html+="Post-hole concrete (50 lb bags): <b>"+r.bags+"</b><br>Rough material cost: <b>$"+r.cost.toLocaleString()+"</b> (November 2026 prices — check your store)</p>";'
    + 'res.innerHTML=html;'
    + 'document.getElementById("f-list").value=r.shopping.join("\\n");document.getElementById("f-copied").textContent="";}'
    + 'function copyFenceList(){var el=document.getElementById("f-list");el.select();try{navigator.clipboard.writeText(el.value);}catch(e){document.execCommand("copy");}document.getElementById("f-copied").textContent="Shopping list copied.";}'
    + 'calcFenceUI();',
  formulaH2: 'How do you calculate fence materials?',
  formulaHtml: '<p>Five pieces of arithmetic, all from the size of your fence:</p><ul>'
    + '<li><b>Sections.</b> Divide the length by the post spacing and round up — a partial section still needs its posts. 100 ft ÷ 8 ft = 12.5, so 13 sections.</li>'
    + '<li><b>Posts.</b> One post at each end of every section, plus one more for each gate. 13 sections + 1 end post + 1 gate post = 15 posts.</li>'
    + '<li><b>Pickets.</b> A standard 1×6 picket is 5.5 inches wide, with a ⅛ inch gap — 5.625 inches per picket. Length in inches ÷ 5.625, rounded up. 1,200 ÷ 5.625 = 213.3, so 214 pickets. Butted tight with no gap, the same fence takes 219.</li>'
    + '<li><b>Rails.</b> Two rails per section for a 4 or 6 ft fence, three for an 8 ft fence. 13 × 2 = 26 rails.</li>'
    + '<li><b>Concrete.</b> Two 50 lb bags of fast-setting concrete per post for a 6 ft fence — a 10 inch hole, 2 ft deep, per the makers\' data sheets; three per post for an 8 ft fence. 15 × 2 = 30 bags. One bag per post is a common saying, but the hole holds about 0.9 cu ft and one bag makes 0.375 cu ft.</li></ul>'
    + '<p>Assumptions: posts every 6 or 8 ft, 4×4 posts, flat ground. A slope, a corner, or a second gate changes the count — measure each run separately and add the runs together.</p>',
  exampleH2: 'How much material does a 100 ft wood privacy fence need?',
  workedExampleHtml: '<p>A 100 ft wood privacy fence, 6 ft high, posts every 8 ft, one 4 ft gate:</p><ul>'
    + '<li>Sections: 100 ÷ 8 = 12.5 → 13</li>'
    + '<li>Posts: 13 + 1 + 1 gate = <b>15</b></li>'
    + '<li>Pickets: 1,200 in ÷ 5.625 in = 213.3 → <b>214</b></li>'
    + '<li>Rails: 13 × 2 = <b>26</b></li>'
    + '<li>Concrete: 15 posts × 2 bags = <b>30 bags</b> of 50 lb fast-setting mix</li>'
    + '<li>Rough material cost: 15 posts × $12 + 26 rails × $5 + 214 pickets × $3.50 + 30 bags × $6 = <b>$1,239</b></li></ul>'
    + '<p>Buy two or three spare pickets — they split, and a gate opening leaves a few over. Return what you don\'t use.</p>',
  coverageH2: 'How many posts and pickets for common fence lengths?',
  coverageColumns: [
    { key: 'label', head: 'Fence length' },
    { key: 'posts', head: 'Posts' },
    { key: 'pickets', head: 'Pickets' },
    { key: 'rails', head: 'Rails' },
    { key: 'bags', head: 'Concrete bags (50 lb)' },
  ],
  coverageRows: [
    { label: '25 ft', input: { lengthFt: 25, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 1 } },
    { label: '50 ft', input: { lengthFt: 50, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 1 } },
    { label: '100 ft', input: { lengthFt: 100, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 1 } },
    { label: '150 ft', input: { lengthFt: 150, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 1 } },
    { label: '200 ft', input: { lengthFt: 200, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 1 } },
  ],
  coverageNote: 'All rows: 6 ft wood privacy fence, posts every 8 ft, one gate, two 50 lb bags of concrete per post. Change any of those in the calculator above for your exact fence.',
  costH2: 'What does a wood privacy fence cost in materials?',
  costHtml: '<p>Roughly <b>$1,239</b> in materials for the 100 ft example above, at typical November 2026 US prices: 15 posts at $12, 26 rails at $5, 214 pickets at $3.50, 30 bags of concrete at $6. Prices vary by store and region — check your supplier\'s current price before ordering.</p>'
    + '<p>That figure covers materials only. It does not include screws, post caps, stain or paint, tool hire, delivery, or labour — and it does not include a permit, which many towns require for a fence over 6 ft or on a property line.</p>',
  faqs: [
    { q: 'How many fence posts do I need for 100 feet?', a: 'Fifteen posts for a 100 ft wood fence with posts every 8 ft and one gate: 13 sections, plus one end post, plus one extra gate post. The rule is simple — divide the length by the spacing, round up, add one post, then add one more per gate. Shorter spacing or extra gates both add posts.' },
    { q: 'How many bags of concrete do I need per fence post?', a: 'Plan on two 50 lb bags of fast-setting concrete per post for a standard 6 ft fence — that is what the makers\' data sheets work out to for a 4×4 post in a 10 in hole, 2 ft deep. The hole holds about 0.9 cu ft and one bag makes 0.375 cu ft.' },
    { q: 'How deep should fence posts be?', a: 'Dig the hole one-third as deep as the fence is tall, with a 2 ft minimum — a 6 ft fence needs a 2 ft hole and an 8 ft fence needs about 2 ft 8 in. In cold states, dig below the local frost line. Always call 811 before digging to mark buried lines.' },
    { q: 'How many pickets do I need for a 100 ft privacy fence?', a: '214 pickets for a 100 ft privacy fence. Standard dog-ear pickets are 5.5 inches wide with a small gap, so each picket covers 5.625 inches — 1,200 inches divided by 5.625, rounded up. Buy a few spares: pickets split, and a gate opening leaves a few over. Count the gate as part of the run.' },
    { q: 'Do I need a permit to build a fence?', a: 'Often yes, and it depends on your town, not the federal government. Most US towns require a permit for fences over 6 ft tall, for fences on a property line, or in a front yard. Check your town\'s building department and any HOA rules before buying materials, and confirm the exact boundary first.' },
  ],
  sources: [
    { text: 'Nominal vs actual lumber sizes — a 1×6 board is 5.5 in wide', url: 'https://blog.advantagelumber.com/2023/12/13/whats-the-difference-between-nominal-and-actual-dimensions/?page_number_0=3', note: 'Advantage Lumber' },
    { text: 'How many bags of concrete per fence post — Quikrete and Sakrete data sheets', url: 'https://www.yardandboard.com/guides/how-many-concrete-bags-per-fence-post/', note: 'Yard & Board — about two 50 lb bags per standard post' },
    { text: 'Fence post concrete calculator — bag yields by size', url: 'https://www.ponderloop.com/calculators/fence-post-concrete/', note: 'PonderLoop — 50 lb bag 0.375 cu ft, 80 lb bag 0.6 cu ft' },
    { text: 'How much concrete for a fence post — hole depth and bag counts', url: 'https://www.howmanyyardsdoineed.com/guides/how-much-concrete-for-fence-posts/', note: 'hole depth one-third of post height' },
  ],
  related: [
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'fence posts need concrete too — two 50 lb bags per post' },
    { title: 'DIY material calculators', path: '/diy/', note: 'the full list of live calculators' },
  ],
  // Hand-computed expectations. The verify script runs each input through
  // calcFence and fails the deploy if any listed value differs.
  tests: [
    { name: 'known check — 100 ft, 8 ft spacing, 6 ft privacy, 1 gate', input: { lengthFt: 100, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 1 }, expected: { sections: 13, posts: 15, rails: 26, pickets: 214, panels: 0, topRails: 0, bags: 30, cost: 1239 } },
    { name: '50 ft, no gate', input: { lengthFt: 50, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 0 }, expected: { sections: 7, posts: 8, rails: 14, pickets: 107, bags: 16 } },
    { name: '25 ft picket style, 6 ft spacing, 4 ft high', input: { lengthFt: 25, spacingFt: 6, heightFt: 4, style: 'picket', gates: 0 }, expected: { sections: 5, posts: 6, rails: 10, pickets: 50, bags: 12 } },
    { name: '100 ft, 8 ft high, 2 gates', input: { lengthFt: 100, spacingFt: 8, heightFt: 8, style: 'privacy', gates: 2 }, expected: { sections: 13, posts: 16, rails: 39, pickets: 214, bags: 48 } },
    { name: 'vinyl 100 ft', input: { lengthFt: 100, spacingFt: 8, heightFt: 6, style: 'vinyl', gates: 0 }, expected: { sections: 13, posts: 14, rails: 0, panels: 13, bags: 28 } },
    { name: 'chain-link 100 ft', input: { lengthFt: 100, spacingFt: 8, heightFt: 6, style: 'chain-link', gates: 0 }, expected: { sections: 13, posts: 14, rails: 0, topRails: 13, bags: 28 } },
    { name: 'zero length', input: { lengthFt: 0, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 0 }, expected: { sections: 0, posts: 0, rails: 0, pickets: 0, bags: 0, cost: 0 } },
    { name: 'coverage row 25 ft', input: { lengthFt: 25, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 1 }, expected: { posts: 6, pickets: 54, rails: 8, bags: 12 } },
    { name: 'coverage row 50 ft', input: { lengthFt: 50, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 1 }, expected: { posts: 9, pickets: 107, rails: 14, bags: 18 } },
    { name: 'coverage row 100 ft', input: { lengthFt: 100, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 1 }, expected: { posts: 15, pickets: 214, rails: 26, bags: 30 } },
    { name: 'coverage row 150 ft', input: { lengthFt: 150, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 1 }, expected: { posts: 21, pickets: 320, rails: 38, bags: 42 } },
    { name: 'coverage row 200 ft', input: { lengthFt: 200, spacingFt: 8, heightFt: 6, style: 'privacy', gates: 1 }, expected: { posts: 27, pickets: 427, rails: 50, bags: 54 } },
  ],
};

export function fenceCalculatorPage(opts) {
  return diyToolPage(fencePost, opts);
}
