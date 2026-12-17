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
];
assert.equal(cases.length,additions.length);

for(const t of additions){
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
