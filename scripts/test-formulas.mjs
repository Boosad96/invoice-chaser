import test from 'node:test';
import assert from 'node:assert/strict';
import {toolPaths} from '../src/catalogue.js';
import {math} from '../src/finance.js';

const defs={};
for(const path of toolPaths.filter(p=>p.startsWith('/diy/'))) {
  const file=await import('../src'+path+'.js');
  const def=Object.values(file).find(v=>v?.calcFn || v?.generatorFn);
  assert.ok(def,path);
  const fn=def.calcFn || def.generatorFn;
  defs[fn.name]=fn;
  if(!def.calcFn) continue;
  for(const t of def.tests) test(def.slug+' · '+t.name,()=>{
    const result=fn(t.input);
    for(const [k,v] of Object.entries(t.expected)) assert.deepEqual(result[k],v,k);
  });
  const primary=fn.name==='calcRateByProfession'?'spacingFt':'lengthFt';
  const at=n=>fn({...def.tests[0].input,[primary]:n});
  test(def.slug+' · zero',()=>{
    const result=at(0);
    const metrics={
      calcRateByProfession:'annualTypical',calcTimesheet:'billableAmount',
      calcTaxSetAside:'totalTax',calcQuarterly:'totalTax',calcTaxDeductions:'otherDeductions'
    };
    if(metrics[fn.name]) assert.equal(result[metrics[fn.name]],0);
    else for(const [field,v] of Object.entries(result)) if(typeof v==='number') assert.equal(v,0,field);
  });
  test(def.slug+' · negative input cannot create work, income or volume',()=>assert.deepEqual(at(-11),at(0)));
  test(def.slug+' · billion-unit input is deterministic and finite',()=>{
    const r=at(1e9);
    assert.deepEqual(r,at(1e9));
    assert.notDeepEqual(r,at(0));
    for(const [k,v] of Object.entries(r)) if(typeof v==='number') assert.ok(Number.isFinite(v),k);
  });
}
assert.equal(Object.keys(defs).length,53);

