# PayChaser catalogue audit

The 62 entries below include 61 interactive tools and one static template collection. All returned 200 through the local Worker. The 12 other resources in the DIY registry are guides, excluded here. Each path is relative to paychaserhq.com. Proposed categories change navigation only.

**Local** means that the first-party tool logic runs in the browser without an account or a form submission. No tool upload was identified. Every standard page still requests Google Analytics, AdSense and the Fazier badge. These resources were blocked during the browser run. This finding cannot guarantee the behavior of externally delivered scripts.

**Query** indicates optional URL prefill. Values supplied that way reach the web server in the URL. **Events** indicates explicit GA4 action events in first-party source, with no input values found in those event calls. **Width** is the initial document width at 360 CSS pixels. Values above 360 indicate overflow. **Math cases** counts existing positional fixtures, excluding content checks. A dash means no such fixture set. Generators have separate output assertions.


## Invoices & reminders (8)

| Resource | Existing path | Processing | Privacy flags | Width | Math cases |
|---|---|---|---|---:|---:|
| Invoice template | `/invoice-template` | Local | Shared scripts | 415 | — |
| Reminder email generator | `/reminder-email-generator` | Local | Query | 360 | — |
| Invoice reminder email templates | `/invoice-reminder-email-template` | Local | Query, Events | 360 | — |
| Late fee calculator | `/late-fee-calculator` | Local | Query | 360 | — |
| US late fee calculator | `/us-late-fee-calculator` | Local | Query, Events | 360 | — |
| Receipt maker | `/diy/receipt-maker` | Local | Shared scripts | 360 | — |
| Late payment demand letter generator | `/diy/late-payment-demand-letter-generator` | Local | Shared scripts | 379 | — |
| Sample reminder templates | `/templates` | Static text | Shared scripts | 360 | — |

## Rates & earnings (8)

| Resource | Existing path | Processing | Privacy flags | Width | Math cases |
|---|---|---|---|---:|---:|
| Freelance rate calculator | `/diy/freelance-rate-calculator` | Local | Shared scripts | 461 | 7 |
| Freelance rate by profession calculator | `/diy/freelance-rate-by-profession-calculator` | Local | Shared scripts | 599 | 6 |
| Hourly-to-salary converter | `/diy/hourly-to-salary-converter` | Local | Shared scripts | 511 | 8 |
| Retainer rate calculator | `/diy/retainer-rate-calculator` | Local | Shared scripts | 476 | 9 |
| Freelance timesheet calculator | `/diy/freelance-timesheet-calculator` | Local | Shared scripts | 507 | 10 |
| Freelance platform comparison calculator | `/diy/freelance-platform-comparison-calculator` | Local | Shared scripts | 656 | 6 |
| Freelance platform fee calculator | `/diy/freelance-platform-fee-calculator` | Local | Shared scripts | 643 | 7 |
| 1099 vs W-2 calculator | `/diy/1099-vs-w2-calculator` | Local | Shared scripts | 584 | 8 |

## Quotes & contracts (6)

| Resource | Existing path | Processing | Privacy flags | Width | Math cases |
|---|---|---|---|---:|---:|
| Project quote calculator | `/diy/project-quote-calculator` | Local | Shared scripts | 509 | 8 |
| Freelance quote generator | `/diy/freelance-quote-generator` | Local | Shared scripts | 379 | — |
| Freelance proposal generator | `/diy/freelance-proposal-generator` | Local | Shared scripts | 379 | — |
| Freelance contract generator | `/diy/freelance-contract-generator` | Local | Shared scripts | 379 | — |
| Freelance NDA generator | `/diy/freelance-nda-generator` | Local | Shared scripts | 360 | — |
| Freelance scope of work generator | `/diy/freelance-scope-of-work-generator` | Local | Shared scripts | 379 | — |

## Cash flow & expenses (3)

| Resource | Existing path | Processing | Privacy flags | Width | Math cases |
|---|---|---|---|---:|---:|
| Small business cash flow forecast | `/small-business-cash-flow-forecast-template` | Local | Query, Events | 360 | — |
| Irregular income budget template | `/irregular-income-budget-template-excel` | Local | Events | 360 | — |
| Business expense tracker | `/business-expense-tracker-excel` | Local | Events | 360 | — |

## Taxes & retirement (6)

| Resource | Existing path | Processing | Privacy flags | Width | Math cases |
|---|---|---|---|---:|---:|
| Freelancer tax set-aside calculator | `/diy/tax-set-aside-calculator` | Local | Shared scripts | 418 | 11 |
| 1099 quarterly tax calculator | `/diy/1099-quarterly-tax-calculator` | Local | Shared scripts | 604 | 12 |
| Home office deduction calculator | `/diy/home-office-deduction-calculator` | Local | Shared scripts | 360 | 9 |
| Freelance mileage calculator | `/diy/freelance-mileage-calculator` | Local | Shared scripts | 563 | 11 |
| Freelance tax deductions calculator | `/diy/freelance-tax-deductions-calculator` | Local | Shared scripts | 584 | 9 |
| Solo 401(k) contribution calculator | `/diy/solo-401k-contribution-calculator` | Local | Shared scripts | 693 | 13 |

