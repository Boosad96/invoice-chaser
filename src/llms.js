import { categories, toolPaths, categoryFor } from './catalogue.js';

// Shared display names and short descriptions for tools, guides and AI summaries.
import {additions} from './expansion/index.js';
export const LLMS_ENTRIES = {
  ...Object.fromEntries(additions.map(t=>[t.path,{title:t.title,short:t.short,long:t.short+' '+t.formula}])),
  "/": {
    "title": "Home",
    "short": "Free tools and templates for freelancers and trades, including invoices, late fees and material estimates.",
    "long": "Free tools and templates for freelancers and trades, including invoices, late fees and material estimates."
  },
  "/how-it-works": {
    "title": "How it works",
    "short": "Track invoices and prepare email reminders for days 7, 14 and 30. Automatic sending is paused.",
    "long": "Track invoices and prepare email reminders for days 7, 14 and 30. Automatic sending is paused."
  },
  "/pricing": {
    "title": "Pricing",
    "short": "Free for 3 active invoices. Starter covers 25 for 19 USDT and Pro covers 100 for 49 USDT per 30 days. New paid checkout is paused.",
    "long": "Free for 3 active invoices. Starter covers 25 for 19 USDT and Pro covers 100 for 49 USDT per 30 days. New paid checkout is paused."
  },
  "/templates": {
    "title": "Sample reminder templates",
    "short": "Free invoice reminder email templates: a polite day 7 nudge, a firmer day 14 follow-up, and a day 30 final notice, with placeholders for client and amount.",
    "long": "The three default templates (day 7, day 14, day 30) with guidance on when to send each, subject lines, adapting them for different clients, and what to do if the client replies."
  },
  "/reminder-email-generator": {
    "title": "Reminder email generator",
    "short": "Generate a day 7, 14 or 30 invoice reminder email.",
    "long": "Fill in the invoice and generate a day 7, 14 or 30 reminder email, or a formal letter version."
  },
  "/invoice-template": {
    "title": "Invoice template",
    "short": "Build a professional invoice in the browser.",
    "long": "Build a professional invoice in the browser."
  },
  "/late-fee-calculator": {
    "title": "Late fee calculator",
    "short": "Work out the late fee on an overdue invoice.",
    "long": "Work out the late fee on an overdue invoice."
  },
  "/us-late-fee-calculator": {
    "title": "US late fee calculator",
    "short": "Work out the late fee, check your state's cap, copy a late-fee clause and generate the reminder email.",
    "long": "Work out the late fee on an overdue US invoice, check the state's cap and statutory rate, copy a late-fee clause and generate the reminder email. 1% to 2% per month is the normal range, with 1.5% a month the most common term. A late fee can usually only be charged if it was in the agreed payment terms before the work started. Interest is simple, never compounded, and is calculated on the original invoice amount."
  },
  "/invoice-reminder-email-template": {
    "title": "Invoice reminder email templates",
    "short": "9 free reminder templates plus a formal letter sample.",
    "long": "9 free templates — before the due date, day 7 polite, day 14 firmer, day 30 final, with a late fee, partial payment, disputed invoice, retainer, and a short text/WhatsApp version — plus a formal late payment reminder letter sample."
  },
  "/small-business-cash-flow-forecast-template": {
    "title": "Small business cash flow forecast",
    "short": "Free 13-week cash flow planner with CSV download.",
    "long": "Free 13-week planner. Enter starting cash, invoices owed with due dates, weekly bills and one-off bills; it flags the week the balance goes negative. Downloadable as CSV. It assumes every invoice is paid on its due date, so treat it as the best case."
  },
  "/irregular-income-budget-template-excel": {
    "title": "Irregular income budget template",
    "short": "Budget from your lowest month, tax first, 50/30/20 split, spreadsheet download.",
    "long": "Budget from the lowest of the last six months, set tax aside first (25% is the usual US freelancer rule of thumb: 15.3% self-employment tax plus income tax), split the rest 50/30/20 between needs, wants and savings. Downloadable as a spreadsheet."
  },
  "/business-expense-tracker-excel": {
    "title": "Business expense tracker",
    "short": "Log expenses mapped to IRS Schedule C lines, spreadsheet download.",
    "long": "Log expenses with date, description, category and amount; each one is mapped to its IRS Schedule C line, with business meals counted at 50% automatically. Totals by category and by month, downloadable as a spreadsheet."
  },
  "/blog": {
    "title": "Guides",
    "short": "Guides for freelancers on getting paid: reminder emails, clients who do not pay, templates, and charging late fees.",
    "long": "Guides for freelancers on getting paid: reminder emails, clients who do not pay, templates, and charging late fees."
  },
  "/blog/payment-reminder-email": {
    "title": "How to write a payment reminder email",
    "short": "A payment reminder email works when it is polite, specific, and makes paying easy. Here are the five parts every reminder needs, plus a full example.",
    "long": "A payment reminder email works when it is polite, specific, and makes paying easy. Here are the five parts every reminder needs, plus a full example."
  },
  "/blog/client-not-paying": {
    "title": "What to do when a client is not paying",
    "short": "When a client does not pay: check the boring stuff, remind politely, call, set a firm deadline, pause work, and prevent it next time.",
    "long": "When a client does not pay: check the boring stuff, remind politely, call, set a firm deadline, pause work, and prevent it next time."
  },
  "/blog/invoice-reminder-templates": {
    "title": "Invoice reminder templates guide",
    "short": "Three ready-to-use invoice reminder email templates: a polite day 7 nudge, a firmer day 14 follow-up, and a day 30 final notice, with placeholders explained.",
    "long": "Three ready-to-use invoice reminder email templates: a polite day 7 nudge, a firmer day 14 follow-up, and a day 30 final notice, with placeholders explained."
  },
  "/blog/late-fee": {
    "title": "Late fees explained",
    "short": "How to charge a late fee on an unpaid invoice: standard rates, what your terms must say, how to calculate it, and what to do if the client refuses.",
    "long": "How to charge a late fee on an unpaid invoice: standard rates, what your terms must say, how to calculate it, and what to do if the client refuses."
  },
  "/faq": {
    "title": "FAQ",
    "short": "Common questions about the free tools, CSV import, payments and invoice reminders.",
    "long": "Common questions about the free tools, CSV import, payments and invoice reminders."
  },
  "/about": {
    "title": "About",
    "short": "Meet the solo builder behind PayChaser and learn how the tools fit together.",
    "long": "Meet the solo builder behind PayChaser and learn how the tools fit together."
  },
  "/contact": {
    "title": "Contact",
    "short": "Ask for help with a tool, an account or an existing payment.",
    "long": "Ask for help with a tool, an account or an existing payment."
  },
  "/privacy": {
    "title": "Privacy",
    "short": "How PayChaser handles browser inputs, account data, support messages and optional page views.",
    "long": "How PayChaser handles browser inputs, account data, support messages and optional page views."
  },
  "/diy": {
    "title": "DIY material calculators",
    "short": "Free DIY material calculators: fence, concrete, gravel, paint, tile, drywall, laminate, deck stain and more — plus free freelancer tools. How much to buy, with a shopping list — no sign-up.",
    "long": "All DIY calculators in one place."
  },
  "/diy/fence-calculator": {
    "title": "Fence calculator",
    "short": "How many posts, pickets, rails and bags of concrete for your fence.",
    "long": "How many posts, pickets, rails and bags of concrete for your fence."
  },
  "/diy/concrete-slab-calculator": {
    "title": "Concrete slab calculator",
    "short": "How many 80 lb and 60 lb bags (and cubic yards) for a slab.",
    "long": "How many 80 lb and 60 lb bags (and cubic yards) for a slab."
  },
  "/diy/gravel-driveway-calculator": {
    "title": "Gravel driveway calculator",
    "short": "How many tons of gravel for your driveway, and what it costs.",
    "long": "How many tons of gravel for your driveway, and what it costs."
  },
  "/diy/topsoil-calculator-raised-beds": {
    "title": "Topsoil calculator for raised beds",
    "short": "How many cubic yards and bags of topsoil a raised bed needs, by bed size and depth, with the bulk-vs-bags cost and a shopping list.",
    "long": "Work out how many cubic yards, 0.75 cu ft bags and 1 cu ft bags of topsoil a raised bed needs from length, width and depth, with a 10% settling allowance, soil weight and the bulk-vs-bags cost, plus a worked example and a shopping list."
  },
  "/diy/tax-set-aside-calculator": {
    "title": "Freelancer tax set-aside calculator",
    "short": "What percentage of every payment to set aside for tax, with 2027 rates and the QBI deduction.",
    "long": "What percentage of every payment to set aside for tax, with 2027 rates and the QBI deduction."
  },
  "/diy/freelance-rate-calculator": {
    "title": "Freelance rate calculator",
    "short": "Turn your W-2 salary into an hourly rate with benefits, self-employment tax and billable hours.",
    "long": "Turn your W-2 salary into an hourly rate with benefits, self-employment tax and billable hours, plus day rate and monthly goal."
  },
  "/diy/paint-calculator": {
    "title": "Paint calculator",
    "short": "How many gallons of paint a room needs from its size, doors, windows and coats, plus the cost.",
    "long": "Find how many gallons of paint a room needs from its size, doors, windows and coats — plus the cost before you buy."
  },
  "/diy/tile-calculator": {
    "title": "Tile calculator",
    "short": "How many tiles and boxes your floor needs, plus thinset bags.",
    "long": "Work out how many tiles and boxes your floor needs, plus thinset bags, with waste by layout and a coverage table."
  },
  "/diy/freelance-platform-fee-calculator": {
    "title": "Freelance platform fee calculator",
    "short": "Compare Upwork vs Fiverr take-home pay and price your work to keep your target.",
    "long": "Compare Upwork vs Fiverr take-home pay on any order, see the fee gap, and price your work to keep your target."
  },
  "/diy/project-quote-calculator": {
    "title": "Project quote calculator",
    "short": "Price a freelance project from hours, rate, expenses and margin.",
    "long": "Price a freelance project from hours, rate, expenses and margin."
  },
  "/diy/drywall-calculator": {
    "title": "Drywall calculator",
    "short": "Sheets, screws and joint compound for any wall.",
    "long": "Sheets, screws and joint compound for any wall."
  },
  "/diy/laminate-flooring-calculator": {
    "title": "Laminate flooring calculator",
    "short": "Boxes, planks and underlayment for any floor, with waste included.",
    "long": "Boxes, planks and underlayment for any floor, with waste included."
  },
  "/diy/concrete-block-calculator": {
    "title": "Concrete block calculator",
    "short": "How many blocks, mortar bags and cap blocks for a garden or retaining wall.",
    "long": "How many blocks, mortar bags and cap blocks for a garden or retaining wall."
  },
  "/diy/deck-stain-calculator": {
    "title": "Deck stain calculator",
    "short": "How many gallons of stain a deck needs, by coats.",
    "long": "How many gallons of stain a deck needs, by coats."
  },
  "/diy/deck-board-calculator": {
    "title": "Deck board calculator",
    "short": "Deck board calculator: work out boards, joists and screws for any deck, with a shopping list and a worked example for a 12×16 deck.",
    "long": "Deck board calculator: work out boards, joists and screws for any deck, with a shopping list and a worked example for a 12×16 deck."
  },
  "/diy/paver-calculator": {
    "title": "Paver calculator",
    "short": "Paver calculator: work out how many pavers, bedding sand and joint sand bags any patio needs, with a shopping list and a worked example for a 12×16 patio.",
    "long": "Paver calculator: work out how many pavers, bedding sand and joint sand bags any patio needs, with a shopping list and a worked example for a 12×16 patio."
  },
  "/diy/hourly-to-salary-converter": {
    "title": "Hourly-to-salary converter",
    "short": "What an hourly rate is worth as a yearly salary, with billable hours and utilization.",
    "long": "What an hourly rate is worth as a yearly salary, with billable hours and utilization."
  },
  "/diy/fence-stain-calculator": {
    "title": "Fence stain calculator",
    "short": "How many gallons of stain a fence needs, by coats and sides.",
    "long": "How many gallons of stain a fence needs, by coats and sides."
  },
  "/diy/concrete-mix-calculator": {
    "title": "Concrete mix calculator",
    "short": "How many bags of concrete mix a slab or footing needs, and cubic yards.",
    "long": "How many bags of concrete mix a slab or footing needs, and cubic yards."
  },
  "/diy/retainer-rate-calculator": {
    "title": "Retainer rate calculator",
    "short": "Monthly retainer from hourly rate, hours per month and discount.",
    "long": "Monthly retainer from hourly rate, hours per month and discount."
  },
  "/diy/roofing-shingle-calculator": {
    "title": "Roofing shingle calculator",
    "short": "How many squares and bundles of shingles a roof needs, by size, pitch and waste.",
    "long": "How many squares and bundles of shingles a roof needs, by size, pitch and waste."
  },
  "/diy/siding-calculator": {
    "title": "Siding calculator",
    "short": "How many squares of siding a house needs, by size, openings and waste.",
    "long": "How many squares of siding a house needs, by size, openings and waste."
  },
  "/diy/driveway-sealer-calculator": {
    "title": "Driveway sealer calculator",
    "short": "How many gallons and 5-gallon pails of sealer a driveway needs, by size and coats.",
    "long": "How many gallons and 5-gallon pails of sealer a driveway needs, by size and coats."
  },
  "/diy/insulation-calculator": {
    "title": "Insulation calculator",
    "short": "How deep the insulation should be and how many bags an attic needs, by target R-value and type.",
    "long": "How deep the insulation should be and how many bags an attic needs, by target R-value and type."
  },
  "/diy/1099-vs-w2-calculator": {
    "title": "1099 vs W-2 calculator",
    "short": "Compare 1099 take-home pay with a W-2 salary, benefits and self-employment tax.",
    "long": "Compare 1099 take-home pay with a W-2 salary, benefits and self-employment tax."
  },
  "/diy/lumber-calculator": {
    "title": "Lumber calculator",
    "short": "Board feet and cost for lumber, from board size, quantity and price per board foot.",
    "long": "Board feet and cost for lumber, from board size, quantity and price per board foot."
  },
  "/diy/1099-quarterly-tax-calculator": {
    "title": "1099 quarterly tax calculator",
    "short": "Work out 2027 quarterly estimated tax on 1099 income, split into four payments.",
    "long": "Work out 2027 quarterly estimated tax on 1099 income, split into four payments."
  },
  "/diy/brick-calculator": {
    "title": "Brick calculator",
    "short": "How many bricks and mortar bags a wall needs, by size, wythe and waste.",
    "long": "How many bricks and mortar bags a wall needs, by size, wythe and waste."
  },
  "/diy/stair-calculator": {
    "title": "Stair calculator",
    "short": "Risers, treads, total run and stringer length for a staircase, within IRC limits.",
    "long": "Risers, treads, total run and stringer length for a staircase, within IRC limits."
  },
  "/diy/freelance-contract-generator": {
    "title": "Freelance contract generator",
    "short": "A freelance contract from your details — payment terms, late fee, termination, IP and liability clauses, ready to print.",
    "long": "Fill in freelancer, client, project, rate and payment terms and get a freelance contract with scope, payment, late fee, termination, revisions, IP, confidentiality and liability clauses. Template only, not legal advice."
  },
  "/diy/receipt-maker": {
    "title": "Receipt maker",
    "short": "A clean printable receipt from seller, buyer, items and payment method.",
    "long": "Fill in seller, buyer, items and payment method and get a clean printable receipt with line items, subtotal and total paid."
  },
  "/diy/late-payment-demand-letter-generator": {
    "title": "Late payment demand letter generator",
    "short": "A demand letter from your invoice details — amount, late fee, total owed and payment deadline, ready to print.",
    "long": "Fill in creditor, debtor, invoice number, amount, due date, late fee and payment deadline and get a plain-text demand letter with the late fee and total owed worked out. Template only, not legal advice."
  },
  "/diy/freelance-nda-generator": {
    "title": "Freelance NDA generator",
    "short": "A mutual NDA from the two parties, purpose, term and governing law — 8 clauses, ready to print.",
    "long": "Fill in the two parties, the purpose, the term and the governing law and get a plain-text mutual NDA with 8 clauses — parties, purpose, confidential information, obligations, exclusions, term, return of materials and governing law. Template only, not legal advice."
  },
  "/diy/asphalt-calculator": {
    "title": "Asphalt calculator",
    "short": "How many tons and cubic yards of hot mix asphalt a driveway needs, from size, thickness and waste, and what it costs.",
    "long": "Work out how many tons and cubic yards of hot mix asphalt a driveway needs from length, width, compacted thickness and waste allowance, at 145 lb per cubic foot, with the material cost from the price per ton, plus a worked example and a coverage table."
  },
  "/diy/wallpaper-calculator": {
    "title": "Wallpaper calculator",
    "short": "How many rolls of wallpaper a room needs, from room size, doors, windows, roll size and pattern repeat, plus the cost.",
    "long": "Work out how many rolls of wallpaper a room needs from room size, wall height, doors and windows, roll width and length and pattern repeat, with strips per roll and the cost, plus a coverage table."
  },
  "/diy/freelance-proposal-generator": {
    "title": "Freelance proposal generator",
    "short": "A one-page freelance proposal from your client, scope, price and dates — total price, deposit, validity date and sign-off, ready to print.",
    "long": "Fill in freelancer, client, project, scope, itemised services and price, currency, deposit, delivery date, validity date, payment terms and exclusions and get a plain-text one-page freelance proposal with total price, deposit and balance, timeline, terms and sign-off lines. Template only, not legal advice."
  },
  "/diy/vinyl-plank-flooring-calculator": {
    "title": "Vinyl plank flooring calculator",
    "short": "How many boxes, planks and underlayment rolls a floor needs, and what it costs, from room size and box coverage.",
    "long": "Work out how many boxes, planks and underlayment rolls a vinyl plank floor needs from room size, plank size, box coverage and waste allowance, with the cost, plus a worked example and a coverage table."
  },
  "/diy/gutter-calculator": {
    "title": "Gutter calculator",
    "short": "How many linear feet of gutter, downspouts and corners a house needs, from length, width, roof pitch and gutter size, plus the cost.",
    "long": "Work out how many linear feet of gutter, how many downspouts and corners a house needs from length, width, roof pitch and gutter size, with the material cost, plus a worked example and a coverage table."
  },
  "/diy/freelance-scope-of-work-generator": {
    "title": "Freelance scope of work generator",
    "short": "A scope of work from your deliverables, milestones, out-of-scope items and payment terms — total price, deposit and sign-off, ready to print.",
    "long": "Fill in freelancer, client, project, deliverables, milestones, out-of-scope items, acceptance criteria, revisions, fee, currency, deposit and payment terms and get a plain-text scope of work with total fee, deposit and balance, milestones, out-of-scope items and sign-off lines. Template only, not legal advice."
  },
  "/diy/carpet-calculator": {
    "title": "Carpet calculator",
    "short": "How many square yards of carpet a room needs, by size, waste and price per square yard, plus the cost.",
    "long": "Work out how many square yards of carpet a room needs from length, width, waste allowance and price per square yard, with the material cost, plus a worked example and a coverage table."
  },
  "/diy/retaining-wall-calculator": {
    "title": "Retaining wall calculator",
    "short": "How many blocks, caps and gravel a segmental-block retaining wall needs, by length, height and waste.",
    "long": "Work out how many blocks, cap blocks and gravel backfill a segmental-block retaining wall needs from length, height and waste allowance, with the material cost, plus a worked example and a coverage table."
  },
  "/diy/freelance-timesheet-calculator": {
    "title": "Freelance timesheet calculator",
    "short": "Hours logged, billable vs non-billable, and the amount to invoice at your hourly rate, with utilisation.",
    "long": "Log billable and non-billable hours at your hourly rate and get the amount to invoice, billable utilisation and effective hourly rate, plus a worked example and a coverage table."
  },
  "/diy/bulk-gravel-calculator": {
    "title": "Bulk gravel calculator",
    "short": "How many cubic yards, tons and 50-lb bags of gravel a project needs, by size, depth and waste.",
    "long": "Work out how many cubic yards, tons and 50-lb bags of gravel a project needs from length, width, depth and waste allowance, with the material cost, plus a worked example and a coverage table."
  },
  "/diy/sand-calculator": {
    "title": "Sand calculator",
    "short": "How many cubic yards, tons and bags of sand a project needs, by size, depth and waste.",
    "long": "Work out how many cubic yards, tons and bags of sand a project needs from length, width, depth and waste allowance, with the material cost, plus a worked example and a coverage table."
  },
  "/diy/paver-base-calculator": {
    "title": "Paver base calculator",
    "short": "How much gravel base and bedding sand pavers need, by patio size, base depth and waste.",
    "long": "Work out how much gravel base and bedding sand pavers need from patio size, base depth, sand depth and waste allowance, with the material cost, plus a worked example and a coverage table."
  },
  "/diy/home-office-deduction-calculator": {
    "title": "Home office deduction calculator",
    "short": "Work out the home office deduction by the simplified and regular methods, with the $5 per square foot simplified rate.",
    "long": "Work out the home office deduction by the simplified method ($5 per square foot, up to 300 sq ft) and the regular method (percentage of home expenses by office share), plus a worked example and a coverage table."
  },
  "/diy/freelance-mileage-calculator": {
    "title": "Freelance mileage calculator",
    "short": "Work out the business mileage deduction on your miles, with the 2026 IRS standard mileage rate.",
    "long": "Work out the business mileage deduction from business miles driven, with the 2026 IRS standard mileage rate (72.5 cents per mile January–June, 76 cents July–December), plus a worked example and a coverage table."
  },
  "/diy/solo-401k-contribution-calculator": {
    "title": "Solo 401(k) contribution calculator",
    "short": "Work out the maximum solo 401(k) contribution from self-employed income — employee deferral plus employer share.",
    "long": "Work out the maximum solo 401(k) contribution from self-employed income — employee elective deferral plus the employer profit-sharing share — with the 2026 limits and catch-up for age 50+, plus a worked example and a coverage table."
  },
  "/diy/freelance-quote-generator": {
    "title": "Freelance quote generator",
    "short": "A one-page freelance quote from your client, project and line items — total price, deposit, validity date and exclusions, ready to print.",
    "long": "Fill in freelancer, client, project, itemised line items, currency, deposit percentage and validity date and get a plain-text one-page freelance quote with subtotal, total, deposit and balance, validity date, exclusions and sign-off lines. Template only, not legal advice."
  },
  "/diy/freelance-tax-deductions-calculator": {
    "title": "Freelance tax deductions calculator",
    "short": "Add up Schedule C deductions in 9 categories, with the 50% meals limit, and estimate the federal tax saved at your marginal rate.",
    "long": "Add up Schedule C deductions in nine categories — advertising, software, home office, supplies, education, travel, meals at the 50 percent limit, health insurance and phone and internet — and estimate the federal income tax saved at your marginal rate, plus a worked example and a coverage table."
  },
  "/diy/freelance-platform-comparison-calculator": {
    "title": "Freelance platform comparison calculator",
    "short": "Compare Upwork, Fiverr and direct take-home pay on any order, see the fee on each route, and work out the annual gap over a year of billing.",
    "long": "Compare Upwork, Fiverr and direct take-home pay on any order value, see the fee on each route including direct by card, and annualise the result over a year of billing, plus a worked example and a coverage table."
  },
  "/diy/diy-checklist-generator": {
    "title": "DIY checklist generator",
    "short": "A printable checklist and shopping list for 8 DIY projects — prep, materials, steps and cleanup, ready to print.",
    "long": "Pick a project — paint, tile, laminate, vinyl plank, wallpaper, concrete slab, retaining wall or deck — and get a printable checklist with tick boxes plus a shopping list with quantities, ready to print."
  },
  "/diy/freelance-rate-by-profession-calculator": {
    "title": "Freelance rate by profession calculator",
    "short": "Hourly rate ranges for 8 freelance roles, with day rate and annual equivalent at your billable hours.",
    "long": "Hourly rate ranges (low, typical, high) for 8 freelance roles — designer, developer, writer, video editor, social media manager, virtual assistant, translator and photographer — with day rate and annual equivalent, plus a worked example and a coverage table."
  },
  "/diy/how-to-chase-a-late-payment": {
    "title": "How to chase a late payment",
    "short": "A day-by-day escalation guide for overdue invoices — reminder cadence, tone progression, phone scripts and a final-demand letter.",
    "long": "A day-by-day escalation guide for overdue invoices — pre-due, due day, 7, 14, 30 and 60 days — with tone progression, phone scripts and a final-demand letter, plus links to the reminder and demand-letter generators."
  },
  "/diy/template-library-by-trade": {
    "title": "Free invoice template by trade",
    "short": "Which free invoice template your trade needs — invoice, quote, contract, receipt, scope of work, proposal and NDA generators, grouped by trade.",
    "long": "Find the free invoice template your trade needs — invoice, quote, contract, receipt, scope of work, proposal and NDA generators, grouped by trade — 7 free templates for 6 trades, fill in the matching generator and print the result or save it as a PDF."
  },
  "/diy/diy-project-cost-guides": {
    "title": "DIY project cost guides",
    "short": "Materials and labour ranges for 7 DIY projects — painting, tiling, flooring, decking, fencing, concrete and retaining walls — with a worked example for each.",
    "long": "DIY project costs in 2026 — materials and labour ranges for painting, tiling, flooring, decking, fencing, concrete and retaining walls, with a worked example for each project, plus links to the matching free calculators."
  },
  "/diy/how-to-write-an-invoice": {
    "title": "How to write an invoice",
    "short": "The 7 fields every invoice needs, payment terms, and the mistakes that delay payment — with a free template.",
    "long": "Learn how to write an invoice that gets paid — the 7 fields every invoice needs, invoice numbering and dating, payment terms, line-item descriptions and the mistakes that delay payment — with a free invoice template."
  },
  "/diy/late-fees-virginia": {
    "title": "Late fees in Virginia",
    "short": "What freelancers can charge on an overdue invoice in Virginia — the 5% one-time late charge, 6% open-account interest from day 61, and the 7-day grace rule.",
    "long": "Late fees in Virginia for freelancers — no general annual cap; a one-time late charge of up to 5% of the overdue installment if the contract states it (7-day grace), plus 6% a year open-account interest from day 61 where no credit agreement exists; the 12% figure caps loans only."
  },
  "/diy/late-fees-new-jersey": {
    "title": "Late fees in New Jersey",
    "short": "What freelancers can charge on an overdue invoice in New Jersey — no flat-fee cap, the 16% loan-interest ceiling, 6% if the contract is silent, and the 30%/50% criminal-usury figures explained.",
    "long": "Late fees in New Jersey for freelancers — no statutory cap on a flat late fee on a business invoice; the 16% civil-usury ceiling governs loan interest (6% if unwritten), the 30%/50% figures are criminal-usury thresholds, and post-judgment court interest runs 4.5%/6.5% in 2026."
  },
  "/diy/late-fees-oregon": {
    "title": "Late fees in Oregon",
    "short": "What freelancers can charge on an overdue invoice in Oregon — no cap on an agreed rate, 9% a year if the contract is silent, and why the 12% figure is a loans-only rule.",
    "long": "Late fees in Oregon for freelancers — no cap on a late fee or agreed interest rate on a business invoice; 9% a year if the contract names no rate; the 12% figure caps interest only on loans of $50,000 or less."
  },
  "/diy/late-fees-district-of-columbia": {
    "title": "Late fees in the District of Columbia",
    "short": "What freelancers can charge on an overdue invoice in the District of Columbia — no flat-fee cap, the 24% cap on interest in a written payment instrument, and 6% if the contract is silent.",
    "long": "Late fees in the District of Columbia for freelancers — no statutory cap on a flat late fee on a business invoice; interest is capped at 24% a year on a written payment instrument, and 6% a year if the contract names no rate."
  },
  "/diy/late-fees-mississippi": {
    "title": "Late fees in Mississippi",
    "short": "What freelancers can charge on an overdue invoice in Mississippi — no cap over $2,000 where the rate is agreed in writing, 10% or the Federal Reserve rate plus 5 points at $2,000 or less, and 8% if the contract is silent.",
    "long": "Late fees in Mississippi for freelancers — no cap on a late fee over $2,000 where the rate is agreed in writing; 10% a year or the Federal Reserve rate plus 5 points at $2,000 or less, and 8% a year if the contract names no rate."
  },
  "/diy/late-fees-montana": {
    "title": "Late fees in Montana",
    "short": "What freelancers can charge on an overdue invoice in Montana — no cap on a service invoice, the 18% figure is retail-goods-only, and 10% if the contract is silent.",
    "long": "Late fees in Montana for freelancers — no cap on a late fee or agreed interest rate on a service invoice; 10% a year if the contract names no rate; the 18% figure caps interest only on retail-goods sales."
  },
  "/diy/late-fees-nebraska": {
    "title": "Late fees in Nebraska",
    "short": "What freelancers can charge on an overdue invoice in Nebraska — 16% open-account charges, and 12% if the contract is silent.",
    "long": "Late fees in Nebraska for freelancers — up to 16% a year on open-account charges unpaid 30 days after the statement, and 12% a year if the contract names no rate."
  },
  "/diy/late-fees-oklahoma": {
    "title": "Late fees in Oklahoma",
    "short": "What freelancers can charge on an overdue invoice in Oklahoma — genuinely no maximum, the 45% figure is a loan rule, and 6% if the contract is silent.",
    "long": "Late fees in Oklahoma for freelancers — genuinely no maximum on a late fee or agreed interest rate on a business invoice; 6% a year if the contract names no rate; the 45% figure caps loan interest only."
  },
  "/terms": {
    "title": "Terms of use",
    "short": "Terms for using estimates, document templates and Invoice Chaser.",
    "long": "Terms for using estimates, document templates and Invoice Chaser."
  }
};

