import { categories, toolPaths } from './catalogue.js';
import { LLMS_ENTRIES } from './llms.js';
import { layout, esc, SITE_URL } from './site.js';
import { icon, artwork } from './art.js';
import { directoryCSS } from './styles.js';

const count=toolPaths.length;
const aliases = {
  '/tools/invoice-due-date-calculator':'net 7 15 30 45 60 90 payment terms',
  '/tools/invoice-tracker':'unpaid aged receivables aging ageing',
  '/tools/customer-statement-generator':'account statement client balance',
  '/tools/partial-payment-invoice':'deposit paid balance outstanding',
  '/tools/proforma-invoice-generator':'pro forma invoice pdf',
  '/tools/commercial-invoice-generator':'shipping customs export',
  '/tools/international-payment-fees':'exchange rate transfer fx',
  '/tools/tip-pool-calculator':'split tips by hours',
  '/tools/take-home-pay-calculator':'net salary after tax paycheck payslip',
  '/tools/material-labour-cost-calculator':'labor job costing budget',
  '/tools/employee-labour-cost':'labor payroll employer cost',
  '/tools/dimensional-weight-calculator':'volumetric shipping freight weight',
  '/tools/electronic-signature-maker':'e sign esign draw type png',
  '/tools/painting-contractor-estimate':'house painting cost calculator',
  '/tools/house-cleaning-estimate':'cleaner domestic cleaning cost calculator',
  '/tools/window-cleaning-estimate':'window washing cost calculator',
  '/tools/pressure-washing-estimate':'power washing cost calculator',
  '/tools/business-vehicle-loan':'van car finance payment amortization',
  '/tools/break-even-profit-target':'breakeven profit goal',
  '/tools/skirting-board-calculator':'baseboard molding moulding trim',
  '/tools/self-levelling-compound':'self leveling floor underlayment',
  '/tools/lawn-mowing-cost-calculator':'grass cutting yard maintenance pricing',
  '/invoice-template':'bill billing maker create generator pdf',
  '/invoice-reminder-email-template':'overdue unpaid follow up letter',
  '/diy/receipt-maker':'payment proof pdf',
  '/diy/project-quote-calculator':'estimate cost pricing',
  '/diy/freelance-quote-generator':'estimate bid',
  '/diy/freelance-rate-calculator':'hourly pricing salary',
  '/diy/freelance-platform-fee-calculator':'upwork fiverr',
  '/diy/freelance-platform-comparison-calculator':'upwork fiverr direct',
  '/diy/freelance-timesheet-calculator':'hours time sheet billing',
  '/diy/freelance-nda-generator':'non disclosure agreement',
  '/diy/tax-set-aside-calculator':'tax savings reserve',
  '/business-expense-tracker-excel':'csv spreadsheet schedule c',
  '/irregular-income-budget-template-excel':'csv spreadsheet',
  '/diy/lumber-calculator':'timber board feet',
  '/diy/drywall-calculator':'plasterboard',
};
const categoryCards = (omit) => categories.filter(c=>c!==omit).map(c=>`
  <a class="category" href="${c.path}">
    <span class="between"><span class="tileIcon">${icon(c.icon,26)}</span>${icon('up',21)}</span>
    <strong>${esc(c.name)}</strong><small>${c.paths.length} ${c.icon==='invoice'?'resources':'tools'}</small>
  </a>`).join('');

function listSchema(paths, name) {
  return {'@type':'ItemList',name,itemListElement:paths.map((p,i)=>({
    '@type':'ListItem',position:i+1,name:LLMS_ENTRIES[p].title,item:SITE_URL+p
  }))};
}

function toolLink(path, simple=false) {
  const tool=LLMS_ENTRIES[path];
  return `<a class="toolLink" href="${path}"${simple?` data-terms="${aliases[path]||''}"`:''}>
    <span><b>${esc(tool.title)}</b>${simple?'':`<small>${esc(tool.short)}</small>`}</span>${icon('arrow',19)}
  </a>`;
}

