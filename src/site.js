import {guide,related,toolCSS,rangeGuard} from './tool-guide.js';
import { categories, categoryFor } from './catalogue.js';
import { baseCSS } from './styles.js';
import { icon, mark } from './art.js';

export const SITE_URL = 'https://paychaserhq.com';
export function esc(value) {
  return String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

const brand = `<a class="brand" href="/" aria-label="PayChaser home">${mark}PayChaser</a>`;
const navigation = [['/blog','Guides'],['/how-it-works','Invoice Chaser'],['/about','About']];
const links = (items, active) => items.map(([href,label]) =>
  `<a href="${href}"${href===active?' aria-current="page"':''}>${esc(label)}</a>`).join('');

function header(active) {
  const menu = links([['/tools/','All tools'],['/#categories','All categories'],...categories.map(c=>[c.path,c.name])],active);
  const nav = links(navigation,active);
  return `<a class="skip" href="#main">Skip to content</a><header><div class="wrap navrow">
    ${brand}<nav class="links" aria-label="Main">
      <details><summary>Free tools ${icon('down',16)}</summary><div class="pop">${menu}</div></details>
      ${nav}</nav>
    <a class="sign" href="/login">Sign in ${icon('arrow',18)}</a>
    <nav class="mobile" aria-label="Mobile"><details><summary aria-label="Menu">${icon('menu')}</summary>
    <div class="pop"><a href="/tools/">Free tools</a>${nav}<a href="/contact">Support</a></div></details></nav>
  </div></header>
  <script>
  document.querySelectorAll('header details').forEach(function(menu){
    document.addEventListener('click',function(e){
      if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false;
    });
    menu.addEventListener('keydown',function(e){
      if(e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus();}
    });
    menu.addEventListener('focusout',function(e){if(!menu.contains(e.relatedTarget))menu.open=false;});
  });
  </script>`;
}

function footer(active) {
  const group=(title,items)=>`<nav aria-label="${title}"><strong>${title}</strong>${links(items,active)}</nav>`;
  return `<footer id="more-tools"><div class="wrap foot">
    <div>${brand}<p>Free tools for freelancers and trades.</p>
    <span class="inline">${icon('cup',18)} Coffee support · inactive</span></div>
    ${group('Tools',[['/tools/','All tools'],['/#categories','All categories'],['/invoice-template','Invoice template'],['/diy','DIY tools'],['/blog','Guides']])}
    ${group('Invoice Chaser',[['/how-it-works','How it works'],['/pricing','Pricing'],['/templates','Sample reminders'],['/login','Sign in']])}
    ${group('PayChaser',[['/about','About'],['/contact','Support'],['/faq','FAQ'],['/privacy','Privacy'],['/terms','Terms']])}
  </div></footer>`;
}

// No GA on tools, search, forms, product, auth, checkout, or embedded pages.
// Opt-in lives in the visitor's browser. Never use a query string as a page location.
function analytics(path) {
  if (!['/about','/blog','/blog/payment-reminder-email','/blog/client-not-paying',
    '/blog/invoice-reminder-templates','/blog/late-fee'].includes(path)) return '';
  return `<script>
  (function(){
    if(navigator.globalPrivacyControl || navigator.doNotTrack==='1'||location.search||location.hash)return;
    try{if(localStorage.getItem('pc-views')!=='yes')return;}catch(e){return;}
    window.dataLayer=window.dataLayer||[];
    function gtag(){window.dataLayer.push(arguments);}
    gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
    gtag('js',new Date());
    gtag('config','G-00Q0MX10EP',{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
      page_location:'${SITE_URL}${path}',page_referrer:'',cookie_flags:'SameSite=Lax;Secure'});
    gtag('event','page_view',{send_to:'G-00Q0MX10EP',page_location:'${SITE_URL}${path}',page_referrer:''});
    var tag=document.createElement('script');tag.async=true;tag.referrerPolicy='no-referrer';
    tag.src='https://www.googletagmanager.com/gtag/js?id=G-00Q0MX10EP';document.head.appendChild(tag);
  })();
  </script>`;
}

export function layout(title, body, active, meta={}) {
  const category = categoryFor.get(active);
  const hub=categories.some(c=>c.path===active);
  const sharePath=active==='/tools/'?'/tools/index':active;
  const image = SITE_URL+(active==='/'||meta.robots?.includes('noindex')?'/og-image.png':'/share'+sharePath+'.png');
  if(category && !meta.embed) {
    if(active==='/templates') body+=guide(active);
    body+=related(active);
  }
  const canonical = SITE_URL + active;
  const description = meta.description || 'Sign in to Invoice Chaser to manage invoices and prepare payment reminders.';
  const robots = meta.embed ? 'noindex, nofollow' : meta.robots || 'index, follow, max-image-preview:large';
  const fullTitle = title.length <= 48 ? title+' — PayChaser' : title;
  const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${esc(fullTitle)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${robots}">
    ${meta.embed || !robots.includes('noindex') ? `<link rel="canonical" href="${canonical}">` : ''}
    <style>${baseCSS}${category?toolCSS:""}${meta.styles || ''}</style>`;
  if(category && active!=='/templates') body+=rangeGuard;
  const fallback = category && active!=='/templates' ? '<noscript><p class="note">Enable JavaScript to use this tool. You can still read the instructions and examples below.</p></noscript>' : '';
  if (meta.embed) return head+`</head><body><main class="content">${fallback}${body}<a href="${canonical}">Powered by PayChaser</a></main></body></html>`;
  const trail = category ? [['All tools','/tools/'],[category.name,category.path],[meta.breadcrumbs?.at(-1)?.[0] || title,active]] : hub ? [['All tools','/tools/'],...meta.breadcrumbs] : meta.breadcrumbs;
  const crumbs = trail ? [['Home','/'],...trail] : [];
  const breadcrumb = crumbs.length ? `<nav aria-label="Breadcrumb" class="crumb">${crumbs.map(([label,url],i)=>
    i===crumbs.length-1?esc(label):`<a href="${url}">${esc(label)}</a><span aria-hidden="true">/</span>`).join('')}</nav>` : '';
  const schema = [meta.jsonld];
  if(crumbs.length) schema.push(JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',
    itemListElement:crumbs.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:SITE_URL+path}))}));
  return head+`<link rel="icon" href="/favicon.ico"><meta name="directree-verify" content="directree-verify=c27ac50d3ec2e4759ef20037b6eb3168">
    <meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}">
    <meta property="og:site_name" content="PayChaser"><meta property="og:type" content="${meta.jsonld?.includes('"@type":"Article"')?'article':'website'}"><meta property="og:url" content="${canonical}">
    <meta property="og:image" content="${image}"><meta property="og:image:type" content="image/png"><meta property="og:image:alt" content="${esc(fullTitle)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(fullTitle)}">
    <meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="${esc(fullTitle)}">
    ${schema.filter(Boolean).map(data=>`<script type="application/ld+json">${data.replaceAll('<','\\u003c')}</script>`).join('')}
    </head><body>${header(active)}<main id="main" class="${meta.wide?'':'content'}${['/signup','/login'].includes(active)?' account':''}">
    ${meta.wide && breadcrumb ? '<div class="wrap" style="padding-top:24px">'+breadcrumb+'</div>':breadcrumb}
    ${fallback}${body}</main>${footer(active)}${analytics(active)}</body></html>`;
}
