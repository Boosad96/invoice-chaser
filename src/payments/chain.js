import {address, ensure, formatUnits, digest, hex, TRANSFER_TOPIC} from '../verify.js';

const word = v=>v.toString(16).padStart(64,'0');
const topic = a=>'0x'+word(a.slice(2));
const tag = n=>'0x'+n.toString(16);
const block = n=>['eth_getBlockByNumber',[typeof n==='number'?tag(n):n,false]];
const quantity = s=>{
  ensure(/^0x(0|[1-9a-f][0-9a-f]*)$/i.test(s) && Number.isSafeInteger(Number(s)));
  return Number(s); // Block numbers, log indices and seconds only.
};
const hash = s=>{
  ensure(/^0x[0-9a-f]{64}$/i.test(s) && BigInt(s)>0n);
  return s.toLowerCase();
};
function header(b) {
  return {height:quantity(b.number),hash:hash(b.hash),time:quantity(b.timestamp)};
}
function agree([left,right]) {
  ensure(JSON.stringify(left)===JSON.stringify(right),'RPC disagreement');
  return left;
}

// Bounded read-only JSON-RPC batches. Providers must support historical log ranges and finalized.
const allowed = new Set(['eth_chainId','eth_getBlockByNumber','eth_getCode','eth_call',
  'eth_getLogs','eth_getTransactionByHash','eth_getTransactionReceipt']);
export function provider(url) {
  ensure(new URL(url).protocol==='https:');
  return async calls=>{
    const body=calls.map(([method,params=[]],id)=>{
      ensure(allowed.has(method));
      return {jsonrpc:'2.0',id,method,params};
    });
    const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body),signal:AbortSignal.timeout(7000),redirect:'error'});
    ensure(response.ok);
    const rows=await response.json();
    ensure(Array.isArray(rows) && rows.length===calls.length);
    return body.map(({id})=>{
      const row=rows.find(r=>r.id===id);
      ensure(row?.jsonrpc==='2.0' && row.result!=null && !row.error);
      return row.result;
    });
  };
}

function decodeLog(a,l) {
  ensure(l.removed===false && address(l.address)===a.token && l.topics.length===3);
  const [event,from,to]=l.topics.map(t=>t.toLowerCase());
  ensure(event===TRANSFER_TOPIC && to===topic(a.recipient) && /^0x0{24}[a-f0-9]{40}$/.test(from));
  ensure(/^0x[\da-f]{64}$/i.test(l.data));
  const units=BigInt(l.data);
  return {tx:hash(l.transactionHash),idx:quantity(l.logIndex),height:quantity(l.blockNumber),
    blockHash:hash(l.blockHash),sender:'0x'+from.slice(-40),recipient:a.recipient,
    units:String(units),amount:formatUnits(units,a.decimals)};
}
function inspect(a,l,[b,tx,r]) {
  const h=header(b);
  ensure(h.height===l.height && h.hash===l.blockHash && hash(tx.hash)===l.tx && hash(r.transactionHash)===l.tx);
  for(const row of [tx,r]){
    ensure(hash(row.blockHash)===l.blockHash && quantity(row.blockNumber)===l.height);
  }
  ensure(quantity(r.status)===1 && quantity(tx.chainId)===a.chain);
  const transfers=r.logs.filter(x=>x.address.toLowerCase()===a.token && x.topics[0]?.toLowerCase()===TRANSFER_TOPIC);
  const found=transfers.filter(x=>quantity(x.logIndex)===l.idx);
  ensure(found.length===1);
  agree([l,decodeLog(a,found[0])]);
  const direct=transfers.length===1 && tx.from.toLowerCase()===l.sender && r.from.toLowerCase()===l.sender
    && tx.to?.toLowerCase()===a.token && r.to?.toLowerCase()===a.token && BigInt(tx.value)===0n
    && tx.input.toLowerCase()==='0xa9059cbb'+word(a.recipient.slice(2))+word(BigInt(l.units));
  return {...l,included:h.time,direct};
}

// Refuse to infer a safe depth from wall time. Require both a finality tag and an approved extra depth.
export function chainReader(a, peers, {codeHash,depth}) {
  ensure(peers.length===2 && Number.isSafeInteger(depth) && depth>0 && hash(codeHash)===codeHash);
  const both=calls=>Promise.all(peers.map(p=>p(calls)));
  async function snapshot(now) {
    const tips=(await both([['eth_chainId'],block('latest'),block('finalized')])).map(([id,b,f])=>{
      const head=header(b), final=header(f);
      ensure(quantity(id)===a.chain && head.height>=final.height && Math.abs(head.time-now)<90);
      return {head,final};
    });
    // Use the greater head for the order cutoff, waiting if the other peer cannot yet serve it.
    const head=Math.max(...tips.map(t=>t.head.height));
    const safe=Math.min(...tips.map(t=>Math.min(t.final.height,t.head.height-depth)));
    ensure(safe>0);
    const call=data=>['eth_call',[{to:a.token,data},tag(safe)]];
    const rows=await both([block(head),block(safe),['eth_getCode',[a.token,tag(safe)]],call('0x313ce567'),call('0x95d89b41')]);
    return agree(rows.map(([b,f,code,d,s])=>{
      const tip=header(b), final=header(f);
      ensure(tip.height===head && final.height===safe && final.time<=tip.time && Math.abs(tip.time-now)<90);
      ensure(/^0x([0-9a-f]{2})+$/i.test(code) && digest(hex(code))===codeHash);
      ensure(d.toLowerCase()==='0x'+word(a.decimals));
      const sym=Array.from(new TextEncoder().encode(a.symbol),v=>v.toString(16).padStart(2,'0')).join('');
      ensure(s.toLowerCase()==='0x'+word(32)+word(sym.length/2)+sym.padEnd(64,'0'));
      return {tip,final,codeHash,decimals:d,symbol:a.symbol,depth};
    }));
  }
  async function at(n) {
    const b=agree((await both([block(n)])).map(([r])=>header(r)));
    ensure(b.height===n);
    return b;
  }
  async function logs(from,to) {
    const query={address:a.token,topics:[TRANSFER_TOPIC,null,topic(a.recipient)],fromBlock:tag(from),toBlock:tag(to)};
    const lists=await both([['eth_getLogs',[query]]]);
    const items=agree(lists.map(([ls])=>{
      ensure(Array.isArray(ls));
      return ls.map(l=>decodeLog(a,l)).sort((x,y)=>x.height-y.height || x.idx-y.idx);
    }));
    ensure(items.every(l=>l.height>=from && l.height<=to));
    if (!items.length) return [];
    if(items.length>4) return null; // shrink the range, never truncate
    const queries=items.flatMap(l=>[block(l.height),['eth_getTransactionByHash',[l.tx]],['eth_getTransactionReceipt',[l.tx]]]);
    return agree((await both(queries)).map(rows=>items.map((l,i)=>inspect(a,l,rows.slice(3*i,3*i+3)))));
  }
  return {snapshot,at,logs};
}
