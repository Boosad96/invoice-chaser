import {tool,money,rows} from './model.js';

const length=['Length (m)',10,0.001],width=['Width (m)',4,0.001];
const waste=['Extra material (%)',10,0,100];
const bag=['Bag weight (kg)',20,0.001];
const area=['Area (m²)',20,0.001];
export const trades=[
tool(43,'pipe-bedding-calculator','Pipe bedding calculator','Estimate the volume of granular material under and around a buried pipe, allowing for pipe displacement.',
 {length,w:['Trench width (mm)',500,1],diameter:['Outside pipe diameter (mm)',200,1],base:['Depth below pipe (mm)',100],cover:['Depth above pipe (mm)',100],waste},
 ({length,w,diameter,base,cover,waste},{round,rule})=>{
   rule(w>=diameter,'Pipe does not fit inside this trench.');
   const bed=length*w*base/1e6,pipe=length*Math.PI*diameter**2/4e6;
   const side=length*w*(diameter+cover)/1e6-pipe;
   return {'Order volume (m³)':round((bed+side)*(1+waste/100),4),'Base only (m³)':round(bed,4),'Sides and cover (m³)':round(side,4),'Pipe displacement (m³)':round(pipe,4)};
 },
 'Measure a straight trench run.|Use the outside diameter and specified depths.|Check bedding and surround separately before ordering.',
 'Multiply the trench length by width and full filled depth in metres. Subtract the pipe cylinder, π × radius squared × length, then apply the allowance.',
 'A 10 m trench 0.5 m wide and 0.4 m deep holds 2 m³. A 0.2 m pipe displaces 0.3142 m³. Adding 10% gives 1.8544 m³.',
 'Which diameter matters?~Use the outside diameter including the pipe wall.|Does this determine burial depth?~No. Take the specified base and cover depths from the approved design.'),
tool(44,'roof-batten-calculator','Roof batten calculator','Plan batten rows from the measured roof slope and the approved maximum gauge.',
 {span:['First to last batten along slope (m)',4.2,0.001],length:['Eaves length per face (m)',8,0.001],gauge:['Maximum gauge (mm)',330,1],faces:['Identical roof faces',2,1,100,true],stock:['Stock length (m)',4,0.01],waste},
 ({span,length,gauge,faces,stock,waste},{up,round})=>{
   const gaps=up(span*1000/gauge),pieces=up(length/stock)*(gaps+1)*faces;
   return {'Stock lengths':up(pieces*(1+waste/100)),'Rows per face':gaps+1,'Even gauge (mm)':round(span*1000/gaps,3),'Installed linear metres':round((gaps+1)*faces*length,3)};
 },
 'Measure along the slope between the end rows.|Enter the gauge allowed for your tile system.|Count stock lengths separately for each row and face.',
 'Round slope distance divided by maximum gauge up to a whole number of gaps. Add one row. Round stock per row up before applying the waste percentage.',
 '4,200 mm divided by 330 needs 13 gaps and 14 rows. Two 8 m faces need 56 four-metre lengths before waste, or 62 with 10%.',
 'Does this select the batten size?~No. Confirm grade, span, fixing and gauge with the roof specification.|Are offcuts reused?~The count starts each row with fresh stock. Check permitted joints on site.'),
tool(45,'mortar-calculator','Mortar mix calculator','Estimate wet mortar from masonry and joint dimensions, then split dry material into cement and sand.',
 {count:['Units laid',500,1,1e7,true],l:['Unit length (mm)',215,1],h:['Unit height (mm)',65,1],depth:['Bed width (mm)',102.5,1],joint:['Joint thickness (mm)',10,0.1],dry:['Dry volume factor',1.33,1,5],ratio:['Sand parts per cement part',4,0.1],density:['Loose cement kg per m³',1440,1],bag:['Cement bag (kg)',25,0.01],waste},
 ({count,l,h,depth,joint,dry,ratio,density,bag,waste},{up,round})=>{
   const wet=count*((l+joint)*(h+joint)-l*h)*depth/1e9*(1+waste/100),cement=wet*dry/(1+ratio);
   return {'Cement bags':up(cement*density/bag),'Wet mortar (litres)':round(wet*1000),'Cement (kg)':round(cement*density),'Dry sand (m³)':round(cement*ratio,4)};
 },
 'Count masonry units and measure their faces.|Set the bed width and full joint thickness.|Use the specified mix ratio, dry factor and bulk density.',
 'Subtract each bare face from the area including one bed and one head joint. Multiply by bed width, count and waste. Convert to dry volume and split by parts.',
 '500 units of 215 × 65 mm with 10 mm joints and 102.5 mm full beds need 163.49 litres including 10% waste. At 1.33 dry factor and 1 to 4 mix, order three 25 kg cement bags at 1,440 kg/m³.',
 'Can I use this for hollow blocks?~The model assumes full beds. Face-shell bedding needs a different takeoff.|Is the mix specified for my wall?~No. Follow the approved mortar specification and supplier data.'),
tool(46,'soffit-fascia-calculator','Soffit and fascia calculator','Count soffit panels cut across the overhang and fascia lengths along each roof edge.',
 {length:['Length of one edge (m)',10,0.001],runs:['Matching edges',2,1,100,true],depth:['Overhang (mm)',450,1],cover:['Panel cover width (mm)',300,1],panel:['Panel stock length (mm)',3000,1],fascia:['Fascia stock length (m)',4,0.01],waste},
 ({length,runs,depth,cover,panel,fascia,waste},{up,rule})=>{
   const cuts=Math.floor(panel/depth);rule(cuts>0,'Panel stock is shorter than the overhang.');
   const strips=up(length*1000/cover)*runs;
   return {'Soffit panels':up(up(strips/cuts)*(1+waste/100)),'Installed strips':strips,'Cuts per panel':cuts,'Fascia lengths':up(up(length/fascia)*runs*(1+waste/100))};
 },
 'Measure each matching edge and projection.|Use installed panel cover width.|Check whole cuts and fascia stock lengths.',
 'Round strips up per edge. Divide total strips by the whole cuts available per panel. Round fascia stock up separately per edge and apply waste to each stock count.',
 'Two 10 m edges at 300 mm cover need 68 strips. Each 3 m board yields six 450 mm strips. Twelve panels plus 10% rounds up to 14.',
 'Is blade width included?~No. Allow for trimming when checking cuts per panel.|Does this size ventilation?~No. Confirm airflow and vent placement separately.'),
tool(47,'reinforcement-mesh-calculator','Reinforcement mesh calculator','Lay out overlapping reinforcement sheets on a rectangular footprint and compare orientations.',
 {length,width,l:['Sheet length (m)',4.8,0.01],w:['Sheet width (m)',2.4,0.01],lap:['Specified overlap (mm)',300]},
 ({length,width,l,w,lap},{up,rule})=>{
   const overlap=lap/1000;rule(overlap<Math.min(l,w),'Overlap must be smaller than both sheet dimensions.');
   const count=(span,size)=>1+up(Math.max(0,span-size)/(size-overlap));
   const x=count(length,l),y=count(width,w),a=count(length,w),b=count(width,l);
   return {'Sheets as entered':x*y,'Grid as entered':x+' × '+y,'Rotated sheet count':a*b,'Rotated grid':a+' × '+b};
 },
 'Measure the area requiring mesh.|Enter actual sheet size and specified lap.|Compare both orientations only if rotation is permitted.',
 'The first sheet covers its full dimension. Divide each remaining span by sheet size less overlap and round up. Multiply the two grid counts.',
 'A 10 × 4 m area with 4.8 × 2.4 m sheets and 300 mm laps needs a 3 × 2 grid. Rotating gives 5 × 1 if permitted.',
 'Can I always rotate sheets?~No. Reinforcement direction can be structural. Follow the engineer’s drawings.|Does this set the lap?~No. Use the specified lap and check edge cover separately.'),
tool(48,'roofing-felt-calculator','Roofing felt calculator','Allow for side laps and end joints when ordering underlay rolls for a rectangular roof face.',
 {length:['Eaves run (m)',10,0.01],slope:['Slope length (m)',4,0.01],roll:['Roll length (m)',15,0.01],width:['Roll width (m)',1,0.01],side:['Side lap (mm)',100],end:['End lap (mm)',150]},
 ({length,slope,roll,width,side,end},{rule,up,round})=>{
   rule(side<width*1000 && end<roll*1000,'Laps must leave positive coverage.');
   const courses=1+up(Math.max(0,slope-width)/(width-side/1000));
   const full=up(Math.max(0,length-roll)/(roll-end/1000)),tail=length-full*(roll-end/1000);
   rule(courses<1e7 && full<1e7,'Check dimensions and overlaps.');
   const cuts=Math.max(1,Math.floor(roll/tail+1e-10));
   return {'Rolls required':courses*full+up(courses/cuts),Courses:courses,'End joints per course':full,'Last cut per course (m)':round(tail,4),'Total installed length including laps (m)':round(courses*(length+full*end/1000),3)};
 },
 'Measure one face along eaves and slope.|Set laps from the membrane instructions.|Review the cut length and end joints.',
 'The first course covers a full width. Additional courses lose the side lap. Lay full roll lengths along each run until one last piece fits, allowing an end lap per join. Group identical last cuts by roll.',
 'A 4 m slope with 1 m rolls and 100 mm side laps takes 5 courses. Each 10 m run needs one cut from a 15 m roll, so order 5 rolls without extra joints.',
 'Why is total area alone insufficient?~Offcuts can be too short for the planned seams.|Does this include valleys?~No. Measure ridges, flashing and complex details separately.'),

tool(49,'skirting-board-calculator','Skirting board and trim calculator','Plan trim cuts around doorways and reuse leftover lengths across wall sections.',
 {walls:rows('Wall section',{length:['Run (m)',3,0.001],gap:['Opening at end (m)',0],count:['Identical runs',2,1,100,true]},{length:2,gap:0.8,count:1},{length:1,gap:0,count:1}),stock:['Stock length (m)',4.2,0.01],kerf:['Saw width (mm)',3],waste},
 ({walls,stock,kerf,waste},{rule,up,round})=>{
   let full=0,metres=0;
   const pieces=[],free=[];
   for(const w of walls){
     rule(w.length>=w.gap,'Opening exceeds the wall section.');
     const run=w.length-w.gap,n=Math.floor(run/stock),rest=run-n*stock;
     metres+=run*w.count; full+=n*w.count;
     if(rest>1e-9)for(let i=0;i<w.count;i++)pieces.push(rest);
   }
   rule(pieces.length<=1000,'Split the job into smaller groups of cuts.');
   for(const p of pieces.sort((a,b)=>b-a)){
     const bin=free.findIndex(left=>left+1e-9>=p+kerf/1000);
     if(bin<0)free.push(stock-p);else free[bin]-=p+kerf/1000;
   }
   const boards=full+free.length;
   return {'Lengths to buy':up(boards*(1+waste/100)),'Net metres':round(metres,3),'Lengths before spares':boards,'Cuts from stock (m)':pieces.map(v=>round(v,3)).join(', ')||'Whole lengths only'};
 },
 'Split walls at doorways and corners.|Deduct each opening once.|Check the longest cuts and allow for mitres.',
 'Use whole lengths for long runs. Place remaining cuts longest first on the first board with space, allowing one saw width between pieces. Round up after adding spare stock.',
 'Two 3 m pieces and cuts of 1.2 m and 1 m need three 4.2 m lengths with a 3 mm saw gap. A 10% allowance rounds the order to four.',
 'Does this find the fewest possible boards?~It estimates a practical longest-first layout. Other layouts may use fewer boards.|How do I handle a central door?~Enter the clear wall length on each side as separate runs with zero opening.'),
tool(50,'wall-render-calculator','Wall render calculator','Estimate wet volume and bag costs for several render coats with different coverage rates.',
 {...money,area,openings:['Openings (m²)',2],coats:rows('Coat',{name:['Layer','Base'],depth:['Thickness (mm)',10,0.01],yieldL:['Litres per bag',15,0.01],price:['Bag price',12]},{name:'Finish',depth:3,yieldL:12,price:15}),waste},
 ({area,openings,coats,waste},{rule,cash,round,up})=>{
   rule(area>=openings,'Openings exceed wall area.');
   let litres=0,cost=0;
   const layers=coats.map(c=>{
     const amount=(area-openings)*c.depth*(1+waste/100),bags=up(amount/c.yieldL);
     litres+=amount;cost+=round(bags*c.price);
     return c.name+' · '+round(amount)+' L · '+bags+' bags · '+cash(bags*c.price);
   });
   return {'Bag cost':cash(cost),'Mixed litres':round(litres),Layers:layers.join('\n')};
 },
 'Measure the wall and openings.|Enter thickness and mixed yield for each layer.|Order whole bags separately for each product.',
 'One millimetre over one square metre uses one litre. Multiply net area by depth and waste factor. Divide each coat by its own bag yield and round up.',
 'On 18 m² with 10% extra, a 10 mm base takes 198 L and a 3 mm finish takes 59.4 L. Fourteen $12 bags and five $15 bags cost $243.',
 'Can I use bag weight as yield?~No. Find the mixed volume on the product sheet.|Does this include scaffolding?~The estimate covers the listed render bags only.'),
tool(51,'tile-backer-board-calculator','Tile backer board calculator','Lay out boards and estimate fixings and seam tape for rectangular tiled surfaces.',
 {length:['Length (m)',3,0.001],width:['Width (m)',2,0.001],l:['Panel length (m)',1.2,0.01],w:['Panel width (m)',0.9,0.01],fix:['Fixings per board',20,1,10000,true],roll:['Tape per roll (m)',10,0.01],waste},
 ({length,width,l,w,fix,roll,waste},{round,up})=>{
   const x=up(length/l),y=up(width/w),seams=(x-1)*width+(y-1)*length;
   return {'Boards to order':up(x*y*(1+waste/100)),'Layout':x+' × '+y,'Fixings allowance':x*y*fix,'Internal seam metres':round(seams,3),'Tape rolls':up(seams*(1+waste/100)/roll)};
 },
 'Measure the area and choose panel orientation.|Enter fasteners per full board and tape roll length.|Check joint staggering against installation instructions.',
 'Round board positions up along each edge. Count fixings for all installed positions. Internal seams run along every shared grid edge. Add waste to boards and tape.',
 'A 3 × 2 m area laid with 1.2 × 0.9 m boards has 9 positions and 10 m of seams. With 10% waste order 10 boards and two 10 m rolls.',
 'Are perimeter joints counted?~No. Add perimeter detailing separately.|Are offcuts reused?~The rectangular grid reserves a new board for each position, including cuts.'),
tool(52,'tile-grout-calculator','Tile grout calculator','Estimate joint fill from tile size, spacing, depth and mixed grout density.',
 {area,l:['Tile length (mm)',300,0.1],w:['Tile width (mm)',300,0.1],gap:['Joint width (mm)',3,0.01],depth:['Filled depth (mm)',6,0.01],density:['Grout kg per litre',1.6,0.01],bag:['Pack (kg)',2,0.01],waste},
 ({area,l,w,gap,depth,density,bag,waste},{up,round,pct})=>{
   const fraction=1-l*w/((l+gap)*(w+gap)),litres=area*fraction*depth*(1+waste/100),kg=litres*density;
   return {'Packs':up(kg/bag),'Grout kg':round(kg,3),'Grout litres':round(litres,3),'Joint area share':pct(fraction*100)};
 },
 'Measure tile faces without the joints.|Set spacing and actual fill depth.|Use the density and pack size for your grout.',
 'Subtract the tile face area from the repeating tile-plus-joint area and divide by that repeating area. Multiply the fraction by floor area and depth in mm to obtain litres. Add waste and convert to weight.',
 'On 20 m² with 300 mm tiles, 3 mm joints, 6 mm depth and 10% extra, allow about 2.60 L. At 1.6 kg per litre that requires three 2 kg packs.',
 'Is this tile adhesive?~No. Grout fills the spaces between tiles.|Does it include flexible edge joints?~Exclude those from your grout area and estimate sealant separately.'),
tool(53,'self-levelling-compound','Self-levelling compound calculator','Combine floor zones of different depths to estimate leveller weight and whole bags.',
 {zones:rows('Floor zone',{area,depth:['Average fill (mm)',3]},{area:5,depth:8}),usage:['kg per m² per mm',1.6,0.001],bag,waste},
 ({zones,usage,bag,waste},{sum,up,round})=>{
   const volume=sum(zones,r=>r.area*r.depth),kg=volume*usage*(1+waste/100);
   return {'Bags to buy':up(kg/bag),'Weight with allowance (kg)':round(kg),'Fill volume (L)':round(volume),'Area-weighted depth (mm)':round(volume/sum(zones,r=>r.area))};
 },
 'Divide the floor into non-overlapping zones.|Measure average fill within each zone.|Use the product’s consumption rate and bag size.',
 'Sum each area times its own depth. Multiply the combined litre volume by the stated kg per square metre per mm, add waste and round bags up.',
 '20 m² at 3 mm plus 5 m² at 8 mm gives 100 L of fill. At 1.6 kg per litre with 10% waste, 176 kg needs nine 20 kg bags.',
 'Can I average my depth readings?~Only when each reading represents an equal area. Otherwise divide the floor into zones.|Can I pour any depth?~Check the permitted layer thickness and preparation requirements on the label.'),


tool(54,'turf-sod-calculator','Turf and sod calculator','Turn lawn measurements into rolls or full pallets and compare the cost of both orders.',
 {...money,length,width,exclude:['Beds and paths (m²)',4],waste,roll:['Coverage per roll (m²)',1,0.001],size:['Rolls per pallet',30,1,10000,true],unit:['Price per loose roll',5],bulk:['Price per full pallet',135]},
 ({length,width,exclude,waste,roll,size,unit,bulk},{round,cash,up,rule})=>{
   const net=length*width-exclude;
   rule(net>=0,'The excluded area exceeds the plot.');
   const rolls=up(net*(1+waste/100)/roll),pallets=up(rolls/size);
   return {'Rolls required':rolls,'Lawn area (m²)':round(net),'Loose roll cost':cash(rolls*unit),'Full pallets':pallets,'Extra rolls on pallets':pallets*size-rolls,'Pallet order cost':cash(pallets*bulk)};
 },
 'Measure the rectangle and subtract beds and paths.|Check the roll coverage and pallet count with your supplier.|Set a cutting allowance and compare the two order prices.',
 'Subtract exclusions from length times width. Add the cutting percentage, divide by roll coverage and round up. Divide rolls by pallet size and round up again. Multiply each count by its own price.',
 'A 10 × 4 m plot minus 4 m² leaves 36 m². Adding 10% gives 39.6 m². At 1 m² each, 40 rolls cost $200 at $5 each. Two pallets of 30 cost $270 at $135 each.',
 'Can I mix pallets and loose rolls?~If the supplier allows it, buy whole pallets up to the required count and order the remaining rolls separately.|Does the price include delivery?~Only if your unit prices include it. Ask about delivery charges before quoting.'),
tool(55,'grass-seed-calculator','Grass seed calculator','Combine bare ground and overseeding at separate sowing rates to size a seed order.',
 {fresh:['New lawn (m²)',100],existing:['Existing lawn (m²)',50],start:['New lawn rate (g/m²)',35,0.01],over:['Overseeding rate (g/m²)',20,0.01],pack:['Pack weight (kg)',2,0.001]},
 ({fresh,existing,start,over,pack},{round,up})=>{
   const a=fresh*start/1000,b=existing*over/1000,count=up((a+b)/pack);
   return {'Packs to buy':count,'New lawn (kg)':round(a,4),'Overseeding (kg)':round(b,4),'Seed required (kg)':round(a+b,4),'Spare seed (kg)':round(count*pack-a-b,4)};
 },
 'Measure bare and established sections separately.|Enter both sowing rates from the seed label.|Enter the size of one pack in kilograms.',
 'Multiply each area by its sowing rate in grams per square metre. Add the weights, divide by 1,000 for kilograms, then divide by pack weight and round up.',
 '100 m² at 35 g/m² needs 3.5 kg and 50 m² at 20 g/m² needs 1 kg. Buy three 2 kg packs for the combined 4.5 kg.',
 'Can I use this for overseeding only?~Enter zero for new lawn and use the overseeding rate on your packet.|What if I need two seed mixes?~Calculate each mix separately so spare seed from one type cannot offset another.'),
tool(56,'french-drain-gravel-calculator','French drain gravel calculator','Estimate washed stone and fabric for a wrapped drain with one continuous pipe.',
 {length,w:['Stone bed width (mm)',300,1],h:['Stone bed depth (mm)',500,1],d:['Outside pipe diameter (mm)',100,1],waste,lap:['Fabric overlap on top (mm)',200],fabric:['Fabric roll width (m)',2,0.01],roll:['Fabric roll length (m)',25,0.01],end:['End joint overlap (mm)',300]},
 ({length,w,h,d,waste,lap,fabric,roll,end},{round,up,rule})=>{
   rule(d<=Math.min(w,h),'Pipe must fit inside the stone bed.');
   const wrap=(2*(w+h)+lap)/1000;
   rule(fabric>=wrap,'Use fabric at least '+round(wrap,4)+' m wide to wrap the section in one piece.');
   const strips=Math.floor(fabric/wrap+1e-12);
   rule(end<roll*1000,'End overlap must be shorter than the roll.');
   const joints=up(Math.max(0,length-roll)/(roll-end/1000));
   const gravel=length*(w*h-Math.PI*d*d/4)/1e6;
   return {'Stone to order (m³)':round(gravel*(1+waste/100),4),'Stone before allowance (m³)':round(gravel,4),'Fabric strip width (m)':round(wrap,4),'Continuous strips across roll':strips,'Rolls required':up((1+joints)/strips),'End joints':joints,'Fabric used (m²)':round(wrap*(length+joints*end/1000),3)};
 },
 'Measure the rectangular stone section and run length.|Enter the outside pipe size and stone allowance.|Check the fabric width and length against the required wrap.',
 'Subtract the circular pipe area (π × diameter² ÷ 4) from the stone cross section in metres. Multiply by run length and add allowance. Fabric wraps both sides, base and top plus one overlap. Each extra strip adds a roll length less one end lap. Divide strips needed by the whole strips across one roll and round up.',
 'For 10 m of 300 × 500 mm bed with a 100 mm pipe, stone fills 1.4215 m³ before waste and 1.5636 m³ with 10% extra. A 200 mm lap gives a 1.8 m wrap, using 18 m² of fabric.',
 'Does this size the drain?~No. Confirm pipe size, discharge, slope and local drainage rules separately.|What if the roll is shorter than the trench?~Set the end overlap for each joint. If joints are prohibited, order a continuous length.'),
tool(57,'snow-removal-pricing','Snow removal pricing calculator','Compare hourly, per-visit and fixed seasonal prices at your expected number of callouts.',
 {...money,visits:['Callouts this season',12,1,10000,true],minutes:['Minutes per visit',45,1],hourly:['Hourly charge',80],salt:['De-icing charge per visit',10],flat:['All-in price per visit',75],season:['All-in seasonal price',900]},
 ({visits,minutes,hourly,salt,flat,season},{cash,round})=>{
   const hourlyVisit=round(minutes*hourly/60+salt);
   return {'Season at hourly rate':cash(visits*hourlyVisit),'One timed visit including de-icing':cash(hourlyVisit),'Season at per-visit rate':cash(visits*flat),'Fixed season':cash(season),'Fixed price per expected visit':cash(season/visits),'Visits to equal fixed price at per-visit rate':flat?round(season/flat):'No positive per-visit charge'};
 },
 'Count expected callouts, including repeat passes.|Set minutes, hourly price and de-icing charge.|Compare with all-inclusive visit and seasonal quotes for the same work.',
 'Multiply minutes by the hourly rate divided by 60 and add de-icing. Round each timed visit to cents. Multiply each variable visit price by expected visits. Divide the seasonal price by the flat visit price to find the crossover.',
 'At $80 an hour, 45 minutes costs $60. Add $10 for salt to reach $70. Twelve visits cost $840 hourly or $900 at $75 per visit, equal to a $900 season.',
 'What if one storm needs several passes?~Count every billable pass as a visit under the relevant contract.|Are depth surcharges included?~Use prices for one snow depth band. Check contract limits before comparing with a fixed season.'),
tool(58,'lawn-mowing-cost-calculator','Lawn mowing cost calculator','Estimate cutting time from mower width and speed, then price the visit and the full mowing schedule.',
 {...money,area:['Grass area (m²)',1000,0.01],deck:['Cutting width (cm)',50,1],speed:['Mowing speed (km/h)',4,0.01],eff:['Field efficiency (%)',75,0.01,100],extra:['Travel, trimming and setup (min)',20],rate:['Labour charge per hour',40],machine:['Mower cost per cutting hour',12],trip:['Vehicle cost per visit',5],visits:['Visits',10,1,10000,true]},
 ({area,deck,speed,eff,extra,rate,machine,trip,visits},{cash,round})=>{
   const capacity=deck/100*speed*1000*eff/100,hours=area/capacity,time=hours+extra/60;
   const cost=round(time*rate+machine*hours+trip);
   return {'Price per visit':cash(cost),'Area per cutting hour (m²)':round(capacity),'Mowing minutes':round(hours*60),'Total minutes per visit':round(time*60),'Schedule total':cash(cost*visits)};
 },
 'Measure grass only and check the cutting width.|Estimate working speed and efficiency after turns and overlap.|Add non-cutting time, your labour charge, costs and number of visits.',
 'Multiply width in metres by speed in metres per hour and the efficiency fraction. Divide area by this hourly coverage. Charge labour on all time, mower cost on cutting time and vehicle cost once. Multiply the rounded visit price by visit count.',
 'A 50 cm mower at 4 km/h and 75% efficiency covers 1,500 m² per hour. For 1,000 m² allow 40 minutes plus 20 minutes of travel and setup. Labour of $40 plus $8 mower cost and $5 travel totals $53, or $530 for ten visits.',
 'How do I estimate efficiency?~Divide actual hourly coverage by straight-line coverage and multiply by 100. Exclude travel and setup from that measurement.|Where does profit go?~Include your target return in the labour charge. The tool adds no automatic markup or tax.')
];
