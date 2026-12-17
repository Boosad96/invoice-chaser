# PayChaser · Phase A source audit

17 December 2026 · Branch `paychaser-premium-rebuild` · Approval required before Phase B

**Scope.** The uploaded production source is authoritative. Its 92 files matched Git blobs and executable modes at `95ae3374252473c03d6f31f3cc56bf0060102e7e` (tree `0d3d976991156427bc641b5e9f9a98dbbbc9a1ca`). ZIP SHA-256 `99ddc14bb491df6bf8c38e9c84b84d53f7e5e88b53cf2e0917d749d6af8a09e9`. The parent was `60f05d069f9b5451189f25a4f378195523a21278`. This report adds documentation only. The initial push was denied by GitHub with HTTP 403. Verify the remote branch before approving the checkpoint.

**Limits.** Live site verification is **blocked-by-sandbox**. The proxy refused the sitemap tunnel before reaching PayChaser. All HTTP status codes below come from the local Worker. External links, Cloudflare settings, production D1 migrations, real mail delivery, plugin directory state, and BSC state remain unverified. No accounts, payments, forms, external submissions, deployments or service configuration changes were made.

- [Catalogue and proposed categories](catalogue.md) covers every tool, the template collection, and 12 separate guides.
- [URL inventory](urls.csv) covers 192 GETs, including the sitemap, internal links, assets, query variants, redirects, embeds and diagnostic checks. Blank measurements mean the check did not apply or was not run. The separate API contract is below.
- [Checkout risk and decision](payments.md) covers the critical unit mismatch, chain evidence still needed and proposed matching rules.

## Decisions before building

1. **Count and positioning.** Use “61 free tools for freelancers and trades” followed by “No sign-up. Runs in your browser.” Show the static reminder library separately. Alternatively, use “62 free tools and templates” with a visible split of 61 interactive tools and one library. The current 62 cannot be reproduced as 62 interactive pages. The removed mulch page is a 410. Never inflate the count with embeds, guides, subdomains, MCP methods or the product demo.
2. **Payment safety.** Treat automatic activation as unverified. Seek a separate owner decision on pausing new paid checkouts while verifying the token and matching design. No payment change was made. Do not send test funds.
3. **Reminder status.** The supplied Wrangler config comments out the 09:00 UTC schedule. Its November 26 note says the live trigger was removed to free a slot. The handler remains. Keep automation claims off the new homepage until the owner confirms delivery. Restoring the trigger requires a separate decision, an available slot, and review of accumulated overdue rows to prevent sending several stages together.
4. **Privacy.** Recommend removing the existing AdSense loader and third-party badge across the site, and disabling event tracking. Decide whether to remove the ads.txt declaration as well. Prefer no external scripts on tools, authentication and payment pages. If retaining GA4 on informational pages, restrict it to explicit sanitized page views, disable enhanced measurement, and verify cookie behavior and consent obligations. Do not advertise a blanket zero-collection policy.
5. **Preservation.** Keep every working path, both plan query strings, embeds and the MCP contract. Restore a real Terms page at /terms, retain /support as a permanent route to the contact page or make it a full support page, fix the broken US calculator link and preserve a 301 from its mistyped path. Review /favicon.png, which worked on the older GitHub baseline and now returns 404. The current slash rule will send /tools/ to /tools. Recommend serving /tools/ directly with one reverse 301 from /tools when that index ships. Avoid a loop.

## Proposed navigation and homepage

| Hub | Entries | Representative task |
|---|---:|---|
| Invoices & reminders | 7 + one library | Build an invoice or draft a payment reminder |
| Rates & earnings | 8 | Turn a salary target into a billable rate |
| Quotes & contracts | 6 | Estimate a project and produce a quote |
| Cash flow & expenses | 3 | Forecast the next 13 weeks |
| Taxes & retirement | 6 | Estimate a US tax reserve |
| Building materials | 11 | Estimate a concrete pour |
| Floors & finishes | 9 | Estimate paint, tile or flooring |
| Outdoor projects | 11 | Plan a fence, driveway or patio |

