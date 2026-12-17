# PayChaser · Phase C review

Branch `paychaser-premium-rebuild` compared with the approved [Phase B checkpoint](https://github.com/Boosad96/invoice-chaser/commit/79ffc3b6a21e5a77f9ed589d2def9c3b2aff2b6c). This checkpoint is for owner review only. **Checkout, automatic activation and scheduled reminders stay off.** No production database, hosting, DNS, accounts or live funds were touched.

[Per-tool checklist](checklist.csv) · [Status and page weights for 262 URLs](urls.csv) · [Payment results, design choices and release checks](payments.md)

## Tool coverage

All 62 existing entries retain their URLs. There are 45 calculator definitions, eight document generators, eight standalone tools and one template library. The eight approved categories and homepage count are unchanged. A visitor can use all three template copy buttons from the keyboard.

Every page has a short description, a tool or copyable template, three task-specific steps, a formula or document assembly method, a numeric example, visible FAQs, a category link, two or three related tools and an Invoice Chaser link. Defaults and limits are explained on the page. Readers with JavaScript disabled can still use the content. Interactive tools show a fallback message.

All 62 pass the canonical, large-image preview, Open Graph and Twitter checks. Each has one WebApplication with a zero-price offer, one FAQPage matching visible questions and answers, and one BreadcrumbList. All 62 distinct first-party share PNGs return 200 at 1200 × 630. The checklist records the FAQ counts, related links, metadata, asset URLs and bytes for each tool. These checks parse local output. They do not imply indexing, rich results or third-party crawler acceptance.

| Review page | Mobile, 390 px | Desktop, 1360 px |
|---|---|---|
| Tile calculator | [Mobile](tile-calculator-390.png) | [Desktop](tile-calculator-1360.png) |
| Late fee result | [Mobile](late-fee-calculator-390.png) | [Desktop](late-fee-calculator-1360.png) |
| Receipt maker | [Mobile](receipt-maker-390.png) | [Desktop](receipt-maker-1360.png) |

## Checks run

| Run | Result |
|---|---|
| Node formula and generator regressions | 586 passed. Includes the 45 calculator fixture sets plus zero, negative and billion-unit primary inputs, standalone money tools, fractional hours, currency rounding, order quantities and generator cases |
| Payment simulations | 39 passed. See [payment evidence](payments.md) |
| Combined Node test runner | 625 passed, 0 failed, 0 skipped |
| MCP regression script | 37 checks passed, including both tools, errors, caps and challenge behavior |
| Local Cloudflare runtime | Workerd bundle loaded. All three migrations applied to disposable D1. Pro grant, replay, one receipt and public lock passed |
| Existing DIY verifier | 4,265 assertions passed across 65 routes including guides. Includes shared queue checks and overlapping formula fixtures. Do not add these to the Node test count |
| Local Worker crawl | 200 prior GET statuses and redirect destinations unchanged, plus 62 new share image URLs. All 96 sitemap entries reachable, 100 reachable HTML documents, 258 parseable JSON-LD blocks |
| Browser | Chromium 156 on the ES2022 Worker bundle. All 100 documents checked at 360 px, selected layouts at 320, 390 and 1360 px. Checked overflow, input labels, all 61 interactive tools, library keyboard copy, navigation, sample results and all 62 tools with JavaScript off |
| Checkout component | Simulated wallet at 320, 390 and 1360 px. Wrong network stopped, order and proof preceded instructions, reload showed exact review amount with no QR |
| Repository | Staged diff whitespace check and redacted secret scan passed |

The 262 local GETs returned 237 × 200, 20 × 301, three × 404, one × 405 and one × 410. The two challenge URLs return 404 without tokens. The bare `/tools` URL remains 404 before the Phase E index, `GET /mcp` remains 405 with POST covered separately, and the retired mulch calculator remains 410. No status or destination changed from the approved baseline.

## Page weight and requests

Local source responses measured with Node gzip level 6, including inline code and styles. Browser caches, Cloudflare compression and physical device timings can differ.

| Page | Raw bytes | Gzip bytes |
|---|---:|---:|
| Home | 65,972 | 12,076 |
| Invoices and reminders hub | 29,252 | 7,121 |
| Starter preview | 17,377 | 5,452 |
| Median across all 62 tools, rounded | 32,558 | 10,216 |
| Largest tool, US late fee calculator | 69,865 | 18,442 |

The built Worker is 2,835,354 bytes, 1,293,063 with gzip. The bundled tool responses measured 10,201.5 bytes median and 18,512 maximum with gzip. Share PNGs range from 11,445 to 17,431 bytes and are separate requests for sharing. No tool input uploads or third-party requests were observed during local tool use. Browser traffic was intercepted. The only intentional external browser request in the consent test was the existing Google tag on About after opt-in. That request was blocked locally. Tool pages and checkout omit analytics. No new ad, font, analytics or CDN dependency was added.

## Ten hand checks

| Tool | Inputs and arithmetic | Expected |
|---|---|---|
| Invoice template | (3 hours × $80 + $40 materials) × 1.05 | $280 subtotal, $14 tax, $294 due |
| Late fee | $2,000 × 1.5% × (35 days − 5 grace days) ÷ 30, zero flat fee | $30 fee, $2,030 due |
| US late fee | $1,000 × 1.5% for 31 days, no grace or flat fee | $15.50 daily prorated or $30 for two started months |
| Irregular income | Lowest month $2,000, 25% reserve, then 50%, 30% and remainder | $500 tax, $750 needs, $450 wants, $300 savings |
| Expenses | $60 qualifying meals × 50% + $90 eligible supplies | $150 spent, $120 deductible under these defaults |
| Hourly to salary | $75 × 40 hours × 48 weeks × 60% billable | 1,152 hours, $86,400 annual revenue |
| Retainer | $100 × 20 hours × 90% × 12 months | $1,800 per month, $21,600 total |
| Lumber | 6 boards × 4 in × 4 in × 8 ft ÷ 12, then × $2.50 | 64 board feet, $160 |
| Tile | 10 ft × 10 ft, 12 in square tiles, 10% waste, 10 per box | 110 tiles, 11 boxes |
| Concrete slab | 10 ft × 10 ft × 4/12 ft × 1.10 ÷ 0.60 cubic ft per 80 lb bag | 36.67 cubic ft with waste, round 61.11 up to 62 bags |

## Calculation and input corrections

| Tool or group | Correction |
|---|---|
| Invoice | Round quantity times rate per line in cents. Use the rounded subtotal for tax. Reject unsupported amounts instead of producing unsafe totals |
| Late fees, US late fees and MCP | Use shared decimal math, apply grace first, charge a flat fee only once after grace, round interest before summing and distinguish daily proration from started 30-day periods. Recalculate before generating a US reminder |
| Cash flow | Use calendar days across daylight saving changes. Handle zero opening balances, costs without invoices and dates outside the 13-week horizon. Calculate in cents and quote CSV date fields containing commas |
| Irregular income | Include zero-income months. Reserve tax before allocation, round needs and wants, assign the remaining cents to savings and label after-tax figures |
| Expense tracker | Round each eligible deduction before aggregation. Keep exports consistent, quote fields and guard spreadsheet formula prefixes |
| Rates, hourly conversion and timesheet | Preserve fractional billable time. Use the full time denominator for utilization and effective rates. Round charges and expenses before totaling |
| Retainer and project quote | Correct half-cent rounding and keep displayed subtotals, savings, deposits and quotes consistent. The project percentage is markup on cost, with a final whole-dollar quote |
| Platform fee and comparison | Round the input price and each fee including card fees to cents. Multiply the rounded per-order fee for annual projections |
| 1099 versus W-2 | Include operating expenses in the matching gross. Retain expenses above revenue as losses and floor the tax base at zero. A gross of $50,000 with $60,000 expenses shows a $10,000 loss |
| Tax set-aside and 1099 quarterly | Exclude Additional Medicare Tax from the deduction for half the regular self-employment tax. Identify the two existing state assumptions, net profit for set-aside and federal taxable income for quarterly |
| Home office, mileage and tax deductions | Limit simplified area by home size and 300 square feet. Correct half-cent boundaries on mileage and deductible meals |
| Solo 401(k) | Use the $400 self-employment earnings threshold and the 2026 Social Security wage ceiling of $184,500. Limit catch-up to compensation remaining after regular contributions |
| Receipt and quote generators | Round quantity times price for each item before summing. Guard unrepresentable amounts |
| Proposal, quote and scope | Round deposits to cents and subtract from total to get the balance. Reject percentages outside 0–100. Use the selected percentage in terms and zero deposit for full payment on delivery |
| Contract and demand letter | Align the deposit clause with the actual payment terms. Round the principal and fixed or percentage fee separately before summing the letter total |
| Brick, insulation, gutter, roofing and siding | Compute brick, bag, outlet and roofing or siding square counts from the underlying dimensions before rounding the order up |
| Carpet, laminate and vinyl | Retain full precision through the purchase of whole square yards, boxes and rolls |
| Paint, deck stain, fence stain and driveway sealer | Round up gallons or pails from the underlying coverage requirement, so a slight overrun buys another unit |
| Concrete slab, concrete mix, gravel driveway, topsoil, bulk gravel and sand | Carry unrounded volume through waste, yield, weight and purchasing counts. This changes the example slab with waste from 36.66 to 36.67 cubic feet |
| Tile and lumber | Use actual tile area before division and multiply board feet by quantity before rounding. A 1-inch square tile covers 1/144 of a square foot |
| Stairs and wallpaper | Compute the minimum compliant riser count directly, avoiding a potentially unbounded loop. Reject a roll that cannot produce one complete strip |
| Deck boards | Estimate full 16 ft stock and the number of whole cuts that fit the remaining runs before waste. A 10 × 10 ft layout with 22 rows and 10% waste needs 25 boards |
| DIY checklist | Align coverage, flooring, wallpaper, concrete and edge forms with dimensions. Count 12 ft deck stock, round joist intervals up, count screws on installed rows, and remove the fixed assumption of six footings |

The range guard also catches negative, out-of-range and extreme numeric entries on legacy buttons. The DIY verifier accepts a tax and rate disclaimer for business tools and retains a supplier and code disclaimer for trade estimates.

## Reproduction

Use Node 24 with npm. Browser tests require Python Playwright and Chromium on PATH. The commands below run locally and use simulated payments only.

```sh
npm ci
TZ=America/New_York npm test
node scripts/verify-phase-c.mjs --csv | diff - docs/phase-c/checklist.csv
node scripts/verify-phase-c.mjs --urls | diff - docs/phase-c/urls.csv
node --input-type=module -e "import {DIY_ROUTES} from './src/diy.js'; for (const p of Object.keys(DIY_ROUTES)) console.log(p.slice(5))" | xargs -n1 node scripts/diy-verify.js
node_modules/.bin/esbuild src/index.js --bundle --format=esm --platform=browser --target=es2022 --outfile=/tmp/paychaser-c.mjs
LOCAL_BUNDLE=/tmp/paychaser-c.mjs node scripts/verify-phase-c.mjs
LOCAL_BUNDLE=/tmp/paychaser-c.mjs python scripts/browser-phase-b.py --screenshots /tmp/paychaser-c-shots
python scripts/browser-payment.py
```

The share cards and payment QR assets are prebuilt. Their local build scripts are `scripts/build-share.py` and `scripts/build-qr.mjs`. Rendering the share cards also needs ImageMagick. Local byte counts can vary by runtime and compression version.

**Verification boundary.** Live site and independent RPC verification remain **blocked-by-sandbox**. The owner supplied the on-chain decimals result. No live chain, email delivery, paid transaction, physical Android performance or deployment claim is made. The tax years, rates, state-law summaries and cost inputs are planning assumptions from the source. They were tested arithmetically and have not been independently revalidated against live authorities. Provider independence, confirmation depth, pinned code hash, free-tier capacity and mobile wallet compatibility remain release gates. See [payment review](payments.md) before considering any activation.
