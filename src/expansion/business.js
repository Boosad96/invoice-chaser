import {tool,money,issue,rows,goods} from './model.js';
const ledger={code:['Invoice ID','INV-104'],due:['Due date','2026-04-10'],amount:['Invoiced',500],paid:['Received',100]};
const invoices=rows('Invoice',ledger,{code:'INV-105',due:'2026-05-20',amount:300,paid:0});
const discount=['Discount (%)',10,0,100];
const tax=['Tax rate (%)',5,0,100];
export const business=[
tool(1,'invoice-due-date-calculator','Invoice due date calculator','Turn Net 7, 15, 30, 45, 60 or custom terms into a calendar deadline and weekday.',
 {date:['Invoice date','2026-04-01'],term:['Net days',30,0,3650,true],roll:['Weekend rule','Keep date',['Keep date','Next Monday','Previous Friday']]},
 ({date,term,roll},{add})=>{
   const raw=add(date,term),day=new Date(raw).getUTCDay();
   const adjusted=add(raw,day%6===0?(roll==='Next Monday'?(day?2:1):roll==='Previous Friday'?(day?-1:-2):0):0);
   return {'Payment due':adjusted,Weekday:new Date(adjusted).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'long'}),'Before adjustment':raw};
 },
 'Select the invoice date.|Enter the days allowed under your terms.|Check whether a weekend change is agreed.',
 'Add calendar days to the invoice date, counting the next day as day one. Only move a weekend deadline when the selected rule says to.',
 'April 1, 2026 plus 30 days falls on Friday, May 1, 2026.',
 'What does Net 0 mean?~Payment is due on the invoice date under these terms.|Does this skip public holidays?~No. Compare the result with the holiday calendar in your contract.'),
tool(2,'invoice-number-generator','Invoice number generator','Build a numbered batch with a prefix, optional date and fixed-width digits.',
 {prefix:['Prefix','INV'],date:['Series date','2026-04-01'],period:['Date in reference','Year',['Year','Year and month','None']],start:['First number',7,0,999999999,true],width:['Minimum digits',4,1,12,true],count:['References',3,1,200,true]},
 ({prefix,date,period,start,width,count})=>{
   const stem=prefix+'-'+(period==='None'?'':date.slice(0,period==='Year'?4:7).replace('-','')+'-');
   const code=i=>stem+String(i).padStart(width,'0');
   return {'First reference':code(start),Series:Array.from({length:count},(_,i)=>code(start+i)).join('\n'),'Next unused in this sequence':code(start+count)};
 },
 'Choose a prefix and date format.|Find the last number in your ledger and enter the next one.|Copy the series and reserve it in your records.',
 'Append the start number plus the row index to the prefix and date. Pad the number on the left with zeroes without truncating it.',
 'Starting at 7 with four digits and prefix INV in 2026 gives INV-2026-0007 through INV-2026-0009 for three invoices.',
 'Does this check existing numbers?~No. Check your ledger before issuing a reference.|What happens after 9999?~The next number is 10000 even when the minimum width is four.'),
tool(3,'invoice-tracker','Invoice tracker','Group unpaid balances by age and see which invoices need attention first.',
 {...money,asof:['Review date','2026-05-01'],list:invoices},
 ({asof,list},{rule,cash,round,days,sum})=>{
   rule(new Set(list.map(r=>r.code)).size===list.length,'Use a different ID for each invoice.');
   const bands=[0,0,0,0,0];
   const detail=list.map(r=>{
     const n=days(r.due,asof),balance=round(round(r.amount)-round(r.paid));
     if(balance>0)bands[n<=0?0:Math.min(4,Math.ceil(n/30))]+=balance;
     return r.code+' · '+(balance<0?'Credit '+cash(-balance):!balance?'Paid':cash(balance)+(n>0?' · '+n+' days late':' · due '+r.due));
   });
   return {Outstanding:cash(sum(bands,n=>n)),'Current':cash(bands[0]),'1–30 days':cash(bands[1]),'31–60 days':cash(bands[2]),'61–90 days':cash(bands[3]),'Over 90 days':cash(bands[4]),Invoices:detail.join('\n')};
 },
 'Choose a review date.|Enter each invoice once with payments received by that date.|Save the age breakdown before leaving the page.',
 'Subtract receipts from each face amount. Group positive balances by days since the due date. List credits separately.',
 'On May 1, a $500 invoice due April 10 with $100 paid is 21 days late. Add $300 due May 20 for $700 outstanding.',
 'Will it email clients?~No. The tracker only prepares a local report.|Do my entries persist?~No. Copy or print your report before closing this tab.'),
