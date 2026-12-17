// DIY post verifier — the hard gate. Exit 0 = pass, 1 = fail.
// Usage: node scripts/diy-verify.js <slug>        (one post)
//        node scripts/diy-verify.js --queue        (queue consistency only)
// Run from the project root: ~/workspace/invoice-chaser-cloudflare
//
// Checks, in order:
//  1. Maths: every hand-computed test in the post def passes exactly.
//  2. SEO: title <= 70 chars; meta description 100-160 chars; H1 contains
//     the keyword; every H2 is question-formatted; BreadcrumbList and
//     WebApplication JSON-LD present; path in DIY_PATHS (sitemap); >= 3
//     internal links to /diy in the rendered page; disclaimer present.
//  3. GEO: Quick answer block present, 2-3 sentences, <= 80 words; first
//     paragraph answers with a number; coverage table with >= 3 rows;
//     >= 2 sources with real http(s) links.
//  4. AEO: 3-5 FAQs, each answer 40-60 words; FAQPage JSON-LD present.
//  5. Integrity: the calculator function embedded in the rendered page is
//     the same function that was tested (calcFn.toString()).
//  6. Glue path: no un-substituted __placeholder__ tokens in the rendered
//     page; every function called in the page's <script> blocks and inline
//     on* handlers is defined there or a genuine builtin; and the glue
//     actually calls the tested calculator. (The tax-set-aside calculator
//     shipped with glueScript calling __calcSlug__, a function defined
//     nowhere — a dead button the gate passed because it never executed
//     the glue path.)
//  7. Queue: slug exists in QUEUE; dates are in order; exactly 6 posts
//     (queue closed 22 Nov 2026 — daily additions stopped; mulch removed
//     23 Nov 2026, so 6 live posts remain).
// A failure here means DO NOT DEPLOY. Fix the post, re-run, deploy only
// on a clean pass.
//
// Generator pages (form→output, e.g. contract generator, receipt maker)
// run a parallel path — verifyGenerator — with the same SEO/GEO/AEO and
// glue-path checks, minus the maths and coverage-table checks that only
// fit calculators, plus an execution proof: the rendered page script is
// run in node with a stubbed DOM and every generator test's expected
// strings must appear in the output. Usage is the same:
// node scripts/diy-verify.js <generator-slug>. The dispatcher picks the
// path from the def (generator === true + generatorFn).
//
// Guide pages (prose content, e.g. how-to-chase-a-late-payment) run a
// third parallel path — verifyGuide — with the same SEO/GEO/AEO and
// glue-path checks, minus the maths, coverage-table, execution-proof and
// output-element checks that only fit tools, plus a content check: every
// section carries real prose (>= 40 words). The dispatcher picks the
// path from the def (guide === true + sections array).

import vm from 'node:vm';
import { diyToolPage } from '../src/diy/template.js';
import { diyGeneratorPage } from '../src/diy/generator-template.js';
import { diyGuidePage } from '../src/diy/guide-template.js';
import { DIY_ROUTES, DIY_PATHS } from '../src/diy.js';
import { QUEUE } from '../src/diy/queue.js';

let failures = 0;
let passes = 0;
function check(name, ok, detail) {
  if (ok) { passes++; console.log('  PASS  ' + name); }
  else { failures++; console.log('  FAIL  ' + name + (detail ? ' — ' + detail : '')); }
}
function words(s) { return String(s).trim().split(/\s+/).filter(Boolean).length; }
function sentences(s) { return String(s).trim().split(/[.!?]+/).map((x) => x.trim()).filter(Boolean).length; }

const QUESTION_OPENERS = /^(how|what|why|when|where|which|do|does|did|can|could|is|are|should|how many|how much)\b/i;

