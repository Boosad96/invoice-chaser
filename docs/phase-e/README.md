# Phase E review | PayChaser

**Branch ready for owner review.** This checkpoint follows [Phase D](https://github.com/Boosad96/invoice-chaser/commit/e638cd0ca4fb52e4b48f37c5ee9b86ed59a13e70). No merge, deployment, real transaction, public submission or infrastructure change was made. Paid checkout, automatic activation and reminder automation stay disabled.

[Owner checklist and rollback](release.md) · [Unpublished launch drafts](launch-drafts.md) · [Search review](pages.csv) · [Schema report](schemas.csv) · [Internal links](links.csv) · [HTTP results](urls.csv)

## What visitors can find

The catalogue contains **120 free tools and templates**, including 119 interactive pages and the sample reminder library. The new `/tools/` page lists every entry in eight groups. It supports local filtering, keyboard navigation, jump links and browsing without JavaScript. Navigation, breadcrumbs and category hubs link to the directory. Each tool links to its category, Invoice Chaser and three individually selected next tasks. Tile quantities lead to grout, backer board and levelling compound. The invoice tracker leads to reminders, statements and reconciliation.

The eight hubs now answer 16 practical questions. The same text appears in their visible FAQs, structured data and full Markdown directory. The public late-fee pages label 1.5% as an example. Calculator formulas, product pricing, checkout logic, authentication, email and plugin code were preserved.

## SEO, answer content and discovery

- [Search review for 155 pages](pages.csv) records the primary task in plain language, title, H1, description, link depth, referring pages, preview and sizes. Each canonical page has a distinct title and description. Title lengths range from 19 to 60 characters and descriptions from 61 to 160. These are editorial targets. The [Phase D evidence](../phase-d/demand.md) distinguishes reported impressions and publisher estimates for the 58 additions. Neither file predicts traffic or rankings.
- Pages with overlapping vocabulary have distinct jobs. The sample library gives the day 7, 14 and 30 sequence, the larger collection gives nine email examples and a letter, and the generator produces a personalised draft. The plain fee calculator, US state calculator and article serve arithmetic, jurisdiction lookup and contract guidance respectively. The DIY directory retains the original collection and guides. The new directory covers all eight categories.
- The XML sitemap contains 155 unique canonical URLs. Both `/llms.txt` and `/llms-full.txt` link each one exactly once. The full file adds the matching method and example for expansion and standalone tools, the original DIY steps and answers from the hubs. The files distinguish local browser tools from the account service and explain the current pauses.
- Robots rules keep public paths available and exclude admin, account dashboard, API and checkout paths from crawling. Authentication and response headers protect private records. The four additional pages reached by the public navigation crawl carry noindex directives.
- The [local schema audit](schemas.csv) parsed 442 JSON-LD blocks. It checked type-specific properties, canonical URLs, zero-price offers, ordered lists, breadcrumb destinations, article images and FAQ consistency. It found 120 WebApplication, 141 FAQPage, 147 BreadcrumbList, 16 Article and nine CollectionPage entities. All 480 question and answer pairs matched visible text. Local checks do not guarantee rich result eligibility or AI citations.
- All 155 Open Graph and Twitter previews resolve to distinct first-party 1200 × 630 PNGs. The 35 new images cover home, all hubs, the directory and remaining non-tool pages. Preview images are referenced by metadata and fetched separately. [Review the 35 cards](share-previews.jpg) or [open the homepage PNG](../../og-image.png).

## Local crawl and regressions

| Check | Result |
|---|---|
| Local Worker traversal | 159 reachable pages, 155 in the sitemap, at most two links from home |
| Distinct source, destination and fragment combinations | 5,592 passed, including checks on 493 fragment occurrences |
| Internal failures | Zero broken links, zero orphans, at least two distinct referring pages per canonical page |
| Compared with Phase D | 376 of 378 URL statuses and destinations unchanged. The old directory pair was replaced as planned |
| All recorded GETs | 412 checks with 388 HTTP 200, 20 HTTP 301, two HTTP 404, one HTTP 405 and one HTTP 410 |
| Node tests | 977 passed, zero failures or skips. Includes 586 existing tool cases, 352 additions and 39 payment simulations |
| Other regressions | 37 MCP checks, local workerd and D1 migrations, 65 embed variants and 4,265 overlapping DIY harness checks passed |
| Chromium | 320, 360, 390 and 1360 px. All 119 interactive tools exercised at 360 px. All 120 pages readable without JavaScript. All 120 directory links visible without JavaScript |
| Payment safety | Simulated proof, network checks, settlement, replay, review and receipt queue passed. Checkout and public activation stayed locked. No live funds, email or RPC tests |

The old `/tools/` redirected to a missing `/tools`. The canonical `/tools/` now returns 200 and `/tools` redirects to it with the query preserved. The two 404s are the challenge routes with no tokens. GET on the POST-only MCP endpoint returns 405. The previously retired mulch calculator keeps 410. None of those four responses is an internal link failure. CSV status checks cover 34 additional preview routes plus all Phase D probes.

The payment test checked all eight admin views and CSV responses with local fixtures. It verified 401 without a session, 403 for an unpinned ID or mismatched email, noindex and no-store, and exact display of a simulated 18.999999999999999999 USDT underpayment. The production owner identity, wallet and RPC configuration have not been tested. See [remaining payment decisions](release.md#separate-payment-release-decision).

## Page weight and privacy

Response-body sizes from the local ES module bundle, in bytes at gzip level 6. Timing, transport headers and network caches are excluded.

| Page | Raw | Gzip |
|---|---:|---:|
| Homepage | 94,727 | 15,035 |
| All tools | 84,809 | 12,724 |
| Category median | 35,358.5 | 8,122.5 |
| Tool median | 30,198 | 9,448 |
| US late fee calculator (largest tool) | 70,247 | 18,474 |
| Full Markdown directory | 57,156 | 18,576 |
| Worker bundle | 4,793,133 | 2,638,332 |

The browser tests observed zero third-party requests on the homepage, directory and tools. The existing opt-in analytics probe intercepted the Google script on eligible content before it left Chromium. No new tracker, external font or live sponsor was added.

Live verification remains **blocked-by-sandbox**. This was a local Worker and Chromium audit. External citations, real mobile performance, production Cloudflare capacity, deployed headers, external validators, search indexing and social caches are outside the verified results. The [owner checklist](release.md) separates these release checks from the completed local work.

## Screenshot review

| Page | Mobile | Desktop |
|---|---|---|
| Homepage | [390 px](home-390.png) | [1360 px](home-1360.png) |
| All tools | [390 px](directory-390.png) | [1360 px](directory-1360.png) |
| Invoices and reminders | [390 px](category-390.png) | [1360 px](category-1360.png) |

## Repeat locally

Use Node 24, locked dependencies, Python Playwright and Chromium. Run from the repository root. The test scripts use local fixtures. The report flag rewrites the four review CSVs. [Phase D](../phase-d/README.md) includes ten hand calculations and the command for the separate DIY harness.

```sh
npm ci
TZ=America/New_York npm test
mkdir -p .wrangler/review
node_modules/.bin/esbuild src/index.js --bundle --format=esm --platform=browser --target=es2022 --outfile=.wrangler/review/bundle.mjs
export LOCAL_BUNDLE=.wrangler/review/bundle.mjs
node scripts/verify-phase-e.mjs --report
node scripts/verify-phase-c.mjs
python scripts/browser-phase-b.py --screenshots .wrangler/review/screens
python scripts/browser-payment.py
gzip -nc -6 .wrangler/review/bundle.mjs | wc -c
```

The optional `python scripts/build-share.py --pages` command regenerates the 35 site previews and homepage file. Without the flag it regenerates the 120 tool previews. It requires ImageMagick, Chromium and matching local fonts. Review any image diffs before committing.
