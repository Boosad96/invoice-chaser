import {categoryFor} from './catalogue.js';
import {LLMS_ENTRIES} from './llms.js';

// Practical steps for each instrument. The mathematical explanation and
// worked figures live with the calculator definition, next to its tests.
const steps={
  'freelance-rate':'Enter the salary you want to replace and the value of lost benefits.|Subtract holidays from working weeks and allow for time you cannot bill.|Compare the hourly target with a day rate before quoting.',
  'freelance-rate-by-profession':'Pick the closest role to your work.|Use billable hours only and deduct weeks off.|Compare the low and high annual estimates with your costs. These ranges are examples, not live market quotes.',
  'hourly-to-salary-converter':'Set your hourly price and the length of a working week.|Allow for time off and enter the percentage you can bill.|Compare annual revenue with the estimated employee salary.',
  'retainer-rate':'Choose the hourly price and monthly allocation.|Set any discount and the length of the agreement.|Check the effective hourly price before promising the hours.',
  'freelance-timesheet':'Separate client work from unbilled admin.|Enter the rate and agreed expenses.|Check the total and transfer it to the invoice.',
  'freelance-platform-comparison':'Enter the value of one typical order.|Choose how a direct client pays and estimate annual volume.|Compare take-home amounts after each fee.',
  'freelance-platform-fee':'Enter a project price or a target payout.|Check both fee percentages against your agreement.|Compare payouts and the prices needed to reach your target.',
  '1099-vs-w2':'Start with the same gross pay for each option.|Estimate benefits and expenses you would cover yourself.|Compare cash and total compensation separately.',
  'project-quote':'Estimate work hours and choose a rate.|Add project expenses and an allowance for uncertainty.|Review the total before sending the quote.',
  'tax-set-aside':'Enter annual profit after business costs.|Check filing status, QBI eligibility and state rate.|Apply the suggested percentage to each payment and reconcile it quarterly.',
  '1099-quarterly-tax':'Estimate net earnings for the year.|Set filing status and state rate, then enter prior payments.|Compare the installment estimate with the remaining balance.',
  'home-office-deduction':'Measure the qualifying office and your whole home in square feet.|Enter annual eligible home expenses.|Compare the two methods and check eligibility before claiming.',
  'freelance-mileage':'Take total miles from your odometer log.|Separate business trips from commuting and personal travel.|Check the rate for the dates driven before using the deduction.',
  'freelance-tax-deductions':'Group receipts by expense type.|Enter meals separately and select a marginal rate.|Reconcile the deduction estimate with your records.',
  'solo-401k-contribution':'Enter net profit before your own retirement deduction.|Set your age at year end and target deferral.|Check the employee and employer portions against contributions to other plans.',
  'concrete-slab':'Measure the slab in feet.|Set thickness in inches and select the bag size.|Allow for waste and compare bags with the ready-mix volume.',
  'concrete-block':'Measure the length and finished height.|Select block type and allow for cuts.|Check block, cap and mortar counts separately.',
  'concrete-mix':'Measure the pour length and width.|Set depth in inches and choose the mix size.|Compare the rounded bag count with the yield on the bag.',
  'brick':'Measure the wall face.|Choose the brick size, wall thickness and waste allowance.|Round the order to the supplier’s pack size.',
  'lumber':'Enter board length in feet and cross-section in inches.|Set the number of boards and price per board foot.|Check the total against the yard’s nominal size pricing.',
  'stair':'Measure finished floor to finished floor.|Choose the target rise and tread depth.|Check the resulting rise, run and headroom against local code.',
  'roofing-shingle':'Measure the horizontal footprint including overhangs.|Set pitch and cutting waste.|Compare bundles with the coverage printed on the wrapper.',
  'siding':'Enter the footprint and wall height.|Estimate the percentage occupied by openings.|Add cutting waste and check the order in siding squares.',
  'insulation':'Measure the area to insulate.|Choose the installation location, material and target R-value.|Confirm the depth and bag count on the product chart.',
  'gutter':'Enter the building footprint.|Check roof slope and the intended spacing between outlets.|Mark outlets and corners on a sketch before ordering.',
  'paint':'Measure the room and ceiling height.|Count openings and choose coats and coverage.|Compare gallons and cost with the paint label.',
  'tile':'Measure the floor in feet and tiles in inches.|Set cutting waste and the tile count per box.|Check whole boxes against your layout.',
  'drywall':'Measure wall lengths and height.|Count doors and windows and check sheet cost.|Confirm sheets, fasteners and compound against the framing plan.',
  'laminate-flooring':'Measure the room in feet.|Set waste and coverage per box.|Check unopened boxes and underlayment quantities.',
  'vinyl-plank-flooring':'Measure the floor area.|Use pack coverage and price from the same product.|Check the number of whole boxes and whether the planks include backing.',
  'carpet':'Measure the room footprint.|Set the waste allowance and price per square yard.|Check seam direction and roll width with your fitter.',
  'wallpaper':'Measure wall lengths and height.|Enter openings, roll dimensions and pattern repeat.|Verify that the roll length yields enough full drops.',
  'deck-stain':'Measure the deck surface.|Choose coats and coverage for the wood condition.|Check gallons and add rails or steps separately.',
  'fence-stain':'Measure the fence length and height.|Select the number of faces, coats and spread rate.|Check whether exposed posts need extra stain.',
  'fence':'Measure each straight run.|Set the spacing, height, style and gates.|Mark corners and gate posts before buying timber.',
  'gravel-driveway':'Measure driveway length and width.|Choose the stone type and compacted depth.|Check estimated tons against the quarry’s density.',
  'topsoil-calculator-raised-beds':'Measure inside the bed frame.|Set the fill depth and bag volume.|Compare the whole bag count with a bulk delivery.',
  'deck-board':'Measure along and across the boards.|Set actual board width and joist spacing.|Check the board layout and fasteners against span limits.',
  'paver':'Measure the paved footprint.|Select a unit size and allow for cuts.|Check paver count and bedding and joint sand separately.',
  'driveway-sealer':'Measure the area to coat.|Enter coats, coverage and pail price.|Round up to whole pails for the surface condition.',
  'asphalt':'Measure the drive footprint.|Set compacted depth and waste.|Compare tonnage with the delivered price per ton.',
  'retaining-wall':'Measure the wall length and height.|Choose the block profile and cap option.|Check quantities against the required buried course and drainage plan.',
  'bulk-gravel':'Measure the bed in feet.|Choose depth in inches and a stone type.|Compare loose volume with delivered weight.',
  'sand':'Enter the area dimensions.|Set the depth and bag weight.|Compare whole bags with a bulk load.',
  'paver-base':'Measure the patio in feet.|Set separate depths for gravel and bedding sand.|Check both layers against local frost and drainage requirements.',
  'receipt-maker':'Enter the seller, buyer and payment date.|Add each paid item with quantity and rate.|Check that the total matches the money received before printing.',
  'late-payment-demand-letter-generator':'Identify the invoice and parties.|Enter the agreed fee and a specific deadline.|Verify the amount and check local notice rules before sending.',
  'freelance-quote-generator':'Identify the project and client.|Enter quantities, prices, exclusions and terms.|Check the total and validity date before sharing.',
  'freelance-proposal-generator':'Name the project and client.|List deliverables, milestones and fees.|Check that the price covers every promised deliverable.',
  'freelance-contract-generator':'Enter both parties and the scope.|Agree payment, cancellation and ownership terms.|Review every clause with local counsel before signing.',
  'freelance-nda-generator':'Identify the two parties.|Describe the purpose, term and jurisdiction.|Check disclosure exceptions before signing.',
  'freelance-scope-of-work-generator':'List the work and exclusions.|Assign dates and payment milestones.|Check how acceptance and change requests will be recorded.',
  'diy-checklist-generator':'Choose the project that matches the work.|Review the materials and adapt quantities to your measurements.|Print the list and check off each stage on site.'
};

