// Public marketing pages. These are the ONLY pages that may ever carry
// display ads. Ads must NEVER appear on /login, /signup, /app, settings, or
// any private page. No ad code is included in v1.

import { LLMS_ENTRIES } from './llms.js';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const CSS = `
:root{--ink:#14202e;--muted:#55636f;--line:#e2e8ee;--brand:#0b6b5e;--brand2:#0e8a78;--accent:#f59e0b;--bg:#f6f7f8;--card:#fff}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:var(--ink);line-height:1.6;background:var(--bg)}
a{color:var(--brand)}header{border-bottom:1px solid var(--line);background:#fff}
.nav{max-width:1000px;margin:0 auto;padding:16px 20px;display:flex;gap:20px;flex-wrap:wrap;align-items:center}
.nav .logo{font-weight:800;font-size:21px;color:var(--ink);text-decoration:none;margin-right:auto;display:flex;align-items:center;gap:10px}
.logo-badge{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;background:var(--brand);color:#fff;font-size:18px;font-weight:800}
.nav a{color:var(--muted);text-decoration:none;font-size:15px}.nav a:hover{color:var(--ink)}
.btn{display:inline-block;background:var(--brand);color:#fff!important;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:700;border:0;cursor:pointer;box-shadow:0 2px 8px rgba(11,107,94,.25)}
.btn:hover{background:var(--brand2)}
.btn.ghost{background:#fff;color:var(--ink)!important;border:1px solid var(--line);box-shadow:none}
main{max-width:1000px;margin:0 auto;padding:36px 20px 72px}
h1{font-size:44px;line-height:1.15;margin:10px 0 14px;letter-spacing:-.5px}h2{margin-top:36px;font-size:24px}h3{margin:0 0 6px}p{color:var(--muted)}
.hero{padding:36px 0 24px}.eyebrow{font-size:13px;font-weight:800;letter-spacing:1.5px;color:var(--brand);text-transform:uppercase;margin:0}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:22px;margin:16px 0;box-shadow:0 1px 3px rgba(20,32,46,.06)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
label{display:block;margin:14px 0 4px;font-weight:600}
input,textarea,select{width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;font-size:16px}
table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:10px;border-bottom:1px solid var(--line);font-size:15px}
footer{border-top:1px solid var(--line);background:#fff}footer .nav{font-size:14px}
code{background:#eef2f5;padding:2px 6px;border-radius:4px;font-size:14px}
pre{background:#0f172a;color:#e2e8f0;padding:16px;border-radius:10px;overflow:auto;font-size:14px}
.note{background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:14px 18px;margin:16px 0}
.hero-panel{background:linear-gradient(135deg,#07332d 0%,#0b6b5e 60%,#0e8a78 100%);border-radius:20px;padding:44px 36px;color:#fff;box-shadow:0 16px 40px rgba(7,51,45,.3)}
.hero-grid{display:grid;grid-template-columns:1.2fr .8fr;gap:28px;align-items:center}
.hero-panel .eyebrow{color:#fbbf24}.hero-panel h1{color:#fff;font-size:50px}
.hero-panel p{color:#cde8e2}.hero-panel .btn.ghost{background:transparent;color:#fff!important;border:1px solid rgba(255,255,255,.5);box-shadow:none}
.hero-visual svg{width:100%;height:auto;display:block;filter:drop-shadow(0 10px 24px rgba(0,0,0,.3))}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:24px 0}
.stat{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px;text-align:center;box-shadow:0 1px 3px rgba(20,32,46,.06)}
.stat b{display:block;font-size:26px;color:var(--brand)}.stat span{color:var(--muted);font-size:14px}
@media(max-width:640px){h1{font-size:32px}.nav{gap:12px}.hero{padding:24px 0 16px}.hero-grid{grid-template-columns:1fr}.hero-panel{padding:28px 22px}.hero-panel h1{font-size:36px}.stats{grid-template-columns:1fr}}
/* Scroll fade-in (22 Nov 2026): cards fade up gently as they enter the viewport. The hidden state is added by JS only — if JS is off or fails, cards stay fully visible. */
.fade-in{opacity:0;transform:translateY(14px);transition:opacity .5s ease-out,transform .5s ease-out}
.fade-in.in{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){.fade-in{opacity:1;transform:none;transition:none}}
/* AI Studio homepage redesign, wired in 22 Nov 2026 — own CSS, no Tailwind CDN. */
header{position:sticky;top:0;z-index:50;background:#fff;box-shadow:0 1px 8px rgba(20,32,46,.08);overflow-x:clip}
.nav .drop{position:relative}
.nav .drop>a{color:var(--muted);text-decoration:none;font-size:15px}
.nav .drop>a:hover{color:var(--ink)}
.drop-panel{position:absolute;left:0;top:100%;min-width:260px;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 12px 32px rgba(20,32,46,.14);padding:6px;display:none;z-index:60}
.drop-panel a{display:block;padding:9px 12px;border-radius:8px;color:var(--ink);text-decoration:none;font-size:14px}
.drop-panel a:hover{background:#f6f7f8}
.drop:hover .drop-panel,.drop:focus-within .drop-panel{display:block}
/* Header one-row fix (22 Nov 2026): the shared nav must never wrap to two rows. Plain links + Sign in live in .nav-links, a horizontally scrollable row; logo, Free tools dropdown and Start free stay pinned. The dropdown sits OUTSIDE the scroller on purpose — a scroll container would clip its panel. Panel is right-aligned so it never overflows the viewport. */
header .nav{flex-wrap:nowrap;max-width:1240px;gap:14px}
header .nav a,header .nav .drop>a{font-size:14px;white-space:nowrap}
header .nav .logo{flex-shrink:0;white-space:nowrap}
header .nav .nav-links{display:flex;gap:14px;align-items:center;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;min-width:0;flex:1 1 auto}
header .nav .nav-links::-webkit-scrollbar{display:none}
header .nav .nav-links a{flex-shrink:0}
header .nav .drop{flex-shrink:0}
header .nav .btn{flex-shrink:0;padding:10px 18px}
.drop-panel{right:0;left:auto}
@media(max-width:640px){header .nav{padding:12px 14px;gap:8px}header .nav .nav-links{gap:10px}header .nav .logo{font-size:18px}header .nav .btn{padding:9px 14px}}
@media(max-width:480px){header .nav .logo{font-size:16px}header .nav .btn{padding:8px 12px}}
.hero-new{display:grid;grid-template-columns:1.15fr .85fr;gap:32px;align-items:center;padding:36px 0 28px}
.hero-new h1{font-size:50px;margin:12px 0 14px}
.hero-ticks{display:flex;flex-wrap:wrap;gap:6px 20px;font-size:13px;color:var(--muted);font-weight:600;margin:18px 0 0}
.hero-ticks span::before{content:"✓ ";color:var(--brand);font-weight:800}
.sim{border:1px solid #0f172a;border-radius:18px;background:#0f172a;padding:8px;box-shadow:0 16px 40px rgba(15,23,42,.18)}
.sim-inner{background:#fff;border-radius:12px;padding:20px}
.sim-head{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;border-bottom:1px solid #eef2f5;padding-bottom:14px}
.sim-badge{border-radius:999px;background:#fef3c7;color:#92400e;padding:2px 10px;font-size:12px;font-weight:700}
.sim-badge.paid{background:#d1fae5;color:#065f46}
.stage-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.stage-btn{border:1px solid var(--line);background:#f8fafc;border-radius:10px;padding:8px 10px;text-align:left;cursor:pointer;font:inherit}
.stage-btn b{display:block;font-size:11px}
.stage-btn span{font-size:12px;font-weight:600;color:var(--ink)}
.stage-btn.on7{border:2px solid #0284c7;background:#f0f9ff}
.stage-btn.on14{border:2px solid #d97706;background:#fffbeb}
.stage-btn.on30{border:2px solid #e11d48;background:#fff1f2}
.sim-mail{margin-top:14px;border:1px solid var(--line);background:#f8fafc;border-radius:10px;padding:14px;font-size:14px}
.sim-mail p{margin:0 0 8px;color:var(--muted);font-size:12px}
.sim-body{white-space:pre-line;font-size:13px;line-height:1.6;color:#334155}
.trust{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;padding:24px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);margin:4px 0 0}
.trust h3{font-size:15px}
.trust p{font-size:13px}
.sec-head{text-align:center;max-width:640px;margin:40px auto 24px}
.sec-head h2{margin:0 0 8px}
.sec-head p{margin:0}
.price-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.price{position:relative}
.price.pop{border:2px solid var(--brand)}
.price .tag{position:absolute;top:-12px;left:20px;background:var(--brand);color:#fff;font-size:12px;font-weight:700;border-radius:999px;padding:2px 10px}
.price .amount{font-size:34px;font-weight:800;color:var(--ink)}
.price ul{list-style:none;padding:0;margin:14px 0}
.price li{margin:8px 0;font-size:14px;color:var(--muted)}
.price li::before{content:"✓ ";color:var(--brand);font-weight:700}
.bento{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.bento a{display:block;text-decoration:none}
.bento .card{margin:0;height:100%}
.bento .kicker{font-size:11px;font-weight:800;color:var(--brand);text-transform:uppercase;letter-spacing:.5px}
.bento h3{font-size:16px;margin:6px 0}
.bento p{font-size:13px}
@media(max-width:900px){.bento{grid-template-columns:1fr 1fr}}
@media(max-width:640px){.hero-new{grid-template-columns:1fr}.hero-new h1{font-size:36px}.trust{grid-template-columns:1fr}.price-grid{grid-template-columns:1fr}.bento{grid-template-columns:1fr}}
`;

const SITE_URL = 'https://paychaserhq.com';

export function layout(title, body, active, meta = {}) {
  const links = [
    ['/', 'Home'], ['/how-it-works', 'How it works'], ['/pricing', 'Pricing'],
    ['/templates', 'Sample templates'], ['#more-tools', 'More tools'], ['/blog', 'Guides'], ['/faq', 'FAQ'], ['/about', 'About'], ['/contact', 'Contact'],
  ];
  const linkHtml = ([href, label]) => '<a href="' + href + '"' + (active === href ? ' style="color:#1c2430;font-weight:600"' : '') + '>' + label + '</a>';
  const toolsDrop = '<div class="drop"><a href="/reminder-email-generator"' + (active === '/reminder-email-generator' ? ' style="color:#1c2430;font-weight:600"' : '') + '>Free tools ▾</a><div class="drop-panel"><a href="/reminder-email-generator">Reminder email generator</a><a href="/invoice-template">Invoice template</a><a href="/us-late-fee-calculator">US late fee calculator</a><a href="/small-business-cash-flow-forecast-template">Cash flow forecast</a><a href="/diy/freelance-contract-generator">Contract generator</a></div></div>';
  // Header one-row fix (22 Nov 2026): plain links + Sign in live in a
  // horizontally scrollable .nav-links row; the Free tools dropdown sits
  // outside it (a scroll container would clip its panel), pinned next to
  // Start free. Order in the bar is unchanged apart from Free tools moving
  // after the scrolled links.
  const nav = '<div class="nav-links">' + links.map(linkHtml).join('') + '<a href="/login">Sign in</a></div>' + toolsDrop;
  const description = meta.description || 'Invoice Chaser chases unpaid invoices for freelancers and solo trades, automatically, by email.';
  // Title cap (22 Nov 2026): keep rendered <title> at or under 60 chars
  // for SERPs — append the site suffix only when the total stays ≤60.
  const fullTitle = (title + ' — Invoice Chaser').length <= 60 ? title + ' — Invoice Chaser' : title;
  const canonical = SITE_URL + (active === '/' ? '/' : active);
  const robots = meta.robots || 'index, follow';
  // Q6: a noindex page must not carry a canonical — the old 404 canonical
  // pointed at /404, which itself 404s. (Embed mode keeps its canonical on
  // purpose; see the embed branch below.)
  const canonicalTag = robots.startsWith('noindex') ? '' : '<link rel="canonical" href="' + canonical + '">';
  // Embed mode (?embed=1 on DIY pages): minimal shell — no header nav, no
  // footer, no GA/AdSense scripts, no breadcrumbs, no JSON-LD (avoids
  // duplicate structured data). Robots noindex; canonical stays the plain
  // page URL so the embed never competes with the real page. The body
  // (calculator/guide/generator) is unchanged; the "Powered by" link uses
  // the absolute canonical URL because a relative link would resolve
  // against the embedding site.
  if (meta.embed === true) {
    return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<title>' + esc(fullTitle) + '</title><meta name="description" content="' + esc(description) + '">'
      + '<meta name="robots" content="noindex, nofollow"><link rel="canonical" href="' + canonical + '">'
      + '<style>' + CSS + '</style></head>'
      + '<body><main>' + body + '</main>'
      + '<p style="max-width:1000px;margin:0 auto;padding:0 20px 24px;font-size:14px;color:var(--muted)"><a href="' + canonical + '">Powered by Invoice Chaser</a></p></body></html>';
  }
  const og = '<meta property="og:title" content="' + esc(fullTitle) + '">'
    + '<meta property="og:description" content="' + esc(description) + '">'
    + '<meta property="og:type" content="website">'
    + '<meta property="og:url" content="' + canonical + '">'
    + '<meta property="og:image" content="https://paychaserhq.com/og-image.png">'
    + '<meta property="og:image:width" content="1200">'
    + '<meta property="og:image:height" content="630">'
    + '<meta name="twitter:card" content="summary_large_image">'
    + '<meta name="twitter:title" content="' + esc(fullTitle) + '">'
    + '<meta name="twitter:description" content="' + esc(description) + '">'
    + '<meta name="twitter:image" content="https://paychaserhq.com/og-image.png">';
  const jsonld = meta.jsonld ? '<script type="application/ld+json">' + meta.jsonld + '</script>' : '';
  const crumbItems = Array.isArray(meta.breadcrumbs) ? [{ name: 'Home', path: '/' }].concat(meta.breadcrumbs.map(([name, path]) => ({ name, path }))) : null;
  const crumbNav = crumbItems ? '<nav aria-label="Breadcrumb" style="font-size:14px;color:var(--muted);margin-bottom:4px">' + crumbItems.map((c, i) => (i > 0 ? ' › ' : '') + (i === crumbItems.length - 1 ? esc(c.name) : '<a href="' + c.path + '">' + esc(c.name) + '</a>')).join('') + '</nav>' : '';
  const crumbJsonld = crumbItems ? '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbItems.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE_URL + c.path })) }) + '</script>' : '';
  return '<!DOCTYPE html><html lang="en"><head><!-- Google tag (gtag.js) --><script async src="https://www.googletagmanager.com/gtag/js?id=G-00Q0MX10EP"></script><script>window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag("js", new Date());gtag("config", "G-00Q0MX10EP");</script><!-- Google AdSense --><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7184553836000476" crossorigin="anonymous"></script><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>' + esc(fullTitle) + '</title><meta name="description" content="' + esc(description) + '">'
    + '<meta name="robots" content="' + robots + '">' + canonicalTag + '<meta name="directree-verify" content="directree-verify=c27ac50d3ec2e4759ef20037b6eb3168"><link rel="icon" href="/favicon.ico">' + og + jsonld + crumbJsonld
    + '<style>' + CSS + '</style></head>'
    + '<body><header><nav class="nav"><a class="logo" href="/"><span class="logo-badge">✓</span>Invoice Chaser</a>' + nav
    + '<a class="btn" href="/signup">Start free</a></nav></header>'
    + '<main>' + crumbNav + body + '</main>'
    + '<footer><nav class="nav"><span>Invoice Chaser — built for freelancers and solo trades.</span>'
    + '<a href="/privacy">Privacy</a><a href="/about">About</a><a href="/contact">Contact</a></nav>'
    + '<p id="more-tools" style="max-width:1000px;margin:0 auto;padding:0 20px 18px;font-size:14px;color:var(--muted)">Free tools on this site: <a href="/reminder-email-generator">Reminder generator</a> · <a href="/invoice-template">Invoice template</a> · <a href="/late-fee-calculator">Late fee calculator</a> · <a href="/us-late-fee-calculator">US late fee calculator</a> · <a href="/invoice-reminder-email-template">Reminder templates</a> · <a href="/small-business-cash-flow-forecast-template">Cash flow forecast</a> · <a href="/irregular-income-budget-template-excel">Irregular income budget</a> · <a href="/business-expense-tracker-excel">Expense tracker</a> · <a href="/diy">DIY material calculators</a> · <a href="/diy/freelance-contract-generator">Contract generator</a> · <a href="/diy/receipt-maker">Receipt maker</a> · <a href="/diy/late-payment-demand-letter-generator">Demand letter generator</a> · <a href="/diy/freelance-nda-generator">NDA generator</a> · <a href="/diy/freelance-proposal-generator">Proposal generator</a> · <a href="/diy/freelance-scope-of-work-generator">Scope of work generator</a> · <a href="/diy/freelance-quote-generator">Quote generator</a> · <a href="/diy/diy-checklist-generator">Checklist generator</a><br>More free tools from the same maker: <a href="https://tax.paychaserhq.com/">Income Tax Act 2025 Section Mapper — old section to new section, TDS codes</a> · <a href="https://complaints.paychaserhq.com/">e-Jagriti &amp; RERA Complaint Generator — find your forum, fee and steps</a> · <a href="https://succession.paychaserhq.com/">Succession Certificate &amp; Legal Heir Helper — which certificate, petition draft &amp; court fees</a></p><p style="max-width:1000px;margin:0 auto;padding:0 20px 18px;font-size:14px;color:var(--muted)">Tax: <a href="https://tax.paychaserhq.com/tds/">TDS codes</a> · <a href="https://tax.paychaserhq.com/section/80c/">Section 80C</a> · <a href="https://tax.paychaserhq.com/section/87a/">Section 87A rebate</a> · <a href="https://tax.paychaserhq.com/cheatsheet/">Section mapper cheatsheet</a><br>Complaints: <a href="https://complaints.paychaserhq.com/wizard/">Complaint wizard</a> · <a href="https://complaints.paychaserhq.com/rera/">RERA complaints</a> · <a href="https://complaints.paychaserhq.com/fees/">Complaint fees</a><br>Succession: <a href="https://succession.paychaserhq.com/petition/">Succession petition draft</a> · <a href="https://succession.paychaserhq.com/legal-heir/">Legal heir certificate</a> · <a href="https://succession.paychaserhq.com/fees/">Court fees</a> · <a href="https://succession.paychaserhq.com/state/maharashtra/">Maharashtra</a></p><p style="max-width:1000px;margin:0 auto;padding:0 20px 18px;font-size:14px;color:var(--muted)"><a href="https://www.directree.io/tool/automatic-invoice-reminders-for-freelancers">Verified on Directree</a> · <a href="https://fazier.com" target="_blank" rel="noopener"><img src="https://fazier.com/api/v1/public/badges/launch_badges.svg?badge_type=launched&amp;theme=light" alt="Launched on Fazier" style="height:32px;vertical-align:middle"></a></p></footer><script>(function(){if(!("IntersectionObserver" in window)||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12,rootMargin:"0px 0px -8% 0px"});document.querySelectorAll(".card").forEach(function(el){el.classList.add("fade-in");io.observe(el)})})();</script></body></html>';
}

// H-A: the five zero-schema static pages get a WebPage node (name, url,
// description, isPartOf WebSite). No dates, no author credentials — none
// are verified.
function webPageJsonld(path, name, description) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    description,
    url: SITE_URL + path,
    isPartOf: { '@type': 'WebSite', name: 'Invoice Chaser', url: SITE_URL + '/' },
  });
}

// Q15: ItemList builder from the shared llms entries (one source of truth
// for titles) — used on the homepage, /diy/ and /blog.
export function itemListJsonld(name, paths) {
  return {
    '@type': 'ItemList',
    name,
    itemListElement: paths.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: LLMS_ENTRIES[p].title, item: SITE_URL + p })),
  };
}

