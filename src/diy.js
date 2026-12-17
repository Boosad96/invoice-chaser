// DIY calculators section — registry + index page.
// Adding a post = write src/diy/<slug>.js (def + page fn, following the
// fence-calculator pattern) and add ONE line to DIY_ROUTES below. No other
// file needs a route edit: index.js dispatches /diy/* through DIY_ROUTES
// and builds the sitemap from DIY_PATHS.

import { layout, itemListJsonld } from './pages.js';
import { QUEUE } from './diy/queue.js';
import { fenceCalculatorPage } from './diy/fence-calculator.js';
import { concreteSlabCalculatorPage } from './diy/concrete-slab-calculator.js';
import { gravelDrivewayCalculatorPage } from './diy/gravel-driveway-calculator.js';
import { topsoilCalculatorPage } from './diy/topsoil-calculator-raised-beds.js';
import { taxSetAsideCalculatorPage } from './diy/tax-set-aside-calculator.js';
import { freelanceRateCalculatorPage } from './diy/freelance-rate-calculator.js';
import { paintCalculatorPage } from './diy/paint-calculator.js';
import { tileCalculatorPage } from './diy/tile-calculator.js';
import { freelancePlatformFeeCalculatorPage } from './diy/freelance-platform-fee-calculator.js';
import { projectQuoteCalculatorPage } from './diy/project-quote-calculator.js';
import { drywallCalculatorPage } from './diy/drywall-calculator.js';
import { laminateFlooringCalculatorPage } from './diy/laminate-flooring-calculator.js';
import { concreteBlockCalculatorPage } from './diy/concrete-block-calculator.js';
import { deckStainCalculatorPage } from './diy/deck-stain-calculator.js';
import { deckBoardCalculatorPage } from './diy/deck-board-calculator.js';
import { paverCalculatorPage } from './diy/paver-calculator.js';
import { hourlyToSalaryConverterPage } from './diy/hourly-to-salary-converter.js';
import { fenceStainCalculatorPage } from './diy/fence-stain-calculator.js';
import { concreteMixCalculatorPage } from './diy/concrete-mix-calculator.js';
import { retainerRateCalculatorPage } from './diy/retainer-rate-calculator.js';
import { roofingShingleCalculatorPage } from './diy/roofing-shingle-calculator.js';
import { sidingCalculatorPage } from './diy/siding-calculator.js';
import { drivewaySealerCalculatorPage } from './diy/driveway-sealer-calculator.js';
import { insulationCalculatorPage } from './diy/insulation-calculator.js';
import { vsW2CalculatorPage } from './diy/1099-vs-w2-calculator.js';
import { lumberCalculatorPage } from './diy/lumber-calculator.js';
import { quarterlyTaxCalculatorPage } from './diy/1099-quarterly-tax-calculator.js';
import { brickCalculatorPage } from './diy/brick-calculator.js';
import { stairCalculatorPage } from './diy/stair-calculator.js';
import { freelanceContractGeneratorPage } from './diy/freelance-contract-generator.js';
import { receiptMakerPage } from './diy/receipt-maker.js';
import { latePaymentDemandLetterGeneratorPage } from './diy/late-payment-demand-letter-generator.js';
import { freelanceNdaGeneratorPage } from './diy/freelance-nda-generator.js';
import { asphaltCalculatorPage } from './diy/asphalt-calculator.js';
import { wallpaperCalculatorPage } from './diy/wallpaper-calculator.js';
import { freelanceProposalGeneratorPage } from './diy/freelance-proposal-generator.js';
import { vinylPlankFlooringCalculatorPage } from './diy/vinyl-plank-flooring-calculator.js';
import { gutterCalculatorPage } from './diy/gutter-calculator.js';
import { freelanceScopeOfWorkGeneratorPage } from './diy/freelance-scope-of-work-generator.js';
import { carpetCalculatorPage } from './diy/carpet-calculator.js';
import { retainingWallCalculatorPage } from './diy/retaining-wall-calculator.js';
import { freelanceTimesheetCalculatorPage } from './diy/freelance-timesheet-calculator.js';
import { bulkGravelCalculatorPage } from './diy/bulk-gravel-calculator.js';
import { sandCalculatorPage } from './diy/sand-calculator.js';
import { paverBaseCalculatorPage } from './diy/paver-base-calculator.js';
import { homeOfficeCalculatorPage } from './diy/home-office-deduction-calculator.js';
import { mileageCalculatorPage } from './diy/freelance-mileage-calculator.js';
import { solo401kCalculatorPage } from './diy/solo-401k-contribution-calculator.js';
import { freelanceQuoteGeneratorPage } from './diy/freelance-quote-generator.js';
import { freelanceTaxDeductionsCalculatorPage } from './diy/freelance-tax-deductions-calculator.js';
import { freelancePlatformComparisonCalculatorPage } from './diy/freelance-platform-comparison-calculator.js';
import { diyChecklistGeneratorPage } from './diy/diy-checklist-generator.js';
import { freelanceRateByProfessionCalculatorPage } from './diy/freelance-rate-by-profession-calculator.js';
import { howToChaseALatePaymentPage } from './diy/how-to-chase-a-late-payment.js';
import { templateLibraryByTradePage } from './diy/template-library-by-trade.js';
import { diyProjectCostGuidesPage } from './diy/diy-project-cost-guides.js';
import { howToWriteAnInvoicePage } from './diy/how-to-write-an-invoice.js';
import { lateFeesVirginiaPage } from './diy/late-fees-virginia.js';
import { lateFeesNewJerseyPage } from './diy/late-fees-new-jersey.js';
import { lateFeesOregonPage } from './diy/late-fees-oregon.js';
import { lateFeesDistrictOfColumbiaPage } from './diy/late-fees-district-of-columbia.js';
import { lateFeesMississippiPage } from './diy/late-fees-mississippi.js';
import { lateFeesMontanaPage } from './diy/late-fees-montana.js';
import { lateFeesNebraskaPage } from './diy/late-fees-nebraska.js';
import { lateFeesOklahomaPage } from './diy/late-fees-oklahoma.js';

