// Run after the Phase C status comparison. No network or database access.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {toolPaths,categoryFor} from '../src/catalogue.js';
globalThis.fetch=()=>{throw Error('Unexpected external request');};
const worker=(await import(process.env.LOCAL_BUNDLE?pathToFileURL(resolve(process.env.LOCAL_BUNDLE)).href:'../src/index.js')).default;
const base='https://paychaserhq.com';
const load=async p=>worker.fetch(new Request(new URL(p,base)),{});
const images=new Set(), sizes=[];
const checklist=['path,category,kind,http,steps,method,worked_example,faq_questions,related,web_app,faq_schema,breadcrumbs,canonical,og,twitter,max_image_preview,share_png,share_bytes,html_bytes,gzip6_bytes'];
const previous=new Set();
const status=['path,phase_c_status,phase_d_status,location,raw_bytes,gzip6_bytes'];
for(const line of readFileSync('docs/phase-c/urls.csv','utf8').trim().split('\n').slice(1)){
  const [path,,code,location]=line.split(',');
  previous.add(path);
  const r=await load(path);
  const index=path==='/tools/', alias=path==='/tools';
  assert.equal(r.status,index?200:alias?301:+code,path);
  assert.equal(r.headers.get('location')||'',alias?'/tools/':index?'':location,path);
  const bytes=Buffer.from(await r.arrayBuffer());
  status.push([path,code,r.status,r.headers.get('location')||'',bytes.length,bytes.length?gzipSync(bytes).length:0].join(','));
}
for(const p of toolPaths){
  const res=await load(p), html=await res.text();
  const category=categoryFor.get(p);
  for(const text of ['class="method"','class="formula"','class="worked"','class="next"',
    'max-image-preview:large','<link rel="canonical" href="'+base+p+'">',
    'name="twitter:card" content="summary_large_image"','property="og:url" content="'+base+p+'"',
    'name="twitter:title"','name="twitter:description"','property="og:title"','property="og:description"'])
    assert.ok(html.includes(text),p+' '+text);
  const match=html.match(/class="method"[^]*?<ol>([^]*?)<\/ol>/);
  assert.equal(match[1].split('<li>').length,4,p);
  const example=html.match(/class="worked">([^]*?)<\/(?:div|section)>/)[1];
  assert.match(example,/\d/,p);
  const links=[...html.split('class="next"')[1].split('</section>')[0].matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(links.includes(category.path));
  const related=links.filter(x=>toolPaths.includes(x)&&x!==p);
  assert.ok(new Set(related).size>=2,p);
  const schema=[...html.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  for(const t of ['WebApplication','FAQPage','BreadcrumbList'])
    assert.equal(schema.filter(s=>s['@type']===t).length,1,p+' '+t);
  const doc=t=>schema.find(s=>s['@type']===t);
  assert.equal(doc('WebApplication').url,base+p,p);
  assert.equal(+doc('WebApplication').offers.price,0,p);
  assert.equal(doc('BreadcrumbList').itemListElement.at(-1).item,base+p);
  const faq=doc('FAQPage').mainEntity;
  assert.ok(faq.length>=2);
  const visible=html.split('<main')[1].split('</main>')[0].replace(/<script[^>]*>[^]*?<\/script>/g,'')
    .replace(/<[^>]*>/g,' ').replaceAll('&amp;','&').replaceAll('&quot;','"').replace(/\s+/g,' ');
  for(const q of faq) {
    assert.ok(q.name && q.acceptedAnswer.text.length>10);
    assert.ok(visible.includes(q.name) && visible.includes(q.acceptedAnswer.text),p+' '+q.name);
  }
  const image='/share'+p+'.png';
  for(const tag of ['og:image','twitter:image'])assert.ok(html.includes(tag+'" content="'+base+image+'"'),p);
  const png=await load(image);
  const buf=Buffer.from(await png.arrayBuffer());
  assert.equal(png.status,200);
  assert.equal(png.headers.get('content-type'),'image/png');
  assert.equal(buf.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(buf.readUInt32BE(16),1200);
  assert.equal(buf.readUInt32BE(20),630);
  images.add(createHash('sha256').update(buf).digest('hex'));
  if(!previous.has(image))status.push([image,'',200,'',buf.length,gzipSync(buf).length].join(','));
  assert.equal(res.status,200,p);
  if(!previous.has(p))status.push([p,'',res.status,'',Buffer.byteLength(html),gzipSync(html).length].join(','));
  const kind=p==='/templates'?'library':html.includes('Free document')?'generator':p.startsWith('/diy/')||p.startsWith('/tools/')?'calculator':'standalone';
  sizes.push(gzipSync(html).length);
  checklist.push([p,category.name,kind,res.status,3,'yes','yes',faq.length,related.length,...Array(7).fill('yes'),image,buf.length,Buffer.byteLength(html),sizes.at(-1)].join(','));
}
assert.equal(previous.size,262);
assert.equal(images.size,toolPaths.length);
assert.equal(new Set(status.slice(1).map(r=>r.split(',')[0])).size,378);
sizes.sort((a,b)=>a-b);
if(process.argv.includes('--csv')) console.log(checklist.join('\n'));
else if(process.argv.includes('--urls')) console.log(status.join('\n'));
else console.log({pages:toolPaths.length,images:images.size,checked:status.length-1,gzipMedian:(sizes[Math.floor((sizes.length-1)/2)]+sizes[Math.floor(sizes.length/2)])/2,gzipMax:sizes.at(-1)});