export function homePage() {
  const app = {
    '@type': 'SoftwareApplication',
    name: 'Invoice Chaser',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: SITE_URL + '/',
    description: 'Automatic invoice reminder software for freelancers and solo trades. Polite, firmer, then final email reminders at day 7, 14 and 30 after an invoice is due.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: 'Free plan: 3 active invoices' },
  };
  const jsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [app, itemListJsonld('Free tools', ['/reminder-email-generator', '/invoice-template', '/late-fee-calculator', '/us-late-fee-calculator', '/invoice-reminder-email-template', '/small-business-cash-flow-forecast-template', '/irregular-income-budget-template-excel', '/business-expense-tracker-excel', '/diy/freelance-contract-generator', '/diy/receipt-maker', '/diy/late-payment-demand-letter-generator', '/diy/freelance-nda-generator', '/diy/freelance-proposal-generator', '/diy/freelance-scope-of-work-generator', '/diy/freelance-quote-generator', '/diy/diy-checklist-generator'])],
  });
  return layout('Automatic invoice reminders for freelancers', `
  <section class="hero-new"><div>
  <p class="eyebrow">Built for freelancers &amp; solo trades</p><h1>Unpaid invoices chase themselves.</h1>
  <p style="font-size:19px">Stop losing money to forgotten follow-ups or awkward phone calls. Invoice Chaser automatically sends polite, firmer, then final reminders at <strong>day 7, 14, and 30</strong> — and stops the instant you get paid.</p>
  <p><a class="btn" href="/signup">Start free — 3 active invoices</a> &nbsp; <a class="btn ghost" href="/how-it-works">See how it works</a></p>
  <p class="hero-ticks"><span>No credit card required</span><span>Never touches client funds</span><span>No QuickBooks/Xero needed</span></p></div>
  <div class="sim"><div class="sim-inner">
  <div class="sim-head"><div><span style="font-size:12px;font-weight:800;letter-spacing:1px;color:#94a3b8">INV-1042</span> <span id="invoice-badge" class="sim-badge">Chasing active</span><p style="margin:6px 0 0;font-size:16px;font-weight:700;color:#0f172a">Northside Plumbing — Pipe Repair</p></div><div style="text-align:right"><p style="margin:0;font-size:24px;font-weight:800;color:#0f172a">$1,250.00</p><p style="margin:0;font-size:12px">Due 14 days ago</p></div></div>
  <p style="margin:14px 0 8px;font-size:12px;font-weight:700;letter-spacing:1px;color:#94a3b8">CLICK A STAGE TO PREVIEW THE AUTOMATED EMAIL:</p>
  <div class="stage-grid">
  <button type="button" onclick="selectStage(7)" id="btn-7" class="stage-btn"><b style="color:#0284c7">DAY 7</b><span>Polite nudge</span></button>
  <button type="button" onclick="selectStage(14)" id="btn-14" class="stage-btn on14"><b style="color:#b45309">DAY 14</b><span>Firmer follow-up</span></button>
  <button type="button" onclick="selectStage(30)" id="btn-30" class="stage-btn"><b style="color:#e11d48">DAY 30</b><span>Final notice</span></button>
  </div>
  <div id="email-preview" class="sim-mail"><p><strong style="color:#334155">Subject:</strong> <span id="email-subject">Follow-up: Invoice INV-1042 ($1,250.00) is 14 days overdue</span></p><div id="email-body" class="sim-body">Hi Alex,

Following up on invoice INV-1042 for $1,250.00, which was due two weeks ago. Could you let me know when payment is scheduled, or settle it via the link below?

Pay securely here: your-payment-link.com

Thanks,
Sam — Apex Design</div></div>
  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:14px"><span id="status-note" style="font-size:12px">Replies go straight to your own inbox.</span><button type="button" onclick="togglePaid()" id="mark-paid-btn" class="btn" style="padding:8px 16px;font-size:13px">✓ Mark as Paid</button></div>
  </div></div></section>
  <section class="trust">
  <div><h3><span style="color:var(--brand)">✓</span> Your money stays yours</h3><p>Clients pay via your own bank details or payment link. We take 0% cut.</p></div>
  <div><h3><span style="color:var(--brand)">✓</span> Pause any client in 1 click</h3><p>Sorting out a query? Pause that invoice so nothing sends until you resume.</p></div>
  <div><h3><span style="color:var(--brand)">✓</span> Zero double-sends</h3><p>Every reminder is logged instantly so no client ever gets chased twice or after paying.</p></div>
  </section>
  <div class="stats">
    <div class="stat"><b>3 free</b><span>active invoices, no card</span></div>
    <div class="stat"><b>7 · 14 · 30</b><span>day reminder sequence</span></div>
    <div class="stat"><b>USDT checkout</b><span>pay with crypto, no card</span></div>
  </div>
  <div class="sec-head" id="how-it-works"><h2>Three steps. No accounting bloat.</h2><p>Designed for plumbers, electricians, builders, designers, writers, and consultants who just want to get paid.</p></div>
  <div class="grid">
    <div class="card"><h3>1. Add the invoice</h3><p>Type it in or import a CSV. Client name, email, amount, due date — done in under a minute.</p></div>
    <div class="card"><h3>2. Reminders run themselves</h3><p>A polite nudge at day 7, a firmer reminder at day 14, a final notice at day 30. You edit every template.</p></div>
    <div class="card"><h3>3. Paid? It stops.</h3><p>Mark an invoice paid and its whole sequence pauses instantly. Nobody gets chased after paying.</p></div>
  </div>
  <div class="card"><h2 style="margin-top:0">Why unpaid invoices pile up</h2>
  <p>Most late payments are not disputes. The client meant to pay, the invoice slipped down their inbox, and nobody followed up. A single polite reminder recovers a large share of overdue invoices — the problem is that freelancers send it late, or never, because chasing feels awkward and admin eats the day. An automated reminder sequence fixes exactly that: the follow-up goes out on schedule, in a polite tone, every time.</p></div>
  <div class="card"><h2 style="margin-top:0">How the day 7, 14 and 30 sequence works</h2>
  <p>Day 7 is a friendly nudge that assumes the payment was simply forgotten. Day 14 is firmer and asks for payment or a reply about the invoice. Day 30 is a final notice that asks for payment now or a payment plan. Each step uses a template you can rewrite in your own voice, with your own payment link in every message. <a href="/how-it-works">See the full sequence</a>, or read the <a href="/templates">sample reminder templates</a> before you sign up.</p></div>
  <div class="card"><h2 style="margin-top:0">Who it is for</h2>
  <p>Plumbers, electricians, builders, designers, writers, consultants — anyone who sends invoices and then forgets to chase them. No accounting software required. If a client pays through your own payment link, paste it on the invoice and every reminder carries it.</p></div>
  <div class="card"><h2 style="margin-top:0">What it never does</h2>
  <p>Invoice Chaser never touches your clients' money. It only sends reminders — your clients pay you through your own Stripe, PayPal, or bank link. The only payment Invoice Chaser itself takes is your plan subscription, paid in USDT on BNB Smart Chain.</p></div>
  <div class="sec-head" id="pricing"><h2>Simple, honest pricing</h2><p>Every plan includes the full day 7, 14 &amp; 30 sequence, editable templates, CSV import, and the dashboard.</p></div>
  <div class="price-grid">
  <div class="card price"><h3>Free</h3><p>Test it on your current late invoices</p><p><span class="amount">$0</span> <span>/ forever</span></p><ul><li>3 active invoices</li><li>Full day 7, 14 &amp; 30 sequence</li><li>Editable email templates</li><li>CSV import &amp; dashboard</li></ul><p><a class="btn ghost" href="/signup">Start free</a></p></div>
  <div class="card price pop"><span class="tag">Most popular</span><h3>Starter</h3><p>For active freelancers &amp; solo trades</p><p><span class="amount">19 USDT</span> <span>/ 30 days</span></p><ul><li><strong>25 active invoices</strong></li><li>Full day 7, 14 &amp; 30 sequence</li><li>Editable email templates</li><li>CSV import &amp; dashboard</li></ul><p><a class="btn" href="/pay?plan=starter">Start with Starter</a></p></div>
  <div class="card price"><h3>Pro</h3><p>For high-volume solo operators</p><p><span class="amount">49 USDT</span> <span>/ 30 days</span></p><ul><li><strong>100 active invoices</strong></li><li>Full day 7, 14 &amp; 30 sequence</li><li>Editable email templates</li><li>CSV import &amp; dashboard</li></ul><p><a class="btn" href="/pay?plan=pro">Get Pro</a></p></div>
  </div>
  <p class="note" style="text-align:center"><strong>How paid plans work:</strong> No credit card stored and no surprise recurring charges. Pay in <strong>USDT on BNB Smart Chain (BEP-20)</strong> when you need more than 3 active invoices; your plan activates automatically once verified on-chain.</p>
  <div class="sec-head" id="free-tools"><span class="eyebrow">100% free · No sign-up</span><h2>Free tools for getting paid &amp; staying solvent</h2><p>Use any of our free calculators and templates right in your browser.</p></div>
  <div class="bento">
  <a href="/templates"><div class="card"><span class="kicker">Templates</span><h3>3 Reminder Templates</h3><p>Copy-paste day 7, 14 &amp; 30 emails in your own voice.</p></div></a>
  <a href="/reminder-email-generator"><div class="card"><span class="kicker">Generator</span><h3>Reminder Email Generator</h3><p>Plug in client details and generate a ready-to-send email.</p></div></a>
  <a href="/invoice-template"><div class="card"><span class="kicker">Template</span><h3>Free Invoice Template</h3><p>Build an invoice with your business, client and line items.</p></div></a>
  <a href="/us-late-fee-calculator"><div class="card"><span class="kicker">Calculator</span><h3>US Late Fee Calculator</h3><p>Compliant late fees with state-by-state caps.</p></div></a>
  <a href="/small-business-cash-flow-forecast-template"><div class="card"><span class="kicker">Planner</span><h3>13-Week Cash Flow</h3><p>Plan the next 13 weeks and see when cash runs short.</p></div></a>
  <a href="/irregular-income-budget-template-excel"><div class="card"><span class="kicker">Planner</span><h3>Irregular Income Budget</h3><p>Budget irregular income with a tax-first plan.</p></div></a>
  <a href="/business-expense-tracker-excel"><div class="card"><span class="kicker">Tracker</span><h3>Expense Tracker (Excel)</h3><p>Track business expenses in a spreadsheet.</p></div></a>
  <a href="/blog/invoice-reminder-templates"><div class="card"><span class="kicker">Guide</span><h3>Reminder Templates Guide</h3><p>When to send each template and what to change per client.</p></div></a>
  </div>
  <div class="card"><h2 style="margin-top:0">All free tools</h2><p>62 free tools, no sign-up, everything runs in your browser: <a href="/reminder-email-generator">generate a day 7, 14 or 30 reminder email</a>, <a href="/invoice-template">build an invoice</a>, <a href="/late-fee-calculator">work out a late fee</a> on an overdue invoice, use the <a href="/us-late-fee-calculator">US late fee calculator with state caps</a>, copy an <a href="/invoice-reminder-email-template">invoice reminder email template</a>, plan the next 13 weeks with the <a href="/small-business-cash-flow-forecast-template">small business cash flow forecast template</a>, budget irregular income with the <a href="/irregular-income-budget-template-excel">irregular income budget template</a>, or track expenses with the <a href="/business-expense-tracker-excel">business expense tracker</a>, generate a <a href="/diy/freelance-contract-generator">freelance contract</a>, make a <a href="/diy/receipt-maker">receipt</a>, write a <a href="/diy/late-payment-demand-letter-generator">late payment demand letter</a>, or make a <a href="/diy/freelance-nda-generator">freelance NDA</a>, or write a <a href="/diy/freelance-proposal-generator">freelance proposal</a>, or write a <a href="/diy/freelance-scope-of-work-generator">freelance scope of work</a>, or write a <a href="/diy/freelance-quote-generator">freelance quote</a>, or make a <a href="/diy/diy-checklist-generator">DIY checklist</a>. More free tools from the same maker: the <a href="https://tax.paychaserhq.com/">Income Tax Act 2025 Section Mapper</a>, the <a href="https://complaints.paychaserhq.com/">e-Jagriti &amp; RERA Complaint Generator</a> and the <a href="https://succession.paychaserhq.com/">Succession Certificate &amp; Legal Heir Helper</a>.</p></div><script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Organization","name":"Invoice Chaser","url":"https://paychaserhq.com"},{"@type":"WebSite","name":"Invoice Chaser","url":"https://paychaserhq.com"}]}</script>
<script>
var simStages = {
  7: {subject: "Friendly reminder: invoice INV-1042 for $1,250.00 due 7 days ago", body: "Hi Alex,\\n\\nJust a friendly reminder that invoice INV-1042 for $1,250.00 was due 7 days ago. If you have already sent payment, please ignore this note — and thank you.\\n\\nIf not, you can settle it here: your-payment-link.com\\n\\nThanks so much,\\nSam — Apex Design", on: "on7"},
  14: {subject: "Follow-up: Invoice INV-1042 ($1,250.00) is 14 days overdue", body: "Hi Alex,\\n\\nFollowing up on invoice INV-1042 for $1,250.00, which was due two weeks ago. Could you let me know when payment is scheduled, or settle it via the link below?\\n\\nPay securely here: your-payment-link.com\\n\\nThanks,\\nSam — Apex Design", on: "on14"},
  30: {subject: "Final notice: Invoice INV-1042 ($1,250.00) — 30 days overdue", body: "Hi Alex,\\n\\nInvoice INV-1042 for $1,250.00 is now 30 days past due. Please arrange payment today via the link below, or reply with a payment plan date by Friday.\\n\\nPay here: your-payment-link.com\\n\\nRegards,\\nSam — Apex Design", on: "on30"}
};
var simPaid = false;
function selectStage(day) {
  if (simPaid) return;
  var b7 = document.getElementById("btn-7"), b14 = document.getElementById("btn-14"), b30 = document.getElementById("btn-30");
  [b7, b14, b30].forEach(function (b) { if (b) b.className = "stage-btn"; });
  var btn = document.getElementById("btn-" + day);
  if (btn) btn.className = "stage-btn " + simStages[day].on;
  document.getElementById("email-subject").textContent = simStages[day].subject;
  document.getElementById("email-body").textContent = simStages[day].body;
}
function togglePaid() {
  simPaid = !simPaid;
  var badge = document.getElementById("invoice-badge");
  var btn = document.getElementById("mark-paid-btn");
  var note = document.getElementById("status-note");
  var preview = document.getElementById("email-preview");
  if (simPaid) {
    badge.className = "sim-badge paid";
    badge.textContent = "PAID — Sequence Stopped";
    btn.className = "btn ghost";
    btn.textContent = "↺ Reset demo";
    note.textContent = "All scheduled reminders canceled immediately.";
    preview.style.opacity = "0.5";
  } else {
    badge.className = "sim-badge";
    badge.textContent = "Chasing active";
    btn.className = "btn";
    btn.textContent = "✓ Mark as Paid";
    note.textContent = "Replies go straight to your own inbox.";
    preview.style.opacity = "1";
    selectStage(14);
  }
}
</script>`, '/', {
    description: 'Automatic invoice reminder software for freelancers and solo trades. Polite, firmer, then final reminders at day 7, 14 and 30 after an invoice is due.',
    jsonld,
  });
}

export function howItWorksPage() {
  return layout('How it works', `
  <h1>How it works</h1>
  <div class="card"><h3>Step 1 — Sign up free</h3><p>Create an account with your email and business name. The free plan covers 3 active invoices.</p></div>
  <div class="card"><h3>Step 2 — Add invoices</h3><p>Add them one by one, or import a CSV with columns: client name, client email, amount, due date. An optional pay-link field puts your own payment link into every reminder.</p></div>
  <div class="card"><h3>Step 3 — The sequence runs daily</h3><p>Every morning the app checks what is overdue and unpaid, and sends the next step: day 7 polite, day 14 firmer, day 30 final. Each reminder is recorded once, so a retry can never double-send it.</p></div>
  <div class="card"><h3>Step 4 — Paid, paused, or promised</h3><p>Mark an invoice paid and its reminders stop at once. Pause any invoice while a client sorts out a query. The dashboard shows what is overdue, what is on track, what was sent, and what is due to send next.</p></div>
  <div class="card"><h3>Step 5 — Templates are yours</h3><p>Every template is plain text you can rewrite in your own voice, with placeholders for client, amount, due date, pay link, and business name.</p></div>`, '/how-it-works', {
    description: 'How automatic invoice reminders work: add invoices or import a CSV, and Invoice Chaser sends day 7, 14 and 30 reminders until the invoice is marked paid.',
    jsonld: webPageJsonld('/how-it-works', 'How it works', 'How automatic invoice reminders work: add invoices or import a CSV, and Invoice Chaser sends day 7, 14 and 30 reminders until the invoice is marked paid.'),
  });
}

export function pricingPage() {
  return layout('Pricing', `
  <h1>Simple pricing</h1>
  <p>Start free. Upgrade only when you have more unpaid invoices than the free plan covers.</p>
  <table><tr><th>Plan</th><th>Active invoices</th><th>Price</th></tr>
  <tr><td><strong>Free</strong></td><td>3</td><td>$0</td></tr>
  <tr><td><strong>Starter</strong></td><td>25</td><td>$19 / month</td></tr>
  <tr><td><strong>Pro</strong></td><td>100</td><td>$49 / month</td></tr></table>
  <p>Every plan includes the full reminder sequence, editable templates, CSV import, and the dashboard. Pay with USDT on BNB Smart Chain — no card needed. Choose a plan and pay the exact amount; your plan upgrades automatically once the payment is verified on-chain, and lasts 30 days.</p>
  <p><a class="btn" href="/pay?plan=starter">Pay $19 USDT — Starter</a> &nbsp; <a class="btn" href="/pay?plan=pro">Pay $49 USDT — Pro</a> &nbsp; <a class="btn ghost" href="/signup">Start free</a></p>`, '/pricing', {
    description: 'Invoice Chaser pricing: free for 3 active invoices, Starter $19/month for 25, Pro $49/month for 100. Every plan includes the full day 7, 14 and 30 sequence.',
    jsonld: webPageJsonld('/pricing', 'Pricing', 'Invoice Chaser pricing: free for 3 active invoices, Starter $19/month for 25, Pro $49/month for 100. Every plan includes the full day 7, 14 and 30 sequence.'),
  });
}

export function payPage(plan, notice) {
  const price = plan === 'pro' ? 49 : 19;
  const limit = plan === 'pro' ? 100 : 25;
  const name = plan === 'pro' ? 'Pro' : 'Starter';
  const note = notice ? `<div class="card" style="border-left:5px solid ${notice.type === 'success' ? '#0b6b5e' : '#b91c1c'}"><p style="margin:0">${notice.text}</p></div>` : '';
  return layout('Pay with USDT — ' + name, `
  <h1>Pay for ${name} — $${price}</h1>
  <p>${name} gives you ${limit} active invoices, the full day 7, 14 and 30 reminder sequence, editable templates, CSV import, and the dashboard — for 30 days from the moment your payment is verified.</p>
  ${note}
  <div class="card"><h3 style="margin-top:0">Step 1 — Send exactly $${price} USDT</h3>
  <p>Send <strong>$${price} USDT</strong> on <strong>BNB Smart Chain (BEP-20)</strong> to this wallet. Copy the address exactly — do not type it by hand.</p>
  <p><code style="word-break:break-all">0xB202F2AB1257de36c0A52f8d1c227CCba4a95Fd2</code></p>
  <p class="note" style="color:#b91c1c"><strong>BNB Smart Chain only.</strong> USDT sent on Ethereum, Tron, or any other network will not be detected and cannot be recovered. Send exactly $${price} — a different amount will not upgrade your plan automatically.</p></div>
  <div class="card"><h3 style="margin-top:0">Step 2 — Paste your transaction hash</h3>
  <p>After sending, paste the transaction hash (it starts with 0x) below. We check BNB Smart Chain for the exact payment and upgrade your plan automatically — usually within a minute of confirmation.</p>
  <form method="POST" action="/api/payments/submit">
  <input type="hidden" name="plan" value="${plan}">
  <p><input type="text" name="tx_hash" placeholder="0x…" required style="width:100%;max-width:560px"></p>
  <p><button class="btn" type="submit">Verify payment and activate ${name}</button></p>
  </form>
  <p class="note">You must be signed in to submit a payment. Crypto payments are final — USDT cannot be reversed once sent, so double-check the amount and address before you send. Your plan lasts 30 days; renew the same way before it expires.</p></div>
  <p><a href="/pricing">Back to pricing</a> · <a href="/faq">Questions? Read the FAQ</a></p>`, '/pay', {
    robots: 'noindex, follow',
    description: 'Pay for Invoice Chaser ' + name + ' ($' + price + '/month, ' + limit + ' active invoices) with USDT on BNB Smart Chain. Payment is verified on-chain and the plan activates automatically.',
  });
}

export function templatesPage() {
  const faqJsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      { '@type': 'Question', name: 'When should I send each reminder template?', acceptedAnswer: { '@type': 'Answer', text: 'Send the polite nudge 7 days after the due date, the firmer follow-up at day 14, and the final notice at day 30. The day 7 email assumes the payment was forgotten; day 14 states the invoice is overdue; day 30 asks for payment now or a payment plan.' } },
      { '@type': 'Question', name: 'What should the subject line of a reminder email say?', acceptedAnswer: { '@type': 'Answer', text: 'Put the amount and the due date in the subject, for example "Friendly reminder: invoice $250 was due 1 November". Keep it factual and under about 60 characters, and avoid ALL CAPS and words like URGENT that trigger spam filters.' } },
      { '@type': 'Question', name: 'What do I change in a template for a different client?', acceptedAnswer: { '@type': 'Answer', text: 'Replace every placeholder — client name, amount, due date, payment link and your business name — and adjust the tone: shorter and warmer for a regular client, more formal for a large company, with their purchase-order number if they use one. Never send a reminder with the wrong amount or date.' } },
      { '@type': 'Question', name: 'What do I do if the client replies to a reminder?', acceptedAnswer: { '@type': 'Answer', text: 'If they paid, mark the invoice paid and the sequence stops. If they dispute the invoice, pause the reminders and fix the invoice first. If they promise a date, pause until that date and resume chasing if it passes unpaid. If there is no reply after the day 30 final notice, call them.' } },
    ],
  });
  return layout('Sample reminder templates', `
  <h1>Sample reminder templates</h1>
  <p>These are the three reminder templates Invoice Chaser sends automatically — a polite nudge at day 7, a firmer follow-up at day 14, and a final notice at day 30. They are free to copy, work for any freelancer or small business, and use placeholders for the client, amount, due date, payment link and business name.</p>
  <p>These are the three default templates every account starts with. You can rewrite all of them. Placeholders: <code>{{client}}</code>, <code>{{amount}}</code>, <code>{{due_date}}</code>, <code>{{pay_link}}</code>, <code>{{business_name}}</code>.</p>
  <p>Want the reasoning behind each one — when to send it and what to change? Read the <a href="/blog/invoice-reminder-templates">invoice reminder templates guide</a>, or browse all <a href="/blog">guides for getting paid</a>.</p>
  <div class="card"><h3>Day 7 — Polite nudge</h3><p><strong>Subject:</strong> Friendly reminder: invoice {{amount}} was due {{due_date}}</p><p>Hi {{client}},<br><br>Just a friendly nudge — invoice {{amount}} was due on {{due_date}} and we have not seen the payment yet.<br><br>If you have already paid, please ignore this message. Otherwise you can pay here:<br>{{pay_link}}<br><br>Thanks so much,<br>{{business_name}}</p></div>
  <div class="card"><h3>Day 14 — Firmer follow-up</h3><p><strong>Subject:</strong> Second reminder: invoice {{amount}} is now overdue</p><p>Hi {{client}},<br><br>This is a second reminder that invoice {{amount}}, due on {{due_date}}, is still unpaid.<br><br>Please arrange payment as soon as you can, or reply to this email if there is an issue with the invoice:<br>{{pay_link}}<br><br>Thanks,<br>{{business_name}}</p></div>
  <div class="card"><h3>Day 30 — Final notice</h3><p><strong>Subject:</strong> Final notice: invoice {{amount}} overdue since {{due_date}}</p><p>Hi {{client}},<br><br>This is a final notice for invoice {{amount}}, which was due on {{due_date}} and remains unpaid.<br><br>Please pay now or contact us urgently to agree a payment plan:<br>{{pay_link}}<br><br>{{business_name}}</p></div>
  <h2>When to send each template</h2>
  <p><strong>Day 7 — polite nudge.</strong> Send it a week after the due date. Assume the payment was forgotten, not refused: most late payments are an invoice that slipped down the client's inbox. Keep it short, friendly, and give the payment link.</p>
  <p><strong>Day 14 — firmer follow-up.</strong> Two weeks overdue is no longer a slip. State plainly that the invoice is overdue, ask for payment or a reply, and invite the client to flag any problem with the invoice now rather than later.</p>
  <p><strong>Day 30 — final notice.</strong> A month overdue needs a deadline: pay now, or reply with a payment plan. Say what happens next — pausing further work — so the client knows this is the last written step before a phone call.</p>
  <p>Want a heads-up before the due date as well? The <a href="/invoice-reminder-email-template">invoice reminder email templates page</a> has a pre-due-date template and a generator that fills in your details.</p>
  <h2>Subject-line tips</h2>
  <p>Put the amount and the due date in the subject — "Friendly reminder: invoice $250 was due 1 November" tells the client everything before they open the email. Keep subjects factual and under about 60 characters so they are not cut off on a phone. Avoid ALL CAPS and words like URGENT or FINAL WARNING in the first two emails: they trigger spam filters and burn goodwill you may still need. Save the firm language for the day 30 subject, where it is honest.</p>
  <h2>What to change for different clients</h2>
  <p>Replace every placeholder before sending — a reminder with the wrong amount or date destroys your credibility for the whole chase. Then adjust the tone: shorter and warmer for a regular client you want to keep, more formal for a large company, and add their purchase-order or reference number if they use one. For a client who always pays late but always pays, keep day 7 gentle and skip straight to the point at day 14. For a first-time client, keep all three steps and do not soften the day 30 notice. The payment link should be the same single link in every email — never offer three ways to pay in one message.</p>
  <h2>What to do if the client replies</h2>
  <p><strong>They paid.</strong> Mark the invoice paid in your dashboard and every pending reminder for it stops immediately — nobody gets chased after paying.</p>
  <p><strong>They dispute the invoice.</strong> Pause the reminders and fix the invoice first. Chasing a wrong invoice is worse than waiting a day.</p>
  <p><strong>They promise a date.</strong> Pause the sequence until that date, then resume chasing the day after if nothing arrives. Write the promised date down; do not rely on memory.</p>
  <p><strong>No reply after day 30.</strong> Call them. A phone call resolves what email cannot, and three written reminders plus a call is a reasonable record if you later need to escalate. Charging a late fee? Work it out with the <a href="/us-late-fee-calculator">US late fee calculator with state caps</a> first — a fee can usually only be charged if it was in your agreed terms before the work started.</p>
  <h2>Frequently asked questions</h2>
  <div class="card"><h3>When should I send each reminder template?</h3><p>Send the polite nudge 7 days after the due date, the firmer follow-up at day 14, and the final notice at day 30. The day 7 email assumes the payment was forgotten; day 14 states the invoice is overdue; day 30 asks for payment now or a payment plan.</p></div>
  <div class="card"><h3>What should the subject line of a reminder email say?</h3><p>Put the amount and the due date in the subject, for example "Friendly reminder: invoice $250 was due 1 November". Keep it factual and under about 60 characters, and avoid ALL CAPS and words like URGENT that trigger spam filters.</p></div>
  <div class="card"><h3>What do I change in a template for a different client?</h3><p>Replace every placeholder — client name, amount, due date, payment link and your business name — and adjust the tone: shorter and warmer for a regular client, more formal for a large company, with their purchase-order number if they use one. Never send a reminder with the wrong amount or date.</p></div>
  <div class="card"><h3>What do I do if the client replies to a reminder?</h3><p>If they paid, mark the invoice paid and the sequence stops. If they dispute the invoice, pause the reminders and fix the invoice first. If they promise a date, pause until that date and resume chasing if it passes unpaid. If there is no reply after the day 30 final notice, call them.</p></div>`, '/templates', {
    description: 'Free invoice reminder email templates: a polite day 7 nudge, a firmer day 14 follow-up, and a day 30 final notice, with placeholders for client and amount.',
    jsonld: faqJsonld,
    breadcrumbs: [['Sample templates', '/templates']],
  });
}

export function faqPage() {
  const qa = [
    ['Does Invoice Chaser touch my money?', 'For your clients\u2019 money: no. Invoice Chaser never holds client funds or takes a cut — clients pay you through your own payment link or bank details. The only payment Invoice Chaser itself takes is your plan subscription, paid in USDT on BNB Smart Chain.'],
    ['What happens when a client pays?', 'Mark the invoice paid in your dashboard and every pending reminder for it stops immediately. Nothing further is sent for that invoice.'],
    ['Can I pause chasing one client?', 'Yes. Pause any invoice while a query is being sorted out. Paused invoices send nothing until you resume them.'],
    ['Do I need accounting software?', 'No. Invoices are typed in or imported from a CSV. No Xero, QuickBooks, or other integration is required.'],
    ['What if a client replies to a reminder?', 'Replies go to your own email inbox (reminders are sent from your business). If a client promises payment or disputes the invoice, pause it from your dashboard.'],
    ['Can a reminder be sent twice by mistake?', 'No. Every reminder is recorded as sent the moment it goes out, and the daily job only ever picks up reminders still marked pending.'],
    ['Is there a free plan?', 'Yes — 3 active invoices, free, with the full sequence and templates. Starter ($19/month, 25 invoices) and Pro ($49/month, 100 invoices) are paid from the payment page in USDT on BNB Smart Chain; the plan activates automatically once the payment is verified on-chain.'],
    ['Will you show ads?', 'Not in this version. If display advertising is added later, it will appear only on public pages like this one — never inside your private dashboard, login, signup, settings, or payment pages.'],
    ['How much does Invoice Chaser cost?', 'Free covers 3 active invoices. Starter is $19 a month for 25 active invoices and Pro is $49 a month for 100. Every plan includes the full day 7, 14 and 30 sequence, editable templates, CSV import and the dashboard. A paid plan lasts 30 days from the moment the payment is verified.'],
    ['How do I pay for a plan?', 'With USDT on BNB Smart Chain (BEP-20). Send the exact plan amount to the wallet address on the payment page, then paste your transaction hash — the payment is verified on-chain and the plan activates automatically, usually within a minute of confirmation. Crypto payments are final, so double-check the amount and the address before you send.'],
    ['Can I change my reminder templates?', 'Yes. All three templates are plain text you can rewrite in your own voice, with placeholders for client, amount, due date, pay link and business name. The samples on the templates page are the defaults every account starts with.'],
    ['How are reminders sent?', 'By email, from your business. Every morning the app checks which invoices are overdue and unpaid, and sends the next step in the sequence — day 7 polite, day 14 firmer, day 30 final. Replies from clients go to your own email inbox.'],
    ['Can I import invoices from a spreadsheet?', 'Yes. Import a CSV with columns for client name, client email, amount and due date. An optional pay-link column puts your own payment link into every reminder for that invoice.'],
    ['Is my clients\u2019 data private?', 'Yes. Your clients\u2019 details are used only to send the reminders you asked for — never sold, and never used to move money. Delete an invoice and it is gone from your dashboard. To delete your whole account, contact us through the contact page.'],
    ['Does Invoice Chaser work outside the US?', 'Yes. Accounts work in USD, EUR, GBP and INR, and the free tools work anywhere. Late-fee rules differ by country and, in the US, by state — check your local rules before adding a fee to an invoice.'],
    ['Can I charge a late fee on an overdue invoice?', 'Usually yes, but only if the late fee was in your agreed payment terms before the work started. A fee invented after the invoice is already late is hard to enforce. Work out the fee with the US late fee calculator and check your state\u2019s cap.'],
    ['Can I use the free tools without signing up?', 'Yes. All eight free tools — the reminder generator, invoice template, late fee calculators, reminder templates, cash flow forecast, irregular income budget and expense tracker — run in your browser with no sign-up and nothing leaves your browser.'],
    ['What happens when my plan expires?', 'Your account falls back to the free plan: 3 active invoices. A lapsed plan never keeps the higher limit by accident. Renew the same way before it expires to keep the higher limit.'],
  ];
  const jsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  });
  return layout('Invoice Chaser FAQ — pricing, late fees & free tools', `
  <h1>Frequently asked questions</h1>
  <p>Invoice Chaser is automatic invoice-reminder software for freelancers and solo trades: it sends polite, firmer, then final email reminders at day 7, 14 and 30 after an invoice is due. The free plan covers 3 active invoices; paid plans are $19 or $49 a month, paid in USDT. The answers below cover money, payments, pausing, privacy and the free tools.</p>
  <div class="card"><h3>Does Invoice Chaser touch my money?</h3><p>For your clients' money: no. Invoice Chaser never holds client funds or takes a cut — clients pay you through your own payment link or bank details. The only payment Invoice Chaser itself takes is your plan subscription, paid in USDT on BNB Smart Chain.</p></div>
  <div class="card"><h3>What happens when a client pays?</h3><p>Mark the invoice paid in your dashboard and every pending reminder for it stops immediately. Nothing further is sent for that invoice.</p></div>
  <div class="card"><h3>Can I pause chasing one client?</h3><p>Yes. Pause any invoice while a query is being sorted out. Paused invoices send nothing until you resume them.</p></div>
  <div class="card"><h3>Do I need accounting software?</h3><p>No. Invoices are typed in or imported from a CSV. No Xero, QuickBooks, or other integration is required.</p></div>
  <div class="card"><h3>What if a client replies to a reminder?</h3><p>Replies go to your own email inbox (reminders are sent from your business). If a client promises payment or disputes the invoice, pause it from your dashboard — automatic reply classification is a planned feature, not a v1 promise.</p></div>
  <div class="card"><h3>Can a reminder be sent twice by mistake?</h3><p>No. Every reminder is recorded as sent the moment it goes out, and the daily job only ever picks up reminders still marked pending.</p></div>
  <div class="card"><h3>Is there a free plan?</h3><p>Yes — 3 active invoices, free, with the full sequence and templates. Starter ($19/month, 25 invoices) and Pro ($49/month, 100 invoices) are paid from the <a href="/pay">payment page</a> in USDT on BNB Smart Chain; the plan activates automatically once the payment is verified on-chain.</p></div>
  <div class="card"><h3>Will you show ads?</h3><p>Not in this version. If display advertising is added later, it will appear only on public pages like this one — never inside your private dashboard, login, signup, settings, or payment pages.</p></div>
  <div class="card"><h3>How much does Invoice Chaser cost?</h3><p>Free covers 3 active invoices. Starter is $19 a month for 25 active invoices and Pro is $49 a month for 100. Every plan includes the full day 7, 14 and 30 sequence, editable templates, CSV import and the dashboard. A paid plan lasts 30 days from the moment the payment is verified.</p></div>
  <div class="card"><h3>How do I pay for a plan?</h3><p>With USDT on BNB Smart Chain (BEP-20). Send the exact plan amount to the wallet address on the <a href="/pay">payment page</a>, then paste your transaction hash — the payment is verified on-chain and the plan activates automatically, usually within a minute of confirmation. Crypto payments are final, so double-check the amount and the address before you send.</p></div>
  <div class="card"><h3>Can I change my reminder templates?</h3><p>Yes. All three templates are plain text you can rewrite in your own voice, with placeholders for client, amount, due date, pay link and business name. The samples on the <a href="/templates">templates page</a> are the defaults every account starts with.</p></div>
  <div class="card"><h3>How are reminders sent?</h3><p>By email, from your business. Every morning the app checks which invoices are overdue and unpaid, and sends the next step in the sequence — day 7 polite, day 14 firmer, day 30 final. Replies from clients go to your own email inbox.</p></div>
  <div class="card"><h3>Can I import invoices from a spreadsheet?</h3><p>Yes. Import a CSV with columns for client name, client email, amount and due date. An optional pay-link column puts your own payment link into every reminder for that invoice.</p></div>
  <div class="card"><h3>Is my clients' data private?</h3><p>Yes. Your clients' details are used only to send the reminders you asked for — never sold, and never used to move money. Delete an invoice and it is gone from your dashboard. To delete your whole account, contact us through the <a href="/contact">contact page</a>.</p></div>
  <div class="card"><h3>Does Invoice Chaser work outside the US?</h3><p>Yes. Accounts work in USD, EUR, GBP and INR, and the free tools work anywhere. Late-fee rules differ by country and, in the US, by state — check your local rules before adding a fee to an invoice.</p></div>
  <div class="card"><h3>Can I charge a late fee on an overdue invoice?</h3><p>Usually yes, but only if the late fee was in your agreed payment terms before the work started. A fee invented after the invoice is already late is hard to enforce. Work out the fee with the <a href="/us-late-fee-calculator">US late fee calculator</a> and check your state's cap.</p></div>
  <div class="card"><h3>Can I use the free tools without signing up?</h3><p>Yes. All eight free tools — the reminder generator, invoice template, late fee calculators, reminder templates, cash flow forecast, irregular income budget and expense tracker — run in your browser with no sign-up and nothing leaves your browser.</p></div>
  <div class="card"><h3>What happens when my plan expires?</h3><p>Your account falls back to the free plan: 3 active invoices. A lapsed plan never keeps the higher limit by accident. Renew the same way before it expires to keep the higher limit.</p></div>`, '/faq', {
    description: 'Answers on Invoice Chaser pricing, late fees, the day 7/14/30 reminder sequence and privacy — plus all eight free tools, no sign-up needed.',
    jsonld,
    breadcrumbs: [['FAQ', '/faq']],
  });
}

