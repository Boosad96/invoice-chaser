// Shared DIY calculator post template — SEO, GEO and AEO built in, not bolted on.
// Every post rendered through diyToolPage() carries:
//  SEO: title tag + H1 around the long-tail keyword, meta description under
//       160 chars, question-formatted H2s, internal links to sibling DIY
//       posts, BreadcrumbList schema (via layout), sitemap entry (DIY_PATHS).
//  GEO: a "Quick answer" block at the very top (2-3 plain sentences),
//       clear definitions, original data tables with real US bag sizes,
//       sources cited where a number comes from, question phrasing that
//       matches how people actually ask.
//  AEO: FAQ section (3-5 questions, 40-60 words each) with FAQPage JSON-LD,
//       WebApplication schema for the calculator, first paragraph directly
//       answering the title question with the number.
//
// A post def is a plain object (see src/diy/fence-calculator.js). The
// calculator's pure maths function is embedded in the page with
// calcFn.toString(), so the code the reader runs is byte-identical to the
// code scripts/diy-verify.js tests in node. Never let an AI write the
// calculator maths, and never ship a post whose verify run fails.

import { layout } from '../pages.js';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Coverage table rows are COMPUTED from the post's own calculator at render
// time, so the table can never disagree with the tool. Each entry is the
// input object the calculator takes (e.g. { lengthFt, spacingFt, heightFt,
// style, gates }) plus a label for the first column.
function coverageTableHtml(def) {
  const rows = def.coverageRows.map((row) => {
    const r = def.calcFn(row.input);
    const cells = def.coverageColumns.map((col) => {
      if (col.key === 'label') return '<td>' + esc(row.label) + '</td>';
      return '<td>' + esc(String(r[col.key] == null ? '—' : r[col.key])) + '</td>';
    }).join('');
    return '<tr>' + cells + '</tr>';
  }).join('');
  const head = def.coverageColumns.map((col) => '<th>' + esc(col.head) + '</th>').join('');
  return '<table><thead><tr>' + head + '</tr></thead><tbody>' + rows + '</tbody></table>'
    + (def.coverageNote ? '<p style="font-size:14px">' + def.coverageNote + '</p>' : '');
}

export function faqHtml(def) {
  const items = def.faqs.map((f) =>
    '<h3>' + esc(f.q) + '</h3><p>' + esc(f.a) + '</p>').join('');
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: def.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  return '<section><h2>' + esc(def.faqH2 || 'What do people ask before starting this project?') + '</h2>'
    + items
    + '<script type="application/ld+json">' + JSON.stringify(jsonld) + '</script></section>';
}

