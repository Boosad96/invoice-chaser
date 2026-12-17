import {tool,money,issue,rows,goods} from './model.js';
import {signature} from './signature.js';

const rate=['Labour per hour',40];
const minimum=['Minimum visit charge',75];
const trip=['Travel charge',20];
export const quotes=[
{...tool(20,'work-order-generator','Work order generator','Prepare a job sheet with site instructions, labour, parts and space for completion sign-off.',
 {...issue,ref:['Work order ID','WO-201'],site:['Site','Unit 4'],task:['Work requested','Replace door closer'],hours:['Labour hours',2],rate,parts:rows('Part',{...goods,item:['Part','Door closer'],price:['Unit price',45],qty:['Quantity',1]})},
 ({site,task,hours,rate,parts},{cash,total,items,round})=>({'Estimated charge':cash(total(parts)+round(hours*rate)),Site:site,Instructions:task,Parts:items(parts),Labour:hours+' h · '+cash(hours*rate),'Completion notes':'____________________________','Accepted by and date':'____________________________'}),
 'Record the job site and requested work.|List parts and expected hours.|Print a copy for completion notes and signatures.',
 'Multiply hours by the hourly rate. Add each part quantity times its unit price. The sign-off lines remain blank for the visit.',
 'A $45 closer and 2 hours at $40 make a $125 work order before tax.',
 'Is a work order an invoice?~It describes the job. Bill the final agreed amount separately.|What if no parts are needed?~Use a zero quantity and describe the work as labour only.'),heading:'Work order'},
{...tool(21,'client-onboarding-checklist','Client onboarding checklist','Assign responsibilities and generate dated requests for client materials and project handover.',
 {client:['Client','Oak Works'],project:['Project','Portfolio launch'],kick:['Kickoff','2026-04-01'],length:['Days to handover',30,1,3650,true],tasks:rows('Request',{name:['Requested item','Approved copy'],owner:['Responsible person','Editor'],day:['Days from kickoff',3,0,3650,true]},{name:'Confirm hosting access',owner:'Client',day:5})},
 ({client,project,kick,length,tasks},{add,rule})=>{
   rule(tasks.every(r=>r.day<=length),'A request falls after handover.');
   return {Handover:add(kick,length),Project:project,Client:client,Kickoff:kick,Checklist:tasks.sort((a,b)=>a.day-b.day).map(r=>'□ '+add(kick,r.day)+' · '+r.owner+' · '+r.name).join('\n'),'Final review':'□ Confirm delivery, transfer files and remove temporary access.'};
 },
 'Set the project kickoff.|Give each request an owner and deadline.|Copy the dated checklist into your welcome document.',
 'Add each task offset to kickoff, sort by due date and check every task fits inside the handover window.',
 'With kickoff April 1 and a 30-day handover window, copy is due April 4 at day 3 and handover is May 1.',
 'Can a deadline be the kickoff day?~Yes. Set its offset to zero.|Should I include passwords?~No. List access requests and use a secure channel for credentials.'),document:true,heading:'Project onboarding'},
signature,
tool(23,'material-labour-cost-calculator','Material and labour cost calculator','Compare estimated job costs with actual labour and supplies by line.',
 {...money,lines:rows('Cost item',{name:['Item or trade','Fitting hours'],plan:['Planned units',4],used:['Actual units',5],price:['Budget per unit',40],actual:['Actual per unit',42]},{name:'Fittings',plan:3,used:3,price:10,actual:10})},
 ({lines},{round,sum,cash})=>{
   const plan=r=>round(r.plan*r.price),actual=r=>round(r.used*r.actual);
   const budget=sum(lines,plan),spent=sum(lines,actual);
   return {'Actual job cost':cash(spent),Budget:cash(budget),'Over budget (negative means saving)':cash(spent-budget),'Cost changes':lines.map(r=>r.name+' · '+cash(actual(r)-plan(r))).join('\n')};
 },
 'List materials and labour separately.|Enter planned and actual quantities and prices.|Check which lines caused an overrun.',
 'Compute planned units times budget price and actual units times actual price on each row. Variance is actual less planned.',
 'Budget 4 hours at $40 and $30 parts. Pay 5 hours at $42 plus $30. Actual cost is $240 against $190 planned.',
 'Can I include a rental?~Use rental days and a daily rate.|What does negative variance mean?~You spent less than planned on that line.'),
tool(24,'pressure-washing-estimate','Pressure washing estimate calculator','Price multiple surfaces with different cleaning rates and a single visit minimum.',
 {...money,areas:rows('Surface',{name:['Surface','Driveway'],area:['Square feet',600],rate:['Price per sq ft',0.25]},{name:'Steps',area:50,rate:0.5}),extra:['Treatment add-ons',15],minimum},
 ({areas,extra,minimum},{cash,sum,round})=>{
   const base=sum(areas,r=>round(r.area*r.rate));
   return {Estimate:cash(Math.max(base,minimum)+extra),Surfaces:areas.map(r=>r.name+' · '+cash(r.area*r.rate)).join('\n'),'Minimum adjustment':cash(Math.max(0,minimum-base)),Treatments:cash(extra)};
 },
 'Measure each surface independently.|Set a price for each finish.|Apply one visit minimum and add treatments.',
 'Add rounded surface charges. Use the greater of that sum or the minimum. Add special treatments last.',
 '600 sq ft at $0.25 and 50 at $0.50 cost $175. A $15 treatment brings the visit to $190.',
 'Is the minimum applied per surface?~No. It applies once to the combined job.|How do I include stain removal?~Enter the additional agreed price under treatments.'),
tool(25,'window-cleaning-estimate','Window cleaning estimate calculator','Price panes by access level, cleaning sides and removable screens.',
 {...money,groups:rows('Pane group',{count:['Panes',12,1,10000,true],sides:['Sides per pane',2,1,2,true],price:['Per side',4],access:['Access premium (%)',25]}),screens:['Screens',6,0,10000,true],per:['Per screen',3]},
 ({groups,screens,per},{cash,sum,round})=>{
   const panes=sum(groups,g=>round(g.count*g.sides*g.price*(1+g.access/100))),extra=round(screens*per);
   return {Estimate:cash(panes+extra),'Pane cleaning':cash(panes),Screens:cash(extra)};
 },
 'Count individual panes by storey.|Choose one or two sides and an agreed access premium.|Add screens separately.',
 'For each group multiply pane count, sides, price per side and one plus the access percentage. Add screen charges.',
 '12 panes × 2 sides × $4 × 1.25 gives $120. Six $3 screens make $138.',
 'Do I count a divided window once?~Count separately priced panes rather than frames.|Do screens get an access premium?~No. Set the screen price to cover that work.'),
tool(26,'house-cleaning-estimate','House cleaning estimate calculator','Turn room times into labour hours, crew duration and a recurring service price.',
 {...money,rooms:rows('Task',{task:['Room or task','Bedroom'],count:['Count',3,0,1000,true],minutes:['Minutes each',30]},{task:'Kitchen',count:1,minutes:60}),crew:['People',2,1,100,true],rate,supplies:['Supplies per visit',10],visits:['Visits per month',4,1,100,true],discount:['Repeat discount on labour (%)',10,0,100]},
 ({rooms,crew,rate,supplies,visits,discount},{cash,round,sum})=>{
   const minutes=sum(rooms,r=>r.count*r.minutes),price=round(round(minutes*rate/60*(1-(visits>1?discount:0)/100))+round(supplies));
   return {'Per visit':cash(price),'Total labour hours':round(minutes/60),'Minutes per person':round(minutes/crew),'Monthly amount':cash(visits*price)};
 },
 'Estimate one person’s minutes per room.|Add special tasks as rows.|Set the crew size and visit frequency.',
 'Sum task minutes times counts. Divide by 60 for labour hours and by crew size for elapsed minutes. Discount labour only for repeat visits.',
 '150 minutes at $40 per hour gives $100. With four visits, 10% off labour and $10 supplies, each visit costs $100.',
 'Does doubling the crew double the price?~No. It reduces elapsed time when work can be split evenly.|What about a one-off clean?~Choose one visit to remove the recurring discount.'),
tool(27,'junk-removal-pricing','Junk removal pricing calculator','Estimate truck trips using both volume and payload limits, then include disposal and labour.',
 {...money,volume:['Load (cubic yards)',16],size:['Truck volume (cubic yards)',10,0.01],weight:['Load weight (tons)',3],limit:['Payload (tons)',1.25,0.01],fee:['Disposal per ton',60],trip,hours:['Person-hours',4],rate},
 ({volume,size,weight,limit,fee,trip,hours,rate},{up,cash,round})=>{
   const trips=up(Math.max(volume/size,weight/limit)),dump=round(weight*fee),travel=round(trips*trip),work=round(hours*rate);
   return {Estimate:cash(dump+travel+work),'Minimum trips':trips,Disposal:cash(dump),Travel:cash(travel),Labour:cash(work)};
 },
 'Estimate weight and loose volume.|Use the vehicle’s rated payload and capacity.|Include disposal charges and total labour.',
 'Round up the larger of volume divided by capacity and weight divided by payload. Add trips times travel charge, disposal by weight and labour.',
 '16 cubic yards need two 10-yard loads, but 3 tons at 1.25 tons per trip need three. $60 travel plus $180 disposal and $160 labour totals $400.',
 'Are these guaranteed trip counts?~No. Bulky items and loading restrictions can require extra trips.|Can I mix tons and tonnes?~No. Use the same weight unit for all inputs.'),
tool(28,'painting-contractor-estimate','Painting contractor estimate','Price a painting job from preparation time, coat coverage, application speed and consumables.',
 {...money,area:['Paintable sq ft',800],coats:['Coats',2,1,100,true],coverage:['Sq ft per gallon',400,0.01],price:['Price per gallon',35],speed:['Sq ft per labour hour',200,0.01],prep:['Preparation hours',2],rate,extra:['Other supplies',20]},
 ({area,coats,coverage,price,speed,prep,rate,extra},{round,cash,up})=>{
   const gallons=up(area*coats/coverage),hours=prep+area*coats/speed;
   return {Estimate:cash(round(gallons*price)+round(hours*rate)+round(extra)),Gallons:gallons,'Labour hours':round(hours),Labour:cash(hours*rate),Paint:cash(gallons*price)};
 },
 'Measure net wall area.|Enter label coverage and realistic working speed.|Add preparation hours and consumables.',
 'Divide coated area by coverage and round up for gallons. Divide the same area by working speed and add prep hours. Price labour, paint and supplies separately.',
 '800 sq ft × 2 coats needs 4 gallons at 400 sq ft per gallon. Eight application hours plus 2 prep hours cost $400. With $140 paint and $20 supplies the estimate is $560.',
 'Where do repairs go?~Include their time in prep and materials in supplies.|Does coverage include waste?~Use an adjusted coverage figure for rough surfaces or expected waste.'),
tool(29,'dimensional-weight-calculator','Dimensional weight calculator','Compare actual parcel weight with volumetric weight under your carrier’s divisor and rounding rules.',
 {system:['Units','in / lb',['in / lb','cm / kg']],l:['Length',20,0.001],w:['Width',12,0.001],h:['Height',10,0.001],divisor:['Carrier divisor',139,0.001],weight:['Actual weight',8],step:['Billing weight increment',1,0.001]},
 ({system,l,w,h,divisor,weight,step},{up,round})=>{
   const dim=l*w*h/divisor,unit=system.split(' / ')[1];
   return {'Billable weight':round(up(Math.max(dim,weight)/step)*step,6)+' '+unit,'Dimensional weight':round(dim,4)+' '+unit,'Pricing basis':dim>weight?'Volume':'Actual weight'};
 },
 'Select one unit system.|Enter carrier-rounded package dimensions and matching divisor.|Compare the chargeable weight with your shipping quote.',
 'Multiply length, width and height. Divide by the carrier divisor and compare with actual weight. Round the larger up to a billing increment.',
 '20 × 12 × 10 inches divided by 139 is 17.27 lb. An 8 lb parcel bills as 18 lb at whole-pound increments.',
 'Does switching units convert my entries?~No. Replace dimensions, actual weight, divisor and increment with matching values.|Is 139 universal?~No. Check the service, route and your account agreement.')
];