Thirty interactive business tools and 31 trade or project tools justify keeping both audiences visible. Keep legacy /diy paths and its hub. Give each tool one primary category and link to the next relevant task across categories. Clearly label US-only tax and state law tools for UK readers. Keep the 12 guides in contextual reading sections. Use a single catalogue for counts, titles, categories, descriptions, aliases, related links, sitemap and AI summaries.

**First screen.** Use a small PayChaser wordmark, Tools, Guides, Invoice Chaser and Sign in. Put the count and audience first, then the privacy line scoped to free tools. Add a labelled local search with examples such as “late fee” and “paint”. Keep the category grid in the first screen, with two compact columns on mobile. Each category has a descriptive name, accurate count and plain link. Preserve usable links when JavaScript is off.

**Below the grid.** Offer a few specific starting points, for example invoice → reminder → late fee, and project cost → quote → receipt. Keep all links crawlable. Place one labelled empty sponsor space after useful content. Give Invoice Chaser a separate section explaining accounts, client payment links, active invoice limits and verified service availability. Link to pricing and how it works. Close with About, Privacy, Terms, Support and an inactive support placeholder. Avoid unverified rankings, endorsements or urgency.

**Design.** Use deep ink text, warm white surfaces and one dark teal accent derived from the current brand. System sans-serif, tabular numbers, 16–18 px body type, a restrained responsive heading scale, 8 px spacing steps and generous margins. Use consistent labelled fields, native controls, visible focus rings, 44 px touch targets and short inline validation. Allow tables to scroll within labelled regions. Prioritize readable results and keyboard access, with no animation dependency. Share the shell with a non-operational checkout preview only after approval. Keep existing activation behavior isolated.

## Platform and regression boundaries

The Worker in src/index.js serves server-rendered English HTML, inline CSS and client JavaScript. There is no framework, build script, dependency lock or runtime package dependency. package.json exposes Wrangler dev and deploy commands. The README predates payments and the paused schedule. No repository CI workflow was present. Cloudflare Git integration, branch previews and production triggers cannot be inferred from local files. The publishing shell script deploys and submits to IndexNow. It is not a test command and was not run.

Both SQL migrations applied in order to an empty, temporary in-memory SQLite database. D1 binding DB covers users, sessions, invoices, reminders, templates, sent_log, contact_messages and payments. The second migration adds plan_until and a unique transaction hash. Its ALTER is not replay-safe. No live schema inspection took place.

| Surface | Existing behavior to protect |
|---|---|
| GET /signup, /login, /app | 200, noindex. Dashboard HTML is a public shell. Data comes from authenticated APIs. |
| POST /api/auth/signup, /api/auth/login, /api/auth/logout | Email, salted PBKDF2-SHA256 at 100,000 iterations, D1 sessions, 30-day Secure HttpOnly SameSite=Lax cookie. Signup seeds three templates. Success redirects to /app. Logout clears session. |
| GET /api/me, /api/invoices, /api/queue, /api/templates | 401 without a session in local checks. Preserve user scope, effective plan, active count, upcoming and sent lists, editable templates. |
| POST /api/invoices, /api/invoices/import | Invoice creation in cents and UTC due dates. CSV parsed in browser, up to 200 rows sent as JSON. Active limits 3, 25 and 100. Paused open invoices count. Each invoice creates reminders for +7, +14 and +30 days. |
| PATCH or DELETE /api/invoices/:id | Mark paid and skip pending reminders, pause or resume, delete invoice and reminders. Sent log may remain. |
| GET /api/invoices/:id/preview, /api/reminders/:id/preview | 401 without a session. Preview next pending or specific rendered message. |
| POST /api/reminders/:id/mark-sent | Manual status transition and sent log. Distinguish from Resend delivery. |
| PUT /api/templates, /api/settings | Preserve placeholders for client, amount, due date, pay link and business name. USD, GBP, EUR, INR. |
| POST /api/contact | Stores name, email and message in D1. No automatic forwarding observed. |
| GET /pricing, /pay, /pay?plan=starter, /pay?plan=pro and POST /api/payments/submit | Public pricing, noindex payment forms, sign-in and origin check on submission. See payment review. |
| Scheduled handler | Select at most 90 due, open, unpaused pending reminders. Claim pending → sending, call Resend, mark sent and write log. Failures may be requeued, rate errors stop the batch. Missing secret skips sending. Schedule disabled in archive. |
| POST /mcp | Public stateless JSON-RPC, version 2025-06-18. initialize, ping, tools/list, tools/call, notifications 202, OPTIONS 204 and GET 405. Preserve CORS, structured and text output, argument errors and shared state-cap data. |
| Domain verification | /.well-known/openai-apps-challenge returns 404 from an empty source constant. /.well-known/google-connected-apps falls through to HTML 404. Neither reads the environment. Proposed behavior is plain text when configured and 404 otherwise. Preserve public IndexNow file. |