export function aboutPage() {
  return layout('About', `
  <h1>About Invoice Chaser</h1>
  <p>Invoice Chaser exists for one frustrating, ordinary problem: freelancers and solo trades send an invoice, then forget — or dread — the follow-up, while the money sits unpaid. Accounting tools generate the invoice and stop; this tool handles what happens after it.</p>
  <p>It is a small, focused product: one workflow (remind, escalate, stop when paid), email only, no per-customer service, no money movement between you and your clients. It is built for people who work from a phone and a spreadsheet, not a finance department.</p>`, '/about', {
    description: 'About Invoice Chaser: automatic invoice reminders for freelancers and solo trades — one workflow (remind, escalate, stop when paid), email only.',
    jsonld: webPageJsonld('/about', 'About Invoice Chaser', 'About Invoice Chaser: automatic invoice reminders for freelancers and solo trades — one workflow (remind, escalate, stop when paid), email only.'),
  });
}

export function contactPage() {
  return layout('Contact', `
  <h1>Contact</h1>
  <p>Questions, feedback, or a bug to report? Send a message and it is stored for the site owner to read.</p>
  <form method="post" action="/api/contact" id="contactForm">
    <label for="name">Name</label><input id="name" name="name" required>
    <label for="email">Email</label><input id="email" name="email" type="email" required>
    <label for="message">Message</label><textarea id="message" name="message" rows="5" required></textarea>
    <p><button class="btn" type="submit">Send message</button></p>
  </form>
  <p id="contactResult"></p>
  <script>
  document.getElementById('contactForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: document.getElementById('name').value, email: document.getElementById('email').value, message: document.getElementById('message').value }) });
    document.getElementById('contactResult').textContent = res.ok ? 'Thanks — your message was received.' : 'Something went wrong. Please try again.';
    if (res.ok) e.target.reset();
  });
  </script>`, '/contact', { description: 'Contact Invoice Chaser: questions, feedback, or a bug to report about automatic invoice reminders.', jsonld: webPageJsonld('/contact', 'Contact', 'Contact Invoice Chaser: questions, feedback, or a bug to report about automatic invoice reminders.') });
}

export function privacyPage() {
  return layout('Privacy', `
  <h1>Privacy</h1>
  <p><strong>What we collect.</strong> Your account email, business name, and the invoices you enter (client names, client emails, amounts, due dates, and any pay link you paste). We also store the reminders we send on your behalf and your email templates.</p>
  <p><strong>What we never do.</strong> We never process payments, hold your money, or sell your data. Your clients' details are used only to send the reminders you asked for.</p>
  <p><strong>Cookies.</strong> We use one strictly necessary cookie to keep you signed in. We do not use tracking cookies in this version.</p>
  <p><strong>Future advertising.</strong> If display advertising (for example Google AdSense) is enabled later, Google and its partners may use cookies to serve ads on public pages of this site. Those cookies will never be used inside private pages (dashboard, login, signup, settings), and this page will be updated before any ad code goes live.</p>
  <p><strong>Deletion.</strong> Delete an invoice and it is gone from your dashboard. To delete your whole account, contact us through the contact page.</p>`, '/privacy', { description: 'Invoice Chaser privacy: what we collect, what we never do, cookies, future advertising, and deletion.', jsonld: webPageJsonld('/privacy', 'Privacy', 'Invoice Chaser privacy: what we collect, what we never do, cookies, future advertising, and deletion.') });
}

export function loginPage(error) {
  return layout('Sign in', `
  <h1>Sign in</h1>
  ${error ? '<div class="note">' + esc(error) + '</div>' : ''}
  <form method="post" action="/api/auth/login">
    <label for="email">Email</label><input id="email" name="email" type="email" required>
    <label for="password">Password</label><input id="password" name="password" type="password" required>
    <p><button class="btn" type="submit">Sign in</button></p>
  </form>
  <p>No account yet? <a href="/signup">Create a free account</a>.</p>`, '/login', { robots: 'noindex, follow' });
}

export function signupPage(error) {
  return layout('Create your free account', `
  <h1>Create your free account</h1>
  <p>Free for up to 3 active invoices. No card required.</p>
  ${error ? '<div class="note">' + esc(error) + '</div>' : ''}
  <form method="post" action="/api/auth/signup">
    <label for="email">Email</label><input id="email" name="email" type="email" required>
    <label for="business">Business name</label><input id="business" name="business" required>
    <label for="password">Password (at least 8 characters)</label><input id="password" name="password" type="password" required minlength="8">
    <p><button class="btn" type="submit">Create account</button></p>
  </form>
  <p>Already have an account? <a href="/login">Sign in</a>.</p>`, '/signup', { robots: 'noindex, follow' });
}

function articleJsonld(path, headline, description) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    author: { '@type': 'Organization', name: 'Invoice Chaser', url: SITE_URL + '/' },
    publisher: { '@type': 'Organization', name: 'Invoice Chaser', url: SITE_URL + '/' },
    mainEntityOfPage: SITE_URL + path,
  });
}

export function blogIndexPage() {
  return layout('Guides for getting paid', `
  <h1>Guides for getting paid</h1>
  <p>Practical guides for freelancers and solo trades on chasing unpaid invoices without losing the client — or your temper.</p>
  <div class="card"><h3><a href="/blog/payment-reminder-email">How to write a payment reminder email that actually gets paid</a></h3><p>The five parts every reminder needs, subject lines that get opened, and the tone ladder from friendly nudge to final notice.</p></div>
  <div class="card"><h3><a href="/blog/client-not-paying">What to do when a client doesn't pay your invoice</a></h3><p>Work through the steps in order: check the boring stuff first, remind, call, set a deadline, pause work — and what to do before the next invoice so it doesn't happen again.</p></div>
  <div class="card"><h3><a href="/blog/invoice-reminder-templates">Invoice reminder email templates for freelancers</a></h3><p>Three ready-to-use templates — day 7 polite, day 14 firmer, day 30 final — with the placeholders explained and tips for making them sound like you.</p></div>
  <div class="card"><h3><a href="/blog/late-fee">How to charge a late fee on an unpaid invoice</a></h3><p>Standard rates, what your terms must say, how to calculate the fee, and what to do if the client refuses — with a free calculator.</p></div>`, '/blog', {
    description: 'Guides for freelancers on getting paid: reminder emails, clients who do not pay, templates, and charging late fees.',
    jsonld: JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Blog', name: 'Guides for getting paid', description: 'Practical guides for freelancers and solo trades on chasing unpaid invoices without losing the client — or your temper.', url: SITE_URL + '/blog', isPartOf: { '@type': 'WebSite', name: 'Invoice Chaser', url: SITE_URL + '/' } },
        itemListJsonld('Guides for getting paid', ['/blog/payment-reminder-email', '/blog/client-not-paying', '/blog/invoice-reminder-templates', '/blog/late-fee']),
      ],
    }),
  });
}

export function articlePaymentReminderEmail() {
  const path = '/blog/payment-reminder-email';
  const headline = 'How to write a payment reminder email that gets paid';
  const description = 'A payment reminder email works when it is polite, specific, and makes paying easy. Here are the five parts every reminder needs, plus a full example.';
  return layout(headline, `
  <h1>${headline}</h1>
  <p>Most late payments are not disputes. The client meant to pay, the invoice slipped down their inbox, and nobody followed up. A good reminder email fixes exactly that — it jogs the memory, removes every obstacle to paying, and keeps the relationship intact. A bad one does the opposite: it sounds angry, vague, or accusatory, and the client puts it off again.</p>
  <h2>Why most reminders fail</h2>
  <p>Three common faults kill otherwise fair reminders. First, vagueness: an email that says "just checking in on my invoice" without an amount, a date, or an invoice number forces the client to go digging — and they will do it later, which means never. Second, no clear action: if there is no pay link or payment instruction, even a willing client has to work out how to pay. Third, the wrong tone: opening with a threat on the first reminder burns goodwill you may need later, while being too apologetic about asking for your own money signals that payment is optional. It is not.</p>
  <h2>The five parts of a reminder that works</h2>
  <p><strong>1. A subject line that says what it is.</strong> "Friendly reminder: invoice $100 was due 10 November" beats "Quick question" every time. The client should know in one glance what the email is about and whether it needs them today.</p>
  <p><strong>2. A friendly opener that assumes the best.</strong> "Just a friendly nudge — this may simply have been forgotten" costs nothing and keeps the door open. Assume forgetfulness, not bad faith, until you have evidence otherwise.</p>
  <p><strong>3. The facts, all in one place.</strong> Invoice number, amount, due date. Never make the client search for these. One line is enough: "Invoice INV-014, $100, due 10 November."</p>
  <p><strong>4. One clear action.</strong> A single pay link, or one set of payment instructions. If you give three ways to pay and a paragraph of bank details, you have given them a reason to postpone.</p>
  <p><strong>5. A polite close with an out.</strong> "If you have already paid, please ignore this message" removes the embarrassment of a client who paid yesterday. End with your name and business, not a legal threat.</p>
  <h2>The tone ladder: day 7, day 14, day 30</h2>
  <p>One reminder is rarely the whole story. A sequence works better than a single email because it escalates gradually. Day 7 is a polite nudge that assumes forgetfulness. Day 14 is firmer: it states the invoice is now overdue and asks for payment or a reply. Day 30 is a final notice: it asks for payment now or a payment plan, and it is the right place — the only place — to mention next steps. Sending the day 30 tone on day 7 is the fastest way to lose a client; sending the day 7 tone on day 30 is the fastest way to never be paid.</p>
  <h2>A full example (day 7)</h2>
  <div class="card"><p><strong>Subject:</strong> Friendly reminder: invoice $100 was due 10 November</p><p>Hi Sarah,<br><br>Just a friendly nudge — invoice INV-014 for $100 was due on 10 November and we have not seen the payment yet.<br><br>If you have already paid, please ignore this message. Otherwise you can pay here:<br>[your pay link]<br><br>Thanks so much,<br>Alex, Alex Plumbing</p></div>
  <h2>Mistakes to avoid</h2>
  <p>Do not threaten consequences in the first reminder. Do not copy in the client's boss or team to apply pressure — it embarrasses people and rarely speeds payment. Do not send the same email twice because you forgot you sent it; duplicate reminders make you look disorganised and train clients to ignore you. And do not chase by email forever: if two written reminders get no reply, a short phone call resolves what email cannot, because it is much harder to ignore a person than an inbox.</p>
  <h2>Make it automatic</h2>
  <p>The hardest part of reminders is not writing one — it is sending the second and third on time, every time, for every invoice. That is what Invoice Chaser does: you add the invoice once, and the day 7, 14 and 30 reminders go out on schedule in your own words, with your own pay link in every message. The free plan covers 3 active invoices, and you can <a href="/signup">start free here</a>. The full set of default templates is on the <a href="/templates">sample templates page</a>. Or generate a single reminder right now with the <a href="/reminder-email-generator">free reminder email generator</a>.</p>
  <p>Related: <a href="/blog/client-not-paying">What to do when a client doesn't pay your invoice</a> · <a href="/blog/invoice-reminder-templates">Invoice reminder email templates for freelancers</a></p>`, path, { description, jsonld: articleJsonld(path, headline, description), breadcrumbs: [['Guides', '/blog'], [headline, path]] });
}

export function articleClientNotPaying() {
  const path = '/blog/client-not-paying';
  const headline = "What to do when a client doesn't pay your invoice";
  const description = 'When a client does not pay: check the boring stuff, remind politely, call, set a firm deadline, pause work, and prevent it next time.';
  return layout(headline, `
  <h1>${headline}</h1>
  <p>An unpaid invoice is stressful because it mixes money with a relationship. The way through it is to work the steps in order, from the least confrontational to the firmest, and to give each step a fair chance before moving on. Jumping straight to threats feels satisfying for an afternoon and usually costs you the client and the payment both.</p>
  <h2>Step 0: check the boring stuff first</h2>
  <p>Before you assume bad faith, rule out the unglamorous causes. Did the invoice actually reach the right person — not a general inbox, not an ex-employee? Is the amount right, and does it match what was quoted? Did you include how to pay? A surprising share of "unpaid" invoices turn out to be an email in spam, an invoice sent to the wrong address, or a client waiting on a corrected invoice. Fixing one of these takes five minutes and saves weeks.</p>
  <h2>Step 1: send a polite reminder (around day 7)</h2>
  <p>Send a short, friendly reminder with the invoice number, amount, due date, and a pay link. Assume it was forgotten. Most late payments resolve right here — which is why a reminder sequence matters more than any single dramatic action. If you want the wording, see <a href="/blog/payment-reminder-email">how to write a payment reminder email that actually gets paid</a>.</p>
  <h2>Step 2: call them</h2>
  <p>If a second written reminder gets no reply, pick up the phone. A call is harder to ignore than an inbox, and it tells you in two minutes what email cannot: whether there is a query, a cash-flow problem, or simply a busy person who keeps meaning to pay. Stay calm and factual, ask when payment will be made, and write down what they say. A promised date from a call is worth more than three unanswered emails.</p>
  <h2>Step 3: send a firmer written notice with a deadline (around day 14–30)</h2>
  <p>Put it in writing: the amount, the original due date, and a specific date by which payment (or a payment plan) is needed. A deadline turns an open-ended chase into a decision. This is also the point to state, plainly and without anger, what happens next if the deadline passes — for example, that work will pause, or that the matter will be passed on. Only promise consequences you are actually prepared to follow through on.</p>
  <h2>Step 4: pause future work</h2>
  <p>Do not keep delivering work to a client who has not paid for the last job. Pausing is not punishment; it is the natural consequence, and it is often the moment a client finds the money. Tell them clearly that work resumes when the account is current. If the client genuinely cannot pay at once, a written payment plan — dates and amounts — is better than an indefinite wait.</p>
  <h2>Step 5: late fees, only if they were agreed</h2>
  <p>A late fee only helps if it was in your terms or contract before the work started. Adding one after the fact, in anger, usually creates a dispute about the fee instead of payment of the invoice. For the next job, put payment terms in writing up front: due date, what happens if payment is late, and a deposit for larger jobs. Work out what the fee comes to with the <a href="/late-fee-calculator">free late fee calculator</a>.</p>
  <h2>Last resorts: mediation and small claims</h2>
  <p>If everything above fails, the remaining routes are mediation or a small-claims process. The rules, limits, and costs vary by country and region, and the effort is only worth it above a certain amount — chasing a small invoice through a court often costs more in time than the invoice is worth. For a large sum, get professional advice before acting rather than relying on general guidance from an article. Keep every email, invoice, and note of every call: a paper trail is what makes any formal route possible.</p>
  <h2>Prevent the next one</h2>
  <p>The cheapest unpaid invoice is the one that never happens. Ask for a deposit on larger jobs. Put payment terms on every invoice. Include a pay link so paying takes one click. And put reminders on a schedule — day 7, day 14, day 30 — instead of relying on memory, because memory is exactly what fails when you are busy doing the work. Invoice Chaser runs that schedule for you; the <a href="/signup">free plan covers 3 active invoices</a>.</p>
  <p>Related: <a href="/blog/payment-reminder-email">How to write a payment reminder email that actually gets paid</a> · <a href="/blog/invoice-reminder-templates">Invoice reminder email templates for freelancers</a></p>`, path, { description, jsonld: articleJsonld(path, headline, description), breadcrumbs: [['Guides', '/blog'], [headline, path]] });
}

export function articleReminderTemplates() {
  const path = '/blog/invoice-reminder-templates';
  const headline = 'Invoice reminder email templates for freelancers';
  const description = 'Three ready-to-use invoice reminder email templates: a polite day 7 nudge, a firmer day 14 follow-up, and a day 30 final notice, with placeholders explained.';
  return layout(headline, `
  <h1>${headline}</h1>
  <p>Copy these, replace the placeholders, and send. They follow the day 7, 14 and 30 sequence: each one is a little firmer than the last, and none of them burns the relationship before it has to. Placeholders: <code>{{client}}</code> is the client name, <code>{{amount}}</code> is the invoice amount, <code>{{due_date}}</code> is the original due date, <code>{{pay_link}}</code> is your payment link, <code>{{business_name}}</code> is your business name.</p>
  <h2>Template 1 — Day 7, polite nudge</h2>
  <div class="card"><p><strong>Subject:</strong> Friendly reminder: invoice {{amount}} was due {{due_date}}</p><p>Hi {{client}},<br><br>Just a friendly nudge — invoice {{amount}} was due on {{due_date}} and we have not seen the payment yet.<br><br>If you have already paid, please ignore this message. Otherwise you can pay here:<br>{{pay_link}}<br><br>Thanks so much,<br>{{business_name}}</p></div>
  <p>Use this for the first reminder, about a week after the due date. The tone assumes forgetfulness, and the "already paid" line saves an embarrassed client from an awkward reply.</p>
  <h2>Template 2 — Day 14, firmer follow-up</h2>
  <div class="card"><p><strong>Subject:</strong> Second reminder: invoice {{amount}} is now overdue</p><p>Hi {{client}},<br><br>This is a second reminder that invoice {{amount}}, due on {{due_date}}, is still unpaid.<br><br>Please arrange payment as soon as you can, or reply to this email if there is an issue with the invoice:<br>{{pay_link}}<br><br>Thanks,<br>{{business_name}}</p></div>
  <p>The change in tone is deliberate: "second reminder" and "still unpaid" signal that this is no longer a nudge, while the invitation to reply catches genuine queries before they become excuses.</p>
  <h2>Template 3 — Day 30, final notice</h2>
  <div class="card"><p><strong>Subject:</strong> Final notice: invoice {{amount}} overdue since {{due_date}}</p><p>Hi {{client}},<br><br>This is a final notice for invoice {{amount}}, which was due on {{due_date}} and remains unpaid.<br><br>Please pay now or contact us urgently to agree a payment plan:<br>{{pay_link}}<br><br>{{business_name}}</p></div>
  <p>Short, direct, and the right place to ask for a payment plan as the alternative to payment. If this gets no reply, the next step is a phone call, not a fourth email — see <a href="/blog/client-not-paying">what to do when a client doesn't pay</a>.</p>
  <h2>How to make them sound like you</h2>
  <p>Swap "Hi" for whatever you normally use. If you are on first-name terms, use the first name; if the client is a company, address the person who approved the work. Keep the facts line intact — amount, due date, pay link — and rewrite the sentences around it in your own voice. One link only: two pay links do not double the chance of payment, they halve the chance the client clicks either. And never send a template without checking the amount and date first; a reminder with the wrong amount destroys your credibility for the whole chase.</p>
  <h2>Use them automatically</h2>
  <p>These three templates are the defaults every Invoice Chaser account starts with, and you can rewrite all of them. Add an invoice once and the day 7, 14 and 30 reminders go out on schedule, in your words, with your pay link. The <a href="/signup">free plan covers 3 active invoices</a>, and the full set lives on the <a href="/templates">sample templates page</a>. Need just one reminder? Generate it with the <a href="/reminder-email-generator">free reminder email generator</a>.</p>
  <p>Related: <a href="/blog/payment-reminder-email">How to write a payment reminder email that actually gets paid</a> · <a href="/blog/client-not-paying">What to do when a client doesn't pay your invoice</a> · <a href="/invoice-reminder-email-template">Invoice reminder email templates — generator + letter sample</a></p>`, path, { description, jsonld: articleJsonld(path, headline, description), breadcrumbs: [['Guides', '/blog'], [headline, path]] });
}
export function articleLateFee() {
  const path = '/blog/late-fee';
  const headline = 'How to charge a late fee on an unpaid invoice';
  const description = 'How to charge a late fee on an unpaid invoice: standard rates, what your terms must say, how to calculate it, and what to do if the client refuses.';
  return layout(headline, `
  <h1>${headline}</h1>
  <p>A late fee is not a punishment. It is a term you agree up front that puts a price on late payment, so paying on time becomes the cheaper option for the client. Used well, it prevents late payment more than it penalises it. Used badly — invented after the invoice is already late, or set so high it looks like a penalty — it creates a dispute about the fee instead of payment of the invoice.</p>
  <h2>The one rule: agree it first</h2>
  <p>A late fee can usually only be enforced if it was in your terms or contract before the work started. That means the time to set your late fee is now, on your next invoice, not when an invoice is already 60 days overdue. Put it in writing in two places: your contract or quote, and the payment terms on the invoice itself. One sentence is enough, and you can copy one from the <a href="/late-fee-calculator">free late fee calculator</a>.</p>
  <h2>What rate is standard</h2>
  <p>The most common small-business term is 1.5% per month, about 18% a year, often with a flat fee of $25 to $50 on top for being late at all. Some freelancers use 1% a month; some use a flat fee only. Higher rates look aggressive and risk being unenforceable where caps apply. Whatever you choose, apply it consistently — different rates for different clients invite arguments.</p>
  <h2>How to calculate it</h2>
  <p>Most terms work like this: monthly interest on the unpaid balance, pro-rated by day, plus any flat fee, with interest always charged on the original amount and never on earlier fees. The formula is invoice amount times monthly rate times days late divided by 30, plus the flat fee. Example: a $2,000 invoice at 1.5% a month that is 45 days late accrues $45 in interest; with a $25 flat fee, the total late charge is $70 and the client now owes $2,070. Work out your own figures with the <a href="/late-fee-calculator">late fee calculator</a>.</p>
  <h2>Grace periods and part-payments</h2>
  <p>A grace period of a few days is good practice: it covers bank delays and weekends without an argument, and it costs you almost nothing. If a client pays part of the invoice, the fee should apply to the remaining balance only — charging interest on money already received is the fastest way to turn a late payer into a dispute.</p>
  <h2>If the client refuses the fee</h2>
  <p>Do not let the fee become the argument. If a good client pays the invoice but disputes a small fee, waiving the fee once for prompt payment is often worth more than the fee itself. If the client refuses to pay anything, go back to the chase itself: remind, call, set a deadline, pause work. The steps are in <a href="/blog/client-not-paying">what to do when a client does not pay your invoice</a>.</p>
  <h2>Prevent the next one</h2>
  <p>The cheapest late fee is the one you never need. Ask for a deposit on larger jobs, print payment terms and a due date on every invoice, include a payment link, and run reminders on a schedule — day 7, day 14, day 30 — instead of relying on memory. The <a href="/reminder-email-generator">free reminder email generator</a> writes each reminder for you, and Invoice Chaser sends the whole sequence automatically.</p>
  <p>This guide is general information, not legal advice. Late fee caps and statutory interest rules vary by country and region, so check the rules where you and your client are before relying on a rate.</p>
  <p>Related: <a href="/blog/client-not-paying">What to do when a client doesn't pay your invoice</a> · <a href="/blog/payment-reminder-email">How to write a payment reminder email that actually gets paid</a></p>`, path, { description, jsonld: articleJsonld(path, headline, description), breadcrumbs: [['Guides', '/blog'], [headline, path]] });
}


