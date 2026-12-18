// Offline simulation only. No private keys, remote requests, env flags or HTTP test mode.
import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import worker from '../src/index.js';
import {createOrder,prove,tick,deliver,lookup,dispatchConfirmed} from '../src/payments/core.js';
import {publicOrder,orderStatus} from '../src/payments/runtime.js';
import {chainReader} from '../src/payments/chain.js';
import {bsc,planUnits,formatUnits,parseUnits,signer,challenge,TRANSFER_TOPIC,digest,hex} from '../src/verify.js';

globalThis.fetch=()=>{throw Error('No network in simulations');};
const alice='0x'+'ab'.repeat(20),bob='0x'+'bc'.repeat(20);
const tx='0x'+'ad'.repeat(32),sig='0x'+'22'.repeat(64)+'1b';
const tag=n=>'0x'+n.toString(16), word=n=>n.toString(16).padStart(64,'0');
const topic=a=>'0x'+word(a.slice(2));
const price=19000000000000000000n;
const getCode='0x60016000';
const conf={codeHash:digest(hex(getCode)),depth:5};
function local() {
  const sqlite=new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys=ON');
  for(const file of readdirSync('migrations').sort()) sqlite.exec(readFileSync('migrations/'+file,'utf8'));
  sqlite.exec(`INSERT INTO users(id,email,salt,password_hash,created_at) VALUES
    ('u','user@example.invalid','','',''),('v','other@example.invalid','','','');
    INSERT INTO sessions VALUES('test','u','2099-01-01');`);
  return {sqlite,
    prepare(q){
      const st=sqlite.prepare(q);
      return {bind(...args) {return {
        first:()=>st.get(...args),all:()=>({results:st.all(...args)}),
        run:()=>({meta:st.run(...args)})
      };}};
    },
    batch(statements) {
      sqlite.exec('BEGIN');
      try {const result=statements.map(st=>st.run());sqlite.exec('COMMIT');return result;}
      catch(e){sqlite.exec('ROLLBACK');throw e;}
    }
  };
}
function fixture() {
  const db=local();
  const state={head:1000,final:995,events:[],fork:0};
  const get=q=>db.sqlite.prepare(q).get();
  const block=n=>({number:tag(n),hash:'0x'+word(n+(state.fork===n?100000:0)),timestamp:tag(n)});
  function add(units=price,n=1010,sender=alice,id=tx) {
    const l={removed:false,address:bsc.token,transactionHash:id,logIndex:tag(state.events.length),
      blockNumber:tag(n),blockHash:block(n).hash,topics:[TRANSFER_TOPIC,topic(sender),topic(bsc.recipient)],data:'0x'+word(units)};
    const t={hash:id,blockNumber:l.blockNumber,blockHash:l.blockHash,from:sender,to:bsc.token,chainId:'0x38',
      value:'0x0',input:'0xa9059cbb'+l.topics[2].slice(2)+l.data.slice(2)};
    const r={...t,transactionHash:id,status:'0x1',logs:[l]};
    state.events.push({l,t,r});
    return {l,t,r};
  }
  const peer=async calls=>calls.map(([method,args])=>{
    const [p]=args||[];
    switch(method){
      case 'eth_chainId':return '0x38';
      case 'eth_getCode':return getCode;
      case 'eth_call':return p.data==='0x313ce567'?'0x'+word(18):'0x'+word(32)+word(4)+'55534454'.padEnd(64,'0');
      case 'eth_getBlockByNumber':return block(p==='latest'?state.head:p==='finalized'?state.final:Number(p));
      case 'eth_getLogs':return state.events.map(e=>e.l).filter(l=>+l.blockNumber>=+p.fromBlock && +l.blockNumber<=+p.toBlock);
      case 'eth_getTransactionByHash':return state.events.find(e=>e.t.hash===p).t;
      case 'eth_getTransactionReceipt':return state.events.find(e=>e.t.hash===p).r;
      default:throw Error(method);
    }
  });
  const reader=chainReader(bsc,[peer,peer],conf);
  const run=async (n=state.head,final=n-5)=>{
    state.head=n;state.final=final;
    await tick(db,bsc,reader,n);
  };
  const order=(user='u',wallet=alice,plan='starter')=>createOrder(db,bsc,user,plan,wallet,state.head);
  const proof=(o,user='u',recover=()=>o.wallet)=>prove(db,bsc,reader,user,o.id,sig,()=>state.head,recover);
  const count=()=>get('SELECT COUNT(*) n FROM checkout_credits').n;
  const finish=async()=>{for(const n of [1400,1800,2200,2600,2810]) await run(n);};
  return {db,state,peer,get,run,add,order,proof,finish,count,reader};
}
async function reserved(){
  const f=fixture();
  await f.run();f.o=await f.proof(await f.order());return f;
}
test('18 decimals, legacy scale and exact uint256 round trips',()=>{
  assert.equal(planUnits('starter'),price);
  assert.equal(planUnits('pro'),49000000000000000000n);
  assert.equal(formatUnits(19000000n,18),'0.000000000019');
  assert.equal(parseUnits('19',6),19000000n);
  for(const n of [0n,1n,price-1n,price,price+1n,2n**256n-1n]) assert.equal(parseUnits(formatUnits(n,18),18),n);
  for(const n of [-1,'-1','0.0000000000000000001','01','1e18','9'.repeat(78)]) assert.throws(()=>parseUnits(n,18));
});
test('EIP-191 recovery, nonce binding and malformed signatures',()=>{
  assert.equal(signer('test',sig),'0x1a4759fa017eac8f15ebf3fdc637e2585b6ca21d');
  assert.notEqual(signer('test2',sig),signer('test',sig));
  for(const s of ['0x',sig.slice(0,-2)+'25','0x'+'ff'.repeat(64)+'1c']) assert.throws(()=>signer('test',s));
});
test('order before QR, reject cross-account and invalid proof, consume challenge once',async()=>{
  const f=fixture();await f.run();const o=await f.order();
  assert.ok(!publicOrder(o,1000).qr);
  for(const key of ['nonce','id','wallet','asset','units','recipient','expires','plan'])
    assert.notEqual(challenge(o),challenge({...o,[key]:key==='expires'?2801:'other'}));
  await assert.rejects(f.proof(o,'v'));
  await assert.rejects(f.proof(o,'u',signer));
  const results=await Promise.allSettled([f.proof(o),f.proof(o)]);
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
  const w=await lookup(f.db,o.id,'u');
  assert.match(publicOrder(w,1001).qr,/^data:image/);
  assert.ok(!publicOrder(w,w.expires).recipient);
  await assert.rejects(f.proof(o));
  await assert.rejects(f.proof(await f.order('v'),'v'));
});
test('expired challenge cannot reserve a sender',async()=>{
  const f=fixture();await f.run();const o=await f.order();f.state.head=2800;
  await assert.rejects(f.proof(o));
});
test('provisional → finalized → credit once on overlapping ticks, receipt retries only',async()=>{
  const f=await reserved();f.add();await f.run(1011);
  assert.equal(f.get('SELECT status FROM checkout_orders').status,'detected');
  await f.run(1020);
  assert.equal(f.get('SELECT status FROM checkout_orders').status,'confirming');
  assert.equal(f.count(),0);
  for(const n of [1400,1800,2200,2600]) await f.run(n);
  await Promise.all([f.run(2810),f.run(2810)]);await f.run(2810);
  assert.equal(f.count(),1);
  assert.equal(f.get('SELECT COUNT(*) n FROM checkout_events').n,1);
  assert.equal(f.get("SELECT plan_until FROM users WHERE id='u'").plan_until,new Date((2810+30*86400)*1000).toISOString());
  assert.equal(f.get('SELECT amount_usdt FROM payments').amount_usdt,'19');
  const mail=[];
  const send=async m=>{mail.push(m);return {ok:mail.length>1};};
  for(const n of [2810,2811,2930,4000]) await deliver(f.db,send,n);
  assert.equal(mail.length,2);assert.equal(mail[0].idempotencyKey,mail[1].idempotencyKey);
  assert.equal(f.count(),1);
  assert.throws(()=>f.db.sqlite.exec("INSERT INTO checkout_credits SELECT * FROM checkout_credits"));
});
for(const [name,mutate] of Object.entries({
  underpayment:f=>f.add(price-1n),overpayment:f=>f.add(price+1n),'six decimal dust':f=>f.add(19000000n),
  'expired at boundary':f=>f.add(price,2800),'before proof':f=>f.add(price,999),
  exchange:f=>f.add(price,1010,bob),indirect:f=>{f.add().t.from=bob;},
  'multiple transfers':f=>{f.add();f.add(price,1011,alice,'0x'+'dd'.repeat(32));},
  'legacy hash':f=>{f.add();f.db.sqlite.prepare("INSERT INTO payments VALUES('old','v','pro','49',?,'','flagged','')").run(tx.toUpperCase());},
  'changed reservation block':f=>{f.add();f.state.fork=1000;}
})) test(name+' goes to review without credit',async()=>{
  const f=await reserved();mutate(f);await f.finish();
  assert.equal(f.count(),0);assert.equal(f.get('SELECT status FROM checkout_events').status,'review');
  assert.equal(f.get("SELECT plan FROM users WHERE id='u'").plan,'free');
});
test('provisional log disappears before finality',async()=>{
  const f=await reserved();f.add();await f.run(1011);f.state.events=[];await f.finish();
  assert.equal(f.count(),0);assert.equal(f.get('SELECT status FROM checkout_orders').status,'review');
});
test('finality lag across expiration retains an in-window transfer',async()=>{
  const f=await reserved();f.add(price,2799);
  for(const n of [1400,1800,2200,2600]) await f.run(n);
  await f.run(2820,2798);assert.equal(f.count(),0);
  await f.run(2830);assert.equal(f.count(),1);
});
for(const [name,change] of Object.entries({
  'failed receipt':e=>e.r.status='0x0','wrong token':e=>e.l.address=bob,'wrong recipient':e=>e.l.topics[2]=topic(bob),
  'malformed amount':e=>e.l.data='0x10', 'wrong chain':e=>e.t.chainId='0x1','noncanonical block':e=>e.l.blockHash=tx,
  'removed log':e=>e.l.removed=true
})) test(name+' blocks advancement',async()=>{
  const f=await reserved();change(f.add());await assert.rejects(f.run(1020));
  assert.equal(f.count(),0);assert.equal(f.get('SELECT height FROM checkout_cursor').height,995);
});
for(const method of ['outage','eth_chainId','eth_call','eth_getCode','eth_getLogs','eth_getBlockByNumber'])
  test('fail closed on RPC '+method,async()=>{
    const f=await reserved();f.add();f.state.head=1020;f.state.final=1015;
    const other=async calls=>{
      if(method==='outage')throw Error('offline');
      const rows=await f.peer(calls);
      return rows.map((r,i)=>calls[i][0]!==method?r:method==='eth_getLogs'?[]:method==='eth_getBlockByNumber'?{...r,hash:tx}:'0x01');
    };
    await assert.rejects(tick(f.db,bsc,chainReader(bsc,[f.peer,other],conf),1020));assert.equal(f.count(),0);
  });
