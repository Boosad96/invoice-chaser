# Phase D review | 120 tools and templates

The [Phase C baseline](https://github.com/Boosad96/invoice-chaser/commit/1766bd5f308d897342f976c4af525790a8768522) had 62 entries. The branch now has 119 interactive tools and one reminder template library. Each entry has its own canonical path. Categories, blog posts, share images and embeds do not increase the count.

[58 additions with query evidence and purpose](demand.md) · [All 120 page checks](checklist.csv) · [378 URLs with status and size](urls.csv)

## Branch history

| Batch | Added | Running total | Node tests passed | Checkpoint |
|---|---:|---:|---:|---|
| Invoices and earnings | 19 | 81 | 743 | [4613367](https://github.com/Boosad96/invoice-chaser/commit/4613367c3988a2ddf3e2b905f2a4d44624ceefcf) |
| Quotes, cash flow and taxes | 23 | 104 | 878 | [9c6ab08](https://github.com/Boosad96/invoice-chaser/commit/9c6ab08524c9d2e5438c794b12a06384794a3bcf) |
| Materials, finishes and outdoor work | 16 | 120 | 977 | [a5536c2](https://github.com/Boosad96/invoice-chaser/commit/a5536c2ae0f40bf0cf42df84f75538bc50212141) |

The final checkpoint adds the review files, search synonyms, in-page example reset and stronger regression tests. All changes are on `paychaser-premium-rebuild`. Production, DNS, Cloudflare settings and main were left alone. Automatic activation and reminder automation remain disabled.

| Category | Added | Total |
|---|---:|---:|
| Invoices & reminders | 12 | 20 |
| Rates & earnings | 7 | 15 |
| Quotes & contracts | 10 | 16 |
| Cash flow & expenses | 10 | 13 |
| Taxes & retirement | 3 | 9 |
| Building materials | 6 | 17 |
| Floors & finishes | 5 | 14 |
| Outdoor projects | 5 | 16 |

## What was checked

- The homepage, search, eight hubs, sitemap and both LLM directories use the expanded catalogue. All 154 sitemap pages were reachable from the homepage. The crawl found 158 reachable pages including account and checkout links. It parsed 432 JSON-LD blocks on sitemap pages.
- Each tool has three steps, a method, a numerical example, visible questions and answers matching FAQPage data, WebApplication and BreadcrumbList data, category navigation and at least two related tools. All 120 have canonicals, large image previews and Open Graph and Twitter references to distinct 1200 × 630 PNGs. The share image source gained 58 entries and preserved all original entries.
- All 262 Phase C URL statuses and redirect locations matched. The 58 new pages and 58 new images returned 200. In total, 353 returned 200 and 20 returned 301. The five other GET results match the baseline. The two challenges return 404 when unset, `/tools` returns 404 pending the Phase E index, `/mcp` uses POST and returns 405 for GET, and `/diy/mulch-calculator` remains retired with 410. Token-set challenge checks also passed.
- 977 Node tests passed with zero skips or failures. They cover 586 existing tool cases, 352 expansion cases and 39 payment simulations. The expansion suite checks each of the 57 calculation or document functions against a known result and a second input, exercises invalid, extreme and zero values, and adds ten boundary tests. The signature pad has a dedicated browser test for typed and drawn signatures and transparent PNG output. It produces an image without identity verification.
- 37 MCP checks passed. The local Worker and D1 test covered migrations, simulated settlement, replay protection, receipt queuing and the public lock. Offline checkout tests passed at 320, 390 and 1360 CSS pixels. There were no real transactions or outgoing receipts. Payment, email and reminder logic were unchanged.
- The existing DIY harness passed 4,265 checks across 65 routes. These overlap the main suite. The route checks also exercised 65 embed variants.
- Chromium exercised 119 interactive pages at 360 pixels and checked readable instructions and examples without JavaScript on all 120. The 58 additions were checked at 320 pixels with label and overflow checks. Additional mobile and desktop tests cover keyboard submission, reset, adding and removing rows, duplicate invoice IDs, US and UK search terms and print layout.
- During development a short roof run could give the roll counter a negative remainder. It now clamps unused length to zero before rounding. Tests cover short runs, exact rolls, overlaps, saw width, pipe displacement and packaging boundaries.

## Size and privacy

The CSVs measure response bodies from a local ES module bundle using gzip level 6. Transfer headers, network latency and browser rendering time are excluded.

| Page set | Median raw bytes | Median gzip bytes | Largest gzip bytes |
|---|---:|---:|---:|
| Homepage | 94,188 | 14,968 | 14,968 |
| 58 additions | 27,600.5 | 9,041 | 9,447 |
| All 120 | 29,774.5 | 9,402.5 | 18,516 |

The local Worker bundle measured 4,114,915 bytes raw and 2,168,770 bytes gzipped. Share images are served separately. The browser checks observed zero third-party requests while using the tools. The opt-in GA4 check intercepted the request on an eligible content page. No tracker was added.

The new tools keep inputs in the current tab. Save or copy results before leaving. The quote, tax, payroll and materials examples use editable assumptions. Confirm provider fees, withholding, local rules and product coverage before relying on results. No live exchange-rate or tax feed was added.

Search evidence consists of 44 queries with reported third-party impressions and 14 publisher keyword estimates. These are demand signals from other sources. They cannot establish PayChaser traffic or US and UK monthly volumes. Live verification remains **blocked-by-sandbox**. These are local Chromium and Worker results. Physical Android performance, deployed Cloudflare limits and live search indexing remain unverified.

## Ten hand checks

| Page | Input and expected result |
|---|---|
| Invoice due date | 1 April 2026 plus 30 calendar days gives 1 May 2026 |
| Timesheet invoice | 09:00 to 12:30 less 30 minutes gives 3 hours at $80, or $240 |
| Margin and markup | Cost $60, sale $80. Profit $20 divided by $80 gives 25% margin and divided by $60 gives 33.33% markup |
| Commission | 5% of $10,000 plus 8% of $2,000 gives $660 |
| Pressure washing | 600 × $0.25 + 50 × $0.50 + $15 gives $190 |
| Business bills | $60 monthly plus $600 annually averages $110 per month |
| VAT | £120 including 20% VAT divided by 1.20 gives £100 net and £20 VAT |
| Roofing felt | Five courses of 7 m give two cuts per 15 m roll and require three rolls |
| Grass seed | 100 m² × 35 g plus 50 m² × 20 g gives 4.5 kg, requiring three 2 kg packs |
| Lawn mowing | 1,000 m² at 1,500 m² per hour takes 40 minutes. With 20 more minutes, $40 labour, $8 mower and $5 vehicle cost give $53 per visit |

## Screenshots

| Page | Mobile | Desktop |
|---|---|---|
| Invoice tracker | [390 px](invoice-tracker-390.png) | [1360 px](invoice-tracker-1360.png) |
| Profit margin and markup | [390 px](profit-margin-markup-calculator-390.png) | [1360 px](profit-margin-markup-calculator-1360.png) |
| Tile grout | [390 px](tile-grout-calculator-390.png) | [1360 px](tile-grout-calculator-1360.png) |

## Repeat locally

Use Node 24, the locked npm dependencies, Python Playwright and local Chromium. Run from the repository root. The browser script intercepts navigation with local fixtures. These commands need no service credentials.

```sh
npm ci
TZ=America/New_York npm test
mkdir -p .local-review
node_modules/.bin/esbuild src/index.js --bundle --format=esm --platform=browser --target=es2022 --outfile=.local-review/bundle.mjs
export LOCAL_BUNDLE=.local-review/bundle.mjs
node scripts/verify-phase-c.mjs --csv > .local-review/checklist.csv
node scripts/verify-phase-c.mjs --urls > .local-review/urls.csv
diff -u docs/phase-d/checklist.csv .local-review/checklist.csv
diff -u docs/phase-d/urls.csv .local-review/urls.csv
python scripts/browser-phase-b.py --screenshots .local-review/shots
python scripts/browser-payment.py
node --input-type=module -e "import {DIY_ROUTES} from './src/diy.js'; for (const path of Object.keys(DIY_ROUTES)) console.log(path.split('/').pop())" | xargs -n1 node scripts/diy-verify.js
```

Stop for owner review before Phase E. No deployment is part of these checks.