The four MCP names are `latefee.calculate`, `latefee.check_state_cap`, `invoice.draft_reminder_email` and `invoice.draft_demand_letter`. Plugin arguments go to the Worker. The handler does not send drafts or persist calls. Directory registration cannot be verified from code.

**Mail risks.** The payload in src/email.js sets the configured sender and no user-specific Reply-To. Verify routing before promising replies reach each freelancer. A thrown request can leave a row in sending. Delivery, state and logging are separate operations. The initial selection checks pause and paid state but the claim only checks pending. Review in-flight changes and recovery before promising immediate cancellation or exactly-once delivery. A future payment cron must be dispatched separately from runDailyJob.

**Secret review.** Gitleaks 8.24.3 scanned the extracted archive and reachable prior Git history. Manual review traced the generic-key matches to the intentionally public IndexNow verification file and the equivalent1099 column key. No committed credential or signing key was identified. The D1 ID, public wallet, analytics and publisher identifiers are not authentication secrets. Wrangler contains an owner notification email and a sender, and the archive contains historical deployment logs. Avoid expanding their exposure. Keep credentials in Worker secrets.

## Crawl, SEO and AI summaries

The local crawl seeded the XML sitemap and recursively followed same-origin HTML anchors, then checked source routes, aliases and embed variants separately. Each sitemap page has a self-canonical, a unique title and description, one H1, index/follow metadata, Open Graph title, URL, description, type and image, and Twitter large-image metadata. All 87 returned 200 and were reachable from the homepage. There were 26 at one click and 60 at two clicks. No sitemap orphan. All 87 #more-tools anchors resolved. The shared link lists account for much of the connectivity.

The 87 pages linked to 94 distinct same-origin targets after fragment removal. Of those, 92 returned 200, /diy/ returned 301 to /diy from 40 pages, and /diy/us-late-fee-calculator returned 404 from /diy/how-to-write-an-invoice. Correct destination is /us-late-fee-calculator. Outside the sitemap the crawl also found login, signup and three payment URLs. The dashboard shell was checked separately. Cross-subdomain and external destinations were not fetched.

| Sitemap type | Pages | Top-level JSON-LD types |
|---|---:|---|
| Home | 1 | SoftwareApplication, ItemList with 16 items, Organization, WebSite in two blocks |
| Core tools | 8 | SoftwareApplication, BreadcrumbList, FAQPage |
| DIY calculators and generators | 53 | WebApplication, BreadcrumbList, FAQPage |
| DIY guides | 12 | Article, BreadcrumbList, FAQPage |
| /diy | 1 | ItemList with 65 items, BreadcrumbList |
| /blog | 1 | Blog, ItemList with 4 items |
| Blog articles | 4 | Article, BreadcrumbList |
| /templates and /faq | 2 | FAQPage, BreadcrumbList |
| /how-it-works, /pricing, /about, /contact, /privacy | 5 | WebPage |

All 241 JSON-LD blocks parsed locally. Parsing does not confirm rich-result eligibility or factual correctness. All 87 use the same /og-image.png, a 43,156-byte 1200 × 630 PNG matching the supplied file. None declares max-image-preview:large in its robots meta. Embed versions of all 65 DIY details returned 200, noindex/nofollow, canonical to the original and no external resources. Inline FAQPage still appears inside those embeds even though shell metadata is suppressed.