test('invoice · round at line level before tax',()=>{
  assert.equal(math.line(0.5,0.01),1);
  assert.equal(math.line(1,1.005),101);
  const sub=math.line(3,80)+math.line(1,40);
  assert.equal(sub+math.portion(sub,5),29400);
  assert.equal(math.line(1e9,1.01),101000000000);
  assert.equal(math.line(0,99),0);
  assert.throws(()=>math.line(-1,25));
  assert.throws(()=>math.line(1e10,1e10));
});
test('late fees · charge after grace only and cap nothing implicitly',()=>{
  assert.deepEqual(math.late(2000,35,1.5,0,5),{chargeable:30,monthsStarted:1,fee:0,intDaily:30,intMonthly:30});
  for(const days of [-1,0,4,5]){
    const r=math.late(2000,days,1.5,50,5);
    assert.equal(r.fee+r.intDaily+r.intMonthly,0);
  }
  assert.equal(math.late(1e9,60,2,0,0).intDaily,4e7);
  assert.throws(()=>math.late(-1,1,1,0,0));
});
test('US late fees · calendar days vs months started and half-cent',()=>{
  const r=math.late(1000,31,1.5,10,0);
  assert.equal(r.intDaily+r.fee,25.5);
  assert.equal(r.intMonthly+r.fee,40);
  assert.equal(math.late(1,30,0.5,0,0).intDaily,0.01);
});
test('cash forecast · DST weeks, month rollover and 13-week cutoff',()=>{
  const start=new Date(2026,2,7);
  const row=date=>({date,amt:150});
  const r=math.forecast(start,0,[350],[row('2026-03-06'),row('2026-03-14'),row('2026-06-06')],[row('2026-06-05')]);
  assert.equal(r.weeks[0].inn,150);assert.equal(r.weeks[1].inn,150);
  assert.equal(r.weeks[12].out,500);assert.equal(r.ignored,1);
  assert.equal(math.forecast(start,1e9,[0.005],[],[]).weeks[0].out,0.01);
  assert.throws(()=>math.forecast(start,-1,[],[],[]));
});
test('budget · lowest including zero, residual cents and invalid rates',()=>{
  assert.deepEqual(math.budget([3000,2000],25),{avg:2500,lowest:2000,tax:500,needs:750,wants:450,savings:300,buffer:500});
  assert.equal(math.budget([0,7800],25).needs,0);
  for(const n of [0.01,0.05,1.005,1e9]) {
    const b=math.budget([n],25);
    assert.equal(math.cents(b.tax+b.needs+b.wants+b.savings),math.cents(n));
  }
  assert.throws(()=>math.budget([-1,500],10));
  assert.throws(()=>math.budget([500],101));
});
test('expenses · round each eligible line and quote CSV fields',()=>{
  assert.equal(math.expense(60,0.5)+math.expense(90,1),120);
  assert.equal(math.expense(0.01,0.5),0.01);
  assert.equal(math.expense(1e9,0.5),5e8);
  assert.equal(math.expense(0,1),0);
  assert.throws(()=>math.expense(-1,1));
  assert.equal(math.field('A, "B"'),'"A, ""B"""');
  assert.equal(math.field('=2+2'),'"\'=2+2"');
});
test('receipt and quote · totals equal sum of displayed line items',()=>{
  const items=Array(2).fill({desc:'item',qty:0.5,rate:0.01});
  for(const fn of [defs.generateQuote,defs.generateReceipt]){
    assert.match(fn({items}),/\$0\.02/);
    assert.match(fn({items:[{desc:'free',qty:-1,rate:40}]}),/\$0\.00/);
    assert.match(fn({items:[{desc:'item',qty:1e50,rate:1}]}),/Check the quantities/);
  }
});
test('demand letter · percentage and fixed fees',()=>{
  for(const [lateFeeType,lateFeeValue] of [['fixed',36],['percent',1.5]])
    assert.match(defs.generateDemandLetter({invoiceAmount:2400,lateFeeType,lateFeeValue}),/\$2,436/);
});
test('fractional billable hours are retained',()=>{
  assert.equal(defs.calcSalary(100,1.25,1,100).annualRevenue,125);
  assert.equal(defs.calcRate(1000,0,1.25,1,100,0).billableHours,1.25);
});
test('cent boundaries on timesheets and annual fee projections',()=>{
  assert.equal(defs.calcTimesheet(1,0,1.005,0).invoiceTotal,1.01);
  assert.equal(defs.calcCompare(0.05,10,0).annualUpworkFee,0.10);
  assert.equal(defs.calcFee(1.05,10,20).upworkFee,0.11);
});
test('1099 revenue replaces expenses and benefits',()=>{
  assert.equal(defs.calc1099(80000,20,2000).equivalent1099,113796.32);
});
test('regular SE deduction excludes additional Medicare and respects the wage ceiling',()=>{
  for(const fn of [defs.calcQuarterly,defs.calcTaxSetAside]){
    const r=fn(250000,5,1,1,0);
    assert.equal(r.halfSe,15270);assert.equal(r.addMedTax,278);
  }
  assert.equal(defs.calcSolo401k(400000,40,24500).seTax,33590.60);
  assert.equal(defs.calcSolo401k(100,40,0).seTax,0);
  const r=defs.calcSolo401k(30000,58,24500);
  assert.ok(r.totalWithCatchUp<=r.netAdjusted);
  assert.equal(defs.calcHomeOffice(240,100,2000).simplifiedDeduction,500);
});
test('coverage just over one unit must round up',()=>{
  assert.equal(defs.calcPaint(10,10,5.01,0,0,1,200,20).buy,2);
  assert.equal(defs.calcDeckStain(10,20.01,1,200).buy,2);
  assert.equal(defs.calcFenceStain(40.01,5,1,200,1).buy,2);
  assert.equal(defs.calcLaminate(2,10.001,0,20,10).boxes,2);
  assert.equal(defs.calcVinylPlank(2,10.001,0,20,10).boxes,2);
  assert.equal(defs.calcCarpet(3,3.001,0,20).sqYdToBuy,2);
});
test('tile in square inches and lumber before display rounding',()=>{
  assert.equal(defs.calcTile(10,10,1,1,0,50).tiles,14400);
  assert.equal(defs.calcTile(10,10,0.5,0.5,0,50).tiles,57600);
  assert.equal(defs.calcLumber(8,4,4,6,2.50).estimatedCost,160);
  assert.equal(defs.calcWallpaper(12,15,9,0,0,20,5,1,25).stripsPerRoll,0);
  assert.equal(defs.calcStairs(775000000,10,11).risers,100000000);
});
test('volumes retain precision through purchasing counts',()=>{
  assert.equal(defs.calcSlab(1,1.801,4,80,0).bags,2);
  assert.equal(defs.calcMix(1,1.801,4,80,0).bags,2);
  assert.equal(defs.calcTopsoil(1,1.001,12,1,0).bags,2);
  assert.equal(defs.calcBulkGravel(1,2.001,3,'crusher-run',0).bags,2);
  assert.equal(defs.calcSand(1,1.001,6,50,0).bags,2);
});
for(const fn of [defs.generateQuote,defs.generateProposal,defs.generateScopeOfWork])
  test(fn.name+' · deposit and balance conserve cents',()=>{
    const draft=depositPct=>fn({totalFee:1.01,depositPct,items:[{desc:'work',qty:1,rate:1.01,amount:1.01}]});
    assert.match(draft(50),/\$0\.51/);
    assert.match(draft(50),/\$0\.50/);
    assert.match(draft(101),/between 0 and 100/);
    assert.match(draft(-1),/between 0 and 100/);
    assert.match(draft(0),/No deposit/);
  });