const core={
  '/invoice-template':['Enter client and invoice details.|Add a quantity and rate for each item.|Check tax and total before saving the invoice.',
    'Round each quantity × unit price to cents, add the lines, then add tax on the subtotal.',
    'Three hours at $80 plus $40 in materials gives $280. At 5% tax, add $14 for a $294 total.'],
  '/reminder-email-generator':['Identify the invoice and balance.|Choose a reminder stage.|Check the payment link and copy the draft into your email app.',
    'Choose the stage by calendar days since the due date. Each draft inserts the client, invoice, amount and payment details.',
    'For $450 due on 1 May, use the day 7 reminder on 8 May. If it remains unpaid, follow up on 15 May.'],
  '/templates':['Choose the stage matching the unpaid balance.|Replace every placeholder with the invoice details.|Check for payment or a dispute before sending.',
    'Suggested send date = due date + 7, 14 or 30 calendar days. The library does not send email.',
    'For $600 due 1 June, the three suggested dates are 8 June, 15 June and 1 July.'],
  '/invoice-reminder-email-template':['Find the stage closest to the invoice due date.|Insert the open balance and payment link.|Copy the draft and verify names and dates.',
    'Days overdue = today minus the due date. Pick a tone that fits both the delay and the client’s reply.',
    'An invoice for $900 due 3 April is 14 days overdue on 17 April. Choose the firmer follow-up.'],
  '/late-fee-calculator':['Enter the unpaid amount and due date.|Set the agreed monthly rate, flat fee and grace period.|Calculate and check the breakdown before billing.',
    'Interest = balance × monthly percentage × chargeable days ÷ 30. Add the flat fee once only after grace ends.',
    'On $2,000 at 1.5%, 35 days overdue less 5 grace days gives $30 interest. With no flat charge the total is $2,030.'],
  '/us-late-fee-calculator':['Choose a state and enter the unpaid amount.|Check the agreed rate, grace days and charging method.|Compare both totals and review state guidance.',
    'Multiply the balance by the monthly percentage and days after grace ÷ 30. For each month started, round the month count up first. Add any flat fee once after grace.',
    'For $1,000 at 1.5% over 31 chargeable days, daily interest is $15.50. Two started months cost $30.'],
  '/small-business-cash-flow-forecast-template':['Enter opening cash and weekly costs.|Date each invoice and one-off bill.|Find the first week with a negative closing balance.',
    'Each week closes at opening cash + receipts − bills. Carry the closing balance to the next week for 13 weeks.',
    'With $800 on hand, $500 due in and $350 going out, week one closes at $950. Another $350 bill with no income leaves $600.'],
  '/irregular-income-budget-template-excel':['Enter each month, including months with zero income.|Set your tax reserve and essential costs.|Compare those costs with the needs allocation.',
    'Reserve tax from the lowest month. Allocate 50% of the remainder to needs and 30% to wants. Savings take the balance, including any rounding cent.',
    'On a $2,000 low month, 25% reserves $500. Of the $1,500 left, $750 covers needs, $450 wants and $300 savings.'],
  '/business-expense-tracker-excel':['Enter the date, description and amount.|Choose the category for each expense.|Review totals by month and category before exporting.',
    'Multiply each cost by its category’s deductible percentage and round to cents before adding the deductions.',
    'A qualifying $60 meal at 50% and $90 of eligible supplies at 100% give $150 spent and $120 potentially deductible.']
};

