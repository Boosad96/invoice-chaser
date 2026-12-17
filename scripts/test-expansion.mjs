import assert from 'node:assert/strict';
import test from 'node:test';
import {additions} from '../src/expansion/index.js';
import {defaults,evaluate} from '../src/expansion/model.js';

const usd=n=>'USD '+n.toFixed(2);
// Independently calculated outcomes for the worked example and an alternate input.
const cases=[
 ['2026-05-01',{date:'2024-02-28',term:1},'2024-02-29'],
 ['INV-2026-0007',{start:10000},'INV-2026-10000'],
 [700,{list:[{code:'B',amount:100,paid:110,due:'2026-01-01'}]},0],
 [25,{payments:[{id:'B',value:500}]},500],
 [250,{opening:0},150],
 [700,{amount:400},0],
 [240,{shifts:[{date:'2026-04-01',start:'23:30',end:'00:15',pause:15,rate:20,job:'Call'}]},10],
 [250,{shipping:0},240],
 [240,{tare:1},2.2,'Gross kg'],
 [292,{goods:[{item:'A',qty:1,price:1,tax:0.5}]},1.01],
 [176,{discount:0},200],
 [96.70,{rate:0,fixed:0},100],
 [80,{mode:'Margin %',value:40},100],
 [660,{sales:500},25],
 [100,{basis:'Equal',pool:0.03},'Alex · USD 0.02\nJo · USD 0.01','Allocation'],
 [1100,{rent:0},1400],
 [1470,{rate:0},1850],
 ['GBP 782.10',{amount:100},'GBP 77.22'],
 [4,{portions:4},8],
 [125,{hours:0},45],
 ['2026-05-01',{length:5},'2026-04-06'],
 null, // The signature pad has a browser test, no financial formula.
 [240,{lines:[{name:'Labour',plan:1,used:2,price:5,actual:7}]},9,'Over budget (negative means saving)'],
 [190,{minimum:250},265],
 [138,{screens:0},120],
 [100,{visits:1},110],
 [400,{limit:3},2,'Minimum trips'],
 [560,{coats:1},330],
 ['18 lb',{weight:21.01},'22 lb'],
 [110,{bills:[{name:'Materials',due:'2026-01-01',value:30,cycle:'Once'}]},0],
 [8000,{days:30},200,'Total fees'],
 [1032.8,{rate:0},1000],
 ['17.97%',{payment:1000},'0%'],
 [2,{stock:0},1.5],
 ['40%',{assets:10000},'200%'],
 [70,{goal:1},51],
 [92000,{team:1},46000],
 [9000,{ending:0},10500],
 [8,{cut:100},50,'Popularity cutoff in units'],
 ['GBP 20.00',{mode:'Before VAT'},'GBP 24.00'],
 [245,{exempt:0},215],
 [54879.74,{growth:0},40000],
 [1.8544,{waste:0},1.6858],
 [62,{faces:1},31],
 [3,{bag:50},2],
 [14,{waste:0},12],
 [6,{width:2},3],
 [5,{length:7},3],
 [4,{kerf:0},3],
 [243,{openings:20},0],
 [10,{waste:0},9],
 [3,{bag:5},1],
 [9,{waste:0},8],
 [40,{waste:0},36],
 [3,{fresh:0},1],
 [1.5636,{waste:0},1.4215],
 [840,{visits:10},700],
 [53,{eff:100},30,'Mowing minutes'],
];
assert.equal(cases.length,additions.length);