const search = `<script>
(function(){
  const byId=id=>document.getElementById(id);
  const input=byId('find'), area=byId('categories'), title=byId('matches');
  const items=Array.from(byId('all').querySelectorAll('a'));
  const normal=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const keys=items.map(a=>normal(a.textContent+' '+a.dataset.terms+' '+a.pathname));
  let expanded=false;
  function show(all){
    const raw=input.value.trim(), words=normal(raw).split(' ').filter(Boolean);
    expanded=all || raw.length>0;
    let n=0;
    items.forEach((a,i)=>{
      const match=!raw || (words.length>0 && words.every(word=>keys[i].includes(word)));
      a.hidden=!match;
      if(match)n++;
    });
    byId('groups').hidden=expanded;
    byId('all').hidden=!expanded;
    byId('empty').hidden=!expanded || n>0;
    byId('view').textContent=expanded?'Categories':'View all '+items.length;
    byId('view').setAttribute('aria-expanded',String(expanded));
    title.textContent=!expanded?'Browse by category':raw?n+(n===1?' result':' results'):'All tools and templates';
  }
  function reveal(){
    show(true);
    title.focus({preventScroll:true});
    area.scrollIntoView({block:'start'});
  }
  input.addEventListener('input',()=>show(false));
  byId('search').addEventListener('click',reveal);
  byId('view').addEventListener('click',()=>{
    input.value='';
    show(!expanded);
    title.focus({preventScroll:true});
  });
  byId('reset').addEventListener('click',()=>{input.value='';show(false);input.focus();});
  document.addEventListener('keydown',e=>{
    if(e.key==='/' && !e.altKey && !e.metaKey && !e.ctrlKey && !e.target.matches('input,textarea,select,[contenteditable]')){
      e.preventDefault();input.focus();
    }
    if(e.target===input && e.key==='Enter')reveal();
    if(e.target===input && e.key==='Escape'){input.value='';show(false);}
  });
  byId('searchbox').hidden=false;
  byId('view').hidden=false;
  show(false);
})();
</script>`;

export function homePage() {
  const sorted=toolPaths.slice().sort((a,b)=>LLMS_ENTRIES[a].title.localeCompare(LLMS_ENTRIES[b].title,'en'));
  const description=`${count} free tools and templates for freelancers and trades. No sign-up. Runs in your browser. Create invoices, calculate rates and estimate materials.`;
  return layout(`${count} free tools and templates for freelancers and trades`,`
  <section class="banner"><div class="wrap heroRow">
    <div>
      <h1><span>${count} free tools</span> and templates for freelancers and trades.</h1>
      <p class="promise">No sign-up. Runs in your browser.</p>
      <div class="searchBox" id="searchbox" role="search" hidden>
        ${icon('search',24)}<label for="find" class="sr">Search tools and templates</label>
        <input id="find" type="search" placeholder="Search tools and templates" autocomplete="off" aria-controls="all" aria-keyshortcuts="/">
        <kbd aria-hidden="true">/</kbd>
        <button class="btn" type="button" id="search">Search</button>
      </div>
      <p class="suggestions">Try <a href="/invoice-template">Invoice template</a><a href="/late-fee-calculator">Late fee calculator</a><a href="/diy/paint-calculator">Paint calculator</a></p>
    </div>${artwork}
  </div></section>
  <section class="wrap directory" id="categories">
    <div class="sectionHead"><h2 id="matches" tabindex="-1" aria-live="polite">Browse by category</h2>
      <button class="link" id="view" aria-expanded="false" aria-controls="all" hidden>View all ${count}</button></div>
    <div id="groups" class="categoryGrid">${categoryCards()}</div>
    <div class="results" id="all" hidden>${sorted.map(p=>toolLink(p,true)).join('')}</div>
    <div id="empty" class="note" hidden><p>Try a shorter term like “invoice”, “tax” or “tile”.</p><button class="link" id="reset">Clear search</button></div>
  </section>${search}
  <div class="wrap">
    <section class="product" id="invoice-chaser">
      <div><p class="eyebrow">Invoice Chaser</p><h2>Keep track of unpaid invoices.</h2>
      <p>Add an invoice, review each reminder and mark it paid when the money arrives. A free account holds up to three active invoices.</p>
      <p>Automatic email delivery is paused. You can still copy a reminder and send it yourself.</p>
      <div class="inline"><a class="btn" href="/how-it-works">Explore Invoice Chaser ${icon('arrow',18)}</a>
      <a class="link" href="/pricing">View plans</a></div></div>
      <ol class="sequence" aria-label="Suggested follow-up schedule after the due date">
        <li><strong>Day 7</strong> Polite reminder</li><li><strong>Day 14</strong> Firm follow-up</li><li><strong>Day 30</strong> Final notice</li>
      </ol>
    </section>
    <aside class="sponsor"><strong>Sponsor space</strong> No current sponsor. <a href="/contact">Ask about sponsorship</a></aside>
  </div>`,'/',{wide:true,styles:directoryCSS,description,jsonld:JSON.stringify({
    '@context':'https://schema.org','@graph':[
      {'@type':'WebSite',name:'PayChaser',url:SITE_URL+'/',description},
      {'@type':'Organization',name:'PayChaser',url:SITE_URL+'/'},
      listSchema(toolPaths,'Free tools and templates')]
  })});
}

