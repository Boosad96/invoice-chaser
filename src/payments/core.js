import {address,assetId,bsc,challenge,ensure,formatUnits,planUnits,signer} from '../verify.js';

export const seconds=()=>Math.floor(Date.now()/1000);
const sql=(db,q,...args)=>db.prepare(q).bind(...args);
const read=(db,q,...args)=>sql(db,q,...args).first();
export const lookup=(db,id,user)=>read(db,'SELECT * FROM checkout_orders WHERE id=? AND user_id=?',id,user);

export async function createOrder(db,a,user,plan,wallet,now=seconds()) {
  const units=planUnits(plan,a), id=crypto.randomUUID(), asset=assetId(a);
  ensure(address(wallet)!==a.recipient && units>0n);
  const cursor=await read(db,'SELECT * FROM checkout_cursor WHERE asset=?',asset);
  ensure(cursor && now-cursor.through_time<300,'Watcher unavailable');
  await sql(db,`INSERT INTO checkout_orders
    (id,user_id,plan,asset,wallet,recipient,units,amount,nonce,created,expires,status,updated)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,'challenge',?)`,id,user,plan,asset,address(wallet),a.recipient,
    String(units),formatUnits(units,a.decimals),crypto.randomUUID(),now,now+1800,now).run();
  return lookup(db,id,user);
}

// Injected verifier is an internal test seam. No request can supply it.
export async function prove(db,a,reader,user,id,signature,clock=seconds,recover=signer) {
  const o=await lookup(db,id,user);
  ensure(o?.status==='challenge' && o.expires>clock() && o.asset===assetId(a) && o.recipient===a.recipient);
  ensure(recover(challenge(o),signature)===o.wallet,'Wallet mismatch');
  const {tip}=await reader.snapshot(clock());
  const now=clock();
  const result=await sql(db,`UPDATE checkout_orders SET status='waiting',proof=?,start_block=?,
    start_hash=?,opened=?,updated=? WHERE id=? AND user_id=? AND status='challenge'
    AND proof IS NULL AND expires>? AND NOT EXISTS (
      SELECT 1 FROM checkout_orders WHERE asset=? AND wallet=? AND proof IS NOT NULL
    )`,signature,tip.height,tip.hash,now,now,id,user,now,o.asset,o.wallet).run();
  if (!result.meta.changes) {
    await sql(db,`UPDATE checkout_orders SET status='review',reason='expired proof or reused sender',updated=?
      WHERE id=? AND status='challenge'`,now,id).run();
    throw Error('Proof unavailable');
  }
  return lookup(db,id,user);
}

function mismatch(o,e) {
  if(!o) return 'unverified or exchange sender';
  if(!e.direct) return 'indirect or multiple transfers';
  if(e.height<=o.start_block || e.included<=o.opened) return 'before reservation';
  if(e.included>=o.expires) return 'expired';
  if(e.units!==o.units) return BigInt(e.units)<BigInt(o.units)?'underpayment':'overpayment';
  if(!['waiting','detected','confirming'].includes(o.status)) return 'closed or reused order';
  return '';
}
const review=(db,id,why,now)=>sql(db,`UPDATE checkout_orders SET status='review',reason=?,updated=?
  WHERE id=? AND status IN ('waiting','detected','confirming')`,why,now,id);