export const DIY_ROUTES = {
  '/diy/fence-calculator': fenceCalculatorPage,
  '/diy/concrete-slab-calculator': concreteSlabCalculatorPage,
  '/diy/gravel-driveway-calculator': gravelDrivewayCalculatorPage,
  '/diy/topsoil-calculator-raised-beds': topsoilCalculatorPage,
  '/diy/tax-set-aside-calculator': taxSetAsideCalculatorPage,
  '/diy/freelance-rate-calculator': freelanceRateCalculatorPage,
  '/diy/paint-calculator': paintCalculatorPage,
  '/diy/tile-calculator': tileCalculatorPage,
  '/diy/freelance-platform-fee-calculator': freelancePlatformFeeCalculatorPage,
  '/diy/project-quote-calculator': projectQuoteCalculatorPage,
  '/diy/drywall-calculator': drywallCalculatorPage,
  '/diy/laminate-flooring-calculator': laminateFlooringCalculatorPage,
  '/diy/concrete-block-calculator': concreteBlockCalculatorPage,
  '/diy/deck-stain-calculator': deckStainCalculatorPage,
  '/diy/deck-board-calculator': deckBoardCalculatorPage,
  '/diy/paver-calculator': paverCalculatorPage,
  '/diy/hourly-to-salary-converter': hourlyToSalaryConverterPage,
  '/diy/fence-stain-calculator': fenceStainCalculatorPage,
  '/diy/concrete-mix-calculator': concreteMixCalculatorPage,
  '/diy/retainer-rate-calculator': retainerRateCalculatorPage,
  '/diy/roofing-shingle-calculator': roofingShingleCalculatorPage,
  '/diy/siding-calculator': sidingCalculatorPage,
  '/diy/driveway-sealer-calculator': drivewaySealerCalculatorPage,
  '/diy/insulation-calculator': insulationCalculatorPage,
  '/diy/1099-vs-w2-calculator': vsW2CalculatorPage,
  '/diy/lumber-calculator': lumberCalculatorPage,
  '/diy/1099-quarterly-tax-calculator': quarterlyTaxCalculatorPage,
  '/diy/brick-calculator': brickCalculatorPage,
  '/diy/stair-calculator': stairCalculatorPage,
  '/diy/freelance-contract-generator': freelanceContractGeneratorPage,
  '/diy/receipt-maker': receiptMakerPage,
  '/diy/late-payment-demand-letter-generator': latePaymentDemandLetterGeneratorPage,
  '/diy/freelance-nda-generator': freelanceNdaGeneratorPage,
  '/diy/asphalt-calculator': asphaltCalculatorPage,
  '/diy/wallpaper-calculator': wallpaperCalculatorPage,
  '/diy/freelance-proposal-generator': freelanceProposalGeneratorPage,
  '/diy/vinyl-plank-flooring-calculator': vinylPlankFlooringCalculatorPage,
  '/diy/gutter-calculator': gutterCalculatorPage,
  '/diy/freelance-scope-of-work-generator': freelanceScopeOfWorkGeneratorPage,
  '/diy/carpet-calculator': carpetCalculatorPage,
  '/diy/retaining-wall-calculator': retainingWallCalculatorPage,
  '/diy/freelance-timesheet-calculator': freelanceTimesheetCalculatorPage,
  '/diy/bulk-gravel-calculator': bulkGravelCalculatorPage,
  '/diy/sand-calculator': sandCalculatorPage,
  '/diy/paver-base-calculator': paverBaseCalculatorPage,
  '/diy/home-office-deduction-calculator': homeOfficeCalculatorPage,
  '/diy/freelance-mileage-calculator': mileageCalculatorPage,
  '/diy/solo-401k-contribution-calculator': solo401kCalculatorPage,
  '/diy/freelance-quote-generator': freelanceQuoteGeneratorPage,
  '/diy/freelance-tax-deductions-calculator': freelanceTaxDeductionsCalculatorPage,
  '/diy/freelance-platform-comparison-calculator': freelancePlatformComparisonCalculatorPage,
  '/diy/diy-checklist-generator': diyChecklistGeneratorPage,
  '/diy/freelance-rate-by-profession-calculator': freelanceRateByProfessionCalculatorPage,
  '/diy/how-to-chase-a-late-payment': howToChaseALatePaymentPage,
  '/diy/template-library-by-trade': templateLibraryByTradePage,
  '/diy/diy-project-cost-guides': diyProjectCostGuidesPage,
  '/diy/how-to-write-an-invoice': howToWriteAnInvoicePage,
  '/diy/late-fees-virginia': lateFeesVirginiaPage,
  '/diy/late-fees-new-jersey': lateFeesNewJerseyPage,
  '/diy/late-fees-oregon': lateFeesOregonPage,
  '/diy/late-fees-district-of-columbia': lateFeesDistrictOfColumbiaPage,
  '/diy/late-fees-mississippi': lateFeesMississippiPage,
  '/diy/late-fees-montana': lateFeesMontanaPage,
  '/diy/late-fees-nebraska': lateFeesNebraskaPage,
  '/diy/late-fees-oklahoma': lateFeesOklahomaPage,
};