test('transactional callback rolls back the plan when receipt insertion fails',async()=>{
  const f=await reserved();f.add();
  f.db.sqlite.exec("CREATE TRIGGER fail_test BEFORE INSERT ON checkout_outbox BEGIN SELECT RAISE(ABORT,'test'); END;");
  await assert.rejects(f.finish());assert.equal(f.count(),0);assert.equal(f.get('SELECT COUNT(*) n FROM payments').n,0);
  f.db.sqlite.exec('DROP TRIGGER fail_test');await f.run(2811);assert.equal(f.count(),1);
});
test('same-plan renewal adds 30 days from current expiry',async()=>{
  const f=await reserved();f.add();
  f.db.sqlite.exec("UPDATE users SET plan='starter',plan_until='2030-01-02T00:00:00.000Z' WHERE id='u'");
  await f.finish();assert.equal(f.get("SELECT plan_until FROM users WHERE id='u'").plan_until,'2030-02-01T00:00:00.000Z');
});
test('release lock, paused cron and owner-only view and export',async()=>{
  const f=await reserved();f.add(price-1n);await f.finish();
  const env={DB:f.db,OWNER_EMAIL:'user@example.invalid',PAYMENT_MODE:'active'};
  const call=(path,auth=true)=>worker.fetch(new Request('https://paychaserhq.com'+path,{headers:auth?{Cookie:'session=test'}:{}}),env);
  assert.equal((await call('/admin/payments',false)).status,401);
  assert.equal((await call('/admin/payments')).status,403);
  env.PAYMENT_OWNER_ID='u';
  env.OWNER_EMAIL='other@example.invalid';
  assert.equal((await call('/admin/payments')).status,403);
  env.OWNER_EMAIL='user@example.invalid';
  for(const view of ['orders','payments','review','history','credits','receipts','legacy','cursor']){
    const url='/admin/payments?view='+view;
    const page=await call(url);
    assert.equal(page.status,200,view);
    assert.equal(page.headers.get('x-robots-tag'),'noindex');
    assert.match(page.headers.get('cache-control'),/no-store/);
    assert.ok((await page.text()).includes('<h2>'+view+'</h2>'));
    const file=await call(url+'&csv=1');
    assert.equal(file.status,200,view);
    assert.match(file.headers.get('content-type'),/^text\/csv/);
    assert.ok(file.headers.get('content-disposition').includes(view+'-0.csv'));
  }
  assert.match(await (await call('/admin/payments?view=review')).text(),/18\.999999999999999999/);
  assert.match(await (await call('/admin/payments?view=payments&csv')).text(),/underpayment/);
  for(const p of ['order','proof','status']) assert.equal((await call('/api/payments/'+p)).status,503);
  for(const cron of ['* * * * *','0 9 * * *']) await worker.scheduled({cron},{});
});