async function observe(db,a,e,final,now) {
  const asset=assetId(a);
  const o=await read(db,'SELECT * FROM checkout_orders WHERE asset=? AND wallet=? AND proof IS NOT NULL',asset,e.sender);
  const id=o?.id??null;
  const legacy=await read(db,'SELECT 1 FROM payments WHERE lower(tx_hash)=?',e.tx);
  const why=legacy?'previously recorded hash':mismatch(o,e);
  const status=why?'review':final?'confirming':'detected';
  const args=[asset,e.tx,e.idx];
  const prior=await read(db,'SELECT * FROM checkout_events WHERE asset=? AND tx=? AND idx=?',...args);
  if(prior && prior.block_hash!==e.blockHash) {
    await db.batch([review(db,prior.order_id,'block changed',now),review(db,id,'block changed',now),
      sql(db,`UPDATE checkout_events SET status='review',reason='block changed',updated=?
        WHERE asset=? AND tx=? AND idx=? AND status<>'confirmed'`,now,...args)]);
    return;
  }
  const batch=[sql(db,`INSERT INTO checkout_events
    (asset,tx,idx,sender,recipient,units,amount,height,block_hash,included,order_id,status,reason,observed,updated)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(asset,tx,idx) DO UPDATE SET status=excluded.status,reason=excluded.reason,updated=excluded.updated
    WHERE checkout_events.status='detected' AND excluded.status<>'detected'`,
    ...args,e.sender,e.recipient,e.units,e.amount,e.height,e.blockHash,e.included,id,status,why,now,now)];
  if(id) {
    if(why) batch.push(review(db,id,why,now));
    else batch.push(sql(db,`UPDATE checkout_orders SET status=?,updated=? WHERE id=?
      AND (status='waiting' OR (status='detected' AND ?='confirming'))`,status,now,id,status));
    batch.push(sql(db,`UPDATE checkout_orders SET status='review',reason='multiple transfers',updated=?
      WHERE id=? AND status IN ('waiting','detected','confirming')
      AND (SELECT COUNT(*) FROM checkout_events WHERE order_id=?)>1`,now,id,id));
    batch.push(sql(db,`UPDATE checkout_events SET status='review',updated=?,
      reason=(SELECT reason FROM checkout_orders WHERE id=?) WHERE order_id=? AND status IN ('detected','confirming')
      AND EXISTS(SELECT 1 FROM checkout_orders WHERE id=? AND status='review')`,now,id,id,id));
  }
  await db.batch(batch);
}

// All predicates are evaluated again at write time. One successful INSERT invokes
// the SQL fulfillment callback exactly once, even with concurrent cron executions.
async function credit(db,a,o,e,now) {
  await sql(db,`INSERT INTO checkout_credits(order_id,chain,tx,credited)
    SELECT o.id,?,e.tx,? FROM checkout_orders o JOIN checkout_events e ON e.order_id=o.id
    JOIN checkout_cursor c ON c.asset=o.asset
    WHERE o.id=? AND o.asset=? AND o.proof IS NOT NULL AND o.status='confirming'
    AND e.status='confirming' AND e.tx=? AND e.block_hash=? AND e.asset=o.asset
    AND e.height>o.start_block AND e.height<=c.height AND c.through_time>=o.expires
    AND e.included>o.opened AND e.included<o.expires AND o.expires<=?
    AND e.sender=o.wallet AND e.recipient=o.recipient AND o.recipient=?
    AND e.units=o.units AND o.units=? AND o.amount=e.amount AND e.amount=?
    AND (SELECT COUNT(*) FROM checkout_events WHERE order_id=o.id)=1
    AND NOT EXISTS(SELECT 1 FROM payments WHERE lower(tx_hash)=e.tx)
    ON CONFLICT DO NOTHING`,a.chain,now,o.id,assetId(a),e.tx,e.block_hash,now,a.recipient,
    String(planUnits(o.plan,a)),formatUnits(planUnits(o.plan,a),a.decimals)).run();
}

// Wait for the whole payment window to finalize so a split or second payment
// can never be silently combined with the first payment.
async function settle(db,a,reader,now,through) {
  const asset=assetId(a), cutoff=Math.min(now,through);
  await sql(db,`UPDATE checkout_orders SET status='expired',updated=?
    WHERE asset=? AND ((status='challenge' AND expires<=?) OR (status='waiting' AND expires<=?))`,
    now,asset,now,cutoff).run();
  const o=await read(db,`SELECT * FROM checkout_orders WHERE asset=? AND status IN ('detected','confirming')
    AND expires<=? ORDER BY expires LIMIT 1`,asset,cutoff);
  if(!o) return;
  const e=await read(db,'SELECT * FROM checkout_events WHERE order_id=?',o.id);
  if(!e || e.status!=='confirming' || (await reader.at(o.start_block)).hash!==o.start_hash ||
    (await reader.at(e.height)).hash!==e.block_hash) {
    await db.batch([review(db,o.id,'missing or changed canonical evidence',now),
      sql(db,`UPDATE checkout_events SET status='review',reason='recheck failed',updated=?
        WHERE order_id=? AND status<>'confirmed'`,now,o.id)]);
    return;
  }
  await credit(db,a,o,e,now);
  await review(db,o.id,'credit guard failed',now);
}

