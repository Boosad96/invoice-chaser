import {tool,money,rows} from './model.js';

export const financeTools=[
tool(30,'business-bill-tracker','Business bill tracker','Plan upcoming payments and compare cash commitments across recurring billing cycles.',
 {...money,asof:['Review date','2026-04-01'],bills:rows('Bill',{name:['Supplier','Internet'],due:['Next due date','2026-04-10'],value:['Bill amount',60],cycle:['Frequency','Monthly',['Weekly','Monthly','Quarterly','Annual','Once']]},{name:'Insurance',due:'2026-06-01',cycle:'Annual',value:600})},
 ({asof,bills},{cash,sum,days})=>{
   const factors={Weekly:52,Monthly:12,Quarterly:4,Annual:1,Once:0};
   const annual=sum(bills,r=>r.value*factors[r.cycle]);
   return {'Monthly recurring average':cash(annual/12),'Annual recurring bills':cash(annual),'One-off commitments':cash(sum(bills,r=>r.cycle==='Once'?r.value:0)),
     'Next payments':bills.sort((a,b)=>a.due.localeCompare(b.due)).map(r=>r.due+' · '+r.name+' · '+cash(r.value)+(days(asof,r.due)<0?' · overdue':'')).join('\n')};
 },
 'Enter each unpaid bill and its next due date.|Select a billing cycle for each supplier.|Print the sorted schedule and update your records after paying.',
 'Multiply each repeating bill by 52, 12, 4 or 1 for an annual planning total. Divide by 12 for the monthly average. One-off bills stay separate.',
 '$60 monthly plus $600 annually requires a monthly reserve of $110. The full annual commitment is $1,320.',
 'Will I get alerts?~No. Save the report and set reminders in your own calendar.|Why might a month cost more?~Annual fees and five-payment weeks can make actual payments uneven.'),
tool(31,'invoice-factoring-calculator','Invoice factoring calculator','Compare the initial advance, retained reserve and financing cost of selling an invoice.',
 {...money,face:['Invoice amount',10000,0.01],advance:['Advance (%)',80,0.01,100],fee:['Fee per period (%)',2,0,100],span:['Days per fee period',30,1,365,true],days:['Days until collection',45,1,3650,true],fixed:['Other charges',0]},
 ({face,advance,fee,span,days,fixed},{round,up,rule,cash,pct})=>{
   const now=round(face*advance/100),reserve=round(face-now),periods=up(days/span),cost=round(face*fee*periods/100+fixed);
   rule(now>0,'Advance must be at least one cent.');
   return {'Cash advanced':cash(now),Reserve:cash(reserve),'Billed periods':periods,'Total fees':cash(cost),'Settlement after fees':cash(reserve-cost),'Simple annualised cost on advance':pct(cost/now*36500/days)};
 },
 'Enter the full receivable.|Check how often the factor charges fees.|Compare immediate cash with the final settlement.',
 'Multiply face value by the advance fraction. Charge fees on face value for each started period. Annualise total fees divided by advance using 365 days.',
 'An 80% advance on $10,000 pays $8,000. Two started periods at 2% cost $400, leaving $1,600 at settlement.',
 'Is the annualised figure an APR?~It is a simple comparison for this advance. It omits compounding and other cash-flow timing.|What if settlement is negative?~Fees exceed the reserve under these inputs. Review the agreement for additional liability.'),
tool(32,'business-vehicle-loan','Business vehicle loan calculator','Calculate fixed instalments and print a monthly breakdown of interest, principal and loan balance.',
 {...money,price:['Vehicle price',15000],down:['Deposit or trade-in',3000],fees:["Financed fees",0],rate:["Annual interest (%)",6,0,100],months:["Term in months",12,1,600,true]},
 ({price,down,fees,rate,months},{rule,cash,round})=>{
   const p=round(price+fees-down),r=rate/1200;
   rule(p>0,'Check the price and deposit. The amount financed must be positive.');
   const payment=round(r?p*r/(-Math.expm1(-months*Math.log1p(r))):p/months);
   rule(payment>0,'Payment rounds to zero.');
   const lines=[];let balance=p,total=0;
   for(let i=1;i<=months && balance>0;i++){
     const interest=round(balance*r);
     const part=i===months?balance:Math.min(balance,round(payment-interest));
     rule(part>0,'Instalment is too small to repay principal at cent precision.');
     balance=round(balance-part);total+=interest;
     lines.push([i,cash(part+interest),cash(interest),cash(part),cash(balance)].join(' · '));
   }
   return {'Regular payment':cash(payment),Financed:cash(p),'Total interest':cash(total),'Total instalments':cash(p+total),'Month · paid · interest · principal · balance':lines.join('\n')};
 },
 'Enter the vehicle price and financed extras.|Subtract the deposit and set a fixed term.|Check the last payment and total interest.',
 'For principal P, monthly rate r and n months, payment = P × r ÷ (1 − (1 + r) raised to −n). At zero interest divide P by n. Round monthly interest to cents and settle the remainder at the end.',
 'Finance $12,000 for 12 months at 6% nominal annual interest. The regular payment is $1,032.80 and first-month interest is $60.',
 'Can I include a balloon payment?~No. This schedule assumes full repayment through monthly instalments.|Why does the last payment differ?~It clears cents left over from earlier rounding.'),
tool(33,'implied-interest-rate','Implied interest rate calculator','Recover a borrowing rate from the cash received and a fixed monthly repayment quote.',
 {...money,principal:["Amount borrowed",12000,0.01],months:["Term in months",12,1,600,true],payment:['Monthly payment',1100,0.01]},
 ({principal,months,payment},{pct,rule,cash})=>{
   rule(months*payment+1e-8>=principal,'Payments do not cover principal at a nonnegative rate.');
   const pv=r=>payment*-Math.expm1(-months*Math.log1p(r))/r;
   let low=0,high=1;
   rule(pv(high)<=principal,'Implied monthly rate exceeds 100%. Check the figures.');
   for(let i=0;i<80;i++){
     const mid=(low+high)/2;
     if(pv(mid)>principal)low=mid;else high=mid;
   }
   return {'Nominal annual rate':pct(low*1200),'Monthly rate':pct(low*100),'Effective annual rate':pct(100*Math.expm1(12*Math.log1p(low))),'Finance cost':cash(months*payment-principal)};
 },
 'Enter net cash received.|Use equal end-of-month payments and their count.|Compare nominal and compounded annual rates.',
 'Search for the monthly rate that makes the present value of all payments equal the loan. Multiply by 12 for the nominal annual rate or compound for 12 months for the effective rate.',
 '$12,000 received against 12 payments of $1,100 costs $1,200 in total. The implied nominal annual rate is about 17.97%.',
 'How do I include an upfront fee?~Subtract it from the amount received if paid at the start.|Can I use irregular instalments?~No. This model needs equal monthly payments and no residual balance.'),
tool(34,'liquidity-ratio-calculator','Business liquidity ratios','Compare current, quick and cash ratios and see how much working capital remains.',
 {...money,cash:['Available cash',3000],invest:['Liquid investments',500],ar:['Collectible receivables',2500],stock:['Inventory',2000],other:['Other current assets',0],due:['Current liabilities',4000,0.01]},
 ({cash:balance,invest,ar,stock,other,due},{round,cash})=>{
   const liquid=balance+invest,quick=liquid+ar,current=quick+stock+other;
   return {'Current ratio':round(current/due),'Quick ratio':round(quick/due),'Cash ratio':round(liquid/due,3),'Working capital':cash(current-due)};
 },
 'Use balances from the same date.|Separate inventory from liquid assets.|Compare each ratio against upcoming obligations.',
 'Divide current assets by current liabilities. Remove stock and other less liquid items for the quick ratio. Exclude receivables too for the cash ratio.',
 '$8,000 current assets against $4,000 due gives a 2.0 current ratio. Excluding $2,000 inventory gives a 1.5 quick ratio.',
 'Why require positive liabilities?~Division by zero would give no meaningful ratio.|Do overdue invoices count?~Only include the amount you reasonably expect to collect.'),
tool(35,'business-debt-ratio','Business debt ratio calculator','Measure leverage against assets and equity using a single balance sheet.',
 {...money,assets:['Assets',50000,0.01],short:['Current liabilities',5000],long:['Long-term liabilities',15000]},
 ({assets,short,long},{cash,round,pct})=>{
   const debt=short+long,equity=round(assets-debt);
   return {'Liabilities to assets':pct(debt*100/assets),Liabilities:cash(debt),Equity:cash(equity),'Liabilities to equity':equity>0?round(debt/equity,3):'Nonpositive equity. Review solvency.'};
 },
 'Enter total assets.|Split liabilities by maturity without double counting.|Review equity alongside the debt ratio.',
 'Divide total liabilities by total assets. Equity equals assets less liabilities. Only show liabilities divided by equity when equity is positive.',
 '$20,000 owed against $50,000 assets gives a 40% debt ratio and $30,000 equity.',
 'Does debt include unpaid supplier bills?~Yes. This version uses all liabilities.|Can the ratio exceed 100%?~Yes. That means liabilities exceed recorded assets.'),
tool(36,'break-even-profit-target','Break-even and profit target calculator','Find the minimum sales volume and revenue needed to cover fixed costs or achieve a profit goal.',
 {...money,fixed:['Fixed costs',1500],price:['Selling price per unit',50],variable:['Variable cost per unit',20],goal:['Profit target',600]},
 ({fixed,price,variable,goal},{cash,up,rule,round})=>{
   const margin=round(price-variable);rule(margin>0,'Price must exceed variable cost.');
   const units=up((fixed+goal)/margin);
   return {'Units for target':units,'Break-even units':up(fixed/margin),'Contribution per unit':cash(margin),'Required sales':cash(units*price),'Profit at volume':cash(units*margin-fixed)};
 },
 'Use one period for fixed costs and profit.|Choose a unit such as an appointment or product.|Compare target volume with capacity.',
 'Subtract variable cost from selling price. Divide fixed costs plus target profit by that contribution and round up to whole sales.',
 '$50 less $20 leaves $30 per unit. Fixed costs of $1,500 need 50 sales. A $600 profit needs 70.',
 'What if I sell time?~Use a billable hour as the unit and include hourly delivery costs.|Can I model several products?~Use a weighted average contribution only if your sales mix is stable.'),
tool(37,'employee-labour-cost','Employee labour cost calculator','Forecast annual staffing cost and the cost of each productive hour for a small team.',
 {...money,team:['Employees',2,1,100000,true],rate:['Hourly wage',20],hours:['Weekly paid hours',40,0.01,168],weeks:['Paid weeks',50,0.01,53],load:['Employer cost (%)',10],benefits:['Annual benefits per person',2000],productive:['Productive time (%)',80,0.01,100]},
 ({team,rate,hours,weeks,load,benefits,productive},{cash,round})=>{
   const paid=team*hours*weeks,wages=round(paid*rate),cost=wages+round(wages*load/100)+round(team*benefits);
   return {'Annual team cost':cash(cost),'Base wages':cash(wages),'Monthly average':cash(cost/12),'Per productive hour':cash(cost/(paid*productive/100))};
 },
 'Group workers with the same wage and hours.|Include employer charges and benefits separately.|Estimate time available for paid client work.',
 'Multiply paid hours by wage and headcount. Add payroll costs as a percentage of wages plus fixed benefits. Divide by productive hours for delivery cost.',
 'Two people at $20 for 2,000 hours each cost $80,000 in wages. Add 10% and $4,000 benefits for $92,000 a year.',
 'Are payroll rates supplied?~Use the employer rate applicable to your own team.|How do holidays affect cost?~Include paid leave in paid hours and reduce productive time accordingly.'),
tool(38,'restaurant-prime-cost','Restaurant prime cost calculator','Measure actual food and beverage use plus labour against net sales for one trading period.',
 {...money,opening:['Opening stock',2000],purchases:['Stock purchases',5000],ending:['Closing stock',1500],labour:['Total labour cost',3500],sales:['Net sales',15000,0.01]},
 ({opening,purchases,ending,labour,sales},{cash,pct,rule})=>{
   const used=opening+purchases-ending;rule(used>=0,'Closing stock exceeds available stock.');
   return {'Prime cost':cash(used+labour),'Cost of goods used':cash(used),'Share of sales':pct((used+labour)*100/sales),'Left for overhead and profit':cash(sales-used-labour)};
 },
 'Match stock counts to the sales period.|Add purchases and fully loaded labour.|Check the amount remaining for overhead.',
 'Add opening inventory to purchases and deduct closing inventory. Add labour to get prime cost and divide by net sales for the percentage.',
 '$2,000 opening stock plus $5,000 purchases less $1,500 remaining means $5,500 used. With $3,500 labour, prime cost is 60% of $15,000 sales.',
 'Do I include rent?~Keep rent outside prime cost and cover it from the remainder.|Why use closing stock?~It excludes inventory purchased but still on hand.'),
tool(39,'menu-engineering-matrix','Menu engineering matrix','Compare dishes by sales volume and contribution to identify profitable and underperforming menu items.',
 {...money,menu:rows('Dish',{dish:['Name','Pasta'],price:['Net price',15],cost:['Food cost',5],units:['Sold',60,0,1000000,true]},{dish:'Soup',price:8,cost:3,units:40}),cut:['Popularity threshold (% of average)',70,0,100]},
 ({menu,cut},{sum,cash,rule,round})=>{
   const units=sum(menu,r=>r.units);rule(units>0&&menu.length>=2,'Compare at least two dishes with some sales.');
   const margin=r=>round(r.price-r.cost),avg=sum(menu,r=>margin(r)*r.units)/units,threshold=units/menu.length*cut/100;
   return {'Average contribution':cash(avg),'Popularity cutoff in units':round(threshold),Matrix:menu.map(r=>{
     const high=margin(r)>=avg,pop=r.units>=threshold;
     return [r.dish,cash(margin(r)),r.units+' sold',pop?(high?'Star':'Plowhorse'):(high?'Puzzle':'Dog')].join(' · ');
   }).join('\n')};
 },
 'List dishes from a single menu category.|Enter actual units sold in one period.|Compare each contribution with the sales-weighted average.',
 'Subtract food cost from price. Compare this contribution to total contribution divided by units sold. Compare units with the chosen fraction of average sales per dish.',
 '60 pasta portions earning $10 each and 40 soups earning $5 each average $8 contribution. At a 35-unit cutoff pasta is a star and soup a plowhorse.',
 'What is a puzzle?~It earns above-average contribution but sells below the cutoff.|What are the other groups?~Stars score high on both measures. Plowhorses sell well at lower contribution. Dogs fall below both thresholds.'),

tool(40,'vat-calculator','VAT calculator','Add VAT to a net price or extract the VAT included in a gross amount.',
 {...money,currency:['Currency','GBP',money.currency[2]],amount:['Price',120],mode:['Price is','VAT inclusive',['VAT inclusive','Before VAT']],rate:['VAT (%)',20,0,100]},
 ({amount,mode,rate},{cash,round})=>{
   const value=round(amount),inclusive=mode==='VAT inclusive',net=inclusive?round(value/(1+rate/100)):value;
   const gross=inclusive?value:round(net*(1+rate/100));
   return {VAT:cash(gross-net),'Net price':cash(net),'Gross price':cash(gross)};
 },
 'Choose whether the price includes tax.|Enter the applicable VAT rate.|Check the gross and net amounts against the invoice.',
 'To remove VAT divide gross by one plus the rate fraction. To add VAT multiply net by that factor. The difference is VAT.',
 'At an example rate of 20%, £120 divided by 1.20 gives £100 net and £20 VAT.',
 'Does 20% apply to everything?~No. Check local rates, exemptions and the supply date.|Why not subtract 20% of gross?~The rate applies to the net price, which is smaller than the gross.'),
tool(41,'sales-tax-calculator','Sales tax calculator','Combine state and local percentages while keeping exempt purchases outside the taxable amount.',
 {...money,base:['Taxable subtotal',200],exempt:['Exempt items',30],state:['State (%)',6,0,100],local:['Local (%)',1.5,0,100],other:['District (%)',0,0,100]},
 ({base,exempt,state,local,other},{round,cash,pct})=>{
   const rate=state+local+other,tax=round(round(base)*rate/100);
   return {'Total including tax':cash(round(base)+round(exempt)+tax),'Sales tax':cash(tax),'Combined rate':pct(rate)};
 },
 'Separate exempt items.|Enter the rates for the sale location.|Check the tax and final total.',
 'Add the non-compounding rates and apply them once to the taxable subtotal. Round tax to cents before adding exempt purchases.',
 '$200 at 6% plus 1.5% creates $15 sales tax. Including $30 exempt goods brings the total to $245.',
 'Does this find rates by ZIP code?~No. Confirm the correct jurisdiction and rates independently.|What about shipping?~Add shipping to the taxable or exempt amount according to local rules.'),
tool(42,'retirement-savings-calculator','Retirement savings calculator','Project monthly contributions and compound growth in both future and inflation-adjusted money.',
 {...money,start:['Current savings',10000],deposit:['Monthly contribution',250],years:['Years',10,1,80,true],growth:['Annual return (%)',5,0,50],inflation:['Annual inflation (%)',2,0,50]},
 ({start,deposit,years,growth,inflation},{cash})=>{
   const r=Math.expm1(Math.log1p(growth/100)/12);
   let balance=start;
   for(let i=0;i<years*12;i++)balance=balance*(1+r)+deposit;
   const paid=start+deposit*years*12;
   return {'Future balance':cash(balance),'Starting balance and deposits':cash(paid),Growth:cash(balance-paid),'In today’s money':cash(balance/(1+inflation/100)**years)};
 },
 'Enter savings already set aside.|Choose a monthly deposit and time horizon.|Compare the future balance with its buying power today.',
 'Convert effective yearly growth to an equivalent monthly rate. Grow the balance before each month-end deposit. Divide the ending balance by the cumulative inflation factor.',
 'Start with $10,000 and contribute $250 monthly for 10 years. Deposits and starting savings total $40,000. With 5% annual growth the projected balance is about $54,880.',
 'Are returns guaranteed?~No. Constant growth is a scenario and real returns can be negative.|Does this enforce contribution limits?~No. Check the tax year, account rules and your eligibility separately.')
];