// Shared "More free calculators" block — one source of truth, used by the
// calculator template and the generator template alike, so a new tool is
// added in exactly one place. Keep the link list in step with DIY_ROUTES.
// Shared "More free calculators" block — one source of truth, used by the
// calculator template and the generator template alike, so a new tool is
// added in exactly one place. Keep the link list in step with DIY_ROUTES.
// The current page is skipped (a page must not link to itself).
const MORE_CALCULATORS = [
  ['/diy/fence-calculator', 'Fence calculator'],
  ['/diy/concrete-slab-calculator', 'Concrete slab calculator'],
  ['/diy/gravel-driveway-calculator', 'Gravel driveway calculator'],
  ['/diy/tax-set-aside-calculator', 'Tax set-aside calculator'],
  ['/diy/freelance-rate-calculator', 'Freelance rate calculator'],
  ['/diy/paint-calculator', 'Paint calculator'],
  ['/diy/tile-calculator', 'Tile calculator'],
  ['/diy/freelance-platform-fee-calculator', 'Freelance platform fee calculator'],
  ['/diy/project-quote-calculator', 'Project quote calculator'],
  ['/diy/drywall-calculator', 'Drywall calculator'],
  ['/diy/laminate-flooring-calculator', 'Laminate flooring calculator'],
  ['/diy/concrete-block-calculator', 'Concrete block calculator'],
  ['/diy/deck-stain-calculator', 'Deck stain calculator'],
  ['/diy/hourly-to-salary-converter', 'Hourly-to-salary converter'],
  ['/diy/fence-stain-calculator', 'Fence stain calculator'],
  ['/diy/concrete-mix-calculator', 'Concrete mix calculator'],
  ['/diy/retainer-rate-calculator', 'Retainer rate calculator'],
  ['/diy/roofing-shingle-calculator', 'Roofing shingle calculator'],
  ['/diy/siding-calculator', 'Siding calculator'],
  ['/diy/driveway-sealer-calculator', 'Driveway sealer calculator'],
  ['/diy/insulation-calculator', 'Insulation calculator'],
  ['/diy/1099-vs-w2-calculator', '1099 vs W-2 calculator'],
  ['/diy/1099-quarterly-tax-calculator', '1099 quarterly tax calculator'],
  ['/diy/brick-calculator', 'Brick calculator'],
  ['/diy/lumber-calculator', 'Lumber calculator'],
  ['/diy/stair-calculator', 'Stair calculator'],
  ['/diy/freelance-contract-generator', 'Freelance contract generator'],
  ['/diy/receipt-maker', 'Receipt maker'],
  ['/diy/late-payment-demand-letter-generator', 'Late payment demand letter generator'],
  ['/diy/freelance-nda-generator', 'Freelance NDA generator'],
  ['/diy/asphalt-calculator', 'Asphalt calculator'],
  ['/diy/wallpaper-calculator', 'Wallpaper calculator'],
  ['/diy/freelance-proposal-generator', 'Freelance proposal generator'],
  ['/diy/vinyl-plank-flooring-calculator', 'Vinyl plank flooring calculator'],
  ['/diy/gutter-calculator', 'Gutter calculator'],
  ['/diy/freelance-scope-of-work-generator', 'Freelance scope of work generator'],
  ['/diy/carpet-calculator', 'Carpet calculator'],
  ['/diy/retaining-wall-calculator', 'Retaining wall calculator'],
  ['/diy/freelance-timesheet-calculator', 'Freelance timesheet calculator'],
  ['/diy/bulk-gravel-calculator', 'Bulk gravel calculator'],
  ['/diy/sand-calculator', 'Sand calculator'],
  ['/diy/paver-base-calculator', 'Paver base calculator'],
  ['/diy/home-office-deduction-calculator', 'Home office deduction calculator'],
  ['/diy/freelance-mileage-calculator', 'Freelance mileage calculator'],
  ['/diy/solo-401k-contribution-calculator', 'Solo 401(k) contribution calculator'],
  ['/diy/freelance-quote-generator', 'Freelance quote generator'],
  ['/diy/freelance-tax-deductions-calculator', 'Freelance tax deductions calculator'],
  ['/diy/freelance-platform-comparison-calculator', 'Freelance platform comparison calculator'],
  ['/diy/diy-checklist-generator', 'DIY checklist generator'],
  ['/diy/freelance-rate-by-profession-calculator', 'Freelance rate by profession calculator'],
  ['/diy/how-to-chase-a-late-payment', 'How to chase a late payment guide'],
  ['/diy/template-library-by-trade', 'Free invoice template library by trade'],
  ['/diy/diy-project-cost-guides', 'DIY project cost guides'],
  ['/diy/how-to-write-an-invoice', 'How to write an invoice guide'],
  ['/diy/late-fees-virginia', 'Late fees in Virginia guide'],
  ['/diy/late-fees-new-jersey', 'Late fees in New Jersey guide'],
  ['/diy/late-fees-oregon', 'Late fees in Oregon guide'],
  ['/diy/late-fees-district-of-columbia', 'Late fees in the District of Columbia guide'],
  ['/diy/late-fees-mississippi', 'Late fees in Mississippi guide'],
  ['/diy/late-fees-montana', 'Late fees in Montana guide'],
  ['/diy/late-fees-nebraska', 'Late fees in Nebraska guide'],
  ['/diy/late-fees-oklahoma', 'Late fees in Oklahoma guide'],
  ['/diy/topsoil-calculator-raised-beds', 'Topsoil calculator for raised beds'],
  ['/diy/deck-board-calculator', 'Deck board calculator'],
  ['/diy/paver-calculator', 'Paver calculator'],
  ['/diy', 'All DIY calculators'],
];
export function moreCalculatorsBlock(currentPath) {
  const links = MORE_CALCULATORS.filter(([p]) => p !== currentPath)
    .map(([p, label]) => '<a href="' + p + '">' + label + '</a>').join(' · ');
  return '<section><p><strong>More free calculators and generators:</strong> ' + links + '</p></section>';
}