export const DIY_PATHS = ['/diy', ...Object.keys(DIY_ROUTES)];

export function diyIndexPage() {
  const items = QUEUE.map((q) => {
    const live = DIY_ROUTES['/diy/' + q.slug];
    const date = new Date(q.date + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    if (live) {
      return '<li><a href="/diy/' + q.slug + '">' + q.title + '</a> — live ' + date + '</li>';
    }
    return '<li>' + q.title + ' — coming ' + date + '</li>';
  }).join('');
  const body = '<section class="hero"><p class="eyebrow">Free DIY calculators</p><h1>DIY material calculators — how much do I need?</h1>'
    + '<div class="note"><b>Quick answer:</b> tell a calculator your bed, slab, driveway or fence size and it tells you exactly what to buy — bags, cubic yards, tons, posts or boards — with a shopping list. Free, no sign-up, nothing leaves your browser.</div>'
    + '<p style="font-size:19px">Every calculator on this page answers one question an American homeowner asks before driving to Home Depot or Lowe\'s: how much material do I actually need? Each one is a working tool with a worked example, a coverage table for common sizes, and a shopping list.</p></section>'
    + '<section><h2>What calculators are on this page?</h2><ul>' + items + '</ul>'
    + '<p>All forty-five calculators on this page use real US sizes and prices — 2 cu ft mulch bags, 80 and 60 lb concrete bags, 13.5 bags of mulch to a cubic yard — and every number on every page is worked out in the open, so you can check it. Each page carries the same promise: estimate only, check your supplier\'s current price and local code before ordering.</p></section>'
    + '<section><h2>For freelancers — how much tax should I set aside?</h2><p>Not a material calculator, but the same idea applied to money: the <a href="/diy/tax-set-aside-calculator">Freelancer Tax Set-Aside Calculator — 2027 Rates</a> works out what percentage of every payment to set aside for self-employment and income tax, with 2027 rates, the QBI deduction, and quarterly due dates. And before that, the <a href="/diy/freelance-rate-calculator">Freelance Rate Calculator</a> turns your W-2 salary into the hourly rate that replaces it — benefits, self-employment tax and billable hours included. And the <a href="/diy/freelance-platform-fee-calculator">Freelance Platform Fee Calculator</a> shows what Upwork and Fiverr take from every order — and what to charge to still keep your target.</p></section>'
    + '<section><h2>What about paint and tile?</h2><p>Two more room-renovation calculators: the <a href="/diy/paint-calculator">Paint Calculator</a> works out how many gallons a room needs — walls minus doors and windows, times coats — and the <a href="/diy/tile-calculator">Tile Calculator</a> works out tiles, boxes and thinset bags for any floor.</p></section>'
    + '<section><h2>Every free calculator, generator and guide on this site</h2><p>All the tools in one place — the six daily DIY calculators above, plus these thirty-nine extra calculators, eight document generators, the template library and twelve guides:</p><ul>'
    + '<li><a href="/diy/1099-quarterly-tax-calculator">1099 Quarterly Estimated Tax Calculator</a> — quarterly estimated tax on 1099 income, with self-employment tax, federal brackets and state tax.</li>'
    + '<li><a href="/diy/1099-vs-w2-calculator">1099 vs W-2 Calculator</a> — compare 1099 take-home pay with a W-2 salary, benefits and self-employment tax.</li>'
    + '<li><a href="/diy/asphalt-calculator">Asphalt Calculator</a> — tons and cubic yards of hot mix asphalt for a driveway, by size, thickness and waste.</li>'
    + '<li><a href="/diy/brick-calculator">Brick Calculator</a> — bricks and mortar bags for a wall, by size, wythe and waste.</li>'
    + '<li><a href="/diy/bulk-gravel-calculator">Bulk Gravel Calculator</a> — cubic yards, tons and 50-lb bags of gravel for any project, by size, depth and waste.</li>'
    + '<li><a href="/diy/diy-checklist-generator">DIY Checklist Generator</a> — a printable checklist and shopping list for 8 DIY projects, from your room size, ready to print.</li>'
    + '<li><a href="/diy/diy-project-cost-guides">DIY Project Cost Guides</a> — materials and labour ranges for 7 DIY projects — painting, tiling, flooring, decking, fencing, concrete and retaining walls — with a worked example for each.</li>'
    + '<li><a href="/diy/carpet-calculator">Carpet Calculator</a> — square yards and cost for a room, by size, waste and price per square yard.</li>'
    + '<li><a href="/diy/concrete-block-calculator">Concrete Block Calculator</a> — blocks and mortar for a garden or retaining wall.</li>'
    + '<li><a href="/diy/concrete-mix-calculator">Concrete Mix Calculator</a> — bags of concrete mix for a slab or footing, and cubic yards.</li>'
    + '<li><a href="/diy/deck-stain-calculator">Deck Stain Calculator</a> — gallons of stain for a deck, by coats.</li>'
    + '<li><a href="/diy/driveway-sealer-calculator">Driveway Sealer Calculator</a> — gallons and 5-gallon pails of sealer for a driveway, by size and coats.</li>'
    + '<li><a href="/diy/drywall-calculator">Drywall Calculator</a> — sheets, screws and joint compound for any wall.</li>'
    + '<li><a href="/diy/fence-stain-calculator">Fence Stain Calculator</a> — gallons of stain for a fence, by coats and sides.</li>'
    + '<li><a href="/diy/template-library-by-trade">Free Invoice Template by Trade</a> — which of the 7 free invoice, quote, contract, receipt, scope, proposal and NDA templates each trade needs, grouped by trade.</li>'
    + '<li><a href="/diy/freelance-contract-generator">Freelance Contract Generator</a> — a freelance contract from your details, with payment terms, late fee and termination clauses, ready to print.</li>'
    + '<li><a href="/diy/freelance-mileage-calculator">Freelance Mileage Calculator</a> — the business mileage deduction on your miles, with the 2026 IRS standard mileage rate.</li>'
    + '<li><a href="/diy/freelance-nda-generator">Freelance NDA Generator</a> — a mutual NDA from the two parties, purpose, term and governing law, with 8 clauses, ready to print.</li>'
    + '<li><a href="/diy/freelance-platform-comparison-calculator">Freelance Platform Comparison Calculator</a> — compare Upwork, Fiverr and direct take-home pay on any order, with the fee on each route and the annual gap.</li>'
    + '<li><a href="/diy/freelance-rate-by-profession-calculator">Freelance Rate by Profession Calculator</a> — hourly rate ranges for 8 freelance roles, with day rate and annual equivalent.</li>'
    + '<li><a href="/diy/freelance-platform-fee-calculator">Freelance Platform Fee Calculator</a> — what Upwork and Fiverr take from every order, and what to charge to keep your target.</li>'
    + '<li><a href="/diy/freelance-proposal-generator">Freelance Proposal Generator</a> — a one-page freelance proposal from your client, scope, price and dates, with deposit and validity, ready to print.</li>'
    + '<li><a href="/diy/freelance-quote-generator">Freelance Quote Generator</a> — a one-page freelance quote from your client, project and line items, with total, deposit, validity and exclusions, ready to print.</li>'
    + '<li><a href="/diy/freelance-rate-calculator">Freelance Rate Calculator</a> — turn your W-2 salary into the hourly rate that replaces it.</li>'
    + '<li><a href="/diy/freelance-scope-of-work-generator">Freelance Scope of Work Generator</a> — a scope of work from your deliverables, milestones, out-of-scope items and payment terms, ready to print.</li>'
    + '<li><a href="/diy/freelance-tax-deductions-calculator">Freelance Tax Deductions Calculator</a> — add up Schedule C deductions in 9 categories, with the 50% meals limit and estimated federal tax saved.</li>'
    + '<li><a href="/diy/freelance-timesheet-calculator">Freelance Timesheet Calculator</a> — hours logged, billable vs non-billable, and the amount to invoice at your rate.</li>'
    + '<li><a href="/diy/gutter-calculator">Gutter Calculator</a> — linear feet of gutter, downspout count and corners for a house, by size, pitch and gutter size.</li>'
    + '<li><a href="/diy/home-office-deduction-calculator">Home Office Deduction Calculator</a> — the home office deduction by the simplified and regular methods, with the $5 per square foot simplified rate.</li>'
    + '<li><a href="/diy/hourly-to-salary-converter">Hourly-to-Salary Converter</a> — what an hourly rate is worth as a yearly salary.</li>'
    + '<li><a href="/diy/how-to-chase-a-late-payment">How to Chase a Late Payment</a> — a day-by-day escalation guide for overdue invoices, with tone progression, phone scripts and a final-demand letter.</li>'
    + '<li><a href="/diy/how-to-write-an-invoice">How to Write an Invoice</a> — the 7 fields every invoice needs, payment terms, and the mistakes that delay payment — with a free template.</li>'
    + '<li><a href="/diy/insulation-calculator">Insulation Calculator</a> — depth in inches and bags needed for an attic, by target R-value and insulation type.</li>'
    + '<li><a href="/diy/laminate-flooring-calculator">Laminate Flooring Calculator</a> — boxes, planks and underlayment for any floor.</li>'
    + '<li><a href="/diy/late-fees-district-of-columbia">Late Fees in the District of Columbia</a> — what freelancers can charge on an overdue invoice in the District of Columbia: no flat-fee cap, the 24% cap on interest in a written payment instrument, and 6% if the contract is silent.</li>'
    + '<li><a href="/diy/late-fees-mississippi">Late Fees in Mississippi</a> — what freelancers can charge on an overdue invoice in Mississippi: no cap over $2,000 where the rate is agreed in writing, 10% or the Federal Reserve rate plus 5 points at $2,000 or less, and 8% if the contract is silent.</li>'
    + '<li><a href="/diy/late-fees-montana">Late Fees in Montana</a> — what freelancers can charge on an overdue invoice in Montana: no cap on a service invoice, the 18% figure is retail-goods-only, and 10% if the contract is silent.</li>'
    + '<li><a href="/diy/late-fees-nebraska">Late Fees in Nebraska</a> — what freelancers can charge on an overdue invoice in Nebraska: 16% open-account charges, and 12% if the contract is silent.</li>'
    + '<li><a href="/diy/late-fees-new-jersey">Late Fees in New Jersey</a> — what freelancers can charge on an overdue invoice in New Jersey: no flat-fee cap, the 16% loan-interest ceiling, 6% if the contract is silent, and the 30%/50% criminal-usury figures explained.</li>'
    + '<li><a href="/diy/late-fees-oklahoma">Late Fees in Oklahoma</a> — what freelancers can charge on an overdue invoice in Oklahoma: genuinely no maximum, the 45% figure is a loan rule, and 6% if the contract is silent.</li>'
    + '<li><a href="/diy/late-fees-oregon">Late Fees in Oregon</a> — what freelancers can charge on an overdue invoice in Oregon: no cap on an agreed rate, 9% a year if the contract is silent, and why the 12% figure is a loans-only rule.</li>'
    + '<li><a href="/diy/late-fees-virginia">Late Fees in Virginia</a> — what freelancers can charge on an overdue invoice in Virginia: the 5% one-time charge, 6% open-account interest from day 61, and the 7-day grace rule.</li>'
    + '<li><a href="/diy/late-payment-demand-letter-generator">Late Payment Demand Letter Generator</a> — a demand letter from your invoice details, with the late fee, total owed and a payment deadline, ready to print.</li>'
    + '<li><a href="/diy/lumber-calculator">Lumber Calculator</a> — board feet and cost for lumber, from board size, quantity and price per board foot.</li>'
    + '<li><a href="/diy/paint-calculator">Paint Calculator</a> — gallons for a room, minus doors and windows.</li>'
    + '<li><a href="/diy/paver-base-calculator">Paver Base Calculator</a> — gravel base and bedding sand for pavers, by patio size, base depth and waste.</li>'
    + '<li><a href="/diy/project-quote-calculator">Project Quote Calculator</a> — price a freelance project from hours, rate, expenses and margin.</li>'
    + '<li><a href="/diy/receipt-maker">Receipt Maker</a> — a clean printable receipt from seller, buyer, items and payment method.</li>'
    + '<li><a href="/diy/retainer-rate-calculator">Retainer Rate Calculator</a> — monthly retainer from hourly rate, hours per month and discount.</li>'
    + '<li><a href="/diy/retaining-wall-calculator">Retaining Wall Calculator</a> — blocks, caps and gravel backfill for a segmental-block wall.</li>'
    + '<li><a href="/diy/roofing-shingle-calculator">Roofing Shingle Calculator</a> — squares and bundles of shingles for a roof, by size, pitch and waste.</li>'
    + '<li><a href="/diy/sand-calculator">Sand Calculator</a> — cubic yards, tons and bags of sand for any project, by size, depth and waste.</li>'
    + '<li><a href="/diy/siding-calculator">Siding Calculator</a> — squares of siding for a house, by size, openings and waste.</li>'
    + '<li><a href="/diy/solo-401k-contribution-calculator">Solo 401(k) Contribution Calculator</a> — the maximum solo 401(k) contribution from your self-employed income, employee deferral plus employer share.</li>'
    + '<li><a href="/diy/stair-calculator">Stair Calculator</a> — risers, treads, total run and stringer length for a staircase.</li>'
    + '<li><a href="/diy/tax-set-aside-calculator">Freelancer Tax Set-Aside Calculator</a> — what percentage of every payment to set aside for tax, with 2027 rates.</li>'
    + '<li><a href="/diy/tile-calculator">Tile Calculator</a> — tiles, boxes and thinset bags for any floor.</li>'
    + '<li><a href="/diy/vinyl-plank-flooring-calculator">Vinyl Plank Flooring Calculator</a> — boxes, planks and underlayment rolls for any floor, with waste included.</li>'
    + '<li><a href="/diy/wallpaper-calculator">Wallpaper Calculator</a> — rolls of wallpaper for a room, by size, doors, windows, roll size and pattern repeat.</li>'
    + '</ul></section>'
    + '<section><h2>How do I use a DIY material calculator?</h2><p>Pick the project, enter your measurements, and the calculator gives you the bill of materials: how many bags, boards, posts or pavers, how much it roughly costs, and a shopping list you can copy. The worked example under each tool shows the same maths on a common size, and the coverage table covers the five sizes people ask about most.</p></section>'
    + '<p>More free tools on this site: <a href="/us-late-fee-calculator">US late fee calculator</a> · <a href="/late-fee-calculator">late fee calculator</a> · <a href="/reminder-email-generator">reminder email generator</a> · <a href="/invoice-template">invoice template</a> · <a href="/invoice-reminder-email-template">invoice reminder email template</a> · <a href="/templates">business templates</a> · <a href="/diy/freelance-contract-generator">freelance contract generator</a> · <a href="/diy/receipt-maker">receipt maker</a> · <a href="/diy/late-payment-demand-letter-generator">late payment demand letter generator</a> · <a href="/diy/freelance-nda-generator">freelance NDA generator</a> · <a href="/diy/freelance-proposal-generator">freelance proposal generator</a> · <a href="/diy/freelance-scope-of-work-generator">freelance scope of work generator</a>.</p>';
  return layout('DIY material calculators — how much do I need?', body, '/diy', {
    description: 'Free DIY material calculators: fence, concrete, mulch, gravel, paint, tile, drywall, laminate, deck stain and more — plus free freelancer tools. How much to buy, with a shopping list — no sign-up.',
    jsonld: JSON.stringify(Object.assign({ '@context': 'https://schema.org' }, itemListJsonld('DIY material calculators', DIY_PATHS.filter((p) => p !== '/diy')))),
    breadcrumbs: [['DIY calculators', '/diy']],
  });
}