export function guide(path) {
  const category=categoryFor.get(path), id=path.slice(5).replace(/-calculator$/, '');
  const [how,formula,example]=core[path] || [steps[id]];
  const note=['building','finish','outdoor'].includes(category.icon)
    ? 'Quantities are estimates. Check package coverage, waste and local building rules before ordering.'
    : 'Treat prefilled rates, fees and dates as examples. Check your agreement, tax year and local rules.';
  const assumption={
    '1099-quarterly-tax':'The state estimate applies your rate to federal taxable income. The set-aside calculator applies it to net profit instead. Additional Medicare Tax is excluded from the half-tax deduction.',
    'tax-set-aside':'This state estimate applies your rate to net profit, before deductions. Additional Medicare Tax is excluded from the half-tax deduction.',
    '1099-vs-w2':'This comparison uses a flat payroll allowance. It does not model wage caps, additional Medicare tax or income tax.',
    'freelance-rate':'The self-employment allowance is a flat planning estimate and does not model a wage cap.',
    'hourly-to-salary-converter':'The salary equivalent assumes a flat allowance for payroll taxes and benefits.',
    'freelance-platform-comparison':'Annual fees multiply the rounded fee per order by the number of orders.',
    'lumber':'Multiply by the number of boards before rounding the volume or cost.',
    'solo-401k-contribution':'Assumes a sole proprietor, no other plan or wages and the maximum eligible catch-up. Check the compensation limit with your plan provider.'
  }[id];
  return `<section class="method"><h2>How do I use this tool?</h2>
    <ol>${how.split('|').map(s=>'<li>'+s+'</li>').join('')}</ol><p class="fine">${note} ${assumption || ""}</p>
    ${formula?`<h3>How it works</h3><p class="formula">${formula}</p>
      <h3>Worked example</h3><p class="worked">${example}</p>`:''}</section>`;
}