for(const t of additions){
  if(t.custom){assert.equal(t.id,22);continue;}
  const [expected,change,alt,key]=cases[t.id-1];
  const run=values=>evaluate(t.fields,t.calc,{...defaults(t.fields),...values});
  const match=(actual,x)=>assert.equal(actual,typeof actual==='string'&&typeof x==='number'?usd(x):x);
  test(t.title+' · worked example',()=>{
    assert.equal(t.steps.length,3);
    assert.ok(t.faq.length>=2);
    match(Object.values(run())[0],expected);
  });
  test(t.title+' · alternate calculation',()=>{
    const result=run(change);
    match(key?result[key]:Object.values(result)[0],alt);
  });
  for(const [name,n] of [['negative',-1],['huge',1e25],['nonfinite',Infinity],['zero',0]]){
    test(t.title+' · '+name,()=>{
      function check(schema,apply){
        for(const [key,f] of Object.entries(schema)){
          if(f.fields){
            const rows=defaults(t.fields)[key];
            check(f.fields,v=>apply({[key]:[{...rows[0],...v}]}));
            assert.throws(()=>apply({[key]:[]}));
          }else if(typeof f[1]==='number'){
            if(n!==0||f[2]>0)assert.throws(()=>apply({[key]:n}));
            else{
              try{assert.doesNotMatch(JSON.stringify(apply({[key]:0})),/NaN|Infinity|undefined/);}
              catch(err){assert.equal(err.constructor,Error);assert.doesNotMatch(err.message,/Result too large|outside supported/);}
            }
          }else assert.throws(()=>apply({[key]:''}));
        }
      }
      check(t.fields,run);
    });
  }
}
const run=(id,patch)=>{
  const t=additions.find(t=>t.id===id);
  return evaluate(t.fields,t.calc,{...defaults(t.fields),...patch});
};
test('weekend adjustments and invalid dates',()=>{
  assert.equal(run(1,{term:31,roll:'Next Monday'})['Payment due'],'2026-05-04');
  assert.throws(()=>run(1,{date:'2026-02-30'}));
});
test('duplicate references and overpayment credit',()=>{
  const r={code:'A',due:'2026-01-01',amount:50,paid:10};
  assert.throws(()=>run(3,{list:[r,r]}));
  assert.equal(run(6,{amount:400})['Customer credit'],usd(100));
  assert.equal(run(4,{payments:[{id:'A1',value:510}]}).Overpaid,usd(10));
});
test('invalid tiers, shift and deposit are refused',()=>{
  assert.throws(()=>run(13,{mode:'Margin %',value:100}));
  assert.throws(()=>run(7,{shifts:[{date:'2026-04-01',start:'25:00',end:'05:00',pause:0,rate:10,job:'Work'}]}));
  assert.throws(()=>run(11,{deposit:400}));
});
test('cent rounding and reverse processing fees',()=>{
  assert.equal(run(12,{} )['Invoice for target'],usd(100.31));
  assert.equal(run(14,{sales:1.005,low:100}).Commission,usd(1.01));
  assert.equal(run(10,{} )['Total tax'],usd(12));
});

test('cost and price boundaries enforce meaningful estimates',()=>{
  assert.throws(()=>run(21,{length:1}));
  assert.throws(()=>run(36,{price:20}));
  assert.throws(()=>run(38,{ending:7001}));
  assert.equal(run(27,{volume:0,weight:0})['Minimum trips'],0);
  assert.equal(run(26,{crew:3})['Minutes per person'],50);
  assert.equal(run(29,{system:'cm / kg',l:30,w:25,h:20,divisor:5000,weight:1,step:0.5})['Billable weight'],'3 kg');
});
test('finance periods, cent settlement and inverse rates',()=>{
  assert.equal(run(31,{days:31})['Total fees'],usd(400));
  assert.equal(run(31,{days:30})['Settlement after fees'],usd(1800));
  assert.equal(run(32,{price:100,down:0,months:3,rate:0})['Total instalments'],usd(100));
  assert.match(Object.values(run(32,{price:100,down:0,months:3,rate:0})).at(-1),/33\.34.*0\.00$/);
  assert.equal(run(33,{principal:12000,months:12,payment:1032.8})['Nominal annual rate'],'6%');
  assert.throws(()=>run(33,{payment:999}));
  assert.equal(run(42,{start:100,deposit:0,years:1,growth:10,inflation:10})['In today’s money'],usd(100));
});
test('VAT extraction and tax rounding',()=>{
  assert.equal(run(40,{amount:0.06})['Net price'],'GBP 0.05');
  assert.equal(run(41,{base:0.10,state:5,local:0,exempt:0})['Sales tax'],usd(0.01));
});
test('bed size, sheet laps and roof joints must leave usable coverage',()=>{
  assert.throws(()=>run(43,{diameter:501}));
  assert.throws(()=>run(47,{lap:2400}));
  assert.equal(run(47,{length:9.3,width:2.4})['Sheets as entered'],2);
  assert.throws(()=>run(48,{side:1000}));
  assert.equal(run(48,{length:29.85})['Rolls required'],10);
  assert.equal(run(48,{length:15})['End joints per course'],0);
});
test('material packs and full rolls round once at exact boundaries',()=>{
  assert.equal(run(53,{waste:0,usage:1.4})['Bags to buy'],7);
  assert.equal(run(54,{exclude:10,waste:0})['Full pallets'],1);
  assert.equal(run(55,{fresh:0,existing:0})['Packs to buy'],0);
  assert.throws(()=>run(56,{fabric:1.7}));
  assert.throws(()=>run(56,{end:25000}));
  assert.equal(run(56,{length:50})['Rolls required'],3);
  assert.equal(run(56,{length:49.7,fabric:3.6})['Rolls required'],1);
  assert.equal(run(56,{length:49.7})['Fabric used (m²)'],90);
});
test('service estimates round at visit level',()=>{
  assert.equal(run(57,{hourly:0,salt:1.005})['Season at hourly rate'],usd(12.12));
  assert.equal(run(58,{rate:0,machine:0,trip:1.005})['Schedule total'],usd(10.1));
});