export function diyToolPage(def, opts) {
  const embed = !!(opts && opts.embed);
  // "Embed this calculator" snippet box (normal mode only, hidden in embed
  // mode). Readonly textarea, no JS / no onclick handlers — the reader
  // copies it manually. Uses an <h3> so the gate's H2 question-format
  // check is unaffected; the iframe src is a URL, not an href, so the
  // internal-link count is unaffected.
  const embedBox = embed ? '' : '<section><h3>Embed this calculator on your site</h3>'
    + '<p>Copy the code below and paste it into any page to embed this calculator.</p>'
    + '<textarea aria-label="Embed code" readonly rows="3" style="font-family:monospace;font-size:13px">' + esc('<iframe src="https://paychaserhq.com' + def.path + '?embed=1" width="100%" height="800" style="border:0" title="' + def.toolName + '"></iframe>') + '</textarea></section>';
  const webAppJsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: def.toolName,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    url: 'https://paychaserhq.com' + def.path,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: def.description,
    featureList: def.featureList,
  });
  const sources = def.sources.map((s) =>
    '<li><a href="' + esc(s.url) + '">' + esc(s.text) + '</a>' + (s.note ? ' — ' + esc(s.note) : '') + '</li>').join('');
  const related = def.related.map((r) =>
    '<li><a href="' + esc(r.path === '/diy/' ? '/diy' : r.path) + '">' + esc(r.title) + '</a>' + (r.note ? ' — ' + esc(r.note) : '') + '</li>').join('');
  const body = '<section class="hero"><p class="eyebrow">Free calculator</p><h1>' + esc(def.h1) + '</h1>'
    + '<div class="note"><b>Quick answer:</b> ' + esc(def.quickAnswer) + '</div>'
    + '<p style="font-size:19px">' + esc(def.intro) + '</p></section>'
    + '<section><div class="card" style="max-width:720px">'
    + def.calculatorHtml
    + '<div id="diy-results"></div>'
    + '<p style="font-size:14px;color:#555">Estimate only — check your supplier\'s current price and local code before ordering.</p>'
    + '</div></section>'
    + '<section><div class="card" style="background:#f0f7ff;border:1px solid #bcd8f5">'
    + '<p style="font-size:19px;margin-top:0"><strong>Waiting for payment?</strong> Track three invoices for free and preview reminders for days 7, 14 and 30. Automatic delivery is paused.</p>'
    + '<p style="margin-bottom:0"><a href="/how-it-works">Explore Invoice Chaser</a></p>'
    + '</div></section>'
    + '<section><h2>' + esc(def.formulaH2) + '</h2>' + def.formulaHtml + '</section>'
    + '<section><h2>' + esc(def.exampleH2) + '</h2>' + def.workedExampleHtml + '</section>'
    + '<section><h2>' + esc(def.coverageH2) + '</h2>' + coverageTableHtml(def) + '</section>'
    + '<section><h2>' + esc(def.costH2) + '</h2>' + def.costHtml + '</section>'
    + embedBox
    + faqHtml(def)
    + '<section><h2>Where do the numbers come from?</h2><ul>' + sources + '</ul></section>'
    + '<section><h2>What other DIY calculators are there?</h2><ul>' + related + '</ul>'
    + '<p>See all of them on the <a href="/diy">DIY material calculators</a> page.</p></section>'
    + moreCalculatorsBlock(def.path)
    + '<script>'
    + def.calcFn.toString() + '\n'
    + def.glueScript
    + '</script>';
  return layout(def.title, body, def.path, {
    description: def.description,
    jsonld: webAppJsonld,
    breadcrumbs: [['DIY calculators', '/diy'], [def.crumb, def.path]],
    embed,
  });
}
