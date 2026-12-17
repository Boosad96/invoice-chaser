import {additions} from './expansion/index.js';
// Stable public paths, independent of the category used for navigation.
// The static reminder library counts once. Guides and embeds never count.
export const categories = [
  {
    path: '/tools/invoices-reminders', name: 'Invoices & reminders', icon: 'invoice',
    intro: 'Create an invoice, record a payment or follow up when a bill is overdue.',
    paths: [
      '/invoice-template',
      '/reminder-email-generator',
      '/invoice-reminder-email-template',
      '/late-fee-calculator',
      '/us-late-fee-calculator',
      '/diy/receipt-maker',
      '/diy/late-payment-demand-letter-generator',
      '/templates',
    ],
  },
  {
    path: '/tools/rates-earnings', name: 'Rates & earnings', icon: 'rates',
    intro: 'Set a billable rate, compare platform fees and see what you take home.',
    paths: [
      '/diy/freelance-rate-calculator',
      '/diy/freelance-rate-by-profession-calculator',
      '/diy/hourly-to-salary-converter',
      '/diy/retainer-rate-calculator',
      '/diy/freelance-timesheet-calculator',
      '/diy/freelance-platform-comparison-calculator',
      '/diy/freelance-platform-fee-calculator',
      '/diy/1099-vs-w2-calculator',
    ],
  },
  {
    path: '/tools/quotes-contracts', name: 'Quotes & contracts', icon: 'quote',
    intro: 'Price a project, write a proposal and put the scope of work in writing.',
    paths: [
      '/diy/project-quote-calculator',
      '/diy/freelance-quote-generator',
      '/diy/freelance-proposal-generator',
      '/diy/freelance-contract-generator',
      '/diy/freelance-nda-generator',
      '/diy/freelance-scope-of-work-generator',
    ],
  },
  {
    path: '/tools/cash-flow-expenses', name: 'Cash flow & expenses', icon: 'cash',
    intro: 'Map out the next 13 weeks, budget irregular income and track business expenses.',
    paths: [
      '/small-business-cash-flow-forecast-template',
      '/irregular-income-budget-template-excel',
      '/business-expense-tracker-excel',
    ],
  },
  {
    path: '/tools/taxes-retirement', name: 'Taxes & retirement', icon: 'tax',
    intro: 'Estimate US tax payments, deductions and retirement contributions. Check your local rules and the tax year before filing.',
    paths: [
      '/diy/tax-set-aside-calculator',
      '/diy/1099-quarterly-tax-calculator',
      '/diy/home-office-deduction-calculator',
      '/diy/freelance-mileage-calculator',
      '/diy/freelance-tax-deductions-calculator',
      '/diy/solo-401k-contribution-calculator',
    ],
  },
  {
    path: '/tools/building-materials', name: 'Building materials', icon: 'building',
    intro: 'Estimate quantities for a build, from foundation materials to roofing and gutters.',
    paths: [
      '/diy/concrete-slab-calculator',
      '/diy/concrete-block-calculator',
      '/diy/concrete-mix-calculator',
      '/diy/brick-calculator',
      '/diy/lumber-calculator',
      '/diy/stair-calculator',
      '/diy/roofing-shingle-calculator',
      '/diy/siding-calculator',
      '/diy/insulation-calculator',
      '/diy/gutter-calculator',
      '/diy/diy-checklist-generator',
    ],
  },
  {
    path: '/tools/floors-finishes', name: 'Floors & finishes', icon: 'finish',
    intro: 'Measure a room and estimate paint, wallpaper, tile or flooring, including waste.',
    paths: [
      '/diy/paint-calculator',
      '/diy/tile-calculator',
      '/diy/drywall-calculator',
      '/diy/laminate-flooring-calculator',
      '/diy/vinyl-plank-flooring-calculator',
      '/diy/carpet-calculator',
      '/diy/wallpaper-calculator',
      '/diy/deck-stain-calculator',
      '/diy/fence-stain-calculator',
    ],
  },
  {
    path: '/tools/outdoor-projects', name: 'Outdoor projects', icon: 'outdoor',
    intro: 'Plan a driveway, deck, fence or garden bed and estimate the materials to order.',
    paths: [
      '/diy/fence-calculator',
      '/diy/gravel-driveway-calculator',
      '/diy/topsoil-calculator-raised-beds',
      '/diy/deck-board-calculator',
      '/diy/paver-calculator',
      '/diy/driveway-sealer-calculator',
      '/diy/asphalt-calculator',
      '/diy/retaining-wall-calculator',
      '/diy/bulk-gravel-calculator',
      '/diy/sand-calculator',
      '/diy/paver-base-calculator',
    ],
  },
]

for (const tool of additions) categories[tool.group].paths.push(tool.path);
export const toolPaths = categories.flatMap(category => category.paths);
export const categoryFor = new Map(categories.flatMap(category =>
  category.paths.map(path => [path, category])
));
