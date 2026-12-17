// DIY Project Cost Guides — hub page pricing 7 common projects.
// Materials and labour ranges are national 2026 figures read from live
// cost guides (This Old House, NerdWallet, HomeAdvisor/Angi data via
// published guides, HomeGuide, CalcTheBuild). Labour varies by region,
// and the page says so. Worked examples are arithmetic on the published
// ranges, not new figures. Angi's own pages returned HTTP 403 to curl
// on 2026-11-17, so no Angi URL is cited as a source; Angi figures
// below were read from live Angi guide text returned by web search.
//
// Guide def (guide === true + sections array) rendered through
// src/diy/guide-template.js and checked by verifyGuide in
// scripts/diy-verify.js. Sources below were curl-verified HTTP 200 on
// 2026-11-17 before being cited.

import { diyGuidePage } from './guide-template.js';

export const diyProjectCostGuidesPost = {
  slug: 'diy-project-cost-guides',
  path: '/diy/diy-project-cost-guides',
  guide: true,
  title: 'DIY Project Cost Guides: 7 Projects Priced',
  h1: 'How much does a DIY project cost? 7 project guides',
  keyword: 'DIY project cost',
  description: 'DIY project costs in 2026: materials and labour ranges for painting, tiling, flooring, decking, fencing, concrete and retaining walls, with worked examples.',
  toolName: 'DIY Project Cost Guides',
  featureList: 'materials and labour ranges for 7 DIY projects, a worked example for each project, links to the matching free calculators, regional labour note',
  crumb: 'DIY project cost guides',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'A DIY project costs from about 100 dollars in paint and supplies for one room to more than 9000 dollars for a 300 square foot deck built by a pro. Materials usually run 1 to 20 dollars per square foot and labour runs 2 to 35 dollars per square foot, depending on the trade and where you live. This hub prices 7 common projects with materials, labour and a worked example for each one.',
  intro: 'A DIY project can cost as little as 100 dollars for paint and supplies to refresh one room, or more than 9000 dollars for a professionally built 300 square foot deck. The gap is mostly labour: materials for the 7 projects in this hub run 1 to 20 dollars per square foot, while professional labour runs 2 to 35 dollars per square foot, and both vary by region, so always get local quotes. Each section below gives the materials range, the labour range and a worked example for one project, plus a free calculator to price your exact measurements.',
  sections: [
    {
      h2: 'How much does it cost to paint a room?',
      html: '<p>Painting is the cheapest project in this hub. Angi puts professional interior painting at 2 to 6 dollars per square foot, with one room averaging about 1100 dollars, while DIY materials for a room run about 100 dollars. Paint itself costs 15 to 40 dollars per gallon, and labour is the biggest part of a professional job: Angi puts it at 75 to 95 percent of the bill, with painters charging 20 to 50 dollars per hour. Worked example: a 12 by 12 bedroom costs 300 to 950 dollars with a pro, or about 100 dollars in materials plus two gallons of paint if you do it yourself. Use the <a href="/diy/paint-calculator">paint calculator</a> to work out how many gallons your room needs, walls minus doors and windows, times coats.</p>',
    },
    {
      h2: 'How much does it cost to tile a bathroom?',
      html: '<p>Tiling a bathroom floor costs 10 to 50 dollars per square foot installed, according to Angi, and a typical bathroom retile costs about 2000 dollars, with most people paying 450 to 8000 dollars. The split is what matters for budgeting: ceramic tile materials run 2 to 30 dollars per square foot, and setting labour runs 5 to 15 dollars per square foot, before removal of the old floor or waterproofing. Worked example: a 50 square foot bathroom floor needs 100 to 1500 dollars of tile and 250 to 750 dollars of labour, for 500 to 2500 dollars installed. Use the <a href="/diy/tile-calculator">tile calculator</a> to work out tiles, boxes and thinset bags for your floor, and add 10 percent for cuts and breakage.</p>',
    },
    {
      h2: 'How much does it cost to lay laminate or vinyl plank flooring?',
      html: '<p>Laminate and vinyl plank are the two cheapest hard floors to lay. This Old House puts laminate materials at 1 to 4 dollars per square foot and professional installation at 4 to 8 dollars per square foot, or 1000 to 2400 dollars for a 200 square foot room. Vinyl plank materials run 2 to 6 dollars per square foot, with professional labour at 3 to 10 dollars per square foot, according to HomeAdvisor. Worked example: the same 200 square foot room in laminate costs 200 to 800 dollars in materials and 800 to 1600 dollars in labour, while vinyl plank costs 400 to 1200 dollars in materials and 600 to 2000 dollars in labour. Price your room with the <a href="/diy/laminate-flooring-calculator">laminate flooring calculator</a> or the <a href="/diy/vinyl-plank-flooring-calculator">vinyl plank flooring calculator</a>, and add underlayment where your planks need it.</p>',
    },
    {
      h2: 'How much does it cost to build a deck and stain it?',
      html: '<p>A deck is two budgets: building it, then keeping the wood stained. Angi puts a professionally built deck at 30 to 60 dollars per square foot, with the average project at 8246 dollars and most jobs between 4341 and 12586 dollars. Wood decking materials run 3 to 20 dollars per square foot and labour runs 15 to 35 dollars per square foot. Staining is far cheaper: Angi puts it at 2 to 4 dollars per square foot, averaging 850 dollars, with stain at 20 to 120 dollars per gallon and staining labour at 1 to 2.50 dollars per square foot. Worked example: a 300 square foot deck costs 9000 to 18000 dollars built, and staining a 350 square foot deck costs 700 to 1400 dollars, including 350 to 875 dollars of labour. Work out the stain with the <a href="/diy/deck-stain-calculator">deck stain calculator</a> and the boards with the <a href="/diy/lumber-calculator">lumber calculator</a>.</p>',
    },
    {
      h2: 'How much does it cost to install a fence?',
      html: '<p>A wood fence is priced by the linear foot, so the length of your run sets the budget. Installed wood fencing runs 15 to 35 dollars per linear foot for pine or cedar, with the average wood fence project near 3300 dollars and most jobs between 1900 and 5000 dollars. Materials run 5 to 15 dollars per linear foot, with pine at 3 to 10 dollars and cedar at 5 to 15 dollars, while labour runs 10 to 20 dollars per linear foot, or about half the project. Worked example: a 150 foot wood privacy fence needs 750 to 2250 dollars of materials and 1500 to 3000 dollars of labour, for 2250 to 5250 dollars in total, before gates or a permit. Use the <a href="/diy/fence-calculator">fence calculator</a> to work out posts, rails and pickets for your run.</p>',
    },
    {
      h2: 'How much does it cost to pour a concrete slab?',
      html: '<p>A concrete slab costs 4 to 8 dollars per square foot installed, according to Angi, with the average project at 5400 dollars and most jobs between 3600 and 7200 dollars. Ready-mix concrete runs 125 to 195 dollars per cubic yard delivered, which works out to about 1.50 to 2.40 dollars per square foot of materials for a 4 inch slab, and labour to form, pour and finish runs 2 to 3 dollars per square foot. Worked example: a 10 by 20 foot patio slab, 200 square feet at 4 inches thick, needs about 2 and a half cubic yards of concrete, so materials run 310 to 490 dollars and labour 400 to 600 dollars, for 800 to 1600 dollars installed. Use the <a href="/diy/concrete-slab-calculator">concrete slab calculator</a> to work out cubic yards, bags and the cost for your slab.</p>',
    },
    {
      h2: 'How much does it cost to build a retaining wall?',
      html: '<p>A retaining wall is priced by the square foot of wall face, and height is the biggest cost driver. Angi puts professional installation at 15 to 50 dollars per square foot, with the average project at about 6082 dollars and most jobs between 3191 and 9202 dollars. Materials run 5 to 20 dollars per square foot and labour runs 10 to 30 dollars per square foot, with interlocking block walls at 15 to 35 dollars per square foot installed. Worked example: a 30 foot long, 3 foot high wall has 90 square feet of face, so materials run 450 to 1800 dollars and labour 900 to 2700 dollars, for 1350 to 4500 dollars installed. Walls over 4 feet high usually need a permit and an engineered design, so budget for those too. Use the <a href="/diy/retaining-wall-calculator">retaining wall calculator</a> to work out blocks, caps and gravel backfill for your wall.</p>',
    },
  ],
  faqH2: 'What do people ask about DIY project costs?',
  faqs: [
    { q: 'Which DIY project is cheapest to start?', a: 'Painting one room is the cheapest project in this hub. Angi puts DIY painting materials at about 100 dollars for a room, and a gallon of paint costs 15 to 40 dollars, so a 12 by 12 bedroom needs little more than paint, rollers and tape. Start there before tackling flooring or fencing.' },
    { q: 'Should I hire a professional or do the work myself?', a: 'Do it yourself when the job is low risk and the saving is mostly labour, like painting a room or laying click-lock laminate flooring. Hire a professional for concrete slabs, retaining walls over 3 feet high and any work that needs a permit, because mistakes there cost far more to fix than the labour you saved.' },
    { q: 'Why do quotes for the same project vary so much?', a: 'Quotes vary because labour rates differ by region, and the same job can use budget or premium materials. A laminate floor can cost 1 dollar per square foot for thin planks or 4 dollars for thick waterproof ones, while a fence on a slope needs more labour than one on flat ground.' },
    { q: 'How accurate are these DIY cost ranges?', a: 'These ranges come from published 2026 cost guides and are national averages, so treat them as a planning budget rather than a quote. Your price moves with local labour rates, material choices and the condition of your site. Measure your project with the linked calculator, then get at least two local quotes before ordering materials.' },
    { q: 'What should I budget on top of materials and labour?', a: 'Budget for permits, old material removal, delivery and tool hire, which none of the per square foot ranges in this hub include. A fence permit can cost 40 to 150 dollars, and a retaining wall over 4 feet high usually needs an engineer. Add 10 percent for waste and breakage on tile, flooring and blocks before you order.' },
  ],
  sources: [
    { text: 'This Old House — Laminate flooring installation cost', url: 'https://www.thisoldhouse.com/flooring/laminate-flooring-installation-cost', note: 'This Old House — laminate materials 1 to 4 dollars and labour 4 to 8 dollars per square foot (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'NerdWallet — The cost to build a deck in 2026', url: 'https://www.nerdwallet.com/home-ownership/home-improvement/learn/cost-to-build-deck', note: 'NerdWallet, from Angi data — deck 30 to 60 dollars per square foot, labour 15 to 35 dollars (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'Homeowner Cost Guide — Interior painting cost 2026', url: 'https://www.homeownercostguide.com/interior-painting-cost/', note: 'Homeowner Cost Guide, from Angi — room 300 to 950 dollars, DIY materials about 100 dollars (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'House AI — Bathroom tile installation cost in 2026', url: 'https://www.houseaiapp.com/answers/how-much-does-bathroom-tile-installation-cost', note: 'House AI, from Angi and HomeAdvisor — tile installed 10 to 50 dollars per square foot (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'CalcTheBuild — Concrete slab cost per square foot (2026)', url: 'https://calcthebuild.com/guides/concrete-slab-cost', note: 'CalcTheBuild, from Angi — slab 4 to 8 dollars per square foot, ready-mix 125 to 195 dollars per cubic yard (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'WhatHomeCosts — Wood fence installation cost (2026)', url: 'https://whathomecosts.com/wood-fence-installation-cost/', note: 'WhatHomeCosts, from Angi — wood fence materials 5 to 15 dollars and labour 10 to 20 dollars per linear foot (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'ConstructlyTools — Retaining wall cost calculator', url: 'https://constructlytools.com/cost-estimators/retaining-wall-cost-calculator/', note: 'ConstructlyTools, from HomeGuide and Angi — wall materials 5 to 20 dollars and labour 10 to 30 dollars per square foot (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'CostToRenovate — Vinyl plank flooring installation cost in 2026', url: 'https://www.costtorenovate.com/projects/flooring/vinyl-plank-flooring/', note: 'CostToRenovate — vinyl plank 4 to 12 dollars per square foot installed (curl-verified HTTP 200, 2026-11-17)' },
  ],
  related: [
    { title: 'Paint calculator', path: '/diy/paint-calculator', note: 'gallons for a room, minus doors and windows' },
    { title: 'Tile calculator', path: '/diy/tile-calculator', note: 'tiles, boxes and thinset bags for any floor' },
    { title: 'Laminate flooring calculator', path: '/diy/laminate-flooring-calculator', note: 'boxes, planks and underlayment for any floor' },
    { title: 'Vinyl plank flooring calculator', path: '/diy/vinyl-plank-flooring-calculator', note: 'boxes, planks and underlayment rolls for any floor, with waste included' },
    { title: 'Deck stain calculator', path: '/diy/deck-stain-calculator', note: 'gallons of stain for a deck, by coats' },
    { title: 'Lumber calculator', path: '/diy/lumber-calculator', note: 'board feet and pieces for deck framing and boards' },
    { title: 'Fence calculator', path: '/diy/fence-calculator', note: 'posts, rails and pickets for any fence run' },
    { title: 'Concrete slab calculator', path: '/diy/concrete-slab-calculator', note: 'cubic yards and bags for any slab' },
    { title: 'Retaining wall calculator', path: '/diy/retaining-wall-calculator', note: 'blocks, caps and gravel backfill for a segmental-block wall' },
  ],
  disclaimer: 'Guide only — not a quote. Costs are 2026 national ranges from published cost guides, and labour and material prices vary by region, so get local written quotes before ordering. Check your supplier\u2019s current price and local code before starting work.',
};

export function diyProjectCostGuidesPage(opts) {
  return diyGuidePage(diyProjectCostGuidesPost, opts);
}