tool(4,'invoice-reconciliation','Invoice reconciliation tool','Match invoice IDs against a separate payment list and flag shortages, excess receipts and unknown references.',
 {...money,bills:rows('Invoice',{id:['Invoice ID','A1'],value:['Amount due',500]}),payments:rows('Payment',{id:['Reference','A1'],value:['Amount paid',200]},{value:275})},
 ({bills,payments},{rule,round,cash})=>{
   const map=new Map();
   for(const b of bills){rule(!map.has(b.id),'Duplicate invoice ID. Check your bills.');map.set(b.id,round(b.value));}
   let missing=0,extra=0;
   const unknown=[];
   for(const p of payments){
     if(!map.has(p.id))unknown.push(p.id+' · '+cash(p.value));
     else map.set(p.id,round(map.get(p.id)-round(p.value)));
   }
   const lines=[...map].map(([id,v])=>{
     if(v>0)missing+=v;else extra-=v;
     return id+' · '+(v>0?'Short '+cash(v):v<0?'Over '+cash(-v):'Matched');
   });
   return {Shortfall:cash(missing),Overpaid:cash(extra),Reconciliation:lines.join('\n'),'Unmatched payments':unknown.join('\n')||'None'};
 },
 'Enter unique invoice references.|Add each transfer as a separate row.|Investigate unmatched references before posting receipts.',
 'Match exact IDs including case. Subtract all matched payments from each invoice. Sum shortfalls separately from overpayments.',
 'A1 for $500 receives $200 and $275. The shortfall is $25.',
 'Can one invoice have several payments?~Yes. Reuse its ID in the payment rows.|Do unmatched payments reduce balances?~No. They remain separate until you correct the reference.'),
{...tool(5,'customer-statement-generator','Customer statement generator','Prepare a dated statement with an opening balance, charges, credits and a running total.',
 {...issue,ref:['Statement ID','ST-001'],opening:['Opening amount owed',100],entries:rows('Transaction',{date:['Transaction date','2026-03-08'],id:['Details','INV-12'],debit:['Charge',400],credit:['Payment or credit',0]},{date:'2026-03-14',id:'Transfer',debit:0,credit:250})},
 ({opening,entries,issued},{round,cash,rule})=>{
   let balance=round(opening);
   const lines=entries.sort((a,b)=>a.date.localeCompare(b.date)).map(r=>{
     rule(r.date<=issued,'A transaction is later than this statement.');
     balance=round(balance+round(r.debit)-round(r.credit));
     return [r.date,r.id,'+'+cash(r.debit),'−'+cash(r.credit),cash(balance)].join(' · ');
   });
   return {'Closing balance':cash(balance),Opening:cash(opening),'Date · reference · charge · credit · balance':lines.join('\n')};
 },
 'Identify the client and statement date.|Add charges and credits for one currency.|Check the closing figure against your ledger.',
 'Sort rows by date. Carry each balance forward, adding new charges and subtracting payments or credits.',
 'An opening $100 plus a $400 invoice less a $250 transfer leaves $250.',
 'What does a negative balance mean?~The customer has a credit on this statement.|Should I repeat old invoices?~Leave out charges already included in the opening balance.'),heading:'Statement of account'},
{...tool(6,'partial-payment-invoice','Partial payment invoice calculator','Show deposits and instalments already received against a single invoice and calculate the balance due.',
 {...issue,amount:['Original total including tax',1200],paid:rows('Receipt',{reference:['Receipt ID','Deposit'],value:['Amount received',300]},{reference:'Part 2',value:200})},
 ({amount,paid},{round,cash,sum})=>{
   const received=sum(paid,r=>round(r.value)),balance=round(round(amount)-received);
   return {'Balance due':cash(Math.max(0,balance)),'Customer credit':cash(Math.max(0,-balance)),'Original invoice':cash(amount),Payments:paid.map(r=>r.reference+' · '+cash(r.value)).join('\n'),'Total paid':cash(received)};
 },
 'Use the original invoice reference.|List the deposit and later payments once each.|Check the credit line before requesting more money.',
 'Deduct the sum of receipts from the tax-inclusive total. A negative difference becomes a customer credit.',
 '$1,200 less $300 down and a $200 instalment leaves $700 due.',
 'Should I add tax again?~No. Enter the final invoiced amount including any applicable tax.|What if a client overpays?~The amount due stops at zero and the excess appears as a credit.'),heading:'Invoice balance update'},
{...tool(7,'timesheet-invoice-generator','Timesheet invoice generator','Bill multiple dates and hourly rates from start and finish times with unpaid breaks.',
 {...issue,shifts:rows('Shift',{date:['Work date','2026-03-30'],job:['Work','Editing'],start:['Start (HH:MM)','09:00'],end:['Finish (HH:MM)','12:30'],pause:['Break minutes',30,0,1439,true],rate:['Hourly rate',80]})},
 ({shifts},{cash,round,rule})=>{
   function minutes(s){rule(/^([01]\d|2[0-3]):[0-5]\d$/.test(s),'Use 24-hour HH:MM times.');return +s.slice(0,2)*60+Number(s.slice(3));}
   let total=0,time=0;
   const lines=shifts.map(r=>{
     const n=(minutes(r.end)-minutes(r.start)+1440)%1440-r.pause;
     rule(n>0,'Check the shift length and break.');
     const amount=round(n*round(r.rate)/60);time+=n;total+=amount;
     return [r.date,r.job,n+' min',cash(r.rate)+'/hour',cash(amount)].join(' · ');
   });
   return {'Labour due':cash(total),'Billable minutes':time,Work:lines.join('\n')};
 },
 'Enter the client and invoice date.|Add one row per shift or rate change.|Review the minutes before printing the invoice.',
 'Subtract unpaid break minutes from elapsed clock time. Multiply minutes by the hourly rate and divide by 60. Add rounded line amounts.',
 '09:00 to 12:30 less a 30-minute break is 180 minutes. At $80 per hour the charge is $240.',
 'Can a shift cross midnight?~Yes. An earlier finish means the next day. Split shifts lasting 24 hours or more.|Are daylight saving changes included?~No. Adjust the entered clock times to reflect actual hours worked.'),heading:'Time invoice'},
{...tool(8,'proforma-invoice-generator','Proforma invoice generator','Give a buyer a preliminary price, validity date and deposit amount before fulfilment.',
 {...issue,ref:['Proforma ID','PF-104'],until:['Valid through','2026-04-30'],goods:rows('Item',goods),shipping:['Delivery',10],deposit:['Deposit (%)',20,0,100]},
 ({until,issued,goods,shipping,deposit},{total,items,round,cash,rule})=>{
   rule(until>=issued,'Validity cannot end before issue.');
   const gross=round(total(goods)+round(shipping)),down=round(gross*deposit/100);
   return {'Estimated price':cash(gross),'Valid through':until,Items:items(goods),Delivery:cash(shipping),'Proposed deposit':cash(down),'Remaining after deposit':cash(gross-down)};
 },
 'Give the preliminary document its own number.|Enter quantities, prices and delivery costs.|Confirm validity and the proposed deposit.',
 'Add rounded line charges and shipping. Multiply the estimate by the deposit percentage and subtract that amount to show the remainder.',
 'Three items at $80 plus $10 delivery give $250. A 20% deposit is $50, leaving $200.',
 'Is this a final invoice?~No. Issue the appropriate final invoice when the sale is confirmed.|Does a deposit record a payment?~No. It describes a proposed payment term.'),heading:'Proforma invoice · preliminary estimate'},
{...tool(9,'commercial-invoice-generator','Commercial invoice & packing list','Prepare shipment values, origin details, carton references and packed weights for international orders.',
 {...issue,destination:['Destination','London, UK'],goods:rows('Shipment line',{...goods,item:['Description','Cotton bags'],origin:['Country of origin','Portugal'],hs:['HS code or review note','Verify before shipment'],box:['Carton ID','Box 1'],kg:['Unit net weight (kg)',0.4]}),tare:['Total packaging (kg)',0.3]},
 ({goods,tare,destination},{total,items,cash,sum,round,rule})=>{
   rule(goods.every(r=>Number.isInteger(r.qty)),'Use whole units for packing.');
   const net=sum(goods,r=>r.qty*r.kg);
   return {'Goods value':cash(total(goods)),Destination:destination,Contents:items(goods),'Packing list':goods.map(r=>[r.box,r.qty+' × '+r.item,r.origin,r.hs,round(r.qty*r.kg,4)+' kg'].join(' · ')).join('\n'),'Net kg':round(net,4),'Gross kg':round(net+tare,4)};
 },
 'Identify the exporter, buyer and destination.|Enter each carton line with origin, classification and weight.|Verify customs requirements with the carrier.',
 'Sum quantity times unit price for goods value and quantity times unit weight for net weight. Add packaging once for gross weight.',
 'Three units worth $80 each weigh 0.4 kg each. Goods value is $240 and adding 0.3 kg packaging gives 1.5 kg gross.',
 'Does this assign tariff codes?~No. Confirm each code and origin before shipping.|Is this filed with customs?~No. This worksheet needs review for carrier forms, declarations and local requirements.'),heading:'Commercial invoice and packing list · draft'},
{...tool(10,'tax-invoice-generator','Tax invoice generator','Itemise taxable sales at different rates and show the tax collected in each rate band.',
 {...issue,registration:['Tax registration ID','Example registration'],goods:rows('Line',{...goods,tax},{item:'Exempt materials',price:40,qty:1,tax:0})},
 ({registration,goods},{total,items,line,round,cash})=>{
   const bands=new Map();let taxes=0;
   for(const r of goods){const n=round(line(r)*r.tax/100);bands.set(r.tax,(bands.get(r.tax)||0)+n);taxes+=n;}
   return {'Total due':cash(total(goods)+taxes),Registration:registration,'Before tax':cash(total(goods)),Lines:items(goods.map(r=>({...r,item:r.item+' ('+r.tax+'%)'}))),'Tax by rate':[...bands].map(([rate,value])=>rate+'% · '+cash(value)).join('\n'),'Total tax':cash(taxes)};
 },
 'Supply the applicable registration reference.|Enter prices before tax and a rate on each line.|Check each tax band against local invoicing rules.',
 'Round each extended line price, multiply by its own rate and round the tax to cents. Group taxes by rate and add to the subtotal.',
 '$240 at 5% adds $12. Another $40 at zero tax gives a total of $292.',
 'Can I mix rates?~Yes. Add a separate row for each item and rate.|Does this guarantee compliant invoices?~No. Confirm registration, exemptions, required wording and rounding rules in your jurisdiction.'),heading:'Tax invoice'},
{...tool(11,'quote-to-invoice','Quote-to-invoice converter','Convert accepted quote lines into a final invoice with agreed changes, discount and deposit applied.',
 {...issue,quote:['Accepted quote','Q-31'],goods:rows('Accepted item',goods),extra:['Approved additions',60],discount,deposit:['Paid deposit',100]},
 ({goods,quote,extra,discount,deposit},{cash,total,items,round,rule})=>{
   const base=total(goods),off=round(base*discount/100),final=round(base-off+round(extra));
   rule(round(deposit)<=final,'Deposit exceeds the final charge. Check for a customer credit.');
   return {'Balance due':cash(final-round(deposit)),'Source quote':quote,'Accepted items':items(goods),Discount:cash(off),Additions:cash(extra),'Final price':cash(final),'Deposit paid':cash(deposit)};
 },
 'Copy approved items from the quote.|Enter the discount on original items and any agreed additions.|Deduct the paid deposit and check the new reference.',
 'Apply the percentage discount to accepted lines only. Add approved extras, then deduct the deposit. Use agreed tax-inclusive figures where applicable.',
 '$240 quoted less 10% plus $60 extras gives $276. After a $100 deposit the balance is $176.',
 'Does it fetch my quote?~No. Transfer the accepted lines manually so you can exclude rejected options.|Does the discount cover changes?~No. Enter extras at their final agreed amount.'),heading:'Invoice for accepted quote'},