export function reminderEmailGeneratorPage() {
  const jsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Invoice Chaser Reminder Email Generator',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: SITE_URL + '/reminder-email-generator',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: 'Generate a polite day 7, firmer day 14 or final day 30 invoice reminder email in seconds. Free, no sign-up, runs in your browser.',
  });
  const body = '<section class="hero"><p class="eyebrow">Free tool</p><h1>Invoice reminder email generator</h1>'
    + '<div class="note"><b>Quick answer:</b> Send three reminders: a polite nudge 7 days after the due date, a firmer follow-up at day 14, and a final notice at day 30. Each one states the invoice number, amount, due date and one payment link. Fill in the details below, pick a day, and copy the ready-to-send email.</div>'
    + '<p style="font-size:19px">Fill in the invoice, pick day 7, 14 or 30, and get a ready-to-send reminder email. Free, no sign-up, nothing leaves your browser.</p></section>'
    + '<section><div class="card" style="max-width:720px">'
    + '<label>Your business name<br><input id="g-biz" type="text" placeholder="e.g. Abhi Designs" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Client name<br><input id="g-client" type="text" placeholder="e.g. Priya Sharma" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Invoice number (optional)<br><input id="g-inv" type="text" placeholder="e.g. INV-1042" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Amount<br><span style="display:flex;gap:8px"><select id="g-cur" style="padding:10px"><option value="$">$ USD</option><option value="£">£ GBP</option><option value="€">€ EUR</option><option value="₹">₹ INR</option></select>'
    + '<input id="g-amt" type="text" placeholder="e.g. 250" style="flex:1;padding:10px;margin:0"></span></label>'
    + '<label style="display:block;margin-top:12px">Due date<br><input id="g-due" type="date" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Payment link (optional)<br><input id="g-link" type="text" placeholder="e.g. https://pay.example.com/inv-1042" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<p><button class="btn" onclick="genDay(7)" id="g-d7">Day 7 — polite nudge</button> '
    + '<button class="btn" onclick="genDay(14)" id="g-d14">Day 14 — firmer follow-up</button> '
    + '<button class="btn" onclick="genDay(30)" id="g-d30">Day 30 — final notice</button></p>'
    + '<label>Subject<br><input id="g-subject" type="text" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></label>'
    + '<label>Email<br><textarea id="g-body" rows="12" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copyEmail()">Copy email</button> <button class="btn" onclick="copySubject()">Copy subject</button></p>'
    + '<p id="g-copied" style="color:#0b6b5e"></p>'
    + '</div>'
    + '<p style="margin-top:16px">Want all three sent automatically at day 7, 14 and 30, without copying anything? <a href="/signup">Start free with Invoice Chaser</a> — 3 active invoices free. Need the invoice itself first? Use the <a href="/invoice-template">free invoice template</a>. Charging a late fee? Work it out with the <a href="/late-fee-calculator">free late fee calculator</a>. Prefer copy-paste text? See the <a href="/invoice-reminder-email-template">invoice reminder email templates</a>.</p></section>'
    + '<section><h2>How the reminder sequence works</h2><p>One reminder rarely gets an invoice paid; a sequence does. Day 7 is a polite nudge that assumes the payment was forgotten. Day 14 is firmer: it states the invoice is overdue and asks for payment or a reply. Day 30 is a final notice that asks for payment now or a payment plan. Each step escalates only as far as needed, so you do not burn a client relationship on the first email or waste weeks being too polite on the last one.</p><p>Three rules make any reminder work. First, put the facts in one place: invoice number, amount, due date. Second, give one clear action: a single payment link, not three ways to pay. Third, check the amount and date before sending: a reminder with the wrong amount destroys your credibility for the whole chase. This generator writes the email; you copy it and send it. If you want all three sent automatically on schedule, Invoice Chaser does that from your dashboard.</p><h2>Frequently asked questions</h2><h3>Should I send a reminder before the due date?</h3><p>A short heads-up a day or two before is fine for large invoices, but the sequence that matters starts after the due date: day 7, day 14, day 30.</p><h3>What if the client replies to my reminder?</h3><p>Pause the sequence and answer them. A reply usually means a query, a cash-flow problem, or a promised date. All three are resolved faster in conversation than with another email.</p><h3>How many reminders should I send?</h3><p>Three written reminders is the standard: polite, firmer, final. If the third gets no reply, call. A phone call resolves what email cannot.</p><h3>Does this tool send the email for me?</h3><p>No. It generates the text for you to copy into your own mail app. Automatic sending, on schedule, is what the Invoice Chaser app does.</p><script type="application/ld+json">{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Should I send a reminder before the due date?","acceptedAnswer":{"@type":"Answer","text":"A short heads-up a day or two before is fine for large invoices, but the sequence that matters starts after the due date: day 7, day 14, day 30."}},{"@type":"Question","name":"What if the client replies to my reminder?","acceptedAnswer":{"@type":"Answer","text":"Pause the sequence and answer them. A reply usually means a query, a cash-flow problem, or a promised date. All three are resolved faster in conversation than with another email."}},{"@type":"Question","name":"How many reminders should I send?","acceptedAnswer":{"@type":"Answer","text":"Three written reminders is the standard: polite, firmer, final. If the third gets no reply, call. A phone call resolves what email cannot."}},{"@type":"Question","name":"Does this tool send the email for me?","acceptedAnswer":{"@type":"Answer","text":"No. It generates the text for you to copy into your own mail app. Automatic sending, on schedule, is what the Invoice Chaser app does."}}]}</script></section>'
    + '<script>'
    + 'function gval(id){return document.getElementById(id).value.trim();}'
    + 'function genDay(day){'
    + 'var biz=gval("g-biz")||"Your Business";var client=gval("g-client")||"there";var inv=gval("g-inv");'
    + 'var amt=gval("g-amt")||"___";var cur=document.getElementById("g-cur").value;var due=gval("g-due")||"the due date";'
    + 'var link=gval("g-link");var invRef=inv?("invoice "+inv):"your invoice";var amtStr=cur+amt;'
    + 'var subject="",text="";'
    + 'if(day===7){subject="Friendly reminder: "+invRef+" for "+amtStr+" due "+due;'
    + 'text="Hi "+client+",\\n\\nJust a friendly reminder that "+invRef+" for "+amtStr+" was due on "+due+".\\n\\nIf you have already sent payment, please ignore this note — and thank you. If not, you can settle it here:"+(link?(" "+link):"")+"\\n\\nThanks so much,\\n"+biz;}'
    + 'else if(day===14){subject="Follow-up: "+invRef+" for "+amtStr+" is now overdue";'
    + 'text="Hi "+client+",\\n\\nI am following up on "+invRef+" for "+amtStr+", which was due on "+due+" and is now overdue.\\n\\nCould you let me know when payment will be sent? If there is an issue with the invoice, I would rather fix it now than chase it later."+(link?("\\n\\nYou can pay here: "+link):"")+"\\n\\nThanks,\\n"+biz;}'
    + 'else{subject="Final notice: "+invRef+" for "+amtStr+" — action needed";'
    + 'text="Hi "+client+",\\n\\nThis is a final reminder about "+invRef+" for "+amtStr+", due on "+due+".\\n\\nPlease arrange payment within 7 days, or reply with a date you will pay by. If I do not hear from you, I will have to pause further work and consider next steps."+(link?("\\n\\nPayment link: "+link):"")+"\\n\\nRegards,\\n"+biz;}'
    + 'document.getElementById("g-subject").value=subject;document.getElementById("g-body").value=text;'
    + 'document.getElementById("g-copied").textContent="";}'
    + 'function copyText(id,msg){var el=document.getElementById(id);el.select();try{navigator.clipboard.writeText(el.value);}catch(e){document.execCommand("copy");}document.getElementById("g-copied").textContent=msg;}'
    + 'function copyEmail(){copyText("g-body","Email copied — paste it into your mail app and send.");}'
    + 'function copySubject(){copyText("g-subject","Subject copied.");}'
    + 'function prefill(id,key){var v=new URLSearchParams(window.location.search).get(key);if(v){document.getElementById(id).value=v;}}prefill("g-biz","biz");prefill("g-client","client");prefill("g-inv","inv");prefill("g-amt","amt");prefill("g-due","due");prefill("g-link","link");prefill("g-cur","cur");genDay(7);'
    + '</script>';
  return layout('Free invoice reminder email generator', body, '/reminder-email-generator', {
    description: 'Generate a polite day 7, firmer day 14 or final day 30 invoice reminder email in seconds. Free, no sign-up, runs in your browser.',
    jsonld: jsonld,
    breadcrumbs: [['Reminder email generator', '/reminder-email-generator']],
  });
}

export function invoiceTemplatePage() {
  const body = '<style>@media print{header,footer,.no-print{display:none !important}main{padding:0}.inv{border:none;box-shadow:none}}</style>'
    + '<section class="hero no-print"><p class="eyebrow">Free tool</p><h1>Free invoice template</h1>'
    + '<div class="note"><b>Quick answer:</b> A good invoice needs five things: your business name and contact, the client\'s name and contact, an invoice number, issue and due dates, and itemised work with quantities and rates. Add your payment details and one clear way to pay. Fill in the form below and print it to PDF or download it — free, no sign-up.</div>'
    + '<p style="font-size:19px">Fill it in below, then print it to PDF or download it as a file. Free, no sign-up, nothing leaves your browser.</p></section>'
    + '<section class="no-print"><div class="card" style="max-width:720px">'
    + '<label>Your business name<br><input id="t-biz" type="text" placeholder="e.g. Abhi Designs" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Your address / contact<br><input id="t-bizaddr" type="text" placeholder="e.g. Baharampur, West Bengal · you@example.com" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Client name<br><input id="t-client" type="text" placeholder="e.g. Priya Sharma" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Client address / contact<br><input id="t-clientaddr" type="text" placeholder="e.g. Client company, city · client@example.com" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Invoice number<br><input id="t-inv" type="text" placeholder="INV-1042" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Currency<br><select id="t-cur" style="width:100%;padding:10px;margin:6px 0 12px"><option value="$">$ USD</option><option value="£">£ GBP</option><option value="€">€ EUR</option><option value="₹">₹ INR</option></select></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Issue date<br><input id="t-issue" type="date" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Due date<br><input id="t-due" type="date" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<table id="t-items" style="width:100%;border-collapse:collapse"><tr><th style="text-align:left">Item</th><th>Qty</th><th>Rate</th><th>Amount</th><th></th></tr></table>'
    + '<p><button class="btn" onclick="addRow()">+ Add item</button></p>'
    + '<label>Tax % (optional)<br><input id="t-tax" type="number" value="0" min="0" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Payment details / notes<br><input id="t-notes" type="text" placeholder="e.g. Pay by bank transfer within 14 days. UPI / account details here." style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<p><button class="btn" onclick="window.print()">Print / Save as PDF</button> <button class="btn" onclick="downloadInvoice()">Download as file</button></p>'
    + '</div></section>'
    + '<section><div class="card inv" id="t-preview" style="max-width:720px"></div>'
    + '<p class="no-print" style="margin-top:16px">Invoice sent? If it goes unpaid, generate the follow-up with the <a href="/reminder-email-generator">free reminder email generator</a> — or let <a href="/signup">Invoice Chaser send all three reminders automatically</a>.</p></section>'
    + '<section><h2>What a good invoice includes</h2><p>A good invoice has five things: your business name and contact, the client name and contact, an invoice number, issue and due dates, and itemised work with quantities and rates. Add your payment details and one clear instruction for how to pay: bank transfer, payment link, or both. The template above builds all of this in your browser; print it to PDF or download it as a file.</p><p>Two additions prevent most late payments. First, payment terms on the invoice itself: a due date and, if you charge them, a late-fee clause. Work out the fee with the <a href="/late-fee-calculator">free late fee calculator</a> and paste the clause into your terms. Second, a payment link: invoices with one link get paid faster than invoices that ask the client to work out how to pay. If the invoice still goes unpaid, generate the follow-up with the <a href="/reminder-email-generator">free reminder email generator</a>.</p><h2>Frequently asked questions</h2><h3>Do I need to register a business to use this invoice?</h3><p>No. Freelancers and sole traders can invoice under their own name. Tax registration rules, such as GST or VAT, depend on where you are and how much you earn, so check your local rules.</p><h3>What payment terms should I put on my invoice?</h3><p>Net 14 or Net 30 are the most common. Shorter terms get you paid sooner. Whatever you choose, print the due date on the invoice, not just the term.</p><h3>Should I include a late fee clause?</h3><p>Yes, if you intend to charge one. A late fee can usually only be enforced if it was in your agreed terms before the work started. Add the clause now, not after the invoice is already late.</p><h3>Can I use this template for tax invoices?</h3><p>It covers the standard fields, but tax invoices have specific requirements that vary by country. Check what your tax authority requires before relying on it for a tax invoice.</p><script type="application/ld+json">{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Do I need to register a business to use this invoice?","acceptedAnswer":{"@type":"Answer","text":"No. Freelancers and sole traders can invoice under their own name. Tax registration rules, such as GST or VAT, depend on where you are and how much you earn, so check your local rules."}},{"@type":"Question","name":"What payment terms should I put on my invoice?","acceptedAnswer":{"@type":"Answer","text":"Net 14 or Net 30 are the most common. Shorter terms get you paid sooner. Whatever you choose, print the due date on the invoice, not just the term."}},{"@type":"Question","name":"Should I include a late fee clause?","acceptedAnswer":{"@type":"Answer","text":"Yes, if you intend to charge one. A late fee can usually only be enforced if it was in your agreed terms before the work started. Add the clause now, not after the invoice is already late."}},{"@type":"Question","name":"Can I use this template for tax invoices?","acceptedAnswer":{"@type":"Answer","text":"It covers the standard fields, but tax invoices have specific requirements that vary by country. Check what your tax authority requires before relying on it for a tax invoice."}}]}</script></section>'
    + '<section><h2>Related free tools</h2><p>If the invoice goes unpaid, work out the charge with the <a href="/us-late-fee-calculator">US late fee calculator</a> (with state caps) or the <a href="/late-fee-calculator">late fee calculator</a>, then send the follow-up with the <a href="/reminder-email-generator">reminder email generator</a> or the ready-made <a href="/invoice-reminder-email-template">reminder email templates</a>. Planning the money? Try the <a href="/small-business-cash-flow-forecast-template">13-week cash flow forecast</a>.</p></section>'
    + '<script type="application/ld+json">{"@context":"https://schema.org","@type":"SoftwareApplication","name":"Invoice Chaser Invoice Template","applicationCategory":"BusinessApplication","operatingSystem":"Web","url":"https://paychaserhq.com/invoice-template","description":"Free invoice template for freelancers: build an invoice with live preview, print to PDF or download.","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}}</script>'
    + '<script>'
    + 'function escHtml(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}'
    + 'function addRow(d,q,r){var tb=document.getElementById("t-items");var tr=document.createElement("tr");'
    + 'tr.innerHTML="<td><input class=\\"it-desc\\" type=\\"text\\" placeholder=\\"Work done\\" value=\\""+(d||"")+"\\" style=\\"width:100%;padding:8px\\"></td>"'
    + '+ "<td><input class=\\"it-qty\\" type=\\"number\\" value=\\""+(q||1)+"\\" min=\\"0\\" style=\\"width:64px;padding:8px\\"></td>"'
    + '+ "<td><input class=\\"it-rate\\" type=\\"number\\" value=\\""+(r||0)+"\\" min=\\"0\\" style=\\"width:88px;padding:8px\\"></td>"'
    + '+ "<td class=\\"it-amt\\" style=\\"padding:8px\\"></td><td><button onclick=\\"this.parentNode.parentNode.remove();recalc();\\">×</button></td>";'
    + 'tb.appendChild(tr);tr.querySelectorAll("input").forEach(function(el){el.addEventListener("input",recalc);});recalc();}'
    + 'function money(n){var c=document.getElementById("t-cur").value;return c+Number(n).toFixed(2);}'
    + 'function recalc(){var rows=document.querySelectorAll("#t-items tr");var sub=0,itemsHtml="";'
    + 'for(var i=1;i<rows.length;i++){var d=rows[i].querySelector(".it-desc").value;var q=parseFloat(rows[i].querySelector(".it-qty").value)||0;var r=parseFloat(rows[i].querySelector(".it-rate").value)||0;var a=q*r;sub+=a;'
    + 'rows[i].querySelector(".it-amt").textContent=money(a);'
    + 'itemsHtml+="<tr><td style=\\"padding:8px;border-top:1px solid #e5e8ec\\">"+escHtml(d)+"</td><td style=\\"padding:8px;border-top:1px solid #e5e8ec\\">"+q+"</td><td style=\\"padding:8px;border-top:1px solid #e5e8ec\\">"+money(r)+"</td><td style=\\"padding:8px;border-top:1px solid #e5e8ec\\">"+money(a)+"</td></tr>";}'
    + 'var tax=parseFloat(document.getElementById("t-tax").value)||0;var taxAmt=sub*tax/100;var total=sub+taxAmt;'
    + 'var p=document.getElementById("t-preview");'
    + 'p.innerHTML="<h2 style=\\"margin-top:0\\">INVOICE</h2><p><b>"+escHtml(document.getElementById("t-biz").value||"Your Business")+"</b><br>"+escHtml(document.getElementById("t-bizaddr").value)+"</p>"'
    + '+ "<p>Bill to:<br><b>"+escHtml(document.getElementById("t-client").value||"Client")+"</b><br>"+escHtml(document.getElementById("t-clientaddr").value)+"</p>"'
    + '+ "<p>Invoice: "+escHtml(document.getElementById("t-inv").value)+" &nbsp;|&nbsp; Issued: "+escHtml(document.getElementById("t-issue").value)+" &nbsp;|&nbsp; Due: "+escHtml(document.getElementById("t-due").value)+"</p>"'
    + '+ "<table style=\\"width:100%;border-collapse:collapse\\"><tr><th style=\\"text-align:left\\">Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>"+itemsHtml+"</table>"'
    + '+ "<p style=\\"text-align:right\\">Subtotal: "+money(sub)+"<br>Tax ("+tax+"%): "+money(taxAmt)+"<br><b>Total due: "+money(total)+"</b></p>"'
    + '+ "<p>"+escHtml(document.getElementById("t-notes").value)+"</p>";}'
    + 'function downloadInvoice(){var html="<!DOCTYPE html><html><head><meta charset=\\"utf-8\\"><title>Invoice</title></head><body>"+document.getElementById("t-preview").innerHTML+"</body></html>";'
    + 'var blob=new Blob([html],{type:"text/html"});var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="invoice.html";a.click();}'
    + 'document.querySelectorAll("#t-biz,#t-bizaddr,#t-client,#t-clientaddr,#t-inv,#t-issue,#t-due,#t-tax,#t-notes").forEach(function(el){el.addEventListener("input",recalc);});'
    + 'document.getElementById("t-cur").addEventListener("change",recalc);'
    + 'addRow("Design work",1,250);addRow("",1,0);'
    + '</script>';
  return layout('Free invoice template', body, '/invoice-template', {
    description: 'Free invoice template for freelancers and solo trades. Fill in your business, client and items, then print to PDF or download — no sign-up needed.',
    breadcrumbs: [['Invoice template', '/invoice-template']],
  });
}

export function lateFeeCalculatorPage() {
  const jsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Invoice Chaser Late Fee Calculator',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: SITE_URL + '/late-fee-calculator',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: 'Work out the late fee on an overdue invoice: enter the amount, due date and your rate to see the fee and total now due. Free, no sign-up.',
  });
  const body = '<section class="hero"><p class="eyebrow">Free tool</p><h1>Late fee calculator</h1>'
    + '<p style="font-size:19px">Work out what a late-paying client owes. Enter the invoice amount, due date and your late-fee terms — free, no sign-up, nothing leaves your browser.</p></section>'
    + '<section><div class="card" style="max-width:720px">'
    + '<label>Invoice amount<br><span style="display:flex;gap:8px"><select id="l-cur" style="padding:10px"><option value="$">$ USD</option><option value="£">£ GBP</option><option value="€">€ EUR</option><option value="₹">₹ INR</option></select>'
    + '<input id="l-amt" type="number" min="0" placeholder="e.g. 2500" style="flex:1;padding:10px;margin:0"></span></label>'
    + '<label style="display:block;margin-top:12px">Due date<br><input id="l-due" type="date" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Late fee (% per month)<br><input id="l-rate" type="number" value="1.5" min="0" step="0.1" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Flat late fee (optional)<br><input id="l-flat" type="number" value="0" min="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<label>Grace days (optional)<br><input id="l-grace" type="number" value="0" min="0" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<p><button class="btn" onclick="calcLate()">Calculate late fee</button></p>'
    + '<div id="l-results"></div>'
    + '<label>Copyable clause for your payment terms<br><textarea id="l-clause" rows="3" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copyClause()">Copy clause</button> <span id="l-copied" style="color:#0b6b5e"></span></p>'
    + '<p style="font-size:14px;color:#555">This calculator does the arithmetic only — it is not legal or financial advice. A late fee can usually only be charged if it was in your agreed terms before the work started, and many places cap the rate, so check the limits where you and your client are.</p>'
    + '</div>'
    + '<p style="margin-top:16px">Fee worked out? Send the follow-up with the <a href="/reminder-email-generator">free reminder email generator</a>, or let <a href="/signup">Invoice Chaser chase it automatically at day 7, 14 and 30</a>. Need the invoice itself? Use the <a href="/invoice-template">free invoice template</a>. Charging a US client? Use the <a href="/us-late-fee-calculator">US late fee calculator with state caps and a built-in reminder email</a>.</p></section>'
    + '<section><h2>How a late fee is calculated</h2><p>Most freelance late fees have two parts: a monthly percentage on the unpaid balance and, sometimes, a flat fee for being late at all. This calculator charges the monthly rate pro-rated by day: a $2,000 invoice at 1.5% a month that is 45 days late accrues $45 in interest. The flat fee is added once, only if the invoice is past its grace period. Interest here is simple, never compounded: it is always charged on the original invoice amount, never on earlier fees.</p><p>The most common small-business term is 1.5% a month, about 18% a year, often with a flat $25 to $50 on top. Whatever you choose, it only works if it was in your agreed terms before the work started. A fee invented after the invoice is already late usually creates a dispute about the fee instead of payment of the invoice. Caps and statutory interest rules vary by country and, in the US, by state, so check the limits where you and your client are.</p><h2>Frequently asked questions</h2><h3>What is a standard late fee for a freelancer?</h3><p>1.5% per month is the most common term, often with a flat fee of $25 to $50 on top. Some contracts use 1% a month. Higher rates risk being unenforceable where caps apply.</p><h3>Can I charge a late fee if it was not in my terms?</h3><p>Usually not as a contract fee. If your terms said nothing about late fees, ask for payment first and add the term to your next invoice. Some places give statutory interest by law even without a term, so check the rules where you are.</p><h3>Does the late fee compound?</h3><p>In this calculator, no. Interest is simple and always calculated on the original invoice amount. If your contract says interest compounds, the real figure will be higher.</p><h3>What if the client pays part of the invoice?</h3><p>This calculator assumes the whole invoice is unpaid. For a partial payment, enter the remaining balance as the invoice amount to work out the fee on what is still owed.</p><script type="application/ld+json">{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"What is a standard late fee for a freelancer?","acceptedAnswer":{"@type":"Answer","text":"1.5% per month is the most common term, often with a flat fee of $25 to $50 on top. Some contracts use 1% a month. Higher rates risk being unenforceable where caps apply."}},{"@type":"Question","name":"Can I charge a late fee if it was not in my terms?","acceptedAnswer":{"@type":"Answer","text":"Usually not as a contract fee. If your terms said nothing about late fees, ask for payment first and add the term to your next invoice. Some places give statutory interest by law even without a term, so check the rules where you are."}},{"@type":"Question","name":"Does the late fee compound?","acceptedAnswer":{"@type":"Answer","text":"In this calculator, no. Interest is simple and always calculated on the original invoice amount. If your contract says interest compounds, the real figure will be higher."}},{"@type":"Question","name":"What if the client pays part of the invoice?","acceptedAnswer":{"@type":"Answer","text":"This calculator assumes the whole invoice is unpaid. For a partial payment, enter the remaining balance as the invoice amount to work out the fee on what is still owed."}}]}</script></section>'
    + '<script>'
    + 'function lnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function lmoney(n){var c=document.getElementById("l-cur").value;return c+Number(n).toFixed(2);}'
    + 'function calcLate(){'
    + 'var amt=lnum("l-amt",0);var rate=lnum("l-rate",1.5);var flat=lnum("l-flat",0);var grace=Math.max(0,Math.floor(lnum("l-grace",0)));'
    + 'var dueStr=document.getElementById("l-due").value;var res=document.getElementById("l-results");'
    + 'if(!amt||!dueStr){res.innerHTML="<p>Enter an invoice amount and a due date to calculate.</p>";return;}'
    + 'var due=new Date(dueStr+"T00:00:00Z");var today=new Date();today.setUTCHours(0,0,0,0);'
    + 'var daysOver=Math.floor((today-due)/86400000);'
    + 'var chargeable=Math.max(0,daysOver-grace);'
    + 'var interest=amt*(rate/100)*(chargeable/30);var fee=chargeable>0?flat:0;var total=amt+interest+fee;'
    + 'var html="<p>Days overdue: <b>"+daysOver+"</b><br>Chargeable days (after "+grace+" grace day(s)): <b>"+chargeable+"</b><br>Interest at "+rate+"% per month, pro-rated daily: <b>"+lmoney(interest)+"</b><br>Flat late fee: <b>"+lmoney(fee)+"</b><br>Total late charges: <b>"+lmoney(interest+fee)+"</b><br><b>Total now due: "+lmoney(total)+"</b></p>";'
    + 'if(daysOver<=0){html="<p>This invoice is not overdue yet — it is due on "+dueStr+".</p>"+html;}'
    + 'res.innerHTML=html;'
    + 'var clause="Payment due within 30 days of the invoice date. Invoices unpaid after the due date incur a late fee of "+rate+"% per month (pro-rated daily)"+(flat>0?(" plus a flat fee of "+lmoney(flat)):"")+" after a grace period of "+grace+" day(s).";'
    + 'document.getElementById("l-clause").value=clause;document.getElementById("l-copied").textContent="";}'
    + 'function copyClause(){var el=document.getElementById("l-clause");el.select();try{navigator.clipboard.writeText(el.value);}catch(e){document.execCommand("copy");}document.getElementById("l-copied").textContent="Clause copied — paste it into your payment terms.";}'
    + 'function lprefill(id,key){var v=new URLSearchParams(window.location.search).get(key);if(v){document.getElementById(id).value=v;}}lprefill("l-amt","amt");lprefill("l-due","due");lprefill("l-rate","rate");lprefill("l-flat","flat");lprefill("l-grace","grace");lprefill("l-cur","cur");calcLate();'
    + '</script>';
  return layout('Free late fee calculator', body, '/late-fee-calculator', {
    description: 'Free late fee calculator for freelancers. Enter the amount, due date and your rate to work out the late fee and total now due — no sign-up.',
    jsonld: jsonld,
    breadcrumbs: [['Late fee calculator', '/late-fee-calculator']],
  });
}