export function related(path) {
  const c=categoryFor.get(path),i=c.paths.indexOf(path);
  const next=[...c.paths.slice(i+1),...c.paths.slice(0,i)].slice(0,3);
  return `<section class="next"><h2>What can I use next?</h2><div class="grid">
    ${next.map(p=>`<a href="${p}">${LLMS_ENTRIES[p].title}</a>`).join('')}</div>
    <p><a href="${c.path}">Explore ${c.name}</a> · <a href="/how-it-works">Track unpaid invoices</a></p></section>`;
}

export const toolCSS=`
.content .hero{margin-bottom:16px}.content .hero h1{font-size:clamp(1.8rem,4vw,2.6rem);max-width:38ch}
.content .hero .lead{max-width:66ch}.content .card{max-width:none!important}
.content .hero+section>.card,.workbench{border-color:#bcdad2;background:linear-gradient(white,var(--wash));box-shadow:0 8px 32px #11362c09}
.card label{font-size:.94rem}.card input,.card select,.card textarea{background:white}
#diy-results:not(:empty){margin:20px 0;padding:20px;border-radius:14px;background:white;border-left:4px solid var(--brand)}
.method ol{padding-left:24px}.method li{margin-bottom:7px;padding-left:6px}.method li::marker{font-weight:700;color:var(--brand)}
.fine{font-size:var(--small)}.formula,.worked{padding:18px;background:var(--wash);border-radius:12px}
.formula p:last-child,.worked p:last-child{margin-bottom:0}
.next a{font-weight:600}.next .grid a{padding:16px;border:1px solid var(--line);border-radius:12px;text-decoration:none}
.next .grid a:hover{background:var(--wash)}.next p{margin-top:16px}
@media print{header,footer,.crumb,.method,.next,.skip{display:none}}
`;

// Number inputs outside forms don't trigger native constraint validation on click.
// Preserve valid decimals even where a legacy number input defaults to step=1.
export const rangeGuard=`<script type="module">
  const main=document.querySelector('main');
  main.addEventListener('click',e=>{
    if(!e.target.closest('button') || /^(remove|delete|add|\\+|×)/i.test(e.target.innerText))return;
    for(const input of main.querySelectorAll('input[type=number]:enabled')){
      const v=input.valueAsNumber;
      const extreme=Math.abs(v)>1e12 || (v!==0 && Math.abs(v)<1e-6);
      if(input.validity.badInput || input.validity.rangeUnderflow || input.validity.rangeOverflow || extreme || v<0){
        e.preventDefault(); e.stopImmediatePropagation();
        if(extreme || v<0)input.setCustomValidity('Use zero or a positive value from 0.000001 to 1 trillion.');
        input.reportValidity();
        input.setCustomValidity('');
        return;
      }
    }
  },true);
</script>`;