Both /llms.txt and /llms-full.txt already link all 87 sitemap URLs. They repeat stale eight-tool FAQ language, group non-material tools and guides under DIY or free tools, and present automation as running. /faq also says eight. Reconcile counts, category labels, activity and subscription claims from one source. /robots.txt declares the sitemap, allows general and named AI/search crawlers and disallows /app, /api/ and /pay. Blocking crawling can prevent bots seeing noindex. Review private path indexing separately.

**Routing.** www issues a 301 preserving path and query even for non-GET requests. Use the apex for plugin POSTs. Non-API GET and HEAD strip trailing slashes with a 301, and /tax, /complaints and /succession prefixes move to corresponding subdomains. The 12 fixed aliases are individually recorded in urls.csv. /blog/invoice-reminder-templates is a 200 article in this archive alongside /invoice-reminder-email-template. Retain both until an approved consolidation. Preserve the deliberate 410 at /diy/mulch-calculator.

## Privacy, accessibility and performance

The original eight tools use inline JavaScript. The 45 newer calculators and eight generators embed pure functions with browser handlers. CSV, HTML, print and clipboard paths inspected are local. No first-party tool input upload or sign-in requirement was found. Five core pages accept URL prefill, including client details and payment links on the reminder forms. Those values travel to the server with the URL and can reach history and analytics. Stop including sensitive data in query strings, prefer local entry and review compatibility before retiring prefill. Do not promise that every byte stays on device.

All 87 public pages, login, signup and checkout request www.googletagmanager.com (GA4), pagead2.googlesyndication.com (AdSense) and fazier.com (badge). Both scripts are async. Five tools queue 16 named actions in source across calculations, generation, copying and downloads. The first-party calls contain event names, with no form values observed. This exceeds page-view-only analytics. Third-party scripts can access page content. Ad delivery, downstream requests and actual cookies were not measured. The dashboard shell and DIY embeds omit those third parties.

The privacy page claims no tracking cookies, future-only ads and no payments. It omits contact records, plan transactions and some retention details. Distinguish client funds from plan purchases. Account data, imported invoice rows, templates, logs and hashed passwords go to D1. Email data goes to Resend, transaction hashes to RPC providers, and owner notifications can include buyer email and payment details. The browser-only statement must apply solely to free tools. Disclose the session cookie and actual third-party behavior. Establish retention and deletion rules before publishing them.

| Document | Raw bytes | Gzip estimate, level 6 |
|---|---:|---:|
| Homepage | 32,486 | 9,361 |
| /diy | 40,076 | 10,428 |
| /invoice-template | 26,982 | 8,102 |
| Median of 61 interactive pages | 37,965 | 11,045 |
| Largest tool, /us-late-fee-calculator | 68,218 | 17,070 |
| /pricing | 17,010 | 5,402 |
| /pay | 17,442 | 5,716 |
| /app | 15,887 | 5,271 |

These are local UTF-8 HTML bodies including inline scripts and CSS. Add the 505-byte favicon when requested. Share images are for metadata. No external fonts or blocking CSS dependency identified. These estimates exclude third-party payloads, headers, cache effects and network latency. No live Core Web Vitals, Lighthouse or Android hardware results are claimed.

**Browser check.** Chromium 156 at 360 × 800 CSS pixels, intercepted documents, network blocked. Loaded the 87 sitemap pages plus login, signup and both plan variants. Exercised one primary action on each of 61 tools, including adding a row to the invoice template. No uncaught page errors or extra tool-related requests observed. This is a smoke check. It does not validate every output, export or copy path. Of the tools, 44 overflowed the viewport. Tables or inputs extended beyond 360 px. The solo 401(k) page measured 693 px. The label check found 101 controls across 60 tool pages without a label association, aria-label or aria-labelledby, including 53 read-only embed snippets. Inspect dynamic rows and checkout hash input as well. None of the 61 pages includes noscript. Server HTML provides reading content. Add explicit fallback language, then test focus order, keyboard use, contrast and zoom separately.

## Checks to repeat

Use the sync commit for comparison. Run in the repo root using Node 24. The commands below exercise local handlers and tests only.