tool(12,'paypal-invoice-fee-calculator','PayPal invoice fee calculator','Estimate what reaches your account and the invoice amount needed for a target payout.',
 {...money,amount:['Invoice value',100],rate:['Percentage fee (%)',3,0,99],fixed:['Fixed charge',0.3],target:['Desired payout',97]},
 ({amount,rate,fixed,target},{cash,round,up})=>{
   const fee=round(round(amount)*rate/100)+round(fixed);
   return {'Net proceeds':cash(round(amount)-fee),'Processing fee':cash(fee),'Invoice for target':cash(target===0?0:up((round(target)+round(fixed))*100/(1-rate/100))/100)};
 },
 'Check the fee schedule for your account.|Enter the percentage and fixed components.|Compare the payout with your target.',
 'Deduct the rounded percentage charge and fixed fee. For a target, divide target plus fixed fee by one minus the fee fraction and round up to cents.',
 'With illustrative fees of 3% plus $0.30, a $100 invoice yields $96.70. For $97 net, budget $100.31.',
 'Are these live PayPal rates?~No. Enter the rates for your region and transaction type.|Can I pass fees to a buyer?~Check local law and provider terms before changing customer prices.'),
tool(13,'profit-margin-markup-calculator','Profit margin and markup calculator','Convert between cost, selling price, markup and gross margin.',
 {...money,cost:['Unit cost',60,0.01],mode:['Known figure','Sale price',['Sale price','Margin %','Markup %']],value:['Selling price or percent',80]},
 ({cost,mode,value},{rule,round,cash,pct})=>{
   const c=round(cost);rule(mode!=='Margin %'||value<100,'Margin must be below 100%.');
   const price=round(mode==='Sale price'?value:mode==='Margin %'?c/(1-value/100):c*(1+value/100));
   return {'Sale price':cash(price),Profit:cash(price-c),Margin:price?pct(100*(price-c)/price):'Undefined at zero sales',Markup:pct(100*(price-c)/c)};
 },
 'Enter the cost per unit.|Select the figure you know.|Compare profit against both revenue and cost.',
 'Profit equals price minus cost. Margin divides profit by price. Markup divides profit by cost. To price for margin, divide cost by one minus the target fraction.',
 'Buy for $60 and sell for $80. The $20 profit is 25% margin and 33.33% markup.',
 'Can margin be negative?~Yes. Selling below cost creates a loss.|Why is 100% margin unavailable?~With positive costs, no finite price yields a 100% gross margin.'),