// US state late-fee caps. Single source of truth for the table and the
// state selector below. Filled from research:
// ~/workspace/keyword-mining/us-state-late-fee-caps.json
// Fields: state, code, cap (max contract rate %/yr, or null), statutory
// (default rate %/yr when no term agreed, or null), note, status
// ('verified' = 2+ sources agree, 'single-source', 'unverified',
// 'no-cap-found'). NEVER guess a number: unverified states show '—'.
// Exported for the ChatGPT plugin MCP server (src/mcp.js) — it must read
// this table, never a retyped copy, so a cap can never drift.
export const US_STATE_CAPS = [
  {"state": "Alabama", "code": "AL", "cap": 8, "statutory": 6, "note": "No late-fee cap; 8% ceiling on agreed interest in written loan/forbearance contracts (any rate allowed on $2,000+).", "status": "verified"},
  {"state": "Alaska", "code": "AK", "cap": 10, "statutory": 10.5, "note": "No cap on flat late fees; agreed interest capped at the greater of 10% or 5 pts over the 12th Federal Reserve District rate (contracts over $25,000 exempt).", "status": "verified"},
  {"state": "Arizona", "code": "AZ", "cap": null, "statutory": 10, "note": "No late-fee cap; parties may agree any interest rate in writing; a fee must be a reasonable estimate of loss, not a penalty.", "status": "verified"},
  {"state": "Arkansas", "code": "AR", "cap": 17, "statutory": 6, "note": "No cap on flat late fees; 17% constitutional ceiling on contract interest.", "status": "verified"},
  {"state": "California", "code": "CA", "cap": null, "statutory": 10, "note": "No late-fee cap; usury does not reach late charges on overdue invoices for goods sold on credit.", "status": "verified"},
  {"state": "Colorado", "code": "CO", "cap": 45, "statutory": 8, "note": "No cap on flat late fees; agreed interest in a written instrument capped at 45%/yr.", "status": "verified"},
  {"state": "Connecticut", "code": "CT", "cap": 12, "statutory": 8, "note": "No late-fee cap; 12% ceiling on interest on loans of money (no maximum on loans over $10,000).", "status": "verified"},
  {"state": "Delaware", "code": "DE", "cap": null, "statutory": null, "note": "No late-fee cap; agreed interest limited to the Federal Reserve discount rate + 5 pts (floating); corporations/LLCs cannot plead usury; loans over $100,000 uncapped. Both the cap and the default rate are the same floating formula (Fed discount rate + 5 pts); no fixed number can be given.", "status": "verified"},
  {"state": "District of Columbia", "code": "DC", "cap": 24, "statutory": 6, "note": "No cap on flat late fees; 24%/yr cap on interest on a written payment instrument (business loans over $2,500 exempt; whether an ordinary invoice counts is unsettled).", "status": "verified"},
  {"state": "Florida", "code": "FL", "cap": 18, "statutory": 7.87, "note": "No cap on flat late fees; 18%/yr usury ceiling on interest (25% criminal threshold on loans over $500,000); 5% delinquency charge allowed on commercial installment contracts.", "status": "verified"},
  {"state": "Georgia", "code": "GA", "cap": 18, "statutory": 7, "note": "Late-fee rule: up to 1.5%/month (18%/yr) on commercial-account balances 30+ days overdue.", "status": "verified"},
  {"state": "Hawaii", "code": "HI", "cap": null, "statutory": 10, "note": "No late-fee cap; written contracts may set any rate not prohibited for non-consumer credit.", "status": "verified"},
  {"state": "Idaho", "code": "ID", "cap": null, "statutory": 12, "note": "No late-fee cap; written contracts may set their own rate.", "status": "verified"},
  {"state": "Illinois", "code": "IL", "cap": 9, "statutory": 5, "note": "No cap on flat late fees; 9%/yr ceiling on interest in written contracts unless an exemption applies (corporation loans, wholesaler-retailer credit, business loans).", "status": "verified"},
  {"state": "Indiana", "code": "IN", "cap": null, "statutory": 8, "note": "No late-fee cap; interest caps cover consumer credit only.", "status": "verified"},
  {"state": "Iowa", "code": "IA", "cap": null, "statutory": 5, "note": "No late-fee cap; business credit may agree any rate in writing and cannot plead usury.", "status": "verified"},
  {"state": "Kansas", "code": "KS", "cap": null, "statutory": 10, "note": "No late-fee cap; the 15% written-contract interest limit does not apply to business transactions.", "status": "verified"},
  {"state": "Kentucky", "code": "KY", "cap": 19, "statutory": 8, "note": "No cap on flat late fees; written interest limited to the lesser of 19% or 4 pts over the 90-day commercial-paper rate on amounts $15,000 or less (no limit above $15,000).", "status": "verified"},
  {"state": "Louisiana", "code": "LA", "cap": null, "statutory": 7.5, "note": "No late-fee cap; commercial debts are exempt from the 12% contract-interest limit.", "status": "verified"},
  {"state": "Maine", "code": "ME", "cap": null, "statutory": null, "note": "No late-fee cap; parties may agree any finance charge on non-consumer credit. No automatic invoice rate: with no interest term, a court awards prejudgment interest at the 1-year Treasury bill rate + 3% (except small claims).", "status": "verified"},
  {"state": "Maryland", "code": "MD", "cap": null, "statutory": 6, "note": "No late-fee cap; the fee must state its amount, when it applies and when it is charged — a disclosed fee is not treated as interest or a penalty.", "status": "verified"},
  {"state": "Massachusetts", "code": "MA", "cap": 20, "statutory": 6, "note": "No late-fee cap; 20%/yr criminal-usury line on loans (AG-notice exception); unsettled whether it reaches invoice late fees.", "status": "verified"},
  {"state": "Michigan", "code": "MI", "cap": 25, "statutory": 5, "note": "No late-fee cap; 25% criminal-usury line for business credit; 7% ceiling on written interest excluding credit-sale time-price differentials.", "status": "verified"},
  {"state": "Minnesota", "code": "MN", "cap": null, "statutory": 6, "note": "No late-fee cap and no interest/fee limit on credit to a corporation, LLC, partnership or other organization.", "status": "verified"},
  {"state": "Mississippi", "code": "MS", "cap": 10, "statutory": 8, "note": "No cap on obligations over $2,000 where the rate is agreed in writing (§ 75-17-1(5) overrides the 15% corporate tier in § 75-17-1(3)); for $2,000 or less, a written rate is limited to the greater of 10%/yr or 5 pts over the Fed discount rate on 90-day commercial paper. A separate 'late payment charge' cap (greater of $5 or 4%, 15-day wait) in § 75-17-27 may not reach business invoices — scope unconfirmed.", "status": "verified"},
  {"state": "Missouri", "code": "MO", "cap": null, "statutory": 9, "note": "No late-fee cap; parties may agree any rate, fee or charge on business/commercial credit.", "status": "verified"},
  {"state": "Montana", "code": "MT", "cap": null, "statutory": 10, "note": "No cap on a late fee or interest on a service invoice — the 1.5%/month (18%/yr) rule covers retail goods only and expressly excludes services (§ 31-1-501(3)); a flat fee is tested as liquidated damages. 10%/yr default if the contract is silent.", "status": "verified"},
  {"state": "Nebraska", "code": "NE", "cap": 16, "statutory": 12, "note": "Open-account charges up to 1 1/3%/month (16%/yr) on balances unpaid 30+ days after statement — the rule expressly covers services; the 16% ceiling does not apply to loans to corporations, partnerships, LLCs or trusts.", "status": "verified"},
  {"state": "Nevada", "code": "NV", "cap": null, "statutory": 8.75, "note": "No late-fee cap; parties may agree any rate and fees in writing.", "status": "verified"},
  {"state": "New Hampshire", "code": "NH", "cap": null, "statutory": 10, "note": "No late-fee cap; 10%/yr legal rate for business transactions unless the parties agree otherwise in writing.", "status": "verified"},
  {"state": "New Jersey", "code": "NJ", "cap": 16, "statutory": 6, "note": "No cap on a flat late fee on a business invoice; 16%/yr ceiling on written loan interest (corporations, LLCs and LLPs cannot plead usury; loans $50,000+ exempt). The 30%/50% figures are criminal-usury thresholds, not an invoice cap.", "status": "verified"},
  {"state": "New Mexico", "code": "NM", "cap": 15, "statutory": 15, "note": "No late-fee cap for business-entity debtors; for other debtors, open-account interest limited to 15%/yr from 30 days after last delivery unless a higher rate is agreed.", "status": "verified"},
  {"state": "New York", "code": "NY", "cap": 16, "statutory": 9, "note": "No late-fee cap (charge must be a reasonable estimate of loss); 16% civil-usury ceiling on loans/forbearances, 25% criminal threshold; corporations cannot raise civil usury as a defense.", "status": "verified"},
  {"state": "North Carolina", "code": "NC", "cap": null, "statutory": 8, "note": "No late-fee cap; limits on late charges cover loans/open-end credit, not exempt loans (credit to non-natural persons and business-purpose credit).", "status": "verified"},
  {"state": "North Dakota", "code": "ND", "cap": null, "statutory": 6, "note": "No late-fee cap for most business customers; the interest ceiling (5.5 pts over the average 6-month T-bill rate, minimum 7%) does not apply to corporations, LLCs, cooperatives, trusts, partnerships filing a partnership return, or amounts over $35,000.", "status": "verified"},
  {"state": "Ohio", "code": "OH", "cap": null, "statutory": 7, "note": "No late-fee cap; a fee must be reasonable, not a penalty.", "status": "verified"},
  {"state": "Oklahoma", "code": "OK", "cap": null, "statutory": 6, "note": "No late-fee cap for business invoices; a fixed late fee must be a reasonable estimate of loss. The 45% figure in some guides is the consumer-credit-code reference rate for non-consumer loans, not an invoice cap.", "status": "verified"},
  {"state": "Oregon", "code": "OR", "cap": null, "statutory": 9, "note": "No late-fee cap for business invoices; 9%/yr if the contract names no rate. The 12% figure caps interest only on loans of $50,000 or less, not on invoices.", "status": "verified"},
  {"state": "Pennsylvania", "code": "PA", "cap": null, "statutory": 6, "note": "No late-fee cap; the 6% interest limit (41 P.S. § 201) covers loans of $50,000 or less and does not apply to business loans of any amount; corporations cannot raise it as a defense.", "status": "verified"},
  {"state": "Rhode Island", "code": "RI", "cap": 21, "statutory": 12, "note": "No late-fee cap; loan interest capped at 21%/yr (or prime + 9 pts if higher), commercial loans over $1,000,000 exempt.", "status": "verified"},
  {"state": "South Carolina", "code": "SC", "cap": null, "statutory": 8.75, "note": "No late-fee cap.", "status": "verified"},
  {"state": "South Dakota", "code": "SD", "cap": 18, "statutory": 15, "note": "Cap on the interest rate shown on an invoice/bill/statement: 18%/yr; written agreements otherwise have no limit; no cap on a flat late fee.", "status": "verified"},
  {"state": "Tennessee", "code": "TN", "cap": 10, "statutory": 10, "note": "No cap on flat late fees; interest limited to 10%/yr, or the weekly formula rate (4 pts over average prime, 24% maximum) with a signed written contract.", "status": "verified"},
  {"state": "Texas", "code": "TX", "cap": 10, "statutory": 6, "note": "No cap on flat late fees; interest limited to 10%/yr unless a written agreement adopts the optional Chapter 303 ceiling (18% for business credit).", "status": "verified"},
  {"state": "Utah", "code": "UT", "cap": null, "statutory": 10, "note": "No late-fee cap; parties may agree any interest rate.", "status": "verified"},
  {"state": "Vermont", "code": "VT", "cap": null, "statutory": 12, "note": "No late-fee cap; corporations and business borrowers may agree rates above the 12% general rate.", "status": "verified"},
  {"state": "Virginia", "code": "VA", "cap": null, "statutory": 6, "note": "No general late-fee cap; Va. Code § 6.2-400 allows up to 5% of an overdue installment if the contract states it (7-day grace; payment within 7 days counts as on time). Without a credit agreement, a seller on open account may charge 6% interest/yr from day 61 (§ 6.2-301). The 12% figure caps loans only.", "status": "verified"},
  {"state": "Washington", "code": "WA", "cap": null, "statutory": 12, "note": "No late-fee cap; usury cannot be pleaded on transactions made mainly for business purposes.", "status": "verified"},
  {"state": "West Virginia", "code": "WV", "cap": null, "statutory": 6, "note": "No late-fee cap; corporations, partnerships and LLCs cannot plead usury; usury limits do not apply to business-purpose loans/installment sales.", "status": "verified"},
  {"state": "Wisconsin", "code": "WI", "cap": null, "statutory": 5, "note": "No late-fee cap; the usury limit does not cover business loans or forbearances.", "status": "verified"},
  {"state": "Wyoming", "code": "WY", "cap": null, "statutory": 7, "note": "No late-fee cap; the consumer credit code covers only personal/family/household credit.", "status": "verified"},
];

const US_STATE_SOURCES = {
  AL: { fragments: [['Ala. Code §§ 8-8-1, 8-8-5, 8-8-8', 'https://www.law.cornell.edu/states/alabama']] },
  AK: { fragments: [['Alaska Stat. §§ 45.45.010, 45.45.020', 'https://www.law.cornell.edu/states/alaska']] },
  AZ: { fragments: [['A.R.S. § 44-1201(A)(2)', 'https://www.law.cornell.edu/states/arizona']] },
  AR: { fragments: [['Ark. Const. amend. 89, § 3; Ark. Code §§ 4-57-101(d), 4-57-104', 'https://www.law.cornell.edu/states/arkansas']] },
  CA: { fragments: [['Cal. Civ. Code §§ 1671(b), 3289(b); Cal. Const. art. XV, § 1', 'https://www.law.cornell.edu/states/california']] },
  CO: { fragments: [['Colo. Rev. Stat. §§ 5-12-102, 5-12-103, 5-12-107', 'https://www.law.cornell.edu/states/colorado']] },
  CT: { fragments: [['Conn. Gen. Stat. §§ 37-1, 37-4, 37-9', 'https://www.law.cornell.edu/states/connecticut']] },
  DE: { fragments: [['Del. Code tit. 6, §§ 2301, 2306', 'https://www.law.cornell.edu/states/delaware']] },
  DC: { guide: '/diy/late-fees-district-of-columbia', fragments: [['D.C. Code §§ ', null], ['28-3301', 'https://code.dccouncil.gov/us/dc/council/code/sections/28-3301'], [', ', null], ['28-3302', 'https://code.dccouncil.gov/us/dc/council/code/sections/28-3302']] },
  FL: { fragments: [['Fla. Stat. §§ 687.01, 687.02, 687.03, 55.03', 'https://www.law.cornell.edu/states/florida']] },
  GA: { fragments: [['O.C.G.A. §§ 7-4-16, 7-4-2', 'https://www.law.cornell.edu/states/georgia']] },
  HI: { fragments: [['Haw. Rev. Stat. §§ 478-2, 478-4(c)', 'https://www.law.cornell.edu/states/hawaii']] },
  ID: { fragments: [['Idaho Code §§ 28-22-104, 28-42-201(1)', 'https://www.law.cornell.edu/states/idaho']] },
  IL: { fragments: [['815 ILCS 205/2, 205/4(1)', 'https://www.law.cornell.edu/states/illinois']] },
  IN: { fragments: [['Ind. Code §§ 24-4.6-1-102, 24-4.6-1-103', 'https://www.law.cornell.edu/states/indiana']] },
  IA: { fragments: [['Iowa Code §§ 535.2(1), 535.2(2)(a)', 'https://www.law.cornell.edu/states/iowa']] },
  KS: { fragments: [['Kan. Stat. §§ 16-201(a), 16-207(e)(5)', 'https://www.law.cornell.edu/states/kansas']] },
  KY: { fragments: [['Ky. Rev. Stat. §§ 360.010, 360.025', 'https://www.law.cornell.edu/states/kentucky']] },
  LA: { fragments: [['La. R.S. 9:3500(D), 9:3509; La. Civ. Code art. 2000', 'https://www.law.cornell.edu/states/louisiana']] },
  ME: { fragments: [['9-A M.R.S. § 2-601; 14 M.R.S. § 1602-B', 'https://www.law.cornell.edu/states/maine']] },
  MD: { fragments: [['Md. Code, Com. Law § 14-1315', 'https://www.law.cornell.edu/states/maryland']] },
  MA: { fragments: [['Mass. Gen. Laws ch. 107, § 3; ch. 271, § 49', 'https://www.law.cornell.edu/states/massachusetts']] },
  MI: { fragments: [['Mich. Comp. Laws §§ 438.31, 438.41, 438.61', 'https://www.law.cornell.edu/states/michigan']] },
  MN: { fragments: [['Minn. Stat. §§ 334.01, 334.011, 334.022', 'https://www.law.cornell.edu/states/minnesota']] },
  MS: { guide: '/diy/late-fees-mississippi', fragments: [['Miss. Code Ann. § 75-17-1', 'https://paychaserhq.com/diy/late-fees-mississippi']] },
  MO: { fragments: [['Mo. Rev. Stat. §§ 408.035, 408.020', 'https://www.law.cornell.edu/states/missouri']] },
  MT: { guide: '/diy/late-fees-montana', fragments: [['Mont. Code Ann. §§ 31-1-106, ', null], ['31-1-107', 'https://leg.mt.gov/bills/mca/title_0310/chapter_0010/part_0010/section_0070/0310-0010-0010-0070.html'], [', ', null], ['31-1-501', 'https://leg.mt.gov/bills/mca/title_0310/chapter_0010/part_0050/section_0010/0310-0010-0050-0010.html'], [', 31-1-502, 28-2-721', null]] },
  NE: { guide: '/diy/late-fees-nebraska', fragments: [['Neb. Rev. Stat. §§ 45-101.02, ', null], ['45-101.04', 'https://nebraskalegislature.gov/laws/statutes.php?statute=45-101.04'], [', ', null], ['45-104', 'https://nebraskalegislature.gov/laws/statutes.php?statute=45-104']] },
  NV: { fragments: [['Nev. Rev. Stat. §§ 99.040, 99.050', 'https://www.law.cornell.edu/states/nevada']] },
  NH: { fragments: [['N.H. Rev. Stat. Ann. § 336:1, I', 'https://www.law.cornell.edu/states/new_hampshire']] },
  NJ: { guide: '/diy/late-fees-new-jersey', fragments: [['N.J.S.A. §§ 31:1-1, 31:1-6', 'https://paychaserhq.com/diy/late-fees-new-jersey']] },
  NM: { fragments: [['N.M. Stat. Ann. §§ 56-8-3, 56-8-5, 56-8-9', 'https://www.law.cornell.edu/states/new_mexico']] },
  NY: { fragments: [['N.Y. C.P.L.R. § 5004; N.Y. Gen. Oblig. Law §§ 5-501, 5-521; N.Y. Penal Law § 190.40', 'https://www.law.cornell.edu/states/new_york']] },
  NC: { fragments: [['N.C. Gen. Stat. §§ 24-1, 24-9, 24-10.1, 24-11', 'https://www.law.cornell.edu/states/north_carolina']] },
  ND: { fragments: [['N.D. Cent. Code §§ 47-14-05, 47-14-09, 9-08-04', 'https://www.law.cornell.edu/states/north_dakota']] },
  OH: { fragments: [['Ohio Rev. Code §§ 1343.01, 1343.03, 5703.47', 'https://www.law.cornell.edu/states/ohio']] },
  OK: { guide: '/diy/late-fees-oklahoma', fragments: [['Okla. Const. art. XIV, § 2; Okla. Stat. tit. 15, §§ 214, 215, 266', 'https://paychaserhq.com/diy/late-fees-oklahoma']] },
  OR: { guide: '/diy/late-fees-oregon', fragments: [['Or. Rev. Stat. ', null], ['§ 82.010', 'https://oregon.public.law/statutes/ors_82.010']] },
  PA: { fragments: [['41 P.S. §§ 201, 202; 15 Pa.C.S. § 1510', 'https://www.law.cornell.edu/states/pennsylvania']] },
  RI: { fragments: [['R.I. Gen. Laws §§ 6-26-1, 6-26-2', 'https://www.law.cornell.edu/states/rhode_island']] },
  SC: { fragments: [['S.C. Code § 34-31-20', 'https://www.law.cornell.edu/states/south_carolina']] },
  SD: { fragments: [['S.D. Codified Laws §§ 54-3-1.1, 54-3-5, 54-3-16', 'https://www.law.cornell.edu/states/south_dakota']] },
  TN: { fragments: [['Tenn. Code Ann. §§ 47-14-102, 47-14-103', 'https://www.law.cornell.edu/states/tennessee']] },
  TX: { fragments: [['Tex. Fin. Code §§ 302.001, 302.002, 303.009', 'https://www.law.cornell.edu/states/texas']] },
  UT: { fragments: [['Utah Code § 15-1-1', 'https://www.law.cornell.edu/states/utah']] },
  VT: { fragments: [['9 V.S.A. §§ 41a, 46', 'https://www.law.cornell.edu/states/vermont']] },
  VA: { guide: '/diy/late-fees-virginia', fragments: [['Va. Code §§ ', null], ['6.2-400', 'https://law.lis.virginia.gov/vacode/title6.2/chapter4/section6.2-400/'], [', ', null], ['6.2-301', 'https://law.lis.virginia.gov/vacode/title6.2/chapter3/section6.2-301/']] },
  WA: { fragments: [['RCW 19.52.010, 19.52.080', 'https://www.law.cornell.edu/states/washington']] },
  WV: { fragments: [['W. Va. Code §§ 47-6-5, 47-6-10, 47-6-11', 'https://www.law.cornell.edu/states/west_virginia']] },
  WI: { fragments: [['Wis. Stat. §§ 138.04, 138.05', 'https://www.law.cornell.edu/states/wisconsin']] },
  WY: { fragments: [['Wyo. Stat. § 40-14-106(e)', 'https://www.law.cornell.edu/states/wyoming']] },
};

// H-B: render a state's statute citation as linked fragments (text, url).
function statuteCell(code) {
  const src = US_STATE_SOURCES[code];
  if (!src) return '<td>—</td>';
  return '<td>' + src.fragments.map(([t, u]) => (u ? '<a href="' + u + '">' + esc(t) + '</a>' : esc(t))).join('') + '</td>';
}
// H-B: link a state name to the site's own detailed guide where one exists.
function stateNameCell(s) {
  const src = US_STATE_SOURCES[s.code];
  return src && src.guide ? '<a href="' + src.guide + '"><b>' + esc(s.state) + '</b></a>' : '<b>' + esc(s.state) + '</b>';
}

