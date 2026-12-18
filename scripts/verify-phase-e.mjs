// Read-only Worker crawl. Pass --report to save evidence for owner review.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {toolPaths,categories,categoryFor} from '../src/catalogue.js';
import {recommendations} from '../src/related.js';

globalThis.fetch=()=>{throw Error('Network requests are disabled')};
const worker=(await import(process.env.LOCAL_BUNDLE?pathToFileURL(resolve(process.env.LOCAL_BUNDLE)).href:'../src/index.js')).default;
const origin='https://paychaserhq.com';
const cache=new Map();
async function get(path) {
  if(!cache.has(path)){
    const res=await worker.fetch(new Request(new URL(path,origin)),{});
    const bytes=Buffer.from(await res.arrayBuffer());
    const type=res.headers.get('content-type')||'';
    cache.set(path,{code:res.status,location:res.headers.get('location')||'',type,bytes,
      gzip:bytes.length?gzipSync(bytes).length:0,html:type.includes('image/')?'':bytes.toString()});
  }
  return cache.get(path);
}
const body=async path=>{
  const r=await get(path);
  assert.equal(r.code,200,path);
  return r.html;
};
const clean=s=>s.replace(/<[^>]+>/g,' ').replaceAll('&amp;','&').replaceAll('&quot;','"')
  .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&#39;',"'").replace(/\s+/g,' ').trim();
