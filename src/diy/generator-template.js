// Shared DIY document-generator page template — SEO, GEO and AEO built in,
// same shell as the calculator template (src/diy/template.js), but for
// form→output generators: a pure generator function turns form inputs into
// a finished document, instead of a calculator turning measurements into
// numbers. No coverage table, no cost section, no maths tests — the gate
// (scripts/diy-verify.js, generator path) checks SEO/GEO/AEO, the glue
// path, and executes the rendered page script in node with stubbed DOM.
//
// A generator def is a plain object (see src/diy/freelance-contract-generator.js):
//   slug, path, title (<=70 chars), h1 (contains keyword), keyword,
//   description (100-160 chars), toolName, featureList, crumb,
//   lastUpdated, quickAnswer (2-3 sentences, <=80 words, contains a
//   number, NO decimal points — the verify sentence counter splits on "."),
//   intro (first paragraph, answers the title question with a number),
//   generatorHtml (the form + buttons + output area),
//   generatorFn (pure function: inputs object -> document string),
//   glueScript (UI handler that reads the form, calls generatorFn by name,
//   writes the output; must auto-run once on load so the worked example
//   shows immediately),
//   glueFnName (the UI handler name, e.g. 'generateContractUI'),
//   outputElementId (the element the handler writes the document into),
//   generatorTests ([{ name, inputs: { elementId: value },
//   expect: [substrings that must appear in the output] }]),
//   howItWorksH2, howItWorksHtml, exampleH2, workedExampleHtml,
//   faqs (3-5, 40-60 words each), sources (>=2 real http links),
//   related (>=3), disclaimer (plain text, rendered under the tool).
//
// Rules for the page script (the verify execution harness stubs only a
// narrow DOM surface): the executed path — script load plus the glue
// handler — may use document.getElementById, element .value/.innerHTML/
// .textContent/.select(), window.print and navigator.clipboard, all
// guarded with try/catch where the browser API can throw. Do NOT use
// URLSearchParams prefill, fetch, timers, or querySelectorAll in the
// generate path. Copy/print handlers may use them, guarded.

import { layout } from '../pages.js';
import { faqHtml, moreCalculatorsBlock } from './template.js';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function diyGeneratorPage(def, opts) {
  const embed = !!(opts && opts.embed);
  const embedBox = embed ? '' : '<section><h3>Embed this generator on your site</h3>'
    + '<p>Copy the code below and paste it into any page to embed this generator.</p>'
    + '<textarea aria-label="Embed code" readonly rows="3" style="font-family:monospace;font-size:13px">' + esc('<iframe src="https://paychaserhq.com' + def.path + '?embed=1" width="100%" height="800" style="border:0" title="' + def.toolName + '"></iframe>') + '</textarea></section>';
  const webAppJsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: def.toolName,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: 'https://paychaserhq.com' + def.path,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: def.description,
    featureList: def.featureList,
  });
  const sources = def.sources.map((s) =>
    '<li><a href="' + esc(s.url) + '">' + esc(s.text) + '</a>' + (s.note ? ' — ' + esc(s.note) : '') + '</li>').join('');
  const related = def.related.map((r) =>
    '<li><a href="' + esc(r.path) + '">' + esc(r.title) + '</a>' + (r.note ? ' — ' + esc(r.note) : '') + '</li>').join('');
  const body = '<section class="hero"><p class="eyebrow">Free document generator</p><h1>' + esc(def.h1) + '</h1>'
    + '<div class="note"><b>Quick answer:</b> ' + esc(def.quickAnswer) + '</div>'
    + '<p style="font-size:19px">' + esc(def.intro) + '</p></section>'
    + '<section><div class="card" style="max-width:720px">'
    + def.generatorHtml
    + '<p style="font-size:14px;color:#555">' + esc(def.disclaimer) + '</p>'
    + '</div></section>'
    + '<section><div class="card" style="background:#f0f7ff;border:1px solid #bcd8f5">'
    + '<p style="font-size:19px;margin-top:0"><strong>Waiting for payment?</strong> Track three invoices for free and preview reminders for days 7, 14 and 30. Automatic delivery is paused.</p>'
    + '<p style="margin-bottom:0"><a href="/how-it-works">Explore Invoice Chaser</a></p>'
    + '</div></section>'
    + '<section><h2>' + esc(def.howItWorksH2) + '</h2>' + def.howItWorksHtml + '</section>'
    + '<section><h2>' + esc(def.exampleH2) + '</h2>' + def.workedExampleHtml + '</section>'
    + embedBox
    + faqHtml(def)
    + '<section><h2>Where do the details come from?</h2><ul>' + sources + '</ul></section>'
    + '<section><h2>What other free tools go with this one?</h2><ul>' + related + '</ul>'
    + '<p>See all of them on the <a href="/diy">DIY material calculators</a> page.</p></section>'
    + moreCalculatorsBlock(def.path)
    + '<script>'
    + def.generatorFn.toString() + '\n'
    + def.glueScript
    + '</script>';
  return layout(def.title, body, def.path, {
    description: def.description,
    jsonld: webAppJsonld,
    breadcrumbs: [['DIY calculators', '/diy'], [def.crumb, def.path]],
    embed,
  });
}
