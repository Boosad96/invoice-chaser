// Shared DIY guide page template — SEO, GEO and AEO built in, same shell
// as the generator template (src/diy/generator-template.js), but for a
// content guide: prose sections instead of a form→output tool. No
// coverage table, no maths tests, no execution proof — the gate
// (scripts/diy-verify.js, guide path) checks SEO/GEO/AEO, the glue path,
// and that every section carries real prose.
//
// A guide def is a plain object (see src/diy/how-to-chase-a-late-payment.js):
//   slug, path, title (<=70 chars), h1 (contains keyword), keyword,
//   description (100-160 chars), toolName, featureList, crumb,
//   lastUpdated, quickAnswer (2-3 sentences, <=80 words, contains a
//   number, NO decimal points — the verify sentence counter splits on "."),
//   intro (first paragraph, answers the title question with a number),
//   sections ([{ h2, html }] — every h2 question-formatted, every section
//   >= 40 words of prose; html is trusted markup written by the author),
//   faqs (3-5, 40-60 words each), sources (>=2 real http links),
//   related (>=3), disclaimer (plain text, rendered under the guide).
//
// A def with `guide === true` and a `sections` array routes to verifyGuide
// in scripts/diy-verify.js. Calculators and generators are unaffected.

import { layout } from '../pages.js';
import { faqHtml, moreCalculatorsBlock } from './template.js';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function diyGuidePage(def, opts) {
  const embed = !!(opts && opts.embed);
  const embedBox = embed ? '' : '<section><h3>Embed this guide on your site</h3>'
    + '<p>Copy the code below and paste it into any page to embed this guide.</p>'
    + '<textarea aria-label="Embed code" readonly rows="3" style="font-family:monospace;font-size:13px">' + esc('<iframe src="https://paychaserhq.com' + def.path + '?embed=1" width="100%" height="800" style="border:0" title="' + def.toolName + '"></iframe>') + '</textarea></section>';
  // H-F: a guide is an Article, not a WebApplication (no dates — none are
  // verified per page).
  const articleJsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: def.h1,
    description: def.description,
    author: { '@type': 'Organization', name: 'PayChaser', url: 'https://paychaserhq.com/' },
    publisher: { '@type': 'Organization', name: 'PayChaser', url: 'https://paychaserhq.com/' },
    mainEntityOfPage: 'https://paychaserhq.com' + def.path,
    image: 'https://paychaserhq.com/share' + def.path + '.png',
  });
  const sources = def.sources.map((s) =>
    '<li><a href="' + esc(s.url) + '">' + esc(s.text) + '</a>' + (s.note ? ' — ' + esc(s.note) : '') + '</li>').join('');
  const related = def.related.map((r) =>
    '<li><a href="' + esc(r.path) + '">' + esc(r.title) + '</a>' + (r.note ? ' — ' + esc(r.note) : '') + '</li>').join('');
  const sections = def.sections.map((s) =>
    '<section><h2>' + esc(s.h2) + '</h2>' + s.html + '</section>').join('');
  const body = '<section class="hero"><p class="eyebrow">Free guide</p><h1>' + esc(def.h1) + '</h1>'
    + '<div class="note"><b>Quick answer:</b> ' + esc(def.quickAnswer) + '</div>'
    + '<p style="font-size:19px">' + esc(def.intro) + '</p></section>'
    + '<section><div class="card" style="background:#f0f7ff;border:1px solid #bcd8f5">'
    + '<p style="font-size:19px;margin-top:0"><strong>Waiting for payment?</strong> Track three invoices for free and preview reminders for days 7, 14 and 30. Automatic delivery is paused.</p>'
    + '<p style="margin-bottom:0"><a href="/how-it-works">Explore Invoice Chaser</a></p>'
    + '</div></section>'
    + sections
    + embedBox
    + '<p style="font-size:14px;color:#555">' + esc(def.disclaimer) + '</p>'
    + faqHtml(def)
    + '<section><h2>Where do the details come from?</h2><ul>' + sources + '</ul></section>'
    + '<section><h2>What other free tools go with this one?</h2><ul>' + related + '</ul>'
    + '<p>See all of them on the <a href="/diy">DIY material calculators</a> page.</p></section>'
    + moreCalculatorsBlock(def.path);
  return layout(def.title, body, def.path, {
    description: def.description,
    jsonld: articleJsonld,
    breadcrumbs: [['DIY calculators', '/diy'], [def.crumb, def.path]],
    embed,
  });
}