tool(14,'sales-commission-calculator','Sales commission calculator','Calculate a flat commission or separate rates above and below a sales threshold.',
 {...money,sales:['Eligible sales',12000],threshold:['Tier boundary',10000],low:['Base rate (%)',5,0,100],high:['Rate above boundary (%)',8,0,100]},
 ({sales,threshold,low,high},{cash,round})=>{
   const first=round(Math.min(sales,threshold)*low/100),next=round(Math.max(0,sales-threshold)*high/100);
   return {Commission:cash(first+next),'Base tier':cash(first),'Upper tier':cash(next)};
 },
 'Exclude refunds from eligible sales.|Set the boundary and rates.|Compare each tier with your commission statement.',
 'Apply the base rate up to the boundary and the upper rate only to excess sales. Round each tier to cents.',
 '$10,000 at 5% plus $2,000 at 8% pays $500 + $160 = $660.',
 'How do I use one rate?~Set both rates to the same percentage.|Is the top tier retroactive?~No. Only the portion above the threshold earns the upper rate.'),
tool(15,'tip-pool-calculator','Tip pool calculator','Divide tips by hours, share weights or equal participation without losing rounding cents.',
 {...money,pool:['Tips to split',100],basis:['Split method','Hours',['Hours','Shares','Equal']],staff:rows('Participant',{name:['Name','Alex'],weight:['Hours or shares',6]},{name:'Jo',weight:4})},
 ({pool,basis,staff},{cash,round,sum,rule})=>{
   const weights=staff.map(r=>basis==='Equal'?1:r.weight),total=sum(weights,n=>n);
   rule(total>0,'Enter some hours or shares.');
   const cents=Math.round(round(pool)*100);
   const units=weights.map((w,i)=>{const v=cents*w/total;return {i,n:Math.floor(v),rest:v%1}});
   const remaining=cents-sum(units,r=>r.n);
   for(const r of units.slice().sort((a,b)=>b.rest-a.rest).slice(0,remaining))r.n++;
   return {'Distributed':cash(sum(units,r=>r.n)/100),Allocation:units.map(r=>staff[r.i].name+' · '+cash(r.n/100)).join('\n')};
 },
 'Enter distributable tips.|Add eligible people and choose the basis.|Verify the allocation before paying out.',
 'Multiply the pool by each weight divided by total weight. Allocate leftover cents to the largest fractional remainders, breaking ties in input order.',
 '$100 shared across 6 and 4 hours gives $60 and $40 respectively.',
 'Can I split equally?~Choose Equal to give everyone the same weight.|Who can participate?~Eligibility varies. Check local wage and tip rules first.'),