for(const [project,quantity] of Object.entries({
  paint:'2 gallons of paint',tile:'110 tiles',laminate:'6 boxes of laminate',vinyl:'42 planks',
  wallpaper:'7 rolls of wallpaper',slab:'62 bags of 80 lb',wall:'84 retaining wall blocks',deck:'25 deck boards'
})) test('checklist quantities · '+project,()=>{
  const make=lengthFt=>defs.generateChecklist({project,lengthFt,widthFt:10,heightFt:8});
  assert.ok(make(10).includes(quantity));
  assert.equal(make(-1),make(0));
  assert.doesNotMatch(make(1e9),/NaN|Infinity/);
});
test('deck stock respects whole cuts and maximum joist spacing',()=>{
  const deck=defs.calcDeck(10,10,5.5,16,10);
  assert.equal(deck.courses,22);
  assert.equal(deck.boards,25);
  assert.match(defs.generateChecklist({project:'deck',lengthFt:10,widthFt:10}),/9 joists/);
});

test('demand letter · fixed fees and principal are rounded before addition',()=>{
  const draft=defs.generateDemandLetter({invoiceAmount:1.005,lateFeeType:'fixed',lateFeeValue:0.005});
  for (const value of ['$1.01','$0.01','$1.02']) assert.ok(draft.includes(value));
  assert.match(defs.generateDemandLetter({invoiceAmount:1e20}),/Check the invoice/);
});
test('contract · full payment on completion cannot also require a deposit',()=>{
  const draft=(paymentTerms,depositPct)=>defs.generateContract({paymentTerms,depositPct});
  assert.match(draft('on-completion',50),/No deposit required/);
  assert.doesNotMatch(draft('50-upfront',25),/50%/);
  assert.match(draft('50-upfront',25),/25%/);
  for (const pct of [101,-1,'abc']) assert.match(draft('net-14',pct),/between 0 and 100/);
});
for(const fn of [defs.generateQuote,defs.generateProposal,defs.generateScopeOfWork])
  test(fn.name+' · payment terms and deposit agree',()=>{
    const draft=terms=>fn({terms,paymentTerms:terms,totalFee:20,depositPct:25,items:[{desc:'work',qty:1,rate:20,amount:20}]});
    assert.match(draft('full-on-delivery'),/No deposit required/);
    assert.match(draft('50-upfront'),/25% of the total/);
    assert.doesNotMatch(draft('50-upfront'),/50%/);
  });

test('fractional hours do not inflate utilization or erase billable time',()=>{
  assert.equal(defs.calcTimesheet(0.014,0,100,0).utilizationPct,100);
  assert.equal(defs.calcTimesheet(0.001,0,100,0).invoiceTotal,0.10);
});
test('half-cent boundaries across hourly prices, markup, fees and deductions',()=>{
  const r=defs.calcRetainer(2.01,1,50,12);
  assert.equal(r.monthly,1.01);
  assert.equal(r.clientSaves,1);
  assert.equal(r.contractTotal,12.12);
  const q=defs.calcQuote(1,1.005,1,50,0);
  assert.equal(q.labour,1.01);
  assert.equal(q.margin,1.01);
  assert.equal(defs.calcFee(1.005,0,0).upworkKeep,1.01);
  assert.equal(defs.calcCompare(5,1,1).directCardFee,0.45);
  assert.equal(defs.calcTaxDeductions(0,2.01,0,0).mealsDeductible,1.01);
  assert.equal(defs.calcMileage(4,2.01,0,50).deduction,1.01);
});