export function usLateFeeCalculatorPage() {
  const jsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Invoice Chaser US Late Fee Calculator',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: SITE_URL + '/us-late-fee-calculator',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: 'Free US late fee calculator for freelancers and small businesses. Work out the late fee on an overdue invoice, check your state\'s cap, copy a late-fee clause and generate the reminder email — no sign-up.',
  });
  const faqJsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      { '@type': 'Question', name: 'Can I charge a late fee on an overdue invoice in the US?', acceptedAnswer: { '@type': 'Answer', text: 'Usually yes, if the late fee was in your agreed payment terms before the work started. A fee invented after the invoice is already late is hard to enforce. Some states also give statutory interest by law even without a term — check your state in the table below.' } },
      { '@type': 'Question', name: 'What is a normal late fee for a freelancer in the US?', acceptedAnswer: { '@type': 'Answer', text: '1% to 2% per month is the normal range, with 1.5% a month the most common term, often with a flat $25 to $50 fee on top. Above 2% a month is unusual and may not be enforceable in states with caps.' } },
      { '@type': 'Question', name: 'How is the late fee calculated — pro-rated or per month?', acceptedAnswer: { '@type': 'Answer', text: 'Both methods exist. Pro-rated daily divides the monthly rate by 30 and charges for each day late. Per month started charges a full month for any part of a month — a $2,400 invoice at 1.5% a month that is 40 days late costs $48 pro-rated but $72 per month started. Your contract should say which one applies; this calculator shows both.' } },
      { '@type': 'Question', name: 'What is my state\'s late fee cap?', acceptedAnswer: { '@type': 'Answer', text: 'Caps vary by state and many states have no late-fee-specific cap — the contract rate governs, subject to general interest limits. Pick your state in the calculator above to see its cap and statutory rate, or read the full state table below.' } },
      { '@type': 'Question', name: 'Does the late fee compound?', acceptedAnswer: { '@type': 'Answer', text: 'In this calculator, no. Interest is simple and always calculated on the original invoice amount, never on earlier fees. If your contract says interest compounds, the real figure will be higher.' } },
      { '@type': 'Question', name: 'What if the client pays part of the invoice?', acceptedAnswer: { '@type': 'Answer', text: 'This calculator assumes the whole invoice is unpaid. For a partial payment, enter the remaining balance as the invoice amount to work out the fee on what is still owed.' } },
      { '@type': 'Question', name: 'Can I charge a late fee if my contract says nothing about one?', acceptedAnswer: { '@type': 'Answer', text: 'Some states give statutory interest by law even without an agreed term — check your state in the table below. But a late fee agreed with the client in advance is far easier to enforce than one invented after the invoice is already late.' } },
      { '@type': 'Question', name: 'What is a grace period?', acceptedAnswer: { '@type': 'Answer', text: 'The days after the due date before the late fee starts. With a 5-day grace period, an invoice 3 days late accrues no fee; on day 6 the fee starts. Grace days are optional in this calculator and default to 0.' } },
    ],
  });
  const stateOptions = US_STATE_CAPS.map((s) => '<option value="' + s.code + '">' + s.state + '</option>').join('');
  const capRows = US_STATE_CAPS.length === 0
    ? '<tr><td colspan="5">State caps are being verified against official sources and will appear here shortly.</td></tr>'
    : US_STATE_CAPS.map((s) => '<tr><td>' + stateNameCell(s) + '</td><td>' + (s.cap == null ? '—' : s.cap + '%/yr') + '</td><td>' + (s.statutory == null ? '—' : s.statutory + '%/yr') + '</td><td>' + s.note + (s.status !== 'verified' ? ' <i>(' + s.status + ')</i>' : '') + '</td>' + statuteCell(s.code) + '</tr>').join('');
  const body = '<section class="hero"><p class="eyebrow">Free tool · United States</p><h1>Late fee calculator (US)</h1>'
    + '<div class="note"><b>Quick answer:</b> A US freelancer can usually charge 1% to 2% per month on an overdue invoice — 1.5% a month is the most common term — but only if the fee was in the agreed payment terms before the work started. This calculator works out the fee, checks your state\'s cap, and copies a late-fee clause for your terms.</div>'
    + '<p style="font-size:19px">Enter your invoice below to work out the fee, check your state\'s cap, copy a late-fee clause and generate the reminder email. No sign-up, nothing leaves your browser.</p></section>'
    + '<section><div class="card" style="max-width:720px">'
    + '<label>Invoice amount (USD)<br><input id="u-amt" type="number" min="0" placeholder="e.g. 2400" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Due date<br><input id="u-due" type="date" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Late fee (% per month)<br><input id="u-rate" type="number" value="1.5" min="0" step="0.1" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Flat late fee (optional)<br><input id="u-flat" type="number" value="0" min="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Grace days (optional)<br><input id="u-grace" type="number" value="0" min="0" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Your state<br><select id="u-state" style="width:100%;padding:10px;margin:6px 0 12px"><option value="">Select a state…</option>' + stateOptions + '</select></label></span>'
    + '<label>How your terms charge interest<br><select id="u-method" style="width:100%;padding:10px;margin:6px 0 12px"><option value="daily">Pro-rated daily (monthly rate ÷ 30 × days late)</option><option value="monthly">Per month started (a full month for any part of a month)</option></select></label>'
    + '<div id="u-capinfo"></div>'
    + '<p><button class="btn" onclick="calcLateUS()">Calculate late fee</button></p>'
    + '<div id="u-results"></div>'
    + '<label>Copyable clause for your payment terms<br><textarea id="u-clause" rows="3" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copyClauseUS()">Copy clause</button> <span id="u-copied" style="color:#0b6b5e"></span></p>'
    + '<h3 style="margin-top:28px">Generate the reminder email</h3>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Invoice number (optional)<br><input id="u-inv" type="text" placeholder="e.g. INV-0042" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Stage<br><select id="u-stage" style="width:100%;padding:10px;margin:6px 0 12px"><option value="friendly">Friendly nudge</option><option value="firm">Firm follow-up</option><option value="final">Final notice</option></select></label></span>'
    + '<p><button class="btn ghost" onclick="genReminderUS()">Generate reminder email</button></p>'
    + '<label>Your reminder email — copy and send<br><textarea id="u-email" rows="10" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copyEmailUS()">Copy email</button> <span id="u-ecopied" style="color:#0b6b5e"></span></p>'
    + '<p style="font-size:14px;color:#555">This calculator does the arithmetic only — it is not legal or financial advice. A late fee can usually only be charged if it was in your agreed terms before the work started, and many states cap the rate, so check the table below for where you and your client are.</p>'
    + '</div>'
    + '<p style="margin-top:16px">Want all three reminders sent automatically at day 7, 14 and 30, without copying anything? <a href="/signup">Start free with Invoice Chaser</a> — 3 active invoices free. Need the invoice itself? Use the <a href="/invoice-template">free invoice template</a>. Prefer the plain calculator without state caps? Use the <a href="/late-fee-calculator">free late fee calculator</a>.</p></section>'
    + '<section><h2>How to use this calculator</h2><ol><li><strong>Enter the invoice amount and due date.</strong> Type in the unpaid invoice amount in USD and the date it was due.</li><li><strong>Set your late fee rate.</strong> 1.5% a month is the usual term — plus any flat fee and grace days from your payment terms.</li><li><strong>Pick your state to check the cap.</strong> Choose your state to see its maximum contract rate and statutory rate, and whether your rate is above the cap.</li><li><strong>Calculate, copy the clause and generate the email.</strong> Calculate the fee, copy the late-fee clause into your payment terms, and generate the reminder email to send to the client.</li></ol></section>'
    + '<section><h2>How a late fee is calculated</h2><p>Most US freelance late fees have two parts: a monthly percentage on the unpaid balance and, sometimes, a flat fee for being late at all. This calculator shows both common methods. Pro-rated daily divides the monthly rate by 30 and charges for each day late: a $2,400 invoice at 1.5% a month that is 40 days late accrues $48. Per month started charges a full month for any part of a month, so the same invoice costs $72 — that is the method BillGrid uses in its worked example. Interest here is simple, never compounded: it is always charged on the original invoice amount, never on earlier fees. The flat fee is added once, only if the invoice is past its grace period.</p><p>The most common small-business term is 1.5% a month, about 18% a year, often with a flat $25 to $50 on top. Whatever you choose, it only works if it was in your agreed terms before the work started. A fee invented after the invoice is already late usually creates a dispute about the fee instead of payment of the invoice. Caps and statutory interest rules vary by state — pick your state above to check yours.</p>'
    + '<h2>Late fee rules in the most-searched states</h2><p><strong>Florida:</strong> no cap on a flat late fee, and interest is capped at 18% a year (25% is the criminal threshold on loans over $500,000); a 5% delinquency charge is allowed on commercial installment contracts. <strong>Georgia:</strong> up to 1.5% a month (18% a year) on commercial-account balances 30+ days overdue. <strong>Indiana:</strong> no late-fee cap — the interest caps there cover consumer credit only, so a business invoice rate is governed by the contract. Every other state is in the table below, with its cap, statutory rate and what it means.</p>'
    + '<h2>Late fee guides by state</h2><p>Eight states have a full late-fee guide on this site — the exact cap or rate, the statute it comes from, and a worked example. Every other state is in the table below.</p><ul>'
    + '<li><a href="/diy/late-fees-virginia">Virginia</a> — the 5% one-time late charge, 6% open-account interest from day 61, and the 7-day grace rule</li>'
    + '<li><a href="/diy/late-fees-new-jersey">New Jersey</a> — no flat-fee cap, the 16% loan-interest ceiling, and 6% if the contract is silent</li>'
    + '<li><a href="/diy/late-fees-oregon">Oregon</a> — no cap on an agreed rate, 9% a year if the contract is silent</li>'
    + '<li><a href="/diy/late-fees-district-of-columbia">District of Columbia</a> — no flat-fee cap, the 24% cap on interest in a written payment instrument, and 6% if the contract is silent</li>'
    + '<li><a href="/diy/late-fees-mississippi">Mississippi</a> — no cap over $2,000 where the rate is agreed in writing, and 8% if the contract is silent</li>'
    + '<li><a href="/diy/late-fees-montana">Montana</a> — no cap on a service invoice, the 18% figure is retail-goods-only, and 10% if the contract is silent</li>'
    + '<li><a href="/diy/late-fees-nebraska">Nebraska</a> — 16% open-account charges, and 12% if the contract is silent</li>'
    + '<li><a href="/diy/late-fees-oklahoma">Oklahoma</a> — genuinely no maximum, the 45% figure is a loan rule, and 6% if the contract is silent</li>'
    + '</ul>'
    + '<h2>Late fee caps by state</h2><p>US states set their own limits. Some cap the contract rate itself; others only set a statutory rate that applies when no rate was agreed, and a few have no specific late-fee cap at all — then the contract rate governs, subject to general interest limits. “—” in the contract-rate column means the state sets no ceiling on business invoices; “—” in the statutory column means no fixed rate exists (Delaware uses a floating formula; Maine has no automatic rate). State caps last checked 6 November 2026.</p>'
    + '<div style="overflow-x:auto"><table><thead><tr><th>State</th><th>Max contract rate</th><th>Statutory rate (no term agreed)</th><th>What it means</th><th>Statute</th></tr></thead><tbody>' + capRows + '</tbody></table></div>'
    + '<p style="font-size:14px;color:#555">Sources: every figure in this table is tied to its statute in the Statute column — the eight states with a guide link to the statute text or the guide, and the rest link to the <a href="https://www.law.cornell.edu/states">Cornell LII state-law pages</a> for that state\'s code. Figures are for commercial, non-consumer debts; consumer debts and loans often have different caps. In most states the figure shown is a cap on agreed interest, not a cap on a late fee itself — a late fee must be a reasonable estimate of loss, not a penalty. This table is general information, not legal advice — check your state\'s current statute before relying on a figure.</p>'
    + '<h2>Frequently asked questions</h2><h3>Can I charge a late fee on an overdue invoice in the US?</h3><p>Usually yes, if the late fee was in your agreed payment terms before the work started. A fee invented after the invoice is already late is hard to enforce. Some states also give statutory interest by law even without a term — check your state in the table above.</p><h3>What is a normal late fee for a freelancer in the US?</h3><p>1% to 2% per month is the normal range, with 1.5% a month the most common term, often with a flat $25 to $50 fee on top. Above 2% a month is unusual and may not be enforceable in states with caps.</p><h3>How is the late fee calculated — pro-rated or per month?</h3><p>Both methods exist. Pro-rated daily divides the monthly rate by 30 and charges for each day late. Per month started charges a full month for any part of a month — a $2,400 invoice at 1.5% a month that is 40 days late costs $48 pro-rated but $72 per month started. Your contract should say which one applies; this calculator shows both.</p><h3>What is my state\'s late fee cap?</h3><p>Caps vary by state and many states have no late-fee-specific cap — the contract rate governs, subject to general interest limits. Pick your state in the calculator above to see its cap and statutory rate, or read the full state table above.</p><h3>Does the late fee compound?</h3><p>In this calculator, no. Interest is simple and always calculated on the original invoice amount. If your contract says interest compounds, the real figure will be higher.</p><h3>What if the client pays part of the invoice?</h3><p>This calculator assumes the whole invoice is unpaid. For a partial payment, enter the remaining balance as the invoice amount to work out the fee on what is still owed.</p><h3>Can I charge a late fee if my contract says nothing about one?</h3><p>Some states give statutory interest by law even without an agreed term — check your state in the table above. But a late fee agreed with the client in advance is far easier to enforce than one invented after the invoice is already late.</p><h3>What is a grace period?</h3><p>The days after the due date before the late fee starts. With a 5-day grace period, an invoice 3 days late accrues no fee; on day 6 the fee starts. Grace days are optional in this calculator and default to 0.</p><script type="application/ld+json">' + faqJsonld + '</script><p style="margin-top:16px">Planning ahead? Run the <a href="/small-business-cash-flow-forecast-template">13-week cash flow forecast</a> to see the next quarter, budget with the <a href="/irregular-income-budget-template-excel">irregular income budget template</a>, or track what you spend with the <a href="/business-expense-tracker-excel">business expense tracker</a>.</p></section>'
    + '<script>'
    + 'var US_CAPS=' + JSON.stringify(US_STATE_CAPS) + ';'
    + 'function unum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function umoney(n){return "$"+Number(n).toFixed(2);}'
    + 'function uEvent(name){try{if(typeof gtag==="function"){gtag("event",name);}}catch(e){}}'
    + 'function uStateCap(){var code=document.getElementById("u-state").value;if(!code)return null;for(var i=0;i<US_CAPS.length;i++){if(US_CAPS[i].code===code)return US_CAPS[i];}return null;}'
    + 'function uShowCap(){var el=document.getElementById("u-capinfo");var s=uStateCap();var rate=unum("u-rate",1.5);if(!s){el.innerHTML="";return;}'
    + 'var html="<p style=\\"font-size:14px\\">";'
    + 'if(s.cap!=null){html+="Max contract rate in "+s.state+": <b>"+s.cap+"%/yr</b>. ";if(rate*12>s.cap){html+="<b style=\\"color:#b45309\\">Your rate of "+rate+"%/mo ("+(rate*12).toFixed(1)+"%/yr) is above this cap — a court may not enforce the excess.</b> ";}}'
    + 'else{html+="No verified contract-rate cap found for "+s.state+" — the agreed rate governs, subject to general interest limits. ";}'
    + 'if(s.statutory!=null){html+="If your terms said nothing, the statutory rate is <b>"+s.statutory+"%/yr</b>. ";}'
    + 'if(rate>2){html+="<b style=\\"color:#b45309\\">Above 2%/mo is unusual and may be unenforceable in some states.</b>";}'
    + 'html+="</p>";el.innerHTML=html;}'
    + 'function calcLateUS(){'
    + 'var amt=unum("u-amt",0);var rate=unum("u-rate",1.5);var flat=unum("u-flat",0);var grace=Math.max(0,Math.floor(unum("u-grace",0)));'
    + 'var dueStr=document.getElementById("u-due").value;var res=document.getElementById("u-results");'
    + 'uShowCap();'
    + 'if(!amt||!dueStr){res.innerHTML="<p>Enter an invoice amount and a due date to calculate.</p>";return;}'
    + 'var due=new Date(dueStr+"T00:00:00Z");var today=new Date();today.setUTCHours(0,0,0,0);'
    + 'var daysOver=Math.floor((today-due)/86400000);'
    + 'var chargeable=Math.max(0,daysOver-grace);'
    + 'var intDaily=amt*(rate/100)*(chargeable/30);'
    + 'var monthsStarted=chargeable>0?Math.ceil(chargeable/30):0;'
    + 'var intMonthly=amt*(rate/100)*monthsStarted;'
    + 'var fee=chargeable>0?flat:0;'
    + 'var method=document.getElementById("u-method").value;'
    + 'var interest=method==="monthly"?intMonthly:intDaily;'
    + 'var total=amt+interest+fee;'
    + 'var html="<p>Days overdue: <b>"+daysOver+"</b><br>Chargeable days (after "+grace+" grace day(s)): <b>"+chargeable+"</b><br>Interest pro-rated daily: <b>"+umoney(intDaily)+"</b><br>Interest per month started ("+monthsStarted+" month(s)): <b>"+umoney(intMonthly)+"</b><br>Flat late fee: <b>"+umoney(fee)+"</b><br>Total late charges ("+(method==="monthly"?"per month started":"pro-rated daily")+"): <b>"+umoney(interest+fee)+"</b><br><b>Total now due: "+umoney(total)+"</b></p>";'
    + 'if(daysOver<=0){html="<p>This invoice is not overdue yet — it is due on "+dueStr+".</p>"+html;}'
    + 'res.innerHTML=html;'
    + 'var methodText=method==="monthly"?"per month started":"pro-rated daily";'
    + 'var clause="Payment due within 30 days of the invoice date. Invoices unpaid after the due date incur a late fee of "+rate+"% per month ("+methodText+")"+(flat>0?(" plus a flat fee of "+umoney(flat)):"")+" after a grace period of "+grace+" day(s).";'
    + 'document.getElementById("u-clause").value=clause;document.getElementById("u-copied").textContent="";uEvent("calculate_late_fee_us");}'
    + 'function copyClauseUS(){var el=document.getElementById("u-clause");el.select();try{navigator.clipboard.writeText(el.value);}catch(e){document.execCommand("copy");}document.getElementById("u-copied").textContent="Clause copied — paste it into your payment terms.";uEvent("copy_clause_us");}'
    + 'function genReminderUS(){'
    + 'var amt=unum("u-amt",0);var dueStr=document.getElementById("u-due").value;var inv=document.getElementById("u-inv").value||"[invoice number]";'
    + 'var stage=document.getElementById("u-stage").value;var res=document.getElementById("u-results").innerText||"";'
    + 'var totalLine="";var m=res.match(/Total now due: \\$[0-9,.]+/);if(m){totalLine=m[0]+". ";}'
    + 'var feeLine="";var f=res.match(/Total late charges[^:]*: \\$[0-9,.]+/);if(f){feeLine=f[0]+". ";}'
    + 'var email="";'
    + 'if(stage==="friendly"){email="Subject: Reminder: invoice "+inv+" due "+(dueStr||"[due date]")+"\\n\\nHi,\\n\\nJust a quick reminder that invoice "+inv+" for "+umoney(amt)+" is due on "+(dueStr||"[due date]")+". I have attached a copy for your convenience.\\n\\nIf you have already sent payment, please ignore this note.\\n\\nThanks,";}'
    + 'else if(stage==="firm"){email="Subject: Second notice: invoice "+inv+" is overdue\\n\\nHi,\\n\\nI am following up on invoice "+inv+" for "+umoney(amt)+", which was due on "+(dueStr||"[due date]")+" and is now overdue. "+feeLine+totalLine+"\\n\\nPlease arrange payment by [date, 5 working days away]. If there is a problem with the invoice, please tell me today so we can fix it.\\n\\nThanks,";}'
    + 'else{email="Subject: Final notice: invoice "+inv+"\\n\\nHi,\\n\\nDespite my earlier reminders, invoice "+inv+" for "+umoney(amt)+" (due "+(dueStr||"[due date]")+") remains unpaid. "+feeLine+totalLine+"\\n\\nPlease arrange payment in full by [date, 7 days away]. If I do not receive payment by then, I will have to pause further work and consider next steps.\\n\\nThanks,";}'
    + 'document.getElementById("u-email").value=email;document.getElementById("u-ecopied").textContent="";uEvent("generate_reminder_us");}'
    + 'function copyEmailUS(){var el=document.getElementById("u-email");el.select();try{navigator.clipboard.writeText(el.value);}catch(e){document.execCommand("copy");}document.getElementById("u-ecopied").textContent="Email copied — paste it into your mail app.";uEvent("copy_reminder_us");}'
    + 'document.getElementById("u-state").addEventListener("change",uShowCap);'
    + 'function uprefill(id,key){var v=new URLSearchParams(window.location.search).get(key);if(v){document.getElementById(id).value=v;}}uprefill("u-amt","amt");uprefill("u-due","due");uprefill("u-rate","rate");uprefill("u-flat","flat");uprefill("u-grace","grace");uprefill("u-state","state");uprefill("u-method","method");calcLateUS();'
    + '</script>';
  return layout('US late fee calculator — state caps & reminder email', body, '/us-late-fee-calculator', {
    description: 'Free US late fee calculator for freelancers: work out the late fee, check your state\'s cap, copy a clause and generate the reminder email. No sign-up.',
    jsonld: jsonld,
    breadcrumbs: [['Late fee calculator (US)', '/us-late-fee-calculator']],
  });
}

export function invoiceReminderEmailTemplatePage() {
  const jsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Invoice Chaser Invoice Reminder Email Templates',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: SITE_URL + '/invoice-reminder-email-template',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: '9 free invoice reminder email templates for freelancers and a late payment reminder letter sample. Fill in your invoice details and copy, or generate one instantly — no sign-up.',
  });
  const faqJsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      { '@type': 'Question', name: 'What should an invoice reminder email say?', acceptedAnswer: { '@type': 'Answer', text: 'Put the facts in one place — invoice number, amount and due date — and give one clear action, a single payment link. Match the tone to the stage: a polite nudge at day 7, firmer at day 14, final at day 30.' } },
      { '@type': 'Question', name: 'How many reminder emails should I send?', acceptedAnswer: { '@type': 'Answer', text: 'Three written reminders is the standard: day 7, day 14 and day 30. If the third gets no reply, call. A phone call resolves what email cannot.' } },
      { '@type': 'Question', name: 'Should I mention a late fee in the reminder?', acceptedAnswer: { '@type': 'Answer', text: 'Only if the late fee was in your agreed payment terms before the work started. Work out the fee with the US late fee calculator and state the total now due.' } },
      { '@type': 'Question', name: 'Is a letter better than an email for chasing an invoice?', acceptedAnswer: { '@type': 'Answer', text: 'Email is faster and works for most reminders. A formal letter is right when email gets no reply, for larger amounts, or when you need a paper trail. The sample letter below covers that case.' } },
      { '@type': 'Question', name: 'Do these templates work outside the US?', acceptedAnswer: { '@type': 'Answer', text: 'Yes — replace the placeholders with your details. Late-fee rules differ by country and, in the US, by state, so check your local rules before adding a fee.' } },
      { '@type': 'Question', name: 'When should I send the first reminder?', acceptedAnswer: { '@type': 'Answer', text: 'Send a friendly heads-up before the due date, then a polite nudge at day 7 if it is still unpaid, a firmer follow-up at day 14 and a final notice at day 30. If the third gets no reply, call.' } },
      { '@type': 'Question', name: 'What if the client says they never got the invoice?', acceptedAnswer: { '@type': 'Answer', text: 'Re-send the invoice attached to the reminder, and double-check the email address you have for them. A reminder that references an invoice the client never saw reads as a mistake, not a chase.' } },
    ],
  });
  const tpl = (n, title, subject, body) => '<div class="card"><h3>' + n + '. ' + title + '</h3><p><strong>Subject:</strong> ' + subject + '</p><p id="tpl-' + n + '">' + body + '</p><p><button class="btn ghost" onclick="copyTpl(\'tpl-' + n + '\')">Copy template ' + n + '</button></p></div>';
  const body = '<section class="hero"><p class="eyebrow">Free tool · Templates + generator</p><h1>Invoice reminder email templates</h1>'
    + '<p style="font-size:19px">An invoice reminder email should state the invoice number, amount and due date, and give one clear action — a single payment link. These 9 free templates cover every stage, from a friendly heads-up before the due date to a final notice at day 30, plus a formal letter sample. Fill in your invoice details and copy, or generate one instantly — no sign-up, nothing leaves your browser.</p></section>'
    + '<section><div class="card" style="max-width:720px">'
    + '<label>Your business name<br><input id="t-biz" type="text" placeholder="e.g. Abhi Designs" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Client name<br><input id="t-client" type="text" placeholder="e.g. Priya Sharma" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Invoice number (optional)<br><input id="t-inv" type="text" placeholder="e.g. INV-1042" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Amount<br><span style="display:flex;gap:8px"><select id="t-cur" style="padding:10px"><option value="$">$ USD</option><option value="£">£ GBP</option><option value="€">€ EUR</option><option value="₹">₹ INR</option></select>'
    + '<input id="t-amt" type="text" placeholder="e.g. 250" style="flex:1;padding:10px;margin:0"></span></label>'
    + '<label style="display:block;margin-top:12px">Due date<br><input id="t-due" type="date" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Late fee (optional)<br><input id="t-fee" type="text" placeholder="e.g. $25" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Total now due (optional)<br><input id="t-total" type="text" placeholder="e.g. $275" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<label>Payment link (optional)<br><input id="t-link" type="text" placeholder="e.g. https://pay.example.com/inv-1042" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<p><button class="btn" onclick="genTpl(\'before\')">Before due date</button> <button class="btn" onclick="genTpl(7)">Day 7 — polite</button> <button class="btn" onclick="genTpl(14)">Day 14 — firmer</button> <button class="btn" onclick="genTpl(30)">Day 30 — final</button></p>'
    + '<label>Subject<br><input id="t-subject" type="text" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></label>'
    + '<label>Email<br><textarea id="t-email" rows="10" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copyTplField(\'t-email\',\'Email copied — paste it into your mail app and send.\')">Copy email</button> <button class="btn" onclick="copyTplField(\'t-subject\',\'Subject copied.\')">Copy subject</button></p>'
    + '<p id="t-copied" style="color:#0b6b5e"></p>'
    + '<h3 style="margin-top:28px">Generate the formal letter version</h3>'
    + '<p><button class="btn ghost" onclick="genLetter()">Generate reminder letter</button></p>'
    + '<label>Your reminder letter — copy and send or print<br><textarea id="t-letter" rows="14" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p><button class="btn" onclick="copyTplField(\'t-letter\',\'Letter copied — paste it into your document and print.\')">Copy letter</button></p>'
    + '</div>'
    + '<p style="margin-top:16px">Want all three reminders sent automatically at day 7, 14 and 30, without copying anything? <a href="/signup">Start free with Invoice Chaser</a> — 3 active invoices free. Charging a late fee? Work it out with the <a href="/us-late-fee-calculator">US late fee calculator with state caps</a>. Need the invoice itself? Use the <a href="/invoice-template">free invoice template</a>.</p></section>'
    + '<section><h2>How to use these templates</h2><ol><li><strong>Fill in your invoice details.</strong> Enter your business name, the client name, invoice number, amount, due date and payment link.</li><li><strong>Pick the stage.</strong> Choose before the due date, day 7 polite, day 14 firmer, or day 30 final — or copy any of the 9 templates below.</li><li><strong>Copy the email and subject.</strong> Copy the generated email and subject line, check the amount and date, then paste them into your mail app.</li><li><strong>Send it and stop when paid.</strong> Send the reminder. When the client pays, mark the invoice paid so no further reminders go out.</li></ol></section>'
    + '<section><h2>The templates</h2><p>Placeholders: <code>{{client}}</code> is the client name, <code>{{invoice_number}}</code> is the invoice number, <code>{{amount}}</code> is the invoice amount, <code>{{due_date}}</code> is the original due date, <code>{{pay_link}}</code> is your payment link, <code>{{business_name}}</code> is your business name, <code>{{late_fee}}</code> is the late fee, <code>{{total_due}}</code> is the total now due. Replace every placeholder before sending — a reminder with the wrong amount destroys your credibility for the whole chase.</p><p id="t-tpl-copied" style="color:#0b6b5e"></p>'
    + tpl(1, 'Before the due date — friendly heads-up', 'Heads-up: invoice {{invoice_number}} for {{amount}} due {{due_date}}', 'Hi {{client}},<br><br>Just a quick heads-up that invoice {{invoice_number}} for {{amount}} is due on {{due_date}}.<br><br>You can pay here: {{pay_link}}<br><br>Thanks so much,<br>{{business_name}}')
    + tpl(2, 'Day 7 — polite nudge', 'Friendly reminder: invoice {{invoice_number}} for {{amount}} due {{due_date}}', 'Hi {{client}},<br><br>Just a friendly reminder that invoice {{invoice_number}} for {{amount}} was due on {{due_date}}.<br><br>If you have already sent payment, please ignore this note — and thank you. If not, you can settle it here: {{pay_link}}<br><br>Thanks so much,<br>{{business_name}}')
    + tpl(3, 'Day 14 — firmer follow-up', 'Follow-up: invoice {{invoice_number}} for {{amount}} is now overdue', 'Hi {{client}},<br><br>I am following up on invoice {{invoice_number}} for {{amount}}, which was due on {{due_date}} and is now overdue.<br><br>Could you let me know when payment will be sent? If there is an issue with the invoice, I would rather fix it now than chase it later.<br><br>You can pay here: {{pay_link}}<br><br>Thanks,<br>{{business_name}}')
    + tpl(4, 'Day 30 — final notice', 'Final notice: invoice {{invoice_number}} for {{amount}} — action needed', 'Hi {{client}},<br><br>This is a final reminder about invoice {{invoice_number}} for {{amount}}, due on {{due_date}}.<br><br>Please arrange payment within 7 days, or reply with a date you will pay by. If I do not hear from you, I will have to pause further work and consider next steps.<br><br>Payment link: {{pay_link}}<br><br>Regards,<br>{{business_name}}')
    + tpl(5, 'With a late fee', 'Invoice {{invoice_number}} overdue — {{late_fee}} late fee now applies', 'Hi {{client}},<br><br>Invoice {{invoice_number}} for {{amount}} was due on {{due_date}} and is still unpaid. Under our payment terms a late fee of {{late_fee}} now applies, so the total due is {{total_due}}.<br><br>Please pay here: {{pay_link}}<br><br>If you have already paid, please ignore this note.<br><br>Thanks,<br>{{business_name}}')
    + tpl(6, 'Partial payment received', 'Thank you — balance of {{amount}} still due on invoice {{invoice_number}}', 'Hi {{client}},<br><br>Thank you for the partial payment on invoice {{invoice_number}}. A balance of {{amount}} is still outstanding from the original due date of {{due_date}}.<br><br>Please settle the balance here: {{pay_link}}<br><br>Thanks,<br>{{business_name}}')
    + tpl(7, 'Client disputes the invoice', 'Re: invoice {{invoice_number}} — let us sort this out', 'Hi {{client}},<br><br>Thank you for flagging the question on invoice {{invoice_number}} for {{amount}}, due {{due_date}}. I would rather fix it now than chase it later.<br><br>Could you tell me which line or amount looks wrong? I will pause the reminder sequence while we sort it out, and reissue the invoice if anything needs correcting.<br><br>Thanks,<br>{{business_name}}')
    + tpl(8, 'Retainer / recurring invoice', 'Your retainer invoice {{invoice_number}} for {{amount}} is due {{due_date}}', 'Hi {{client}},<br><br>Your monthly retainer invoice {{invoice_number}} for {{amount}} is due on {{due_date}}.<br><br>You can pay here: {{pay_link}}<br><br>Thanks so much,<br>{{business_name}}')
    + tpl(9, 'Short version — text or WhatsApp', '(no subject — send as a message)', 'Hi {{client}}, quick one — invoice {{invoice_number}} for {{amount}} was due {{due_date}} and is still open. Could you check it when you get a moment? Pay here: {{pay_link}} — thanks, {{business_name}}')
    + '<h2>Late payment reminder letter sample</h2><p>Use a formal letter when email gets no reply, for larger amounts, or when you need a paper trail. Send it on your letterhead if you have one, keep a copy, and note the date you sent it.</p>'
    + '<div class="card" id="tpl-letter"><p>{{business_name}}<br>[Your address]<br>[City, State ZIP]<br>[Email] | [Phone]</p><p>[Date]</p><p>{{client}}<br>[Client address]</p><p><strong>Re: Overdue invoice {{invoice_number}} — {{amount}} due {{due_date}}</strong></p><p>Dear {{client}},</p><p>I am writing about invoice {{invoice_number}} for {{amount}}, which was due on {{due_date}} and remains unpaid. Under our payment terms a late fee of {{late_fee}} applies, bringing the total now due to {{total_due}}.</p><p>Please arrange payment in full within 14 days of this letter. If payment has already been sent, please disregard this letter and accept my thanks.</p><p>If there is a problem with the invoice, please contact me straight away so we can resolve it.</p><p>Yours sincerely,<br><br>[Your name]<br>{{business_name}} | [Phone] | [Email]</p><p><button class="btn ghost" onclick="copyTpl(\'tpl-letter\')">Copy letter sample</button></p></div>'
    + '<h2>What to do when a client ignores your reminder</h2><p>Three reminders with no reply usually means one of three things: the client never saw the invoice, they have a query, or they are stalling. First, re-send the invoice attached to the reminder and double-check the email address — a reminder about an invoice the client never saw reads as a mistake. Second, call: a phone call resolves what email cannot, and a promised payment date is worth more than a fourth email. Third, send the formal letter sample above — it creates a paper trail and is the right step for larger amounts. If that still gets nothing, say so in the final notice: no further work until the balance is paid.</p>'
    + '<h2>How the reminder sequence works</h2><p>One reminder rarely gets an invoice paid; a sequence does. Before the due date is a heads-up that assumes nothing is wrong. Day 7 is a polite nudge that assumes the payment was forgotten. Day 14 is firmer: it states the invoice is overdue and asks for payment or a reply. Day 30 is a final notice that asks for payment now or a payment plan. Each step escalates only as far as needed, so you do not burn a client relationship on the first email or waste weeks being too polite on the last one.</p><p>Three rules make any reminder work. First, put the facts in one place: invoice number, amount, due date. Second, give one clear action: a single payment link, not three ways to pay. Third, check the amount and date before sending: a reminder with the wrong amount destroys your credibility for the whole chase. This page writes the email or letter; you copy it and send it. If you want all three sent automatically on schedule, Invoice Chaser does that from your dashboard.</p>'
    + '<h2>Frequently asked questions</h2><h3>What should an invoice reminder email say?</h3><p>Put the facts in one place — invoice number, amount and due date — and give one clear action, a single payment link. Match the tone to the stage: a polite nudge at day 7, firmer at day 14, final at day 30.</p><h3>How many reminder emails should I send?</h3><p>Three written reminders is the standard: day 7, day 14 and day 30. If the third gets no reply, call. A phone call resolves what email cannot.</p><h3>Should I mention a late fee in the reminder?</h3><p>Only if the late fee was in your agreed payment terms before the work started. Work out the fee with the <a href="/us-late-fee-calculator">US late fee calculator</a> and state the total now due.</p><h3>Is a letter better than an email for chasing an invoice?</h3><p>Email is faster and works for most reminders. A formal letter is right when email gets no reply, for larger amounts, or when you need a paper trail. The sample letter above covers that case.</p><h3>Do these templates work outside the US?</h3><p>Yes — replace the placeholders with your details. Late-fee rules differ by country and, in the US, by state, so check your local rules before adding a fee.</p><h3>When should I send the first reminder?</h3><p>Send a friendly heads-up before the due date, then a polite nudge at day 7 if it is still unpaid, a firmer follow-up at day 14 and a final notice at day 30. If the third gets no reply, call.</p><h3>What if the client says they never got the invoice?</h3><p>Re-send the invoice attached to the reminder, and double-check the email address you have for them. A reminder that references an invoice the client never saw reads as a mistake, not a chase.</p><script type="application/ld+json">' + faqJsonld + '</script><p style="margin-top:16px">Short on cash while you wait? Run the <a href="/small-business-cash-flow-forecast-template">13-week cash flow forecast</a> to see when money runs short, or budget the uneven months with the <a href="/irregular-income-budget-template-excel">irregular income budget template</a>.</p></section>'
    + '<script>'
    + 'function tval(id){return document.getElementById(id).value.trim();}'
    + 'function tEvent(name){try{if(typeof gtag==="function"){gtag("event",name);}}catch(e){}}'
    + 'function genTpl(stage){'
    + 'var biz=tval("t-biz")||"Your Business";var client=tval("t-client")||"there";var inv=tval("t-inv");'
    + 'var amt=tval("t-amt")||"___";var cur=document.getElementById("t-cur").value;var due=tval("t-due")||"the due date";'
    + 'var fee=tval("t-fee");var total=tval("t-total");var link=tval("t-link");var invRef=inv?("invoice "+inv):"your invoice";var amtStr=cur+amt;'
    + 'var subject="",text="";'
    + 'if(stage==="before"){subject="Heads-up: "+invRef+" for "+amtStr+" due "+due;'
    + 'text="Hi "+client+",\\n\\nJust a quick heads-up that "+invRef+" for "+amtStr+" is due on "+due+".\\n\\nYou can pay here:"+(link?(" "+link):"")+"\\n\\nThanks so much,\\n"+biz;}'
    + 'else if(stage===7){subject="Friendly reminder: "+invRef+" for "+amtStr+" due "+due;'
    + 'text="Hi "+client+",\\n\\nJust a friendly reminder that "+invRef+" for "+amtStr+" was due on "+due+".\\n\\nIf you have already sent payment, please ignore this note — and thank you. If not, you can settle it here:"+(link?(" "+link):"")+"\\n\\nThanks so much,\\n"+biz;}'
    + 'else if(stage===14){subject="Follow-up: "+invRef+" for "+amtStr+" is now overdue";'
    + 'text="Hi "+client+",\\n\\nI am following up on "+invRef+" for "+amtStr+", which was due on "+due+" and is now overdue.\\n\\nCould you let me know when payment will be sent? If there is an issue with the invoice, I would rather fix it now than chase it later."+(link?("\\n\\nYou can pay here: "+link):"")+"\\n\\nThanks,\\n"+biz;}'
    + 'else{subject="Final notice: "+invRef+" for "+amtStr+" — action needed";'
    + 'text="Hi "+client+",\\n\\nThis is a final reminder about "+invRef+" for "+amtStr+", due on "+due+".\\n\\nPlease arrange payment within 7 days, or reply with a date you will pay by. If I do not hear from you, I will have to pause further work and consider next steps."+(link?("\\n\\nPayment link: "+link):"")+"\\n\\nRegards,\\n"+biz;}'
    + 'document.getElementById("t-subject").value=subject;document.getElementById("t-email").value=text;'
    + 'document.getElementById("t-copied").textContent="";tEvent("generate_reminder_template");}'
    + 'function genLetter(){'
    + 'var biz=tval("t-biz")||"Your Business";var client=tval("t-client")||"there";var inv=tval("t-inv")||"[invoice number]";'
    + 'var amt=tval("t-amt")||"___";var cur=document.getElementById("t-cur").value;var due=tval("t-due")||"[due date]";'
    + 'var fee=tval("t-fee")||"[late fee]";var total=tval("t-total")||"[total due]";'
    + 'var letter=biz+"\\n[Your address]\\n[City, State ZIP]\\n[Email] | [Phone]\\n\\n[Date]\\n\\n"+client+"\\n[Client address]\\n\\nRe: Overdue invoice "+inv+" — "+cur+amt+" due "+due+"\\n\\nDear "+client+",\\n\\nI am writing about invoice "+inv+" for "+cur+amt+", which was due on "+due+" and remains unpaid. Under our payment terms a late fee of "+fee+" applies, bringing the total now due to "+total+".\\n\\nPlease arrange payment in full within 14 days of this letter. If payment has already been sent, please disregard this letter and accept my thanks.\\n\\nIf there is a problem with the invoice, please contact me straight away so we can resolve it.\\n\\nYours sincerely,\\n\\n[Your name]\\n"+biz+" | [Phone] | [Email]";'
    + 'document.getElementById("t-letter").value=letter;document.getElementById("t-copied").textContent="";tEvent("generate_reminder_letter");}'
    + 'function copyTplField(id,msg){var el=document.getElementById(id);el.select();try{navigator.clipboard.writeText(el.value);}catch(e){document.execCommand("copy");}document.getElementById("t-copied").textContent=msg;tEvent("copy_reminder_template");}'
    + 'function copyTpl(id){var el=document.getElementById(id);var txt=el.innerText||el.textContent;try{navigator.clipboard.writeText(txt);}catch(e){var r=document.createRange();r.selectNodeContents(el);var s=window.getSelection();s.removeAllRanges();s.addRange(r);document.execCommand("copy");s.removeAllRanges();}document.getElementById("t-tpl-copied").textContent="Template copied — replace the placeholders and send.";tEvent("copy_reminder_template");}'
    + 'function tprefill(id,key){var v=new URLSearchParams(window.location.search).get(key);if(v){document.getElementById(id).value=v;}}tprefill("t-biz","biz");tprefill("t-client","client");tprefill("t-inv","inv");tprefill("t-amt","amt");tprefill("t-due","due");tprefill("t-fee","fee");tprefill("t-total","total");tprefill("t-link","link");tprefill("t-cur","cur");genTpl(7);'
    + '</script>';
  return layout('Payment reminder letter sample & 9 email templates — free', body, '/invoice-reminder-email-template', {
    description: '9 free invoice reminder email templates for freelancers, plus a late payment reminder letter sample. Fill in your details and copy — no sign-up.',
    jsonld: jsonld,
    breadcrumbs: [['Invoice reminder email templates', '/invoice-reminder-email-template']],
  });
}