tool(16,'booth-rent-vs-commission','Booth rent vs commission calculator','Compare take-home earnings from renting a salon station with a commission split.',
 {...money,revenue:['Weekly sales',1500],rent:['Weekly rent',300],cost:['Renter supplies',100],share:['Your commission (%)',60,0,100]},
 ({revenue,rent,cost,share},{cash})=>({'Rental net':cash(revenue-rent-cost),'Commission income':cash(revenue*share/100),'Rental advantage':cash(revenue*(1-share/100)-rent-cost),'Equal earnings at':share===100?(rent+cost?'Rental always costs more':'All sales levels'):cash((rent+cost)/(1-share/100))}),
 'Choose a representative week.|Include costs you pay only as a renter.|Compare the crossover with your actual bookings.',
 'Rental income equals sales less rent and supplies. Commission equals sales times your share. Divide fixed costs by the share paid to the salon to find crossover sales.',
 'On $1,500 sales the renter keeps $1,100 after $400 costs. A 60% split pays $900. Both options pay equally at $1,000 sales.',
 'Which percentage do I enter?~Use the share paid to you.|Are tips included?~Exclude tips retained equally under both arrangements.'),
tool(17,'take-home-pay-calculator','Take-home pay calculator','Estimate pay after deductions with an editable withholding rate and pay frequency.',
 {...money,gross:['Gross per payday',2000,0.01],before:['Pre-tax deductions',100],rate:['Withholding (%)',20,0,100],after:['Post-tax deductions',50],periods:['Paydays per year',26,1,366,true]},
 ({gross,before,rate,after,periods},{cash,rule,round})=>{
   const base=round(round(gross)-round(before));rule(base>=0,'Pre-tax deductions exceed pay.');
   const tax=round(base*rate/100),net=round(base-tax-round(after));rule(net>=0,'Deductions exceed pay.');
   return {'Net per payday':cash(net),Withheld:cash(tax),'Annual net':cash(net*periods),'Average monthly net':cash(net*periods/12)};
 },
 'Start with one gross payslip.|Separate deductions made before and after withholding.|Set the number of paydays in the year.',
 'Subtract pre-tax deductions, apply your effective withholding percentage and subtract remaining deductions. Multiply take-home pay by pay frequency.',
 '$2,000 less $100 leaves $1,900. Withhold $380 and subtract another $50 to take home $1,470.',
 'Does this apply tax brackets?~No. Supply an effective rate from a payslip or payroll estimate.|How often is fortnightly pay?~Usually 26 payments per year. Check for an extra payday.'),
