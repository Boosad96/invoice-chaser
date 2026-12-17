// Optional workerd integration. Local Miniflare D1 only, no credential bindings.
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {build} from 'esbuild';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {bsc,planUnits} from '../src/verify.js';
import {createOrder,prove,tick} from '../src/payments/core.js';

const {outputFiles:[bundle]}=await build({entryPoints:['src/index.js'],bundle:true,format:'esm',
  platform:'browser',target:'es2022',write:false});
const local=new Miniflare(convertV4MiniflareOptions({script:bundle.text,modules:true,compatibilityDate:'2026-11-04',
  d1Databases:['DB'],outboundService:()=>new Response('Blocked',{status:403})}));
try {
  const db=await local.getD1Database('DB');
  // D1 exec splits on newlines. Keep the trigger body with its CREATE statement.
  for(const file of readdirSync('migrations').sort()) {
    const sql=readFileSync('migrations/'+file,'utf8').replace(/^\s*--.*$/gm,'');
    for (const statement of sql.split(/;\s*(?=CREATE |ALTER |$)/)){
      if(statement.trim()) await db.prepare(statement.trim()+';').run();
    }
  }
  await db.prepare("INSERT INTO users(id,email,password_hash,salt,created_at) VALUES('user','test@example.invalid','','','')").run();
  const wallet='0x'+'ab'.repeat(20),tx='0x'+'cd'.repeat(32);
  const header=n=>({height:n,time:n,hash:'0x'+n.toString(16).padStart(64,'0')});
  const simulated={
    at:async n=>header(n),
    snapshot:async n=>({tip:header(n),final:header(n-5)}),
    logs:async(from,to)=>from<=1010 && to>=1010 ? [{
      tx,idx:0,height:1010,blockHash:header(1010).hash,sender:wallet,recipient:bsc.recipient,
      units:String(planUnits('pro')),amount:'49',included:1010,direct:true
    }]:[]
  };
  await tick(db,bsc,simulated,1000);
  const order=await createOrder(db,bsc,'user','pro',wallet,1000);
  await prove(db,bsc,simulated,'user',order.id,'fixture',()=>1000,()=>wallet);
  for(const n of [1011,1250,1750,2250,2750,2810,2820]) await tick(db,bsc,simulated,n);
  assert.equal((await db.prepare('SELECT plan FROM users').first()).plan,'pro');
  for(const table of ['payments','checkout_outbox','checkout_credits'])
    assert.equal((await db.prepare('SELECT count(*) AS n FROM '+table).first()).n,1);
  const r=await local.dispatchFetch('https://paychaserhq.com/api/payments/submit',{method:'POST'});
  assert.equal(r.status,503);
  assert.equal((await local.dispatchFetch('https://paychaserhq.com/diy/tile-calculator')).status,200);
  console.log('PASS local workerd bundle, D1 migrations, Pro settlement, replay, receipt queue and public lock');
} finally {
  await local.dispose();
}
