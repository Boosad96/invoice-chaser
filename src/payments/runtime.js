import {codes} from './qr.js';
import {getSessionUser} from '../auth.js';
import {sendEmail} from '../email.js';
import {esc,layout,SITE_URL} from '../site.js';
import {bsc,challenge,ensure,assetId,planUnits,formatUnits} from '../verify.js';
import {chainReader,provider} from './chain.js';
import {createOrder,deliver,lookup,prove,seconds,tick} from './core.js';

// A reviewed code change AND deployment configuration are required. Never enable in Phase C.
const RELEASED=false;
export const enabled=env=>RELEASED && env.PAYMENT_MODE==='active';
function reader(env) {
  const peers=[env.BSC_PRIMARY,env.BSC_SECONDARY];
  ensure(new URL(peers[0]).hostname!==new URL(peers[1]).hostname);
  return chainReader(bsc,peers.map(provider),{codeHash:env.BSC_TOKEN_CODE_HASH,depth:Number(env.BSC_DEPTH)});
}
export async function paymentCron(env) {
  if(!enabled(env)) return;
  try { await tick(env.DB,bsc,reader(env)); }
  finally { await deliver(env.DB,item=>sendEmail(env,item)); }
}

const response=(s,code=200,type='application/json',extra={})=>new Response(s,{status:code,headers:{
  'Content-Type':type+'; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex',
  'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer',...extra}});
const data=(obj,status)=>response(JSON.stringify(obj),status);
export function publicOrder(o,now=seconds()) {
  const view={id:o.id,plan:o.plan,status:o.status,now,expires:o.expires,amount:o.amount};
  if(o.status==='challenge') {
    if(now<o.expires) view.message=challenge(o);
    else view.status='expired';
  }
  if(o.status==='waiting' && o.proof && now<o.expires) {
    const units=planUnits(o.plan,bsc);
    ensure(o.asset===assetId(bsc) && o.recipient===bsc.recipient && o.units===String(units)
      && o.amount===formatUnits(units,bsc.decimals));
    const uri='ethereum:'+bsc.token+'@'+bsc.chain+'/transfer?address='+o.recipient+'&uint256='+o.units;
    ensure(Object.hasOwn(codes,uri),'QR configuration mismatch');
    Object.assign(view,{recipient:o.recipient,wallet:o.wallet,qr:codes[uri]});
  }
  return view;
}

// Only show deposits associated with the signed-in buyer's verified order.
export async function orderStatus(db,id,user,now=seconds()) {
  const order=await lookup(db,id,user);
  if(!order) return null;
  const view=publicOrder(order,now);
  if(order.proof && ['detected','confirming','confirmed','review'].includes(order.status)) {
    const {results}=await db.prepare('SELECT amount FROM checkout_events WHERE order_id=? ORDER BY height,idx LIMIT 5')
      .bind(id).all();
    view.observed=results.map(e=>e.amount);
  }
  return view;
}

const reports={
  orders:'SELECT id,user_id,plan,asset,wallet,recipient,amount,units,status,reason,created,opened,start_block,expires,updated FROM checkout_orders',
  payments:'SELECT * FROM checkout_events',
  review:"SELECT * FROM checkout_events WHERE status='review'",
  history:'SELECT * FROM checkout_history',
  credits:'SELECT * FROM checkout_credits',
  receipts:'SELECT * FROM checkout_outbox',
  legacy:'SELECT * FROM payments',
  cursor:'SELECT * FROM checkout_cursor'
};
const csv=v=>'"'+String(v??'').replace(/^(?=\s*[=+@\-\t\r])/,"'").replaceAll('"','""')+'"';
async function admin(env,user,url) {
  // Email alone is insufficient. The account system has no email verification.
  if(!env.PAYMENT_OWNER_ID || user.id!==env.PAYMENT_OWNER_ID || !env.OWNER_EMAIL || user.email!==env.OWNER_EMAIL)
    return data({error:'Forbidden'},403);
  const key=url.searchParams.get('view')||'orders';
  const offset=Number(url.searchParams.get('offset')||0);
  ensure(Object.hasOwn(reports,key) && Number.isSafeInteger(offset) && offset>=0);
  const {results}=await env.DB.prepare(reports[key]+' ORDER BY rowid DESC LIMIT 101 OFFSET ?').bind(offset).all();
  const rows=results.slice(0,100), columns=Object.keys(rows[0]||{});
  if(url.searchParams.has('csv')) return response([columns,...rows.map(row=>columns.map(k=>row[k]))]
    .map(row=>row.map(csv).join(',')).join('\r\n'),200,'text/csv',{
    'Content-Disposition':'attachment; filename="'+key+'-'+offset+'.csv"'});
  const prefix='?view='+key+'&offset=';
  return response(layout('Payment records',`<h1>Payment records</h1>
    <nav>${Object.keys(reports).map(k=>'<a href="?view='+k+'">'+k+'</a>').join(' · ')}</nav>
    <h2>${key}</h2><p>Times are UTC epoch seconds except legacy dates. Amounts and base units are exact decimal strings. Import CSV columns as text.</p>
    <p><a href="${prefix}${offset}&csv=1">Export this page as CSV</a></p>
    <div style="overflow:auto" tabindex="0"><table><thead><tr>${columns.map(k=>'<th>'+esc(k)+'</th>').join('')}</tr></thead>
    <tbody>${rows.map(r=>'<tr>'+columns.map(k=>'<td>'+esc(r[k])+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
    ${rows.length?'':'No records.'}
    ${offset?'<a href="'+prefix+Math.max(0,offset-100)+'">Previous</a>':''}
    ${results.length>100?'<a href="'+prefix+(offset+100)+'">Next</a>':''}`,'/admin/payments',
    {robots:'noindex, nofollow'}),200,'text/html');
}
export async function paymentRequest(request,env) {
  const url=new URL(request.url), owner=url.pathname==='/admin/payments';
  if(!owner && !enabled(env)) return data({error:'Checkout paused'},503);
  try {
    const user=await getSessionUser(env.DB,request);
    if(!user) return data({error:'Sign in first'},401);
    if(owner && request.method==='GET') return await admin(env,user,url);
    if(request.method==='GET' && url.pathname==='/api/payments/status'){
      const o=await orderStatus(env.DB,url.searchParams.get('id')||'',user.id);
      return o?data(o):data({error:'Unknown order'},404);
    }
    if(request.method!=='POST' || request.headers.get('Origin')!==SITE_URL || url.origin!==SITE_URL ||
      request.headers.get('Content-Type')!=='application/json') return data({error:'Request refused'},403);
    const body=await request.json();
    if(url.pathname==='/api/payments/order')
      return data(publicOrder(await createOrder(env.DB,bsc,user.id,body.plan,body.wallet)));
    if(url.pathname==='/api/payments/proof')
      return data(publicOrder(await prove(env.DB,bsc,reader(env),user.id,body.id,body.signature)));
    return data({error:'Unknown route'},404);
  } catch {
    return data({error:'Unable to verify this request. Do not send funds. Check your order or contact support.'},409);
  }
}