tool(18,'international-payment-fees','International payment fee comparison','Compare cross-border payouts using quoted rates, fixed fees and exchange spreads.',
 {source:['Source currency','USD'],currency:['Payout currency','GBP',['GBP','USD','EUR','CAD','AUD','NZD','INR','ZAR']],amount:['Amount sent',1000,0.01],mid:['Reference rate per source unit',0.8,0.000001],offers:rows('Provider',{name:['Provider','Option A'],rate:['Quoted rate',0.78,0.000001],fee:['Fee (%)',1,0,100],fixed:['Fixed fee in source currency',0]},{name:'Option B',rate:0.79,fee:0,fixed:10})},
 ({amount,mid,offers,source},{cash,round,pct,rule})=>{
   const ranked=offers.map(o=>{
     const left=round(amount-round(amount*o.fee/100)-o.fixed);rule(left>=0,'Fees exceed the sent amount.');
     return {name:o.name,net:round(left*o.rate),spread:pct(100*(mid-o.rate)/mid)};
   }).sort((a,b)=>b.net-a.net);
   return {'Best payout':cash(ranked[0].net),Provider:ranked[0].name,'Reference value':cash(amount*mid),['Payout and rate spread per '+source]:ranked.map(o=>o.name+' · '+cash(o.net)+' · '+o.spread).join('\n')};
 },
 'Use quotes for the same currency pair.|Enter source fees and destination units per source unit.|Compare net receipts and rate spreads.',
 'Subtract percentage and fixed fees before conversion. Multiply by the quoted rate. Spread equals the reference rate minus the quote divided by the reference rate, expressed as a percentage.',
 'On $1,000, a $10 fee leaves $990. At £0.79 per dollar the payout is £782.10 versus £772.20 at £0.78.',
 'Are rates updated automatically?~No. Use quotes obtained at the same time.|Which way round is the rate?~Enter how much payout currency one source unit buys.'),