const hash=buf=>createHash('sha256').update(buf).digest('hex');
const baseline=new Map();
for(const line of readFileSync('docs/phase-d/urls.csv','utf8').trim().split('\n').slice(1)){
  const [path,,code,location]=line.split(',');
  baseline.set(path,code);
  const r=await get(path);
  const [status,target]=path==='/tools/'?[200,'']:path==='/tools'?[301,'/tools/']:[+code,location];
  assert.equal(r.code,status,path);
  assert.equal(r.location,target,path);
}
assert.equal(baseline.size,378);
const robots=await body('/robots.txt');
assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml'));
for(const section of robots.split('User-agent: ').slice(1)){
  assert.ok(section.includes('Allow: /\n'));
  for(const prefix of ['/admin/','/app','/api/','/pay'])assert.ok(section.includes('Disallow: '+prefix+'\n'));
}
const xml=await body('/sitemap.xml');
const paths=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([,url])=>{
  const path=new URL(url).pathname;
  assert.equal(url,origin+path);
  return path;
});
const listed=new Set(paths);
const intents=JSON.parse(readFileSync('scripts/search-intents.json','utf8'));
assert.equal(paths.length,155);
assert.equal(listed.size,paths.length);
assert.deepEqual(new Set(Object.keys(intents)),listed);
assert.equal(new Set(Object.values(intents)).size,listed.size);
const summaries=[];
for(const file of ['/llms.txt','/llms-full.txt']){
  const doc=await body(file);
  assert.doesNotMatch(doc,/\b(?:undefined|NaN)\b/);
  const entries=new Map();
  for(const line of doc.split('\n')){
    const path=line.match(/\]\(https:\/\/paychaserhq\.com(\/[^)]*)\)/)?.[1];
    if(!path)continue;
    assert.ok(!entries.has(path),file+' '+path);
    entries.set(path,line);
  }
  assert.deepEqual(new Set(entries.keys()),listed);
  summaries.push(entries);
}
for(const p of toolPaths){
  assert.ok(summaries[1].get(p).length>summaries[0].get(p).length,p);
  assert.equal(new Set(recommendations[p]).size,3,p);
  assert.ok(recommendations[p].every(q=>q!==p && categoryFor.has(q)),p);
}
const links=new Map(),inbound=new Map(),depth=new Map([['/',0]]);
const edges=[['source','destination','fragment','http']];
let fragments=0;
for(const [p,hops] of depth){
  const page=await body(p);
  assert.match(page,/<html lang="en">/,p);
  const targets=new Set();
  const markup=page.replace(/<(script|style|textarea)\b[^>]*>[^]*?<\/\1>/gi,'');
  for(const [,href] of markup.matchAll(/<a\b[^>]*?\bhref=["']([^"']+)["']/gi)){
    const u=new URL(href.replaceAll('&amp;','&'),origin+p);
    if(u.origin!==origin)continue;
    const q=u.pathname+u.search;
    const dest=await get(q);
    assert.equal(dest.code,200,p+' -> '+href);
    if(u.hash){
      const id=decodeURIComponent(u.hash.slice(1));
      assert.ok(dest.html.includes('id="'+id+'"')||dest.html.includes("id='"+id+"'"),p+' -> '+href);
      fragments++;
    }
    if(!targets.has(q+u.hash))edges.push([p,q,u.hash,dest.code]);
    targets.add(q+u.hash);
    if(!depth.has(q))depth.set(q,hops+1);
    if(p!==q){
      if(!inbound.has(q))inbound.set(q,new Set());
      inbound.get(q).add(p);
    }
  }
  links.set(p,targets);
  if(!listed.has(p))assert.match(page,/name="robots" content="noindex/,p);
}
const types={},images=new Set(),titles=new Set(),descs=new Set();
const pages=[['path','search_intent','title','title_chars','h1','description','description_chars','depth','referring_pages','internal_links','share_image','png_bytes','html_bytes','gzip6_bytes']];
const schemas=[['path','blocks','types','faq_pairs','visible_faq_match','breadcrumb_items','list_items','status']];
let questions=0,blocks=0;
for(const p of paths){
  assert.ok(depth.has(p) && inbound.get(p)?.size>=2,p+' needs two distinct referring pages');
  const r=await get(p),html=r.html;
  const one=re=>{
    const all=[...html.replace(/<script\b[^>]*>[^]*?<\/script>/gi,'').matchAll(re)];
    assert.equal(all.length,1,p+' '+re);
    return clean(all[0][1]);
  };
  const title=one(/<title>([^]*?)<\/title>/g);
  const h1=one(/<h1\b[^>]*>([^]*?)<\/h1>/g);
  const meta=key=>one(new RegExp('<meta (?:name|property)="'+key+'" content="([^"]*)"','g'));
  const description=meta('description');
  assert.ok(h1&&title&&!titles.has(title)&&description&&!descs.has(description),p);
  titles.add(title);descs.add(description);
  const url=origin+p;
  assert.equal(one(/<link rel="canonical" href="([^"]+)"/g),url,p);
  assert.equal(meta('robots'),'index, follow, max-image-preview:large');
  assert.equal(meta('og:url'),url);
  assert.equal(meta('twitter:card'),'summary_large_image');
  const image=meta('og:image');
  assert.ok(image.startsWith(origin+'/'));
  for(const network of ['og','twitter']){
    for(const [field,value] of Object.entries({title,description,image,'image:alt':title}))
      assert.equal(meta(network+':'+field),value,p);
  }
  const png=await get(image.slice(origin.length));
  if(p==='/')assert.deepEqual(png.bytes,readFileSync('og-image.png'));
  assert.equal(png.code,200,p);
  assert.equal(png.type,'image/png');
  assert.equal(png.bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  for(const [key,n,offset] of [['width',1200,16],['height',630,20]]){
    assert.equal(png.bytes.readUInt32BE(offset),n);
    assert.equal(+meta('og:image:'+key),n);
  }
  images.add(hash(png.bytes));
  const raw=[...html.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)];
  const docs=raw.flatMap(([,source])=>{
    const d=JSON.parse(source);
    assert.equal(d['@context'],'https://schema.org',p);
    return d['@graph']||[d];
  });
  blocks+=raw.length;
  const visible=clean(html.split('<main')[1].split('</main>')[0].replace(/<script\b[^>]*>[^]*?<\/script>/g,''));
  const names=docs.map(d=>d['@type']);
  assert.ok(names.length>0&&names.length===new Set(names).size,p);
  let faq=0,crumbs=0,items=0;
  if(categoryFor.has(p)){
    for(const type of ['FAQPage','BreadcrumbList','WebApplication'])assert.ok(names.includes(type),p);
    for(const dest of recommendations[p])assert.ok(links.get(p).has(dest),p+' -> '+dest);
  }
  for(const d of docs){
    const type=d['@type'];
    types[type]=(types[type]||0)+1;
    if(type==='FAQPage'){
      assert.ok(d.mainEntity.length>=2);
      for(const q of d.mainEntity){
        assert.equal(q['@type'],'Question');
        assert.equal(q.acceptedAnswer['@type'],'Answer');
        for(const field of [q.name,q.acceptedAnswer.text])
          assert.ok(field&&visible.includes(clean(field)),p+' FAQ '+q.name);
        if(categories.some(c=>c.path===p)){
          assert.ok((await body('/llms-full.txt')).includes(q.name+' '+q.acceptedAnswer.text));
        }
        faq++;questions++;
      }
    }else if(type==='Article'){
      assert.ok(d.headline&&d.author.name&&d.publisher.name);
      assert.equal(d.mainEntityOfPage,url);
      assert.equal(d.image,image);
      assert.equal(meta('og:type'),'article');
    }else if(type==='WebApplication'){
      assert.equal(d.url,url);
      assert.ok(d.name&&d.operatingSystem&&d.applicationCategory&&d.offers['@type']==='Offer');
      assert.equal(String(d.offers.price),'0');
      assert.equal(d.offers.priceCurrency,'USD');
    }else if(!['BreadcrumbList','ItemList'].includes(type)){
      assert.ok(['Organization','WebSite','Blog','CollectionPage','AboutPage','ContactPage','WebPage'].includes(type));
      assert.equal(d.url,url,p);
      assert.ok(d.name);
    }
    const list=type==='CollectionPage'?d.mainEntity:d;
    if(['BreadcrumbList','ItemList'].includes(list['@type'])){
      const trail=list['@type']==='BreadcrumbList',rows=list.itemListElement;
      assert.ok(rows.length);
      for(const [i,row] of rows.entries()){
        assert.equal(row['@type'],'ListItem');
        assert.equal(row.position,i+1);
        assert.ok(row.name&&row.item.startsWith(origin+'/'));
        const target=row.item.slice(origin.length);
        assert.ok(listed.has(target)&&(target===p||links.get(p).has(target)),p+' item '+target);
      }
      if(trail){
        assert.equal(rows.at(-1).item,url);
        crumbs=rows.length;
      }else{
        items=rows.length;
        const category=categories.find(c=>c.path===p);
        if(category||p==='/'||p==='/tools/'){
          const expected=category?.paths||toolPaths;
          assert.equal(items,expected.length);
          assert.deepEqual(new Set(rows.map(row=>row.item)),new Set(expected.map(q=>origin+q)));
        }
      }
    }
  }
  pages.push([p,intents[p],title,title.length,h1,description,description.length,depth.get(p),inbound.get(p).size,
    links.get(p).size,image.slice(origin.length),png.bytes.length,r.bytes.length,r.gzip]);
  schemas.push([p,raw.length,names.join(' + '),faq,faq?'yes':'n/a',crumbs,items,'pass']);
}
assert.equal(images.size,paths.length);
assert.equal(types.WebApplication,toolPaths.length);
assert.equal(types.CollectionPage,categories.length+1);
const urls=[['path','phase_d_status','phase_e_status','location','raw_bytes','gzip6_bytes']];
for(const [p,r] of cache) urls.push([p,baseline.get(p)||'',r.code,r.location,r.bytes.length,r.gzip]);
if(process.argv.includes('--report')){
  const cell=x=>/[",\r\n]/.test(String(x))?'"'+String(x).replaceAll('"','""')+'"':String(x);
  for(const [name,rows] of Object.entries({pages,schemas,urls,links:edges}))
    writeFileSync('docs/phase-e/'+name+'.csv',rows.map(row=>row.map(cell).join(',')).join('\n')+'\n');
}
console.log({sitemap:paths.length,reachable:depth.size,maxDepth:Math.max(...depth.values()),links:edges.length-1,
  fragmentChecks:fragments,orphans:0,broken:0,blocks,types,questions,images:images.size,urls:cache.size});
