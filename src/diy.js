// DIY calculators section — registry + index page.
// Adding a post = write src/diy/<slug>.js (def + page fn, following the
// fence-calculator pattern) and add ONE line to DIY_ROUTES below. No other
// file needs a route edit: index.js dispatches /diy/* through DIY_ROUTES
// and builds the sitemap from DIY_PATHS.

import { legacyDirectory } from './directory.js';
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
  return legacyDirectory(Object.keys(DIY_ROUTES));
}