export function categoryPage(category) {
  const {path,name,intro,paths}=category;
  const title=`${name} tools for freelancers and trades`;
  return layout(title,`<div class="wrap">
    <section class="hub">
      <span class="tileIcon">${icon(category.icon,26)}</span>
      <h1>${esc(name)}</h1><p class="lead">${esc(intro)}</p>
    </section>
    <section><div class="sectionHead"><h2>${paths.length} free ${category.icon==='invoice'?'tools and templates':'tools'}</h2>
      <a class="link" href="/#categories">All categories ${icon('arrow',18)}</a></div>
      <div class="results">${paths.map(p=>toolLink(p)).join('')}</div></section>
    <h2>More categories</h2><div class="categoryGrid">${categoryCards(category)}</div>
  </div>`,path,{wide:true,styles:directoryCSS,description:intro+' Free to use in your browser. No sign-up.',
    breadcrumbs:[[name,path]],jsonld:JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',
      name,url:SITE_URL+path,description:intro,mainEntity:listSchema(paths,name)})});
}

// Keep the long-standing /diy URL and its full set of inbound and outbound paths.
export function legacyDirectory(paths) {
  const tradeIcons = ['building','finish','outdoor'];
  const ordered = [...categories].sort((a,b) =>
    Number(tradeIcons.includes(b.icon)) - Number(tradeIcons.includes(a.icon)));
  const groups=ordered.map(c=>({...c,items:c.paths.filter(p=>paths.includes(p))}));
  groups.push({name:'Guides',items:paths.filter(p=>!toolPaths.includes(p))});
  const title='DIY material calculators and freelance tools';
  return layout(title,`<div class="wrap">
    <section class="hub"><h1>${title}</h1>
      <p class="lead">Estimate materials for a job, prepare the paperwork and work out what to charge. Check supplier coverage and prices before ordering.</p>
    </section>
    ${groups.filter(c=>c.items.length).map(c=>`
      <section><div class="sectionHead"><h2>${esc(c.name)}</h2>
      ${c.path?`<a class="link" href="${c.path}">View category ${icon('arrow',16)}</a>`:''}</div>
      <div class="results">${c.items.map(p=>toolLink(p,true)).join('')}</div></section>`).join('')}
  </div>`, '/diy', {wide:true,styles:directoryCSS+`.results{margin-bottom:36px}`,
    description:LLMS_ENTRIES['/diy'].short,breadcrumbs:[['DIY tools','/diy']],
    jsonld:JSON.stringify({'@context':'https://schema.org',...listSchema(paths,title)})});
}