tool(19,'menu-recipe-pricing','Menu and recipe pricing calculator','Cost a recipe by ingredient and find a menu price for your food cost target.',
 {...money,portions:['Servings',8,1,10000,true],target:['Food cost target (%)',25,0.01,100],parts:rows('Ingredient',{item:['Ingredient','Rice'],cost:['Pack price',10],size:['Pack weight (g)',1000,0.001],used:['Used (g)',400]},{item:'Vegetables',cost:8,size:500,used:250})},
 ({parts,portions,target},{cash,sum,up})=>{
   const cost=sum(parts,r=>r.cost*r.used/r.size);
   return {'Price per serving':cash(up(cost/portions*10000/target)/100),'Batch cost':cash(cost),'Food per serving':cash(cost/portions),Ingredients:parts.map(r=>r.item+' · '+cash(r.cost*r.used/r.size)).join('\n')};
 },
 'Weigh ingredients in matching units.|Enter the finished serving count.|Set an ingredient cost target and review the menu price.',
 'Prorate pack prices by quantity used. Divide total cost by servings, then divide by the target food cost fraction and round the price up to a cent.',
 '$4 of rice plus $4 of vegetables makes eight $1 servings. At a 25% food cost target each serving sells for $4.',
 'Does this include labour?~No. Check that the remaining sales revenue covers staffing and overhead.|Can I enter millilitres?~Yes, provided both quantities on that line use millilitres.')
];