export async function tick(db,a,reader,now=seconds()) {
  const asset=assetId(a), snap=await reader.snapshot(now);
  // Bootstrap before issuing any orders. Never silently recreate a lost cursor.
  await sql(db,`INSERT INTO checkout_cursor(asset,height,hash,through_time,evidence)
    SELECT ?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM checkout_orders WHERE asset=?)
    ON CONFLICT DO NOTHING`,asset,snap.final.height,snap.final.hash,snap.final.time,JSON.stringify(snap),asset).run();
  const c=await read(db,'SELECT * FROM checkout_cursor WHERE asset=?',asset);
  ensure(c && c.height<=snap.final.height && (await reader.at(c.height)).hash===c.hash,'Cursor mismatch');
  let end=Math.min(c.height+512,snap.final.height), rows=[];
  while(end>c.height) {
    rows=await reader.logs(c.height+1,end);
    if(rows) break;
    ensure(end>c.height+1,'High volume block requires reconciliation');
    end=c.height+Math.floor((end-c.height)/2);
  }
  const boundary=await reader.at(end);
  ensure(boundary.time>=c.through_time && (end!==snap.final.height || boundary.hash===snap.final.hash));
  for (const e of rows) await observe(db,a,e,true,now);
  // A provisional transfer that disappeared must not settle.
  const lost=await read(db,`SELECT * FROM checkout_events WHERE asset=? AND status='detected' AND height<=? LIMIT 1`,asset,end);
  if(lost) {
    await db.batch([review(db,lost.order_id,'provisional transfer disappeared',now),
      sql(db,`UPDATE checkout_events SET status='review',reason='reorg',updated=?
        WHERE asset=? AND tx=? AND idx=? AND status='detected'`,now,asset,lost.tx,lost.idx)]);
    return; // replay the range before advancing
  }
  await sql(db,`UPDATE checkout_cursor SET height=?,hash=?,through_time=?,evidence=?
    WHERE asset=? AND height=? AND hash=?`,end,boundary.hash,boundary.time,JSON.stringify(snap),asset,c.height,c.hash).run();
  await settle(db,a,reader,now,boundary.time);
  if(end===snap.final.height && snap.tip.height>end && snap.tip.height-end<=512) {
    const pending=await reader.logs(end+1,snap.tip.height);
    if(pending) for(const e of pending.slice(0,1)) await observe(db,a,e,false,now);
  }
}

// First-party event subscriber only. Retrying an event never re-applies an entitlement.
export async function dispatchConfirmed(db,onConfirmed,now=seconds()) {
  const item=await read(db,`SELECT b.*,o.plan,o.asset,o.amount,o.units,c.tx,c.credited,c.chain,u.email
    FROM checkout_outbox b JOIN checkout_orders o ON o.id=b.order_id
    JOIN checkout_credits c ON c.order_id=o.id JOIN users u ON u.id=o.user_id
    WHERE sent IS NULL AND retry<=? AND attempts<6 ORDER BY retry LIMIT 1`,now);
  if(!item) return;
  const claim=await sql(db,`UPDATE checkout_outbox SET attempts=attempts+1,retry=?
    WHERE order_id=? AND attempts=? AND sent IS NULL`,now+120*2**item.attempts,item.order_id,item.attempts).run();
  if(!claim.meta.changes) return;
  const sent=await onConfirmed(Object.freeze({
    type:'payment.confirmed',version:1,id:'checkout/'+item.order_id,order:item.order_id,
    asset:item.asset,chain:item.chain,tx:item.tx,credited:item.credited,
    plan:item.plan,amount:item.amount,units:item.units
  }),item.email);
  if(sent.ok) await sql(db,'UPDATE checkout_outbox SET sent=? WHERE order_id=?',now,item.order_id).run();
}

export async function deliver(db,send,now=seconds(),asset=bsc) {
  await dispatchConfirmed(db,(event,to)=>{
    ensure(assetId(asset)===event.asset);
    return send({to,subject:'Invoice Chaser payment receipt',
      text:`Received ${event.amount} ${asset.symbol} on ${asset.name} for 30 days of ${event.plan}. Order ${event.order}. Transaction ${event.tx}.`,
      idempotencyKey:event.id});
  },now);
}
