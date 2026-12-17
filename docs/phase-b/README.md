# PayChaser · Phase B review

Branch `paychaser-premium-rebuild` · Compared with [Phase A](../phase-a/README.md) at `8252ab391b50f326b2b79fead96827fb70378993`. Awaiting owner review. All measurements and status codes here are local. Live verification remains **blocked-by-sandbox**.

| Review | Mobile · 390 px | Desktop · 1360 px |
|---|---|---|
| Homepage | [Mobile](home-390.png) | [Desktop](home-1360.png) |
| Invoices & reminders | [Mobile](category-390.png) | [Desktop](category-1360.png) |
| Pro checkout preview | [Mobile](checkout-390.png) | [Desktop](checkout-1360.png) |

## What changed

The homepage presents 61 interactive tools and one template library. All 62 entries are searchable locally. Press `/` to search, or use the category links with JavaScript disabled. The shared layout uses system fonts, inline SVG, a teal palette, consistent cards and visible keyboard focus. Invoice Chaser follows the directory. Sponsor and coffee support placements are inactive.

Eight new category pages cover invoices and reminders, rates and earnings, quotes and contracts, cash flow and expenses, taxes and retirement, building materials, floors and finishes, and outdoor projects. The existing DIY hub and embeds remain. Public pages share navigation, trust links, metadata and a footer. About, Privacy, Terms and Contact explain the operator, data use, limits and support. `/support` still redirects to `/contact`. Calculator logic and the full tool content overhaul are outside this checkpoint.

**Payments are paused on the branch.** Both plan links display a preview with the existing prices, 30-day term, BEP-20 network, amount warnings, refund conditions and unavailable card option. No order, receiving address, QR, countdown or transaction submission is offered. The submission handler returns HTTP 503 with `no-store` before database access or network calls. The prior handler is isolated and unreachable. The owner confirmed 18 decimals for BSC token `0x55d398326f99059fF775485246999027B3197955`. The six-decimal verifier remains unsafe. Do not restore that path. Correct units, proof of wallet control, review and idempotency are Phase C work. This checkpoint has no effect on the live checkout.

The reminder schedule stays disabled in the supplied configuration. The authentication, email transport, migrations and Wrangler configuration are unchanged. No live accounts, payments, email, forms, D1 data, chain calls or Cloudflare settings were used or modified.

## URL and behavior checks

[Compare every GET with Phase A](urls.csv). Blank baseline cells mark new routes. All 166 original 200 responses remain 200. Of the 192 baseline paths, only three changed status. `/terms` now serves its own page. `/favicon.png` and `/diy/us-late-fee-calculator` now permanently redirect to working destinations.

| GET result | Count | Coverage |
|---|---:|---|
| 200 | 175 | Includes all 96 sitemap pages, 65 embeds and the new hubs |
| 301 | 20 | Includes the two repaired aliases and the existing trailing slash policy |
| 404 | 3 | Two unset verification tokens and the reserved `/tools` index |
| 405 | 1 | GET at `/mcp`. OPTIONS returns 204 |
| 410 | 1 | Previously retired mulch calculator |
| Total | 200 | 192 baseline checks and eight new paths |

The home link crawl reached 100 page URLs including login, signup and both plan variants. All 87 prior sitemap pages plus Terms and the eight categories returned 200. No broken same-origin page targets or unreachable sitemap pages were found. The old `/tools/` redirect still leads to the reserved `/tools` path, which has no incoming page links. Its index belongs to Phase E. Both challenge routes returned 200 with fixture values and 404 without them. Six unauthenticated API reads returned 401. All 257 sitemap JSON-LD blocks parsed. Full schema validation is scheduled for Phase E.

Chromium checked all 100 page URLs at 360 px and ten representative pages at 320, 390 and 1360 px. All 61 interactive pages responded to their main action. No page-wide horizontal overflow, missing control label associations in main content, or uncaught page errors were detected. Keyboard search, navigation, empty results, reset, plan selection and reading without JavaScript passed. These checks do not establish complete accessibility or formula coverage. The existing DIY suite passed 4,159 checks across 65 routes, including repeated shared assertions. All 37 MCP assertions passed.

Hand checks for review

- At `/late-fee-calculator` use $2,000, due 30 UTC days ago, 1.5% per month, no grace period and no flat fee. The browser test confirms $30.00 interest and $2,030.00 total.
- At `/diy/freelance-rate-calculator` enter 40 hours per week, 48 weeks and 60% utilization. Billable hours are 40 × 48 × 0.60 = 1,152.

## Transfer size and privacy

Response body sizes in bytes from the source Worker, including inline styles, scripts and artwork. Gzip level 6 is a local estimate. Bundling changes some serialized function lengths. These are independent of production compression and do not measure mobile loading time.

| Page | Raw | Gzip |
|---|---:|---:|
| Homepage | 65,877 | 12,068 |
| Eight hubs, range | 26,609–31,002 | 6,794–7,319 |
| Median interactive tool | 35,122 | 10,485 |
| Largest interactive tool, US late fees | 65,255 | 16,605 |
| Starter preview | 16,859 | 5,335 |
| Pro preview | 16,836 | 5,336 |

The homepage grew from 9,361 gzip bytes with the searchable directory and illustration. The median tool fell from 11,045 gzip bytes. The browser recorded zero third-party requests on default page loads or tool interactions. AdSense and Fazier were removed. `/ads.txt` still responds with a no-sellers declaration. There are no external font or rendering dependencies.

GA4 is off by default. The local Privacy preference can enable a page view on About, the blog index and four articles. Query strings, fragments, Global Privacy Control and Do Not Track suppress the loader. The test intercepted the Google tag request before it left Chromium, checked the queued page view and verified opt-out. Actual Google cookies, downstream requests and property-level enhanced measurement need separate verification before release. No analytics property was changed.

## Reproduce locally

Run from the repository root. The source checks use Node.js 24 and built-in modules. Browser checks used Python Playwright 1.62.0, Chromium 156 and esbuild 0.28.2. Use a local Chromium executable or Playwright's Chromium. The scripts intercept browser traffic and never require a deployment.

```sh
node scripts/verify-phase-b.mjs
node scripts/verify-phase-b.mjs --csv | diff - docs/phase-b/urls.csv
node scripts/test-mcp.mjs
node --input-type=module -e "import {DIY_ROUTES} from './src/diy.js'; for (const path of Object.keys(DIY_ROUTES)) console.log(path.slice(5))" | xargs -n 1 node scripts/diy-verify.js

review_dir=$(mktemp -d)
node_modules/.bin/esbuild src/index.js --bundle --format=esm --platform=browser --target=es2022 --outfile="$review_dir/bundle.mjs"
LOCAL_BUNDLE="$review_dir/bundle.mjs" node scripts/verify-phase-b.mjs
LOCAL_BUNDLE="$review_dir/bundle.mjs" python scripts/browser-phase-b.py --screenshots "$review_dir"
```

Production delivery, signed-in account flows against real D1, external destinations and physical Android performance remain unverified. No merge, deployment, paid service, or account creation is part of this checkpoint.