export function cashFlowForecastPage() {
  const jsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Invoice Chaser 13-Week Cash Flow Forecast',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: SITE_URL + '/small-business-cash-flow-forecast-template',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: 'Free small business cash flow forecast template. Enter your starting cash, invoices and bills to see your balance for the next 13 weeks and find the week you run short — download as CSV, no sign-up.',
  });
  const faqJsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      { '@type': 'Question', name: 'Why 13 weeks?', acceptedAnswer: { '@type': 'Answer', text: 'Thirteen weeks is one quarter: short enough to forecast accurately, long enough to catch the next rent and payroll cycles and the invoices due after them. Re-run it weekly and it stays current.' } },
      { '@type': 'Question', name: 'What counts as money in?', acceptedAnswer: { '@type': 'Answer', text: 'Invoices due in that week, using the due date — not the invoice date — plus any other income. Overdue invoices land in week 1: that money should already be in your account, so chase it now.' } },
      { '@type': 'Question', name: 'What if my balance goes negative?', acceptedAnswer: { '@type': 'Answer', text: 'That is the point of the forecast: it flags the week before it happens. Chase the invoice due before that week, delay a one-off bill, or arrange a short-term buffer before the week arrives.' } },
      { '@type': 'Question', name: 'Does this replace my accountant\'s forecast?', acceptedAnswer: { '@type': 'Answer', text: 'No. This is a quick check for freelancers and small businesses. For tax or loan decisions, use your books and your accountant.' } },
      { '@type': 'Question', name: 'Can I download the forecast?', acceptedAnswer: { '@type': 'Answer', text: 'Yes — the Download CSV button saves the 13-week table as a spreadsheet you can open in Excel or Google Sheets, edit and reuse every week.' } },
      { '@type': 'Question', name: 'How often should I re-run the forecast?', acceptedAnswer: { '@type': 'Answer', text: 'Weekly. Invoices get paid, new bills appear and due dates move — re-run it every week with fresh numbers and it stays current.' } },
      { '@type': 'Question', name: 'What if an invoice is paid late?', acceptedAnswer: { '@type': 'Answer', text: 'The forecast assumes every invoice is paid on its due date, so treat it as the best case. If a client pays late, the shortfall week arrives sooner — chase the invoice with the reminder email templates or let Invoice Chaser chase it automatically at day 7, 14 and 30.' } },
    ],
  });
  const invRow = '<div class="c-row" style="display:flex;gap:8px;margin-bottom:8px"><input type="text" placeholder="Invoice / client" style="flex:2;padding:10px;margin:0"><input type="number" min="0" placeholder="Amount $" style="flex:1;padding:10px;margin:0"><input type="date" style="flex:1;padding:10px;margin:0"><button type="button" class="btn ghost" style="padding:10px 14px" onclick="this.parentNode.remove()">×</button></div>';
  const outRow = '<div class="c-row" style="display:flex;gap:8px;margin-bottom:8px"><input type="text" placeholder="Bill / what it is" style="flex:2;padding:10px;margin:0"><input type="number" min="0" placeholder="Amount $" style="flex:1;padding:10px;margin:0"><input type="date" style="flex:1;padding:10px;margin:0"><button type="button" class="btn ghost" style="padding:10px 14px" onclick="this.parentNode.remove()">×</button></div>';
  const body = '<section class="hero"><p class="eyebrow">Free tool · 13-week planner</p><h1>Small business cash flow forecast template</h1>'
    + '<p style="font-size:19px">A 13-week cash flow forecast shows whether your business will run short of cash in the next quarter. Enter your starting cash, the invoices clients owe you and the bills you have to pay, and this free planner flags the week your balance goes negative. No sign-up, nothing leaves your browser.</p></section>'
    + '<section><div class="card" style="max-width:760px">'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Starting cash in the bank ($)<br><input id="c-cash" type="number" min="0" placeholder="e.g. 5000" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Other income per week ($)<br><input id="c-income" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<h3>Regular bills — every week</h3>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Rent / workspace ($/week)<br><input id="c-rent" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Payroll / your pay ($/week)<br><input id="c-payroll" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Other weekly bills ($/week)<br><input id="c-other" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<h3>Money in — invoices clients owe you</h3><p style="font-size:14px">Use the due date, not the invoice date. An invoice already overdue lands in week 1.</p>'
    + '<div id="c-invoices">' + invRow + invRow + invRow + '</div>'
    + '<p><button class="btn ghost" onclick="cAddRow(\'c-invoices\',\'inv\')">+ Add invoice</button></p>'
    + '<h3>Money out — one-off bills</h3><p style="font-size:14px">Tax bills, equipment, annual subscriptions — anything that is not weekly.</p>'
    + '<div id="c-outflows">' + outRow + '</div>'
    + '<p><button class="btn ghost" onclick="cAddRow(\'c-outflows\',\'out\')">+ Add one-off bill</button></p>'
    + '<p><button class="btn" onclick="calcFlow()">Forecast my next 13 weeks</button></p>'
    + '<div id="c-results"></div>'
    + '<p><button class="btn ghost" onclick="downloadFlowCSV()">Download CSV</button> <button class="btn ghost" onclick="copyFlowSummary()">Copy summary</button> <span id="c-copied" style="color:#0b6b5e"></span></p>'
    + '<p style="font-size:14px;color:#555">This is a planning estimate, not financial advice. It assumes every invoice is paid on its due date — in real life some are late, so treat the forecast as the best case and keep a buffer.</p>'
    + '</div>'
    + '<p style="margin-top:16px">An invoice in the forecast is only money if the client pays it. Chase it with the <a href="/invoice-reminder-email-template">invoice reminder email templates</a> or let <a href="/signup">Invoice Chaser chase it automatically at day 7, 14 and 30</a>. Charging a late fee? Work it out with the <a href="/us-late-fee-calculator">US late fee calculator with state caps</a>.</p></section>'
    + '<section><h2>How to use this forecast</h2><ol><li><strong>Enter your starting cash.</strong> Type in the cash in the bank today, plus any other weekly income.</li><li><strong>Add the invoices clients owe you.</strong> Add each unpaid invoice with its amount and due date — the due date decides which week the money lands in.</li><li><strong>Add your weekly bills and one-off bills.</strong> Add rent, payroll and other weekly bills, plus one-off bills like tax bills or annual subscriptions with their dates.</li><li><strong>Forecast and find the shortfall week.</strong> Run the forecast, read the week your balance goes negative, and download the CSV to reuse next week.</li></ol></section>'
    + '<section><h2>How the 13-week forecast works</h2><p>Thirteen weeks is one quarter. You start with the cash in the bank today. Every invoice you add lands in the week its due date falls in; every weekly bill repeats for all 13 weeks; every one-off bill lands in the week its date falls in. The running balance is last week\'s balance plus this week\'s money in, minus this week\'s money out. A week that ends below zero is flagged — that is the week you run short, and the whole point of the forecast is to see it coming while you can still do something about it.</p><p><strong>Worked example.</strong> Starting cash $5,000. One invoice of $2,400 due in week 2, another of $1,800 due in week 5. Rent $400 a week and pay $900 a week, so $1,300 goes out every week. Week 1 ends at $3,700. Week 2 adds $2,400 and ends at $4,800. Week 5 adds $1,800 and ends at $2,700. By week 7 the balance is $100, and week 8 ends at −$1,200 — the shortfall week. Seeing that in week 1 gives you seven weeks to chase the week-2 invoice early, delay a one-off bill, or arrange a buffer.</p>'
    + '<h2>Frequently asked questions</h2><h3>Why 13 weeks?</h3><p>Thirteen weeks is one quarter: short enough to forecast accurately, long enough to catch the next rent and payroll cycles and the invoices due after them. Re-run it weekly and it stays current.</p><h3>What counts as money in?</h3><p>Invoices due in that week, using the due date — not the invoice date — plus any other income. Overdue invoices land in week 1: that money should already be in your account, so chase it now.</p><h3>What if my balance goes negative?</h3><p>That is the point of the forecast: it flags the week before it happens. Chase the invoice due before that week, delay a one-off bill, or arrange a short-term buffer before the week arrives.</p><h3>Does this replace my accountant\'s forecast?</h3><p>No. This is a quick check for freelancers and small businesses. For tax or loan decisions, use your books and your accountant.</p><h3>Can I download the forecast?</h3><p>Yes — the Download CSV button saves the 13-week table as a spreadsheet you can open in Excel or Google Sheets, edit and reuse every week.</p><h3>How often should I re-run the forecast?</h3><p>Weekly. Invoices get paid, new bills appear and due dates move — re-run it every week with fresh numbers and it stays current.</p><h3>What if an invoice is paid late?</h3><p>The forecast assumes every invoice is paid on its due date, so treat it as the best case. If a client pays late, the shortfall week arrives sooner — chase the invoice with the <a href="/invoice-reminder-email-template">reminder email templates</a> or let Invoice Chaser chase it automatically at day 7, 14 and 30.</p><script type="application/ld+json">' + faqJsonld + '</script><p style="margin-top:16px">Budget the uneven months with the <a href="/irregular-income-budget-template-excel">irregular income budget template</a>, or track what you spend with the <a href="/business-expense-tracker-excel">business expense tracker</a>.</p></section>'
    + '<script>'
    + 'var cCSV="";var cSummary="";'
    + 'function cEvent(name){try{if(typeof gtag==="function"){gtag("event",name);}}catch(e){}}'
    + 'function cmoney(n){return "$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});}'
    + 'function cnum(el,def){var v=parseFloat(el.value);return isNaN(v)?def:v;}'
    + 'function cAddRow(id,kind){var d=document.createElement("div");d.innerHTML=(kind==="inv"?'
    + JSON.stringify(invRow) + ':' + JSON.stringify(outRow)
    + ');document.getElementById(id).appendChild(d.firstChild);}'
    + 'function cWeekOf(dateStr,today){var d=new Date(dateStr+"T00:00:00");var diff=Math.floor((d-today)/86400000);if(diff<0)return 0;var w=Math.floor(diff/7);return w>12?-1:w;}'
    + 'function cRows(id){var out=[];var rows=document.getElementById(id).querySelectorAll(".c-row");for(var i=0;i<rows.length;i++){var ins=rows[i].querySelectorAll("input");var label=ins[0].value.trim();var amt=parseFloat(ins[1].value);var date=ins[2].value;if(!isNaN(amt)&&amt>0&&date){out.push({label:label||"Item",amt:amt,date:date});}}return out;}'
    + 'function calcFlow(){'
    + 'var cash=cnum(document.getElementById("c-cash"),0);var income=cnum(document.getElementById("c-income"),0);'
    + 'var rent=cnum(document.getElementById("c-rent"),0);var payroll=cnum(document.getElementById("c-payroll"),0);var other=cnum(document.getElementById("c-other"),0);'
    + 'var invs=cRows("c-invoices");var outs=cRows("c-outflows");'
    + 'var res=document.getElementById("c-results");'
    + 'if(cash===0&&invs.length===0&&income===0){res.innerHTML="<p>Enter your starting cash or add at least one invoice to forecast.</p>";return;}'
    + 'var today=new Date();today.setHours(0,0,0,0);'
    + 'var weeks=[];for(var w=0;w<13;w++){weeks.push({inn:income,out:rent+payroll+other});}'
    + 'var ignored=0;'
    + 'for(var i=0;i<invs.length;i++){var wi=cWeekOf(invs[i].date,today);if(wi<0){ignored++;continue;}weeks[wi].inn+=invs[i].amt;}'
    + 'for(var j=0;j<outs.length;j++){var wo=cWeekOf(outs[j].date,today);if(wo<0){ignored++;continue;}weeks[wo].out+=outs[j].amt;}'
    + 'var running=cash;var lowest=cash;var lowestWeek=0;var firstShort=-1;var totIn=0;var totOut=0;'
    + 'var html="<div style=\\"overflow-x:auto\\"><table><thead><tr><th>Week</th><th>Week ending</th><th>Money in</th><th>Money out</th><th>Net</th><th>Balance</th></tr></thead><tbody>";'
    + 'var csv="Week,Week ending,Money in,Money out,Net,Running balance\\n";'
    + 'for(var k=0;k<13;k++){var net=weeks[k].inn-weeks[k].out;running+=net;totIn+=weeks[k].inn;totOut+=weeks[k].out;'
    + 'if(running<lowest){lowest=running;lowestWeek=k+1;}if(firstShort<0&&running<0){firstShort=k+1;}'
    + 'var end=new Date(today.getTime()+(k*7+6)*86400000);var endStr=end.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});'
    + 'var neg=running<0?" style=\\"background:#fef2f2;color:#991b1b\\"":"";'
    + 'html+="<tr"+neg+"><td>Week "+(k+1)+"</td><td>"+endStr+"</td><td>"+cmoney(weeks[k].inn)+"</td><td>"+cmoney(weeks[k].out)+"</td><td>"+cmoney(net)+"</td><td><b>"+cmoney(running)+"</b></td></tr>";'
    + 'csv+=(k+1)+","+endStr+","+weeks[k].inn.toFixed(2)+","+weeks[k].out.toFixed(2)+","+net.toFixed(2)+","+running.toFixed(2)+"\\n";}'
    + 'html+="</tbody></table></div>";'
    + 'var summary="<p><b>Starting cash:</b> "+cmoney(cash)+"<br><b>Total money in (13 weeks):</b> "+cmoney(totIn)+"<br><b>Total money out (13 weeks):</b> "+cmoney(totOut)+"<br><b>Lowest balance:</b> "+cmoney(lowest)+" (week "+lowestWeek+")<br>";'
    + 'if(firstShort>0){summary+="<b style=\\"color:#991b1b\\">Cash runs short in week "+firstShort+" — chase the invoices due before then or delay a one-off bill.</b>";}'
    + 'else{summary+="<b style=\\"color:#0b6b5e\\">No shortfall — cash stays positive for all 13 weeks.</b>";}'
    + 'if(ignored>0){summary+="<br><span style=\\"font-size:14px\\">"+ignored+" item(s) fall after week 13 and are not in this forecast.</span>";}'
    + 'summary+="</p>";'
    + 'res.innerHTML=summary+html;cCSV=csv;'
    + 'cSummary="13-week cash flow forecast\\nStarting cash: "+cmoney(cash)+"\\nTotal in: "+cmoney(totIn)+"\\nTotal out: "+cmoney(totOut)+"\\nLowest balance: "+cmoney(lowest)+" (week "+lowestWeek+")\\n"+(firstShort>0?("Cash runs short in week "+firstShort+"."):("No shortfall in 13 weeks."));'
    + 'document.getElementById("c-copied").textContent="";cEvent("calculate_cash_flow");}'
    + 'function downloadFlowCSV(){if(!cCSV){document.getElementById("c-copied").textContent="Forecast first, then download.";return;}var blob=new Blob([cCSV],{type:"text/csv"});var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="cash-flow-forecast-13-week.csv";document.body.appendChild(a);a.click();a.remove();document.getElementById("c-copied").textContent="CSV downloaded — open it in Excel or Google Sheets.";cEvent("download_cash_flow_csv");}'
    + 'function copyFlowSummary(){if(!cSummary){document.getElementById("c-copied").textContent="Forecast first, then copy.";return;}try{navigator.clipboard.writeText(cSummary);}catch(e){var ta=document.createElement("textarea");ta.value=cSummary;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}document.getElementById("c-copied").textContent="Summary copied.";cEvent("copy_cash_flow_summary");}'
    + 'function cprefill(id,key){var v=new URLSearchParams(window.location.search).get(key);if(v){document.getElementById(id).value=v;}}cprefill("c-cash","cash");calcFlow();'
    + '</script>';
  return layout('Small business cash flow forecast — free 13-week planner', body, '/small-business-cash-flow-forecast-template', {
    description: 'Free 13-week cash flow forecast template: enter cash, invoices and bills to find the week you run short. Download as CSV. No sign-up.',
    jsonld: jsonld,
    breadcrumbs: [['Cash flow forecast template', '/small-business-cash-flow-forecast-template']],
  });
}

