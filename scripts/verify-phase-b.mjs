// Read-only local verification. No HTTP server, credentials or real database needed.
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { categories, toolPaths } from '../src/catalogue.js';
import { DIY_ROUTES } from '../src/diy.js';

const base = 'https://paychaserhq.com';
const network = [];
globalThis.fetch = async url => {network.push(url);throw Error('Network disabled');};
const worker = (await import(process.env.LOCAL_BUNDLE
  ? pathToFileURL(resolve(process.env.LOCAL_BUNDLE)).href : '../src/index.js')).default;
const call = (path, method='GET', env={}) => worker.fetch(new Request(new URL(path,base),{method}),env);

// Only read the first two columns of the fixed Phase A report, which contain no quoting.
const previous = new Map(readFileSync(new URL('../docs/phase-a/urls.csv',import.meta.url),'utf8')
  .trimEnd().split(/\r?\n/).slice(1).map(line=>{
    const [p,status]=line.split(',');
    return [p,Number(status)];
  }));
assert.equal(previous.size,192);
const changes = new Map([['/tools/',200],['/tools',301],['/terms',200],['/diy/us-late-fee-calculator',301],['/favicon.png',301]]);
const xml = await (await call('/sitemap.xml')).text();
const sitemap = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
assert.equal(sitemap.length,35+toolPaths.length);
assert.equal(new Set(sitemap).size,35+toolPaths.length);
assert.equal(categories.length,8);
assert.equal(toolPaths.length,120);
assert.equal(new Set(toolPaths).size,toolPaths.length);
const urls = new Set([...previous.keys(),...sitemap]);
const pages = {}, graph = new Map(), rows = [];
let jsonCount = 0;
const docs = await Promise.all(['/llms.txt','/llms-full.txt'].map(async p=>(await call(p)).text()));
for (const path of urls) {
  const res = await call(path);
  const status = changes.get(path) ?? previous.get(path) ?? 200;
  assert.equal(res.status,status,path);
  const location = res.headers.get('location') || '';
  const bytes = Buffer.from(await res.arrayBuffer());
  const text = bytes.toString('utf8');
  const html = res.headers.get('content-type')?.startsWith('text/html');
  if(html && status===200) pages[path]=text;
  const listed = sitemap.includes(path);
  if(listed) {
    assert.ok(html);
    assert.equal((text.match(/<h1\b/g)||[]).length,1,path);
    assert.ok(text.includes(`<link rel="canonical" href="${base}${path}">`),path);
    for (const signal of ['max-image-preview:large','og:image','twitter:card','name="description"'])
      assert.ok(text.includes(signal),path+' '+signal);
    for (const doc of docs) assert.ok(doc.includes('('+base+path+')'),path);
    const ld = [...text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.ok(ld.length,path);
    for(const [,data] of ld) { JSON.parse(data);jsonCount++; }
  }
  if (html) {
    assert.doesNotMatch(text,/adsbygoogle|googlesyndication|fazier\.com|<script[^>]+src="https?:/i,path);
    if(toolPaths.includes(path)||['/','/app','/signup','/login','/contact','/privacy'].includes(path)||path.startsWith('/pay')||path.includes('?embed'))
      assert.doesNotMatch(text,/googletagmanager|gtag\(|google-analytics/i,path);
    if (toolPaths.includes(path)&&path!=='/templates') assert.match(text,/<noscript>/,path);
    if (path.includes('?embed=1')) {
      assert.ok(text.includes('noindex, nofollow'));
      assert.ok(text.includes('rel="canonical" href="'+base+path.split('?')[0]+'"'));
      assert.doesNotMatch(text,/<header>|<footer/);
    }
    if(status===200){
      const targets = new Set();
      for(const [,href] of text.matchAll(/<a\b[^>]*?\bhref=["']([^"']+)["']/gi)){
        const u=new URL(href.replaceAll('&amp;','&'),new URL(path,base));
        if(u.origin!==base) continue;
        const target=u.pathname+u.search;
        urls.add(target);
        targets.add(target);
      }
      graph.set(path,targets);
    }
  }
  rows.push([path,previous.get(path)??'',res.status,location,Number(listed),bytes.length,
    bytes.length?gzipSync(bytes,{level:6}).length:0,html&&text.includes('googletagmanager.com')?'opt-in GA4':'none']);
}
assert.equal(pages['/'].match(/class="category"/g)?.length,8);
assert.equal(pages['/'].match(/class="toolLink"/g)?.length,toolPaths.length);
for(const c of categories){
  assert.ok(graph.get('/').has(c.path));
  for(const path of c.paths) {
    assert.ok(graph.get(c.path).has(path),path);
    assert.ok(graph.get(path).has(c.path),path);
    assert.ok(sitemap.includes(path));
  }
}
const seen = new Set(['/']);
for (const p of seen) {
  assert.ok(graph.has(p),p);
  for (const q of graph.get(p)) seen.add(q);
}
assert.deepEqual(sitemap.filter(p=>!seen.has(p)),[]);
assert.equal(Object.keys(DIY_ROUTES).filter(p=>pages[p+'?embed=1']).length,65);
for(const [path,expected] of Object.entries({'/tools':'/tools/','/tools?ref=test':'/tools/?ref=test','/support':'/contact','/diy/us-late-fee-calculator':'/us-late-fee-calculator',
    '/favicon.png':'/favicon.ico','/templates/':'/templates'}))
  assert.equal((await call(path)).headers.get('location'),expected);
for(const [path,key] of [['/.well-known/openai-apps-challenge','OPENAI_APPS_CHALLENGE'],
  ['/.well-known/google-connected-apps','GOOGLE_CONNECTED_APPS']]){
  const test = await call(path,'GET',{[key]:'fixture'});
  assert.equal(test.status,200);
  assert.equal((await test.text()).trim(),'fixture');
}
assert.equal((await call('/mcp','OPTIONS')).status,204);
for (const path of ['/api/me','/api/invoices','/api/invoices/sample/preview','/api/reminders/sample/preview','/api/templates','/api/queue'])
  assert.equal((await call(path)).status,401,path);
for (const path of ['/pay','/pay?plan=starter','/pay?plan=pro']) {
  assert.match(pages[path],/Checkout paused/);
  assert.ok(pages[path].includes(path.endsWith('pro')?'100 active invoices':'25 active invoices'));
  assert.doesNotMatch(pages[path],/0x[a-f0-9]{40}|tx_hash|<form|<input/i);
}
// Local handler only. Refuse any database access during the paused checkout.
let accesses=0;
const disabled = await call('/api/payments/submit','POST',{DB:new Proxy({},{get(){accesses++;throw Error('DB access');}})});
assert.equal(disabled.status,503);
assert.equal(disabled.headers.get('cache-control'),'no-store');
assert.equal(accesses,0);
assert.deepEqual(network,[]);
const tools = rows.filter(r=>toolPaths.includes(r[0]) && r[0]!=='/templates');
const median=col=>tools.map(r=>r[col]).sort((a,b)=>a-b)[Math.floor(tools.length/2)];
const report = {baseline:previous.size,checked:rows.length,sitemap:sitemap.length,reachable:seen.size,
  schemaBlocks:jsonCount,interactive:tools.length,medianHTML:median(5),medianGzip:median(6)};
if(process.argv.includes('--csv')){
  console.log('path,phase_a_status,phase_b_status,location,sitemap,raw_bytes,gzip6_bytes,external_resources');
  for (const row of rows) console.log(row.join(','));
} else if(process.argv.includes('--fixtures')){
  process.stdout.write(JSON.stringify({pages,sitemap,toolPaths,categories}));
} else console.log(report);