const publicPages = ['/', '/about', '/privacy', '/terms', '/contact', '/how-it-works', '/pricing', '/faq', '/blog', '/diy'];
const articles = ['/blog/payment-reminder-email','/blog/client-not-paying','/blog/invoice-reminder-templates','/blog/late-fee'];

function summary(diyPaths, length) {
  const entry = path => {
    const page = LLMS_ENTRIES[path];
    return `- [${page.title}](https://paychaserhq.com${path}) — ${page[length]}`;
  };
  const guides = [...articles,...diyPaths.filter(p=>p!=='/diy' && !categoryFor.has(p))];
  return [
    '# PayChaser',
    `> ${toolPaths.length} free tools and templates for freelancers and trades. No sign-up. Runs in your browser.`,
    'Invoice Chaser accounts track unpaid invoices. Automatic reminder delivery and new paid checkout are paused.',
    ...categories.map(c => [
      `## [${c.name}](https://paychaserhq.com${c.path})`,
      c.intro,
      ...c.paths.map(entry)
    ].join('\n')),
    '## Guides\n'+guides.map(entry).join('\n'),
    '## Pages\n'+publicPages.map(entry).join('\n'),
    '## Other sites by the same maker\n- [Income Tax Act section mapper](https://tax.paychaserhq.com/)\n- [Complaint generator](https://complaints.paychaserhq.com/)\n- [Succession certificate helper](https://succession.paychaserhq.com/)\n'
  ].join('\n\n');
}

export const buildLlmsTxt = paths => summary(paths, 'short');
export const buildLlmsFullTxt = paths => summary(paths, 'long');
