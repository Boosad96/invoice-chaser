import {layout,esc,SITE_URL} from '../site.js';
import {evaluate,defaults} from './model.js';

function controls(fields,values){
  return Object.entries(fields).map(([key,f])=>{
    if(f.fields){
      const row=v=>`<fieldset class="entry"><legend>${esc(f.name)}</legend><div class="inputs">${controls(f.fields,v)}</div>
        <button type="button" class="link remove">Remove row</button></fieldset>`;
      return `<div class="repeat" data-list="${key}"><template>${row(defaults(f.fields))}</template>
        ${values[key].map(row).join('')}<button type="button" class="btn ghost add">+ Add ${esc(f.name.toLowerCase())}</button></div>`;
    }
    const [label,base,min=0,max=1e9,whole]=f;
    const type=typeof base==='number'?'number':/^\d{4}-/.test(base)?'date':'text';
    const attr='required data-field="'+key+'"';
    return `<label>${esc(label)}${Array.isArray(min)?
      '<select '+attr+'>'+min.map(v=>'<option'+(v===values[key]?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>':
      `<input ${attr} type="${type}" value="${esc(values[key])}" ${type==='number'?`min="${min}" max="${max}" step="${whole?1:'any'}"`:'maxlength="300"'}>`}</label>`;
  }).join('');
}

function client(schema,compute,calculate,title){
  const $=s=>document.querySelector(s),form=$('#workspace'),out=$('#answer'),note=$('#notice');
  function read(node){
    const value={};
    for(const el of node.querySelectorAll(':scope > .inputs > label > [data-field]')) value[el.dataset.field]=el.value;
    for(const group of node.querySelectorAll(':scope > .inputs > .repeat'))
      value[group.dataset.list]=Array.from(group.querySelectorAll('.entry'),read);
    return value;
  }
  function dirty(){out.hidden=true;note.textContent='';}
  function render(){
    dirty();
    try{
      const result=compute(schema,calculate,read(form));
      const list=out.querySelector('dl');
      list.replaceChildren();
      for(const [key,value] of Object.entries(result)){
        const term=document.createElement('dt'),details=document.createElement('dd');
        term.textContent=key;
        details.textContent=value;
        list.append(term,details);
      }
      out.hidden=false;
      $('#copy').textContent='Copy result';
    }catch(e){note.textContent=e.message;}
  }
  function sync(){
    for(const group of form.querySelectorAll('.repeat')){
      const rows=group.querySelectorAll('.entry');
      rows.forEach((row,i)=>{
        row.querySelector('.remove').hidden=rows.length===1;
        row.querySelector('legend').textContent=schema[group.dataset.list].name+' '+(i+1);
      });
      group.querySelector('.add').disabled=rows.length>=200;
    }
  }
  form.addEventListener('input',dirty);
  form.addEventListener('change',dirty);
  form.addEventListener('click',e=>{
    const btn=e.target;
    if(btn.matches('.add')){
      btn.before(btn.parentNode.querySelector('template').content.cloneNode(true));
      const row=btn.previousElementSibling;
      for(const field of row.querySelectorAll('input'))field.value='';
      row.querySelector('input').focus();
    }else if(btn.matches('.remove')){
      const group=btn.closest('.repeat');
      btn.closest('.entry').remove();
      group.querySelector('.add').focus();
    }else return;
    sync();dirty();
  });
  form.onsubmit=e=>{
    e.preventDefault();render();
    (out.hidden?note:out).focus();
  };
  const initial=form.querySelector('.inputs').cloneNode(true);
  $('#reset-example').onclick=()=>{
    form.querySelector('.inputs').replaceWith(initial.cloneNode(true));
    sync();render();
    form.querySelector('[data-field]').focus();
  };
  $('#print-result').onclick=()=>window.print();
  $('#copy').onclick=async e=>{
    try{await navigator.clipboard.writeText(title+'\n'+out.querySelector('dl').innerText);e.target.textContent='Copied';}
    catch{e.target.textContent='Select and copy the result manually';}
  };
  sync();render();
}

const styles=`
#workspace{padding:clamp(16px,4vw,30px)}
.inputs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,208px),1fr));gap:14px;align-items:end}
.inputs label{margin:0}.inputs input,.inputs select{display:block;margin-top:6px;height:48px}
.repeat{grid-column:1/-1}.repeat fieldset{border:1px solid var(--line);border-radius:12px;margin:8px 0 16px;min-width:0;padding:14px;background:var(--paper)}
.repeat legend{color:var(--deep);font-weight:700;padding-inline:6px}
#workspace>.inline{margin-top:22px}#notice:not(:empty){color:#942e21;margin-top:12px}
#answer{border-left:4px solid var(--brand);padding:22px;background:var(--wash);border-radius:14px;margin-top:22px}
#answer h2{font-size:1.2rem;margin-top:0}#answer dl{font-variant-numeric:tabular-nums}
#answer dt{font-size:.9rem;color:var(--muted);padding-top:10px}#answer dd{white-space:pre-wrap;margin:0;font-weight:600;padding-bottom:10px;border-bottom:1px solid var(--line)}
#answer dd:first-of-type{color:var(--deep);font-size:1.55rem;line-height:1.35}
@media print{main.content>*:not(#answer),#answer .inline{display:none!important}#answer{background:white;color:black;border:0;padding:0}#answer dt{break-after:avoid}#answer dd{font-size:11pt}}
`;
export function expansionPage(t){
  const {title,path,short,fields,formula,steps,example,faq}=t;
  const schema=data=>JSON.stringify({'@context':'https://schema.org',...data}).replaceAll('<','\\u003c');
  const app=schema({'@type':'WebApplication',name:title,description:short,url:SITE_URL+path,operatingSystem:'Web',
    applicationCategory:t.group>=5?'UtilitiesApplication':'BusinessApplication',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}});
  const questions=schema({'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))});
  const doc=t.document || fields.issuer;
  const input=t.custom?t.custom():`<form class="card workbench" id="workspace" autocomplete="off">
      <p class="fine">Example values are editable. ${t.group>=5?'Check coverage, prices and local building rules before ordering.':'Check default rates, fees and local rules before relying on the result.'}</p>
      <div class="inputs">${controls(fields,defaults(fields))}</div>
      <div class="inline"><button class="btn" type="submit">${doc?'Prepare document':'Calculate'}</button>
        <button type="button" id="reset-example" class="link">Reset example</button></div>
      <div role="alert" id="notice" tabindex="-1"></div></form>
    <section id="answer" aria-live="polite" tabindex="-1" hidden><h2>${esc(t.heading||title)}</h2><dl></dl>
      <div class="inline"><button id="copy" class="btn">Copy result</button><button class="btn ghost" id="print-result">Print / Save PDF</button></div></section>
    <script>(${client.toString()})(${JSON.stringify(fields).replaceAll('<','\\u003c')},${evaluate.toString()},${t.calc.toString()},${JSON.stringify(title)})</script>`;
  return layout(title,`<section class="hero"><p class="eyebrow">Free ${doc?'document tool':'calculator'}</p>
    <h1>${esc(title)}</h1><p class="lead">${esc(short)}</p></section>
    ${input}
    <section class="method"><h2>How to use this tool</h2><ol>${steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol></section>
    <h2>${doc?'How the document is prepared':'How it works'}</h2><p class="formula">${esc(formula)}</p>
    <h2>Worked example</h2><p class="worked">${esc(example)}</p>
    <h2>Frequently asked questions</h2>${faq.map(([q,a])=>`<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}
    <script type="application/ld+json">${questions}</script>`,path,{description:short,styles,jsonld:app});
}