## Building materials (11)

| Resource | Existing path | Processing | Privacy flags | Width | Math cases |
|---|---|---|---|---:|---:|
| Concrete slab calculator | `/diy/concrete-slab-calculator` | Local | Shared scripts | 360 | 11 |
| Concrete block calculator | `/diy/concrete-block-calculator` | Local | Shared scripts | 366 | 10 |
| Concrete mix calculator | `/diy/concrete-mix-calculator` | Local | Shared scripts | 360 | 10 |
| Brick calculator | `/diy/brick-calculator` | Local | Shared scripts | 415 | 7 |
| Lumber calculator | `/diy/lumber-calculator` | Local | Shared scripts | 360 | 7 |
| Stair calculator | `/diy/stair-calculator` | Local | Shared scripts | 429 | 8 |
| Roofing shingle calculator | `/diy/roofing-shingle-calculator` | Local | Shared scripts | 512 | 7 |
| Siding calculator | `/diy/siding-calculator` | Local | Shared scripts | 443 | 8 |
| Insulation calculator | `/diy/insulation-calculator` | Local | Shared scripts | 461 | 8 |
| Gutter calculator | `/diy/gutter-calculator` | Local | Shared scripts | 513 | 9 |
| DIY checklist generator | `/diy/diy-checklist-generator` | Local | Shared scripts | 360 | — |

## Floors & finishes (9)

| Resource | Existing path | Processing | Privacy flags | Width | Math cases |
|---|---|---|---|---:|---:|
| Paint calculator | `/diy/paint-calculator` | Local | Shared scripts | 461 | 7 |
| Tile calculator | `/diy/tile-calculator` | Local | Shared scripts | 360 | 11 |
| Drywall calculator | `/diy/drywall-calculator` | Local | Shared scripts | 504 | 11 |
| Laminate flooring calculator | `/diy/laminate-flooring-calculator` | Local | Shared scripts | 473 | 8 |
| Vinyl plank flooring calculator | `/diy/vinyl-plank-flooring-calculator` | Local | Shared scripts | 544 | 8 |
| Carpet calculator | `/diy/carpet-calculator` | Local | Shared scripts | 402 | 11 |
| Wallpaper calculator | `/diy/wallpaper-calculator` | Local | Shared scripts | 454 | 7 |
| Deck stain calculator | `/diy/deck-stain-calculator` | Local | Shared scripts | 360 | 8 |
| Fence stain calculator | `/diy/fence-stain-calculator` | Local | Shared scripts | 367 | 9 |

## Outdoor projects (11)

| Resource | Existing path | Processing | Privacy flags | Width | Math cases |
|---|---|---|---|---:|---:|
| Fence calculator | `/diy/fence-calculator` | Local | Shared scripts | 366 | 12 |
| Gravel driveway calculator | `/diy/gravel-driveway-calculator` | Local | Shared scripts | 399 | 10 |
| Topsoil calculator for raised beds | `/diy/topsoil-calculator-raised-beds` | Local | Shared scripts | 388 | 11 |
| Deck board calculator | `/diy/deck-board-calculator` | Local | Shared scripts | 360 | 10 |
| Paver calculator | `/diy/paver-calculator` | Local | Shared scripts | 364 | 11 |
| Driveway sealer calculator | `/diy/driveway-sealer-calculator` | Local | Shared scripts | 409 | 11 |
| Asphalt calculator | `/diy/asphalt-calculator` | Local | Shared scripts | 412 | 11 |
| Retaining wall calculator | `/diy/retaining-wall-calculator` | Local | Shared scripts | 521 | 10 |
| Bulk gravel calculator | `/diy/bulk-gravel-calculator` | Local | Shared scripts | 392 | 10 |
| Sand calculator | `/diy/sand-calculator` | Local | Shared scripts | 382 | 12 |
| Paver base calculator | `/diy/paver-base-calculator` | Local | Shared scripts | 470 | 10 |

## Guides outside the count

- How to chase a late payment · `/diy/how-to-chase-a-late-payment`
- Free invoice template by trade · `/diy/template-library-by-trade`
- DIY project cost guides · `/diy/diy-project-cost-guides`
- How to write an invoice · `/diy/how-to-write-an-invoice`
- Late fees in Virginia · `/diy/late-fees-virginia`
- Late fees in New Jersey · `/diy/late-fees-new-jersey`
- Late fees in Oregon · `/diy/late-fees-oregon`
- Late fees in the District of Columbia · `/diy/late-fees-district-of-columbia`
- Late fees in Mississippi · `/diy/late-fees-mississippi`
- Late fees in Montana · `/diy/late-fees-montana`
- Late fees in Nebraska · `/diy/late-fees-nebraska`
- Late fees in Oklahoma · `/diy/late-fees-oklahoma`