export function irregularIncomeBudgetPage() {
  const jsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Invoice Chaser Irregular Income Budget Planner',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: SITE_URL + '/irregular-income-budget-template-excel',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: 'Free irregular income budget template for freelancers. Budget from your lowest month, set tax aside first, split the rest 50/30/20 — download as a spreadsheet, no sign-up.',
  });
  const faqJsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      { '@type': 'Question', name: 'Why budget from my lowest month instead of my average?', acceptedAnswer: { '@type': 'Answer', text: 'Because your bills do not drop in a bad month. Budgeting from the lowest month means the plan works even when income dips; in good months the extra goes into a buffer instead of getting spent.' } },
      { '@type': 'Question', name: 'How much should I set aside for tax as a freelancer?', acceptedAnswer: { '@type': 'Answer', text: '25% to 30% of each payment is the usual US rule of thumb: 15.3% self-employment tax plus income tax. Your actual rate depends on your income and state — use 25% as a planning figure and check it against your real tax bill.' } },
      { '@type': 'Question', name: 'What is the 50/30/20 rule?', acceptedAnswer: { '@type': 'Answer', text: 'After tax, split what is left into 50% needs (rent, food, bills), 30% wants (everything optional) and 20% savings. It is a starting point, not a law — adjust the split to fit your life, but keep the tax pot untouched.' } },
      { '@type': 'Question', name: 'What if my essentials cost more than 50% of my income?', acceptedAnswer: { '@type': 'Answer', text: 'Then the 50% bucket cannot cover them, and the planner will show the gap in red. Either cut a fixed cost, raise your baseline income, or run a leaner split (for example 60/20/20) until the essentials fit — do not cover the gap from the tax pot.' } },
      { '@type': 'Question', name: 'Can I download this as an Excel spreadsheet?', acceptedAnswer: { '@type': 'Answer', text: 'Yes — the Download CSV button saves your income history and your budget plan as a spreadsheet you can open in Excel or Google Sheets, edit and reuse every month.' } },
      { '@type': 'Question', name: 'What if I have less than 6 months of income history?', acceptedAnswer: { '@type': 'Answer', text: 'Enter the months you have. The planner budgets from the lowest month you entered — with one month, the lowest and the average are the same, so add more months as they pass and the buffer figure gets more useful.' } },
      { '@type': 'Question', name: 'What if my income is seasonal?', acceptedAnswer: { '@type': 'Answer', text: 'Budgeting from the lowest month is made for seasonal income: the plan survives the quiet months, and in the busy months everything above the baseline goes into the buffer that carries you through.' } },
    ],
  });
  const incRow = (m) => '<div class="b-row" style="display:flex;gap:8px;margin-bottom:8px"><input type="text" value="' + m + '" placeholder="Month" style="flex:1;padding:10px;margin:0"><input type="number" min="0" placeholder="Income $" style="flex:1;padding:10px;margin:0"><button type="button" class="btn ghost" style="padding:10px 14px" onclick="this.parentNode.remove()">×</button></div>';
  const body = '<section class="hero"><p class="eyebrow">Free tool · For freelancers</p><h1>Irregular income budget template</h1>'
    + '<p style="font-size:19px">Freelancers should budget from their lowest month, not their average, because bills do not drop in a bad month. This free planner takes your last six months of income, sets the tax money aside first, and splits the rest 50/30/20 — then downloads as a spreadsheet. No sign-up, nothing leaves your browser.</p></section>'
    + '<section><div class="card" style="max-width:760px">'
    + '<h3>Your income — last 6 months</h3><p style="font-size:14px">Enter what you actually earned each month, before tax. The planner budgets from your lowest month, not your average.</p>'
    + '<div id="b-income">' + incRow('Month 1') + incRow('Month 2') + incRow('Month 3') + incRow('Month 4') + incRow('Month 5') + incRow('Month 6') + '</div>'
    + '<p><button class="btn ghost" onclick="bAddRow()">+ Add a month</button></p>'
    + '<label>Tax set-aside (%)<br><input id="b-tax" type="number" value="25" min="0" max="50" step="1" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<p style="font-size:14px;color:#555">25–30% is the usual US freelancer rule of thumb (15.3% self-employment tax plus income tax). Your actual rate depends on your income and state.</p>'
    + '<h3>Your essentials — per month</h3>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Rent / housing ($)<br><input id="b-rent" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Food / groceries ($)<br><input id="b-food" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Bills / utilities ($)<br><input id="b-bills" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Transport ($)<br><input id="b-transport" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Other essentials ($)<br><input id="b-other" type="number" min="0" value="0" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<p><button class="btn" onclick="calcBudget()">Build my budget</button></p>'
    + '<div id="b-results"></div>'
    + '<p><button class="btn ghost" onclick="downloadBudgetCSV()">Download spreadsheet (CSV)</button> <button class="btn ghost" onclick="copyBudgetSummary()">Copy summary</button> <span id="b-copied" style="color:#0b6b5e"></span></p>'
    + '<p style="font-size:14px;color:#555">This is a planning estimate, not tax or financial advice. The tax rate is a rule of thumb — check your real rate against your tax bill or your accountant.</p>'
    + '</div>'
    + '<p style="margin-top:16px">A budget only works if the money arrives. Chase late invoices with the <a href="/invoice-reminder-email-template">invoice reminder email templates</a> or let <a href="/signup">Invoice Chaser chase them automatically at day 7, 14 and 30</a>. Planning the next quarter? Use the <a href="/small-business-cash-flow-forecast-template">13-week cash flow forecast</a>.</p></section>'
    + '<section><h2>How to use this planner</h2><ol><li><strong>Enter your income for the last 6 months.</strong> Type in what you actually earned each month, before tax. The planner budgets from your lowest month, not your average.</li><li><strong>Set your tax set-aside.</strong> 25% is the usual US freelancer rule of thumb. The tax pot comes off first and is never spent.</li><li><strong>Enter your monthly essentials.</strong> Add rent, food, bills, transport and other essentials per month.</li><li><strong>Build your budget and download it.</strong> Build the budget, check your essentials fit inside the needs bucket, and download the spreadsheet to reuse every month.</li></ol></section>'
    + '<section><h2>How the tax-first budget works</h2><p><strong>Step 1 — baseline from your lowest month.</strong> Take the last six months of income and find the lowest. That is the month your budget must survive, so that is the number you plan from. Your average is only used for one thing: working out the buffer.</p><p><strong>Step 2 — tax first.</strong> Take the tax set-aside off the baseline before anything else. At 25%, a $1,800 baseline leaves $1,350 to live on — and the $450 tax pot is never spent on anything else.</p><p><strong>Step 3 — split the rest 50/30/20.</strong> Half for needs (rent, food, bills), 30% for wants, 20% for savings. In a good month, everything above the baseline goes into a buffer that covers the bad months.</p><p><strong>Worked example.</strong> Six months of income: $2,000, $3,500, $1,800, $4,200, $2,600, $3,000. Lowest month $1,800, average $2,850. Tax at 25% is $450, leaving $1,350: needs $675, wants $405, savings $270. In an average month you put the $1,050 above the baseline into the buffer — that is what carries you through the $1,800 months.</p>'
    + '<h2>Frequently asked questions</h2><h3>Why budget from my lowest month instead of my average?</h3><p>Because your bills do not drop in a bad month. Budgeting from the lowest month means the plan works even when income dips; in good months the extra goes into a buffer instead of getting spent.</p><h3>How much should I set aside for tax as a freelancer?</h3><p>25% to 30% of each payment is the usual US rule of thumb: 15.3% self-employment tax plus income tax. Your actual rate depends on your income and state — use 25% as a planning figure and check it against your real tax bill.</p><h3>What is the 50/30/20 rule?</h3><p>After tax, split what is left into 50% needs (rent, food, bills), 30% wants (everything optional) and 20% savings. It is a starting point, not a law — adjust the split to fit your life, but keep the tax pot untouched.</p><h3>What if my essentials cost more than 50% of my income?</h3><p>Then the 50% bucket cannot cover them, and the planner will show the gap in red. Either cut a fixed cost, raise your baseline income, or run a leaner split (for example 60/20/20) until the essentials fit — do not cover the gap from the tax pot.</p><h3>Can I download this as an Excel spreadsheet?</h3><p>Yes — the Download CSV button saves your income history and your budget plan as a spreadsheet you can open in Excel or Google Sheets, edit and reuse every month.</p><h3>What if I have less than 6 months of income history?</h3><p>Enter the months you have. The planner budgets from the lowest month you entered — with one month, the lowest and the average are the same, so add more months as they pass and the buffer figure gets more useful.</p><h3>What if my income is seasonal?</h3><p>Budgeting from the lowest month is made for seasonal income: the plan survives the quiet months, and in the busy months everything above the baseline goes into the buffer that carries you through.</p><script type="application/ld+json">' + faqJsonld + '</script><p style="margin-top:16px">See the next 13 weeks with the <a href="/small-business-cash-flow-forecast-template">cash flow forecast</a>, or track what you spend with the <a href="/business-expense-tracker-excel">business expense tracker</a>.</p></section>'
    + '<script>'
    + 'var bCSV="";var bSummary="";'
    + 'function bEvent(name){try{if(typeof gtag==="function"){gtag("event",name);}}catch(e){}}'
    + 'function bmoney(n){return "$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});}'
    + 'function bnum(id,def){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?def:v;}'
    + 'function bAddRow(){var rows=document.getElementById("b-income").querySelectorAll(".b-row");if(rows.length>=12){document.getElementById("b-copied").textContent="12 months is enough — use your most recent year.";return;}var d=document.createElement("div");d.innerHTML='
    + JSON.stringify(incRow('Month ')) + ';document.getElementById("b-income").appendChild(d.firstChild);}'
    + 'function calcBudget(){'
    + 'var rows=document.getElementById("b-income").querySelectorAll(".b-row");var incomes=[];'
    + 'for(var i=0;i<rows.length;i++){var ins=rows[i].querySelectorAll("input");var m=ins[0].value.trim()||("Month "+(i+1));var a=parseFloat(ins[1].value);if(!isNaN(a)&&a>0){incomes.push({month:m,amt:a});}}'
    + 'var res=document.getElementById("b-results");'
    + 'if(incomes.length===0){res.innerHTML="<p>Enter at least one month of income to build your budget.</p>";return;}'
    + 'var sum=0;var lowest=incomes[0].amt;for(var j=0;j<incomes.length;j++){sum+=incomes[j].amt;if(incomes[j].amt<lowest){lowest=incomes[j].amt;}}'
    + 'var avg=sum/incomes.length;var rate=bnum("b-tax",25);'
    + 'var tax=lowest*(rate/100);var left=lowest-tax;var needs=left*0.5;var wants=left*0.3;var savings=left*0.2;'
    + 'var ess=bnum("b-rent",0)+bnum("b-food",0)+bnum("b-bills",0)+bnum("b-transport",0)+bnum("b-other",0);'
    + 'var gap=ess-needs;var buffer=avg-lowest;'
    + 'var html="<p><b>Lowest month:</b> "+bmoney(lowest)+"<br><b>Average month:</b> "+bmoney(avg)+" (over "+incomes.length+" months)<br><b>Baseline to budget from:</b> "+bmoney(lowest)+"</p>";'
    + 'html+="<div style=\\"overflow-x:auto\\"><table><thead><tr><th>Your monthly budget</th><th>Amount</th><th>Of baseline</th></tr></thead><tbody>";'
    + 'html+="<tr><td>Tax set-aside ("+rate+"%)</td><td><b>"+bmoney(tax)+"</b></td><td>"+rate+"%</td></tr>";'
    + 'html+="<tr><td>Needs — rent, food, bills (50% of what is left)</td><td><b>"+bmoney(needs)+"</b></td><td>50%</td></tr>";'
    + 'html+="<tr><td>Wants (30% of what is left)</td><td><b>"+bmoney(wants)+"</b></td><td>30%</td></tr>";'
    + 'html+="<tr><td>Savings (20% of what is left)</td><td><b>"+bmoney(savings)+"</b></td><td>20%</td></tr></tbody></table></div>";'
    + 'if(ess>0){if(gap<=0){html+="<p><b style=\\"color:#0b6b5e\\">Your essentials ("+bmoney(ess)+") fit inside the needs bucket ("+bmoney(needs)+") — with "+bmoney(-gap)+" to spare.</b></p>";}'
    + 'else{html+="<p><b style=\\"color:#991b1b\\">Your essentials ("+bmoney(ess)+") are "+bmoney(gap)+" over the needs bucket ("+bmoney(needs)+"). Cut a fixed cost, raise your baseline, or run a leaner split — do not take it from the tax pot.</b></p>";}}'
    + 'html+="<p><b>Buffer:</b> in an average month, put "+bmoney(buffer)+" above the baseline aside — that is what carries you through the "+bmoney(lowest)+" months.</p>";'
    + 'res.innerHTML=html;'
    + 'var csv="Month,Income\\n";for(var k=0;k<incomes.length;k++){csv+=incomes[k].month.replace(/,/g,"")+","+incomes[k].amt.toFixed(2)+"\\n";}'
    + 'csv+="\\nBudget item,Monthly amount\\n";'
    + 'csv+="Baseline (lowest month),"+lowest.toFixed(2)+"\\n";'
    + 'csv+="Tax set-aside ("+rate+"%),"+tax.toFixed(2)+"\\n";'
    + 'csv+="Needs (50%),"+needs.toFixed(2)+"\\n";'
    + 'csv+="Wants (30%),"+wants.toFixed(2)+"\\n";'
    + 'csv+="Savings (20%),"+savings.toFixed(2)+"\\n";'
    + 'csv+="Your essentials,"+ess.toFixed(2)+"\\n";'
    + 'csv+="Buffer (average minus lowest),"+buffer.toFixed(2)+"\\n";'
    + 'bCSV=csv;'
    + 'bSummary="Irregular income budget\\nLowest month: "+bmoney(lowest)+"\\nAverage month: "+bmoney(avg)+"\\nTax set-aside ("+rate+"%): "+bmoney(tax)+"\\nNeeds: "+bmoney(needs)+"\\nWants: "+bmoney(wants)+"\\nSavings: "+bmoney(savings)+"\\nEssentials: "+bmoney(ess)+(gap>0?(" — "+bmoney(gap)+" OVER the needs bucket"):(" — fits the needs bucket"))+"\\nBuffer in a good month: "+bmoney(buffer);'
    + 'document.getElementById("b-copied").textContent="";bEvent("calculate_budget");}'
    + 'function downloadBudgetCSV(){if(!bCSV){document.getElementById("b-copied").textContent="Build your budget first, then download.";return;}var blob=new Blob([bCSV],{type:"text/csv"});var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="irregular-income-budget.csv";document.body.appendChild(a);a.click();a.remove();document.getElementById("b-copied").textContent="Spreadsheet downloaded — open it in Excel or Google Sheets.";bEvent("download_budget_csv");}'
    + 'function copyBudgetSummary(){if(!bSummary){document.getElementById("b-copied").textContent="Build your budget first, then copy.";return;}try{navigator.clipboard.writeText(bSummary);}catch(e){var ta=document.createElement("textarea");ta.value=bSummary;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}document.getElementById("b-copied").textContent="Summary copied.";bEvent("copy_budget_summary");}'
    + 'calcBudget();'
    + '</script>';
  return layout('Irregular income budget template — free Excel planner', body, '/irregular-income-budget-template-excel', {
    description: 'Free irregular income budget template: budget from your lowest month, set tax aside first, split the rest 50/30/20. Spreadsheet download.',
    jsonld: jsonld,
    breadcrumbs: [['Irregular income budget template', '/irregular-income-budget-template-excel']],
  });
}

// Schedule C categories for the expense tracker. pct = the share that is
// normally deductible (meals are 50% under IRS rules; everything else here
// is 100% of the business portion). Line numbers are IRS Schedule C Part II.
const EXPENSE_CATS = [
  { name: 'Office expense', line: 'Line 18', pct: 1 },
  { name: 'Supplies', line: 'Line 22', pct: 1 },
  { name: 'Software & subscriptions', line: 'Line 27a', pct: 1 },
  { name: 'Advertising', line: 'Line 8', pct: 1 },
  { name: 'Travel', line: 'Line 24a', pct: 1 },
  { name: 'Meals', line: 'Line 24b', pct: 0.5 },
  { name: 'Rent — other property', line: 'Line 20b', pct: 1 },
  { name: 'Utilities', line: 'Line 25', pct: 1 },
  { name: 'Contract labor', line: 'Line 11', pct: 1 },
  { name: 'Legal & professional', line: 'Line 17', pct: 1 },
  { name: 'Insurance', line: 'Line 15', pct: 1 },
  { name: 'Car & truck', line: 'Line 9', pct: 1 },
  { name: 'Commissions & fees', line: 'Line 10', pct: 1 },
  { name: 'Repairs & maintenance', line: 'Line 21', pct: 1 },
  { name: 'Taxes & licenses', line: 'Line 23', pct: 1 },
  { name: 'Other', line: 'Line 27a', pct: 1 },
];

export function expenseTrackerPage() {
  const jsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Invoice Chaser Business Expense Tracker',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: SITE_URL + '/business-expense-tracker-excel',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: 'Free business expense tracker for freelancers and small businesses. Log expenses, see each one mapped to its IRS Schedule C line, and download it as a spreadsheet — no sign-up.',
  });
  const faqJsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      { '@type': 'Question', name: 'What counts as a business expense?', acceptedAnswer: { '@type': 'Answer', text: 'An expense that is ordinary and necessary for your business: software, office supplies, advertising, travel, rent, insurance, professional fees. Personal expenses do not count, and mixed-use items count only for the business share.' } },
      { '@type': 'Question', name: 'Are business meals really only 50% deductible?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. Under IRS rules only 50% of business meals are deductible, and the meal must have a business purpose with a record of who was there. This tracker applies the 50% automatically when you pick Meals.' } },
      { '@type': 'Question', name: 'What is Schedule C?', acceptedAnswer: { '@type': 'Answer', text: 'Schedule C is the IRS form sole proprietors and single-member LLCs use to report business income and expenses. Each expense category on it has a line number — this tracker shows you which line each of your expenses belongs on.' } },
      { '@type': 'Question', name: 'Do I need to keep receipts?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. Keep the receipt or invoice for every expense, plus a note of what it was for. This tracker is a record of the amounts and categories, not a replacement for the receipts themselves.' } },
      { '@type': 'Question', name: 'Can I download this as an Excel spreadsheet?', acceptedAnswer: { '@type': 'Answer', text: 'Yes — the Download CSV button saves every expense with its category and Schedule C line as a spreadsheet you can open in Excel or Google Sheets.' } },
      { '@type': 'Question', name: 'What if an expense is partly personal?', acceptedAnswer: { '@type': 'Answer', text: 'Only the business share counts. Enter the business share as the amount — for example, if a $100 phone bill is 60% business, enter $60. Personal expenses do not count at all.' } },
      { '@type': 'Question', name: 'Which expense categories does the tracker use?', acceptedAnswer: { '@type': 'Answer', text: 'Sixteen Schedule C categories, from office expense (Line 18) and supplies (Line 22) to advertising (Line 8), travel (Line 24a), meals (Line 24b, 50%) and rent (Line 20b). Each expense shows its line when you total them.' } },
    ],
  });
  const catOptions = EXPENSE_CATS.map((c) => '<option value="' + c.name + '">' + c.name + ' (' + c.line + ')</option>').join('');
  const expRow = '<div class="e-row" style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap"><input type="date" style="padding:10px;margin:0;flex:1;min-width:140px"><input type="text" placeholder="What was it?" style="padding:10px;margin:0;flex:2;min-width:140px"><select style="padding:10px;margin:0;flex:1;min-width:150px">' + catOptions + '</select><input type="number" min="0" placeholder="Amount $" style="padding:10px;margin:0;flex:1;min-width:110px"><button type="button" class="btn ghost" style="padding:10px 14px" onclick="this.parentNode.remove()">×</button></div>';
  const body = '<section class="hero"><p class="eyebrow">Free tool · With Schedule C mapping</p><h1>Business expense tracker</h1>'
    + '<p style="font-size:19px">A business expense tracker records what you spent, maps each expense to its IRS Schedule C line, and totals what is deductible. This free tracker counts business meals at 50% automatically and downloads as a spreadsheet. No sign-up, nothing leaves your browser.</p></section>'
    + '<section><div class="card" style="max-width:760px">'
    + '<h3>Your expenses</h3><p style="font-size:14px">Date, what it was, category, amount. Business meals are deductible at 50% — the tracker applies that for you.</p>'
    + '<div id="e-expenses">' + expRow + expRow + expRow + '</div>'
    + '<p><button class="btn ghost" onclick="eAddRow()">+ Add expense</button></p>'
    + '<p><button class="btn" onclick="calcExpenses()">Total my expenses</button></p>'
    + '<div id="e-results"></div>'
    + '<p><button class="btn ghost" onclick="downloadExpensesCSV()">Download spreadsheet (CSV)</button> <button class="btn ghost" onclick="copyExpensesSummary()">Copy summary</button> <span id="e-copied" style="color:#0b6b5e"></span></p>'
    + '<p style="font-size:14px;color:#555">This is a record-keeping aid, not tax advice. Categories follow IRS Schedule C Part II; the deductible share assumes 100% business use except meals at 50%. Keep your receipts, and check anything unusual with your accountant.</p>'
    + '</div>'
    + '<p style="margin-top:16px">Set the budget first with the <a href="/irregular-income-budget-template-excel">irregular income budget template</a>, or see the next 13 weeks with the <a href="/small-business-cash-flow-forecast-template">cash flow forecast</a>. Need the money in before you can spend it? Chase it with the <a href="/invoice-reminder-email-template">invoice reminder email templates</a>.</p></section>'
    + '<section><h2>How to use this tracker</h2><ol><li><strong>Add each expense.</strong> Log each expense with its date, what it was, its category and its amount.</li><li><strong>Total your expenses.</strong> Total them to see what you spent versus what is deductible, broken down by category and by month.</li><li><strong>Download the spreadsheet.</strong> Download the CSV, open it in Excel or Google Sheets, and keep it with your receipts.</li></ol></section>'
    + '<section><h2>How the Schedule C mapping works</h2><p>Every expense you log gets the Schedule C line it usually belongs on. Office expense is Line 18, supplies Line 22, advertising Line 8, travel Line 24a, rent of business property Line 20b, software and subscriptions Line 27a. The one that catches people out is meals: business meals go on Line 24b, but only 50% of the amount is deductible — so a $60 client lunch counts as $30. The tracker does that maths for you and shows the deductible total separately from what you actually spent.</p><p><strong>Worked example.</strong> Software $240 (Line 27a, $240 deductible), a $60 client lunch (Line 24b, $30 deductible), office supplies $150 (Line 22, $150 deductible), rent $900 (Line 20b, $900 deductible). Total spent $1,350 — total deductible $1,320. The $30 difference is the non-deductible half of the lunch.</p>'
    + '<h2>Frequently asked questions</h2><h3>What counts as a business expense?</h3><p>An expense that is ordinary and necessary for your business: software, office supplies, advertising, travel, rent, insurance, professional fees. Personal expenses do not count, and mixed-use items count only for the business share.</p><h3>Are business meals really only 50% deductible?</h3><p>Yes. Under IRS rules only 50% of business meals are deductible, and the meal must have a business purpose with a record of who was there. This tracker applies the 50% automatically when you pick Meals.</p><h3>What is Schedule C?</h3><p>Schedule C is the IRS form sole proprietors and single-member LLCs use to report business income and expenses. Each expense category on it has a line number — this tracker shows you which line each of your expenses belongs on.</p><h3>Do I need to keep receipts?</h3><p>Yes. Keep the receipt or invoice for every expense, plus a note of what it was for. This tracker is a record of the amounts and categories, not a replacement for the receipts themselves.</p><h3>Can I download this as an Excel spreadsheet?</h3><p>Yes — the Download CSV button saves every expense with its category and Schedule C line as a spreadsheet you can open in Excel or Google Sheets.</p><h3>What if an expense is partly personal?</h3><p>Only the business share counts. Enter the business share as the amount — for example, if a $100 phone bill is 60% business, enter $60. Personal expenses do not count at all.</p><h3>Which expense categories does the tracker use?</h3><p>Sixteen Schedule C categories, from office expense (Line 18) and supplies (Line 22) to advertising (Line 8), travel (Line 24a), meals (Line 24b, 50%) and rent (Line 20b). Each expense shows its line when you total them.</p><script type="application/ld+json">' + faqJsonld + '</script><p style="margin-top:16px">Charging a late fee on an unpaid invoice? Work it out with the <a href="/us-late-fee-calculator">US late fee calculator with state caps</a>.</p></section>'
    + '<script>'
    + 'var E_CATS=' + JSON.stringify(EXPENSE_CATS) + ';var eCSV="";var eSummary="";'
    + 'function eEvent(name){try{if(typeof gtag==="function"){gtag("event",name);}}catch(e){}}'
    + 'function emoney(n){return "$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});}'
    + 'function eCat(name){for(var i=0;i<E_CATS.length;i++){if(E_CATS[i].name===name)return E_CATS[i];}return E_CATS[E_CATS.length-1];}'
    + 'function eAddRow(){var d=document.createElement("div");d.innerHTML='
    + JSON.stringify(expRow)
    + ';document.getElementById("e-expenses").appendChild(d.firstChild);}'
    + 'function calcExpenses(){'
    + 'var rows=document.getElementById("e-expenses").querySelectorAll(".e-row");var items=[];'
    + 'for(var i=0;i<rows.length;i++){var ins=rows[i].querySelectorAll("input,select");var date=ins[0].value;var desc=ins[1].value.trim();var cat=ins[2].value;var amt=parseFloat(ins[3].value);if(!isNaN(amt)&&amt>0){items.push({date:date,desc:desc||"Expense",cat:cat,amt:amt});}}'
    + 'var res=document.getElementById("e-results");'
    + 'if(items.length===0){res.innerHTML="<p>Add at least one expense to total.</p>";return;}'
    + 'var totSpent=0;var totDed=0;var byCat={};var byMonth={};'
    + 'for(var j=0;j<items.length;j++){var c=eCat(items[j].cat);var ded=items[j].amt*c.pct;totSpent+=items[j].amt;totDed+=ded;'
    + 'if(!byCat[items[j].cat]){byCat[items[j].cat]={line:c.line,pct:c.pct,spent:0,ded:0};}byCat[items[j].cat].spent+=items[j].amt;byCat[items[j].cat].ded+=ded;'
    + 'var m=items[j].date?items[j].date.slice(0,7):"No date";if(!byMonth[m]){byMonth[m]={spent:0,ded:0};}byMonth[m].spent+=items[j].amt;byMonth[m].ded+=ded;}'
    + 'var html="<p><b>Total spent:</b> "+emoney(totSpent)+"<br><b>Total deductible:</b> "+emoney(totDed)+"</p>";'
    + 'html+="<h3>By category</h3><div style=\\"overflow-x:auto\\"><table><thead><tr><th>Category</th><th>Schedule C</th><th>Spent</th><th>Deductible</th></tr></thead><tbody>";'
    + 'var catNames=Object.keys(byCat).sort();'
    + 'for(var k=0;k<catNames.length;k++){var b=byCat[catNames[k]];html+="<tr><td>"+catNames[k]+"</td><td>"+b.line+(b.pct<1?" (50%)":"")+"</td><td>"+emoney(b.spent)+"</td><td><b>"+emoney(b.ded)+"</b></td></tr>";}'
    + 'html+="</tbody></table></div>";'
    + 'html+="<h3>By month</h3><div style=\\"overflow-x:auto\\"><table><thead><tr><th>Month</th><th>Spent</th><th>Deductible</th></tr></thead><tbody>";'
    + 'var months=Object.keys(byMonth).sort();'
    + 'for(var n=0;n<months.length;n++){html+="<tr><td>"+months[n]+"</td><td>"+emoney(byMonth[months[n]].spent)+"</td><td><b>"+emoney(byMonth[months[n]].ded)+"</b></td></tr>";}'
    + 'html+="</tbody></table></div>";'
    + 'res.innerHTML=html;'
    + 'var csv="Date,Description,Category,Schedule C line,Amount,Deductible\\n";'
    + 'for(var q=0;q<items.length;q++){var cc=eCat(items[q].cat);csv+=(items[q].date||"")+","+items[q].desc.replace(/,/g,"")+","+items[q].cat+","+cc.line+","+items[q].amt.toFixed(2)+","+(items[q].amt*cc.pct).toFixed(2)+"\\n";}'
    + 'csv+="\\nTotal spent,"+totSpent.toFixed(2)+"\\nTotal deductible,"+totDed.toFixed(2)+"\\n";'
    + 'eCSV=csv;'
    + 'eSummary="Business expenses\\nTotal spent: "+emoney(totSpent)+"\\nTotal deductible: "+emoney(totDed);'
    + 'document.getElementById("e-copied").textContent="";eEvent("calculate_expenses");}'
    + 'function downloadExpensesCSV(){if(!eCSV){document.getElementById("e-copied").textContent="Total your expenses first, then download.";return;}var blob=new Blob([eCSV],{type:"text/csv"});var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="business-expenses.csv";document.body.appendChild(a);a.click();a.remove();document.getElementById("e-copied").textContent="Spreadsheet downloaded — open it in Excel or Google Sheets.";eEvent("download_expenses_csv");}'
    + 'function copyExpensesSummary(){if(!eSummary){document.getElementById("e-copied").textContent="Total your expenses first, then copy.";return;}try{navigator.clipboard.writeText(eSummary);}catch(e){var ta=document.createElement("textarea");ta.value=eSummary;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}document.getElementById("e-copied").textContent="Summary copied.";eEvent("copy_expenses_summary");}'
    + 'calcExpenses();'
    + '</script>';
  return layout('Business expense tracker (Excel) — free Schedule C', body, '/business-expense-tracker-excel', {
    description: 'Free business expense tracker: log expenses, see each mapped to its IRS Schedule C line, download as a spreadsheet. No sign-up.',
    jsonld: jsonld,
    breadcrumbs: [['Business expense tracker', '/business-expense-tracker-excel']],
  });
}