test('signed-in buyer sees exact observed amount before settlement and no new QR',async()=>{
  const f=await reserved();f.add(price-1n);await f.run(1020);
  assert.equal(await orderStatus(f.db,f.o.id,'v',1020),null);
  const v=await orderStatus(f.db,f.o.id,'u',1020);
  assert.deepEqual(v.observed,['18.999999999999999999']);
  assert.equal(v.status,'review');
  for(const key of ['qr','recipient','proof','nonce','message']) assert.ok(!(key in v));
  assert.equal(f.count(),0);
});
test('unpaid order and unconsumed challenge expire without a credit',async()=>{
  const f=await reserved();
  const pending=await f.order('v',bob);
  assert.equal(publicOrder(pending,2800).status,'expired');
  await f.finish();
  for(const o of [pending,f.o]) assert.equal((await lookup(f.db,o.id,o.user_id)).status,'expired');
  assert.equal(f.count(),0);
  assert.equal(f.get('SELECT count(*) n FROM checkout_outbox').n,0);
});
test('a late payment after expiry is retained for review, including after attempted reuse',async()=>{
  const f=await reserved();await f.finish();
  const other=await f.order('v',alice);
  await assert.rejects(f.proof(other,'v'));
  f.add(price,2820);await f.run(2830);
  assert.equal(f.get('SELECT status FROM checkout_events').status,'review');
  assert.equal(f.get("SELECT status FROM checkout_orders WHERE user_id='v'").status,'review');
  assert.equal(f.count(),0);
});
test('confirmed callback is claimed once with a stable event ID and exact amount',async()=>{
  const f=await reserved();f.add();await f.finish();
  const events=[];
  const handler=async e=>{events.push(e);return {ok:true};};
  await Promise.all([dispatchConfirmed(f.db,handler,2820),dispatchConfirmed(f.db,handler,2820)]);
  assert.equal(events.length,1);
  const [e]=events;
  assert.ok(Object.isFrozen(e));
  assert.equal(e.id,'checkout/'+f.o.id);
  assert.equal(e.type,'payment.confirmed');
  assert.equal(e.units,String(price));
  assert.equal(e.amount,'19');
  assert.equal(e.tx,tx);
  assert.equal(f.count(),1);
});
test('both providers reporting the same unpinned bytecode is still rejected',async()=>{
  const f=fixture();
  const reader=chainReader(bsc,[f.peer,f.peer],{...conf,codeHash:tx});
  await assert.rejects(reader.snapshot(1000));
});
test('oversized single block cannot be silently truncated or credited',async()=>{
  const f=await reserved();
  for(let i=0;i<5;i++) f.add(price,996,alice,'0x'+word(10+i));
  await assert.rejects(f.run(1020),/reconciliation/);
  assert.equal(f.get('SELECT height FROM checkout_cursor').height,995);
  assert.equal(f.count(),0);
});