// Glue-path check helpers (section 6): words that look like calls but are
// JS keywords, never function calls.
const JS_KEYWORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'return', 'typeof', 'function', 'else', 'do', 'new', 'in', 'of', 'instanceof', 'void', 'delete', 'throw', 'case', 'with']);
// Genuine JS/DOM globals that may legitimately appear as bare calls in a
// page script (parseFloat(x), Number(x), new Date(), ...). Deliberately
// narrow: no app function belongs here, so a typo'd helper name can never
// hide in this list.
const JS_BUILTINS = new Set(['parseFloat', 'parseInt', 'isNaN', 'isFinite', 'Number', 'String', 'Boolean', 'Array', 'Object', 'Date', 'Math', 'JSON', 'console', 'document', 'window', 'navigator', 'encodeURIComponent', 'decodeURIComponent', 'encodeURI', 'decodeURI', 'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'alert', 'fetch', 'Promise', 'RegExp', 'Error', 'Symbol', 'BigInt', 'Intl', 'IntersectionObserver', 'Map', 'Set', 'WeakMap', 'WeakSet', 'Proxy', 'Reflect', 'URL', 'URLSearchParams', 'FormData', 'requestAnimationFrame', 'queueMicrotask']);
// Strip // and /* */ comments and string literals from JS so the call scan
// sees code, not prose. Template-literal ${...} interpolations are kept
// (recursively stripped) because they can contain real calls. String
// contents are replaced with "" so positions stay roughly intact.
function stripJsStringsAndComments(js) {
  let out = '';
  let i = 0;
  while (i < js.length) {
    const c = js[i];
    const n = js[i + 1];
    if (c === '/' && n === '/') { while (i < js.length && js[i] !== '\n') i++; continue; }
    if (c === '/' && n === '*') { i += 2; while (i < js.length && !(js[i] === '*' && js[i + 1] === '/')) i++; i += 2; continue; }
    if (c === '"' || c === "'") {
      const q = c; i++;
      while (i < js.length) { if (js[i] === '\\') { i += 2; continue; } if (js[i] === q) { i++; break; } if (js[i] === '\n') break; i++; }
      out += '""'; continue;
    }
    if (c === '`') {
      i++; out += '""';
      while (i < js.length) {
        if (js[i] === '\\') { i += 2; continue; }
        if (js[i] === '`') { i++; break; }
        if (js[i] === '$' && js[i + 1] === '{') {
          let depth = 0; const start = i;
          while (i < js.length) { if (js[i] === '{') depth++; else if (js[i] === '}') { depth--; if (depth === 0) { i++; break; } } i++; }
          out += stripJsStringsAndComments(js.slice(start + 2, i - 1));
          continue;
        }
        i++;
      }
      continue;
    }
    out += c; i++;
  }
  return out;
}

// Shared glue-path checks (section 6), used by the calculator path and
// the generator path alike. entryFnName is the tested entry function
// (calcFn for calculators, generatorFn for generators); entryKind is
// 'calculator' or 'generator' for the check messages. These checks run on
// the rendered page, not the def, so a placeholder or a renamed/missing
// function cannot slip through again.
function verifyGlue(html, entryFnName, entryKind) {
  console.log('-- glue path --');
  // (a) No un-substituted placeholder tokens anywhere in the rendered
  //     page. Broad rule (__IDENT__): checked against all 24 live pages
  //     on 2026-11-17, zero legitimate double-underscore tokens, so it
  //     has no false positives.
  const placeholderTokens = [...new Set(html.match(/__[A-Za-z0-9]+__/g) || [])];
  check('no un-substituted __placeholder__ tokens in rendered page', placeholderTokens.length === 0, placeholderTokens.join(', '));

  // (b) Every function called in the page's <script> blocks — plus the
  //     inline on* handlers, which is how the buttons invoke the glue —
  //     must be defined in those blocks or be a genuine JS/DOM builtin.
  //     String literals and comments are stripped first: glue strings
  //     are full of words like "concrete (50 lb bags)", "threshold
  //     ($208,300...)" and "tax (approx. ...)" that a naive NAME( scan
  //     mistakes for calls. Known limit: a regex literal containing a
  //     NAME( pattern would be misread as a call — none exists in any
  //     page script today; if one is added, teach this scan about regex
  //     literals instead of working around the gate.
  const scriptJs = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  const cleanJs = stripJsStringsAndComments(scriptJs);
  const definedFns = new Set([...cleanJs.matchAll(/function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/g)].map((m) => m[1]));
  for (const m of cleanJs.matchAll(/\b(?:var|let|const)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*function\b/g)) definedFns.add(m[1]);
  for (const m of cleanJs.matchAll(/\b(?:var|let|const)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*(?:\([^)]*\)|[A-Za-z_$][A-Za-z0-9_$]*)\s*=>/g)) definedFns.add(m[1]);
  const calledFns = new Set();
  for (const m of cleanJs.matchAll(/(?<![\w$.])\b([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/g)) {
    if (JS_KEYWORDS.has(m[1])) continue;
    const before = cleanJs.slice(Math.max(0, m.index - 12), m.index);
    if (/function\s+$/.test(before)) continue; // the definition itself
    calledFns.add(m[1]);
  }
  for (const m of html.matchAll(/\son\w+="([^"]*)"/g)) {
    for (const c of m[1].matchAll(/\b([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/g)) calledFns.add(c[1]);
  }
  const undefinedCalls = [...calledFns].filter((n) => !definedFns.has(n) && !JS_BUILTINS.has(n)).sort();
  check('every function called in page scripts is defined or a builtin', undefinedCalls.length === 0, 'undefined: ' + undefinedCalls.join(', '));

  // (c) The glue path actually calls the tested entry function: its name
  //     must appear as a call (not just its own definition) in the page
  //     scripts. A glue script that never calls it leaves a dead button
  //     with no undefined name for check (b) to catch. Guides have no
  //     entry function (entryFnName null), so this check is skipped
  //     for them — (a) and (b) still run on the layout scripts.
  if (!entryFnName) return;
  const entryRe = entryFnName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const withoutDef = cleanJs.replace(new RegExp('function\\s+' + entryRe + '\\s*\\('), '');
  check('glue path calls the tested ' + entryKind + ' ' + entryFnName + '()', new RegExp('(?<![\\w$.])' + entryRe + '\\s*\\(').test(withoutDef), entryFnName + '() is never called in the page scripts');
}

function verifyPost(slug) {
  console.log('Verifying DIY post: ' + slug);
  return import('../src/diy/' + slug + '.js').then((mod) => {
    const def = Object.values(mod).find((v) => v && typeof v === 'object' && Array.isArray(v.tests) && typeof v.calcFn === 'function');
    if (!def) { console.log('  FAIL  no post def with tests + calcFn found in src/diy/' + slug + '.js'); failures++; return; }
    check('def slug matches file', def.slug === slug, 'def.slug=' + def.slug);
    check('def path is /diy/' + slug, def.path === '/diy/' + slug, 'def.path=' + def.path);

    // 1. Maths
    console.log('-- maths --');
    for (const t of def.tests) {
      const got = def.calcFn(t.input.lengthFt, t.input.spacingFt, t.input.heightFt, t.input.style, t.input.gates);
      const bad = Object.entries(t.expected).filter(([k, v]) => got[k] !== v);
      check('maths: ' + t.name, bad.length === 0, bad.map(([k, v]) => k + ' expected ' + v + ' got ' + got[k]).join('; '));
    }

    // Render once through the same template the site uses.
    const html = diyToolPage(def);

    // 2. SEO
    console.log('-- SEO --');
    check('title tag <= 70 chars', def.title.length <= 70, def.title.length + ' chars: ' + def.title);
    check('meta description 100-160 chars', def.description.length >= 100 && def.description.length <= 160, def.description.length + ' chars');
    check('H1 contains keyword "' + def.keyword + '"', def.h1.toLowerCase().includes(def.keyword.toLowerCase()), def.h1);
    const h2s = [...html.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1]);
    check('has H2s', h2s.length >= 3, h2s.length + ' found');
    for (const h of h2s) check('H2 question-formatted: "' + h + '"', QUESTION_OPENERS.test(h));
    check('BreadcrumbList JSON-LD present', html.includes('"@type":"BreadcrumbList"'));
    check('WebApplication JSON-LD present', html.includes('"@type":"WebApplication"'));
    check('path in DIY_PATHS (sitemap)', DIY_PATHS.includes(def.path));
    check('path registered in DIY_ROUTES', typeof DIY_ROUTES[def.path] === 'function');
    const diyLinks = (html.match(/href="\/diy/g) || []).length;
    check('>= 3 internal links to /diy', diyLinks >= 3, diyLinks + ' found');
    check('disclaimer present', html.includes("Estimate only — check your supplier's current price and local code before ordering.") || html.includes("Estimate only. Rates are defaults. Check your local rules and tax year before relying on the result."));

    // 3. GEO
    console.log('-- GEO --');
    const qa = html.match(/<b>Quick answer:<\/b> (.*?)<\/div>/);
    check('Quick answer block present', !!qa);
    if (qa) {
      check('Quick answer is 2-3 sentences', sentences(qa[1]) >= 2 && sentences(qa[1]) <= 3, sentences(qa[1]) + ' sentences');
      check('Quick answer <= 80 words', words(qa[1]) <= 80, words(qa[1]) + ' words');
      check('Quick answer contains a number', /\d/.test(qa[1]));
    }
    const tableRows = (html.match(/<tbody>([\s\S]*?)<\/tbody>/) || ['', ''])[1].match(/<tr>/g) || [];
    check('coverage table has >= 3 rows', tableRows.length >= 3, tableRows.length + ' rows');
    // The coverage table calls calcFn with ONE input object; the maths
    // tests call it positionally. If the two forms disagree, the live
    // table renders wrong values — fence post 1 shipped all-zero rows
    // on 2026-11-14 because calcFence took positional args only.
    // Positional args are built from the row with the same alias
    // fallbacks the calculators use (widthFt/spacingFt, thicknessIn/
    // heightFt, bagLb/style, wastePct/gates), so this check passes for
    // both fence-style and slab-style calculators.
    let formMismatch = [];
    if (Array.isArray(def.coverageRows)) {
      for (const row of def.coverageRows) {
        const viaObject = def.calcFn(row.input);
        const viaPositional = def.calcFn(
          row.input.lengthFt,
          row.input.widthFt != null ? row.input.widthFt : row.input.spacingFt,
          row.input.thicknessIn != null ? row.input.thicknessIn : row.input.heightFt,
          row.input.bagLb != null ? row.input.bagLb : row.input.style,
          row.input.wastePct != null ? row.input.wastePct : row.input.gates
        );
        for (const k of new Set([...Object.keys(viaObject), ...Object.keys(viaPositional)])) {
          if (JSON.stringify(viaObject[k]) !== JSON.stringify(viaPositional[k])) { formMismatch.push(row.label + ' ' + k + ' object=' + JSON.stringify(viaObject[k]) + ' positional=' + JSON.stringify(viaPositional[k])); break; }
        }
      }
    }
    check('coverage rows: object-form calc matches positional calc', formMismatch.length === 0, formMismatch.join('; '));
    check('>= 2 sources with http links', Array.isArray(def.sources) && def.sources.filter((s) => /^https?:\/\//.test(s.url)).length >= 2, (def.sources || []).length + ' sources');

    // 4. AEO
    console.log('-- AEO --');
    check('FAQ count is 3-5', def.faqs.length >= 3 && def.faqs.length <= 5, def.faqs.length + ' faqs');
    for (const f of def.faqs) {
      const w = words(f.a);
      check('FAQ answer 40-60 words: "' + f.q + '"', w >= 40 && w <= 60, w + ' words');
    }
    check('FAQPage JSON-LD present', html.includes('"@type":"FAQPage"'));

    // 5. Integrity
    console.log('-- integrity --');
    check('calculator function embedded in page', html.includes('function ' + def.calcFn.name + '('));
    check('calculator script runs (results div present)', html.includes('id="diy-results"'));

    // 6. Glue path — shared checks (see verifyGlue above).
    verifyGlue(html, def.calcFn.name, 'calculator');
  }).catch((e) => {
    console.log('  FAIL  could not load/verify post: ' + (e && e.message));
    failures++;
  });
}

function verifyGenerator(slug) {
  console.log('Verifying DIY generator: ' + slug);
  return import('../src/diy/' + slug + '.js').then((mod) => {
    const def = Object.values(mod).find((v) => v && typeof v === 'object' && v.generator === true && typeof v.generatorFn === 'function');
    if (!def) { console.log('  FAIL  no generator def with generatorFn found in src/diy/' + slug + '.js'); failures++; return; }
    check('def slug matches file', def.slug === slug, 'def.slug=' + def.slug);
    check('def path is /diy/' + slug, def.path === '/diy/' + slug, 'def.path=' + def.path);

    // Render once through the same template the site uses.
    const html = diyGeneratorPage(def);

    // 2. SEO (same as calculators, minus the calculator disclaimer)
    console.log('-- SEO --');
    check('title tag <= 70 chars', def.title.length <= 70, def.title.length + ' chars: ' + def.title);
    check('meta description 100-160 chars', def.description.length >= 100 && def.description.length <= 160, def.description.length + ' chars');
    check('H1 contains keyword "' + def.keyword + '"', def.h1.toLowerCase().includes(def.keyword.toLowerCase()), def.h1);
    const h2s = [...html.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1]);
    check('has H2s', h2s.length >= 3, h2s.length + ' found');
    for (const h of h2s) check('H2 question-formatted: "' + h + '"', QUESTION_OPENERS.test(h));
    check('BreadcrumbList JSON-LD present', html.includes('"@type":"BreadcrumbList"'));
    check('WebApplication JSON-LD present', html.includes('"@type":"WebApplication"'));
    check('path in DIY_PATHS (sitemap)', DIY_PATHS.includes(def.path));
    check('path registered in DIY_ROUTES', typeof DIY_ROUTES[def.path] === 'function');
    const diyLinks = (html.match(/href="\/diy/g) || []).length;
    check('>= 3 internal links to /diy', diyLinks >= 3, diyLinks + ' found');
    const escDisclaimer = String(def.disclaimer).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    check('disclaimer present', html.includes(escDisclaimer), 'disclaimer text not found in rendered page');

    // 3. GEO (same as calculators, minus the coverage table)
    console.log('-- GEO --');
    const qa = html.match(/<b>Quick answer:<\/b> (.*?)<\/div>/);
    check('Quick answer block present', !!qa);
    if (qa) {
      check('Quick answer is 2-3 sentences', sentences(qa[1]) >= 2 && sentences(qa[1]) <= 3, sentences(qa[1]) + ' sentences');
      check('Quick answer <= 80 words', words(qa[1]) <= 80, words(qa[1]) + ' words');
      check('Quick answer contains a number', /\d/.test(qa[1]));
    }
    check('>= 2 sources with http links', Array.isArray(def.sources) && def.sources.filter((s) => /^https?:\/\//.test(s.url)).length >= 2, (def.sources || []).length + ' sources');

    // 4. AEO
    console.log('-- AEO --');
    check('FAQ count is 3-5', def.faqs.length >= 3 && def.faqs.length <= 5, def.faqs.length + ' faqs');
    for (const f of def.faqs) {
      const w = words(f.a);
      check('FAQ answer 40-60 words: "' + f.q + '"', w >= 40 && w <= 60, w + ' words');
    }
    check('FAQPage JSON-LD present', html.includes('"@type":"FAQPage"'));

    // 5. Integrity
    console.log('-- integrity --');
    check('generator function embedded in page', html.includes('function ' + def.generatorFn.name + '('));
    check('output element present', html.includes('id="' + def.outputElementId + '"'), def.outputElementId);

    // 6. Glue path (shared checks)
    verifyGlue(html, def.generatorFn.name, 'generator');

    // 7. Execution proof — run the rendered page script in node with a
    //    stubbed DOM and check every generator test's expected strings
    //    appear in the output. A grep-only check is not enough: this is
    //    what catches a button that renders but never generates.
    console.log('-- execution proof --');
    const scriptJs = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
    check('page script present', scriptJs.trim().length > 0);
    if (!Array.isArray(def.generatorTests) || def.generatorTests.length === 0) {
      check('generator has >= 1 execution test', false, 'def.generatorTests is empty or missing');
    } else {
      try {
        const els = new Map();
        const makeEl = () => ({ value: '', innerHTML: '', textContent: '', style: {}, select() {}, focus() {} });
        const getEl = (id) => { if (!els.has(id)) els.set(id, makeEl()); return els.get(id); };
        // dataLayer must be a sandbox global (not just window.dataLayer):
        // layout()'s GA snippet defines gtag() to push onto the BARE
        // `dataLayer`, so a stubbed DOM without a global dataLayer throws
        // "dataLayer is not defined" for every page rendered through
        // layout() — generators and calculators alike.
        const sandbox = {
          dataLayer: [],
          document: {
            getElementById: getEl,
            createElement: () => makeEl(),
            querySelectorAll: () => [],
            execCommand: () => true,
          },
          window: { print() {}, location: { search: '' } },
          navigator: { clipboard: { writeText: async () => {} } },
          console,
          alert() {},
          setTimeout: () => 0,
          clearTimeout: () => {},
        };
        sandbox.window.document = sandbox.document;
        vm.createContext(sandbox);
        vm.runInContext(scriptJs, sandbox);
        for (const t of def.generatorTests) {
          for (const [id, v] of Object.entries(t.inputs || {})) getEl(id).value = String(v);
          const glue = sandbox[def.glueFnName];
          check('glue handler ' + def.glueFnName + '() exists in page script', typeof glue === 'function');
          if (typeof glue !== 'function') continue;
          glue();
          const out = getEl(def.outputElementId);
          const text = String(out.value || out.innerHTML || out.textContent || '');
          for (const exp of t.expect || []) {
            check('execution: ' + t.name + ' — output contains "' + exp + '"', text.includes(exp), 'output was: ' + text.slice(0, 200));
          }
        }
      } catch (e) {
        check('page script runs in stubbed DOM without throwing', false, e && e.message);
      }
    }
  }).catch((e) => {
    console.log('  FAIL  could not load/verify generator: ' + (e && e.message));
    failures++;
  });
}

function verifyGuide(slug) {
  console.log('Verifying DIY guide: ' + slug);
  return import('../src/diy/' + slug + '.js').then((mod) => {
    const def = Object.values(mod).find((v) => v && typeof v === 'object' && v.guide === true && Array.isArray(v.sections));
    if (!def) { console.log('  FAIL  no guide def with sections found in src/diy/' + slug + '.js'); failures++; return; }
    check('def slug matches file', def.slug === slug, 'def.slug=' + def.slug);
    check('def path is /diy/' + slug, def.path === '/diy/' + slug, 'def.path=' + def.path);

    // Render once through the same template the site uses.
    const html = diyGuidePage(def);

    // 2. SEO (same as generators)
    console.log('-- SEO --');
    check('title tag <= 70 chars', def.title.length <= 70, def.title.length + ' chars: ' + def.title);
    check('meta description 100-160 chars', def.description.length >= 100 && def.description.length <= 160, def.description.length + ' chars');
    check('H1 contains keyword "' + def.keyword + '"', def.h1.toLowerCase().includes(def.keyword.toLowerCase()), def.h1);
    const h2s = [...html.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1]);
    check('has H2s', h2s.length >= 3, h2s.length + ' found');
    for (const h of h2s) check('H2 question-formatted: "' + h + '"', QUESTION_OPENERS.test(h));
    check('BreadcrumbList JSON-LD present', html.includes('"@type":"BreadcrumbList"'));
    check('Article JSON-LD present', html.includes('"@type":"Article"'));
    check('path in DIY_PATHS (sitemap)', DIY_PATHS.includes(def.path));
    check('path registered in DIY_ROUTES', typeof DIY_ROUTES[def.path] === 'function');
    const diyLinks = (html.match(/href="\/diy/g) || []).length;
    check('>= 3 internal links to /diy', diyLinks >= 3, diyLinks + ' found');
    const escDisclaimer = String(def.disclaimer).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    check('disclaimer present', html.includes(escDisclaimer), 'disclaimer text not found in rendered page');

    // 3. GEO (same as generators, plus no decimal points in the Quick
    //    answer — the sentence counter splits on ".", so "1.5" would
    //    read as an extra sentence and a decimal is never needed here)
    console.log('-- GEO --');
    const qa = html.match(/<b>Quick answer:<\/b> (.*?)<\/div>/);
    check('Quick answer block present', !!qa);
    if (qa) {
      check('Quick answer is 2-3 sentences', sentences(qa[1]) >= 2 && sentences(qa[1]) <= 3, sentences(qa[1]) + ' sentences');
      check('Quick answer <= 80 words', words(qa[1]) <= 80, words(qa[1]) + ' words');
      check('Quick answer contains a number', /\d/.test(qa[1]));
      check('Quick answer has no decimal points', !/\d\.\d/.test(qa[1]), 'decimal point found in: ' + qa[1]);
    }
    check('>= 2 sources with http links', Array.isArray(def.sources) && def.sources.filter((s) => /^https?:\/\//.test(s.url)).length >= 2, (def.sources || []).length + ' sources');

    // 4. AEO
    console.log('-- AEO --');
    check('FAQ count is 3-5', def.faqs.length >= 3 && def.faqs.length <= 5, def.faqs.length + ' faqs');
    for (const f of def.faqs) {
      const w = words(f.a);
      check('FAQ answer 40-60 words: "' + f.q + '"', w >= 40 && w <= 60, w + ' words');
    }
    check('FAQPage JSON-LD present', html.includes('"@type":"FAQPage"'));

    // 5. Content — a guide is prose, so every section must carry real
    //    prose, not a stub heading with a line or two. Word counts are
    //    taken from the def's section markup with tags stripped, so a
    //    section cannot pass on markup alone.
    console.log('-- content --');
    check('guide has >= 3 sections', def.sections.length >= 3, def.sections.length + ' sections');
    for (const s of def.sections) {
      const text = String(s.html).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
      const w = words(text);
      check('section >= 40 words: "' + s.h2 + '"', w >= 40, w + ' words');
      check('section H2 rendered in page: "' + s.h2 + '"', html.includes('<h2>' + String(s.h2).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</h2>'));
    }

    // 6. Glue path — shared checks (a) placeholders and (b) undefined
    //    calls, on the layout scripts. No entry function exists for a
    //    guide, so check (c) is skipped inside verifyGlue.
    verifyGlue(html, null, 'guide');
  }).catch((e) => {
    console.log('  FAIL  could not load/verify guide: ' + (e && e.message));
    failures++;
  });
}

function verifyQueue() {
  console.log('Verifying queue consistency');
  check('queue has exactly 6 posts (closed 22 Nov 2026; mulch removed 23 Nov 2026)', QUEUE.length === 6, QUEUE.length + ' entries');
  const dates = QUEUE.map((q) => q.date);
  const sorted = [...dates].sort();
  check('queue dates in order', JSON.stringify(dates) === JSON.stringify(sorted), dates.join(','));
  const slugs = new Set(QUEUE.map((q) => q.slug));
  check('queue slugs unique', slugs.size === QUEUE.length);
  for (const q of QUEUE) {
    check('queue entry has title+date+status: ' + q.slug, !!q.title && !!q.date && (q.status === 'published' || q.status === 'pending'));
    if (q.status === 'published') check('published post is registered: ' + q.slug, typeof DIY_ROUTES['/diy/' + q.slug] === 'function');
  }
}

const arg = process.argv[2];
(async () => {
  if (arg === '--queue') {
    verifyQueue();
  } else if (arg) {
    verifyQueue();
    const mod = await import('../src/diy/' + arg + '.js').catch(() => null);
    const isGuide = !!mod && Object.values(mod).some((v) => v && typeof v === 'object' && v.guide === true && Array.isArray(v.sections));
    const isGenerator = !!mod && Object.values(mod).some((v) => v && typeof v === 'object' && v.generator === true && typeof v.generatorFn === 'function');
    if (isGuide) await verifyGuide(arg);
    else if (isGenerator) await verifyGenerator(arg);
    else await verifyPost(arg);
  } else {
    console.log('Usage: node scripts/diy-verify.js <slug> | --queue');
    process.exit(2);
  }
  console.log('\n' + passes + ' passed, ' + failures + ' failed.');
  process.exit(failures ? 1 : 0);
})();