```sh
git rev-parse HEAD
node scripts/test-mcp.mjs
node --input-type=module <<'JS'
import { DIY_ROUTES } from './src/diy.js'
import { execFileSync } from 'node:child_process'
let passed = 0
for (const route of Object.keys(DIY_ROUTES)) {
  const log = execFileSync(process.execPath, ['scripts/diy-verify.js', route.slice(5)], { encoding: 'utf8' })
  passed += Number(log.match(/(\d+) passed, 0 failed/)[1])
}
console.log(Object.keys(DIY_ROUTES).length, passed)
JS
```

The 65 runs returned 4,159 passing checks and zero failures. Each repeats 15 queue checks. Counting that shared group once leaves 3,199 checks, including 417 math fixtures and 192 generator output assertions. Separately, 37 MCP assertions passed. The same 417 math expectations matched the single-object input convention used by coverage tables. Repeated calls are not extra distinct tests. The eight root tools lack equivalent standalone suites. Legal caps, market rates, 2027 US tax tables, price defaults and simplified QBI assumptions still require independent checking. For example, the generic supplier-price disclaimer appears even on tax tools. A concrete slab fixture rounds 33.333… cubic feet before adding 10% waste, producing 36.66 instead of final-only rounding to 36.67. Both give 62 bags at 0.60 cubic foot each. Audit rounding boundaries before changing any result.

**Hand checks.** A $2,000 invoice at 1.5% for 30 chargeable days adds $30, total $2,030 before any cap. At $75 × 40 hours × 48 weeks × 60% utilization, revenue is $86,400. A timesheet with 32 billable and eight other hours at $75 gives a $2,400 invoice and $60 per hour across all 40 hours. A 100-foot fence at 8-foot spacing takes 13 sections plus one endpoint and one gate post, giving 15 posts. These are formula examples, not tax or legal advice.

**Review screens.** Compare 360 × 800 and 1440 × 900 at /, /diy, /invoice-template, /us-late-fee-calculator, /diy/solo-401k-contribution-calculator, /diy/receipt-maker, /pricing and /pay?plan=starter. Check a /diy/fence-calculator?embed=1 frame as well. Use local fixtures and block external traffic. Do not submit a form or payment.

**Repeat the route check.** From the docs checkpoint this reads only the first two simple columns of the recorded CSV and compares local statuses. It also verifies sitemap membership and reports new internal targets. No external request is sent.

```sh
node --input-type=module <<'JS'
import fs from 'node:fs'
import worker from './src/index.js'
globalThis.fetch = () => { throw Error('Network disabled') }
const origin = 'https://paychaserhq.com'
const get = p => worker.fetch(new Request(new URL(p, origin)), {})
const xml = await (await get('/sitemap.xml')).text()
const pages = new Set(Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), m => new URL(m[1]).pathname))
const lines = fs.readFileSync('docs/phase-a/urls.csv','utf8').trimEnd().split('\n').slice(1)
const routes = new Set(lines.map(line => line.split(',')[0]))
const links = new Set()
for (const line of lines) {
  const [path, expected, , , included] = line.split(',')
  const response = await get(path)
  if (response.status !== Number(expected) || pages.has(path) !== Boolean(Number(included))) throw Error(path)
  if (!pages.has(path)) continue
  const body = await response.text()
  for (const match of body.matchAll(/<a\b[^>]*?\bhref=["']([^"']*)["']/gi)) {
    const u = new URL(match[1].replaceAll('&amp;', '&'), new URL(path,origin))
    if (u.origin === origin) links.add(u.pathname + u.search)
  }
}
console.log(routes.size, pages.size, links.size, [...pages,...links].filter(p => !routes.has(p)))
JS
```

Expected output is 192 checked GETs, 87 sitemap entries, 94 distinct anchor targets and an empty list. For a browser repeat, intercept navigation with the returned HTML, abort all other requests, record each attempted host, compare document scrollWidth to 360 and inspect main input, select and textarea label associations. Read-only controls count in the label check. Test without third parties first, then verify real consent and request behavior separately with owner approval.
