// Field tuples: label, initial value, minimum, maximum, integer flag.
// Strings denote text, ISO dates or a choice list. Rows are repeatable.
export const money={currency:['Currency','USD',['USD','GBP','EUR','CAD','AUD','NZD','INR','ZAR']]};
export const issue={...money,issuer:['From','Studio North'],client:['To','Oak Works'],ref:['Reference','INV-104'],issued:['Issue date','2026-04-01']};
export const rows=(name,fields,...extra)=>({name,fields,extra});
export const goods={item:['Description','Design'],qty:['Quantity',3,0.000001],price:['Unit price',80]};
export function tool(id,slug,title,short,fields,calc,steps,formula,example,faq){
  const group=[12,19,29,39,42,48,53,58].findIndex(last=>id<=last);
  return {id,path:'/tools/'+slug,title,short,fields,calc,steps:steps.split('|'),formula,example,group,
    faq:faq.split('|').map(s=>s.split('~'))};
}

export function defaults(fields){
  return Object.fromEntries(Object.entries(fields).map(([key,f])=>[key,
    f.fields?[defaults(f.fields),...f.extra.map(v=>({...defaults(f.fields),...v}))]:f[1]]));
}

// This self-contained evaluator runs unchanged in Node and in each page.
// Only the selected function and its schema are shipped to that browser.
export function evaluate(fields,fn,data){
  const rule=(ok,msg='Check the figures and try again.')=>{if(!ok)throw Error(msg)};
  function validate(schema,values){
    return Object.fromEntries(Object.entries(schema).map(([key,f])=>{
      let v=values?.[key];
      if(f.fields){
        rule(Array.isArray(v)&&v.length>0&&v.length<=200,'Use between 1 and 200 rows.');
        return [key,v.map(row=>validate(f.fields,row))];
      }
      const [label,base,min=0,max=1e9,whole]=f;
      if(typeof base==='number'){
        rule(typeof v==='number' || typeof v==='string' && /^\d+(\.\d*)?$|^\.\d+$/.test(v),'Enter a number for '+label+'.');
        v=Number(v);
        rule(Number.isFinite(v)&&v>=min&&v<=max&&(!whole||Number.isInteger(v))&&
          (v===0||v>=1e-6),label+' must be '+(whole?'a whole number ':'')+'between '+min+' and '+max+'.');
      }else{
        rule(typeof v==='string'&&v.trim()&&v.length<=300,'Complete '+label+'.');
        v=v.trim();
        if(Array.isArray(min))rule(min.includes(v),'Choose '+label+'.');
        if(/^\d{4}-/.test(base))rule(/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().startsWith(v+'T'),'Check '+label+'.');
      }
      return [key,v];
    }));
  }
  const d=validate(fields,data);
  const round=(x,p=2)=>{
    const scale=10**p, a=Math.abs(x)*scale;
    rule(Number.isFinite(a)&&a<1e15,'Result too large. Use smaller values.');
    return Math.sign(x)*Math.round(a+Number.EPSILON*a)/scale;
  };
  const cash=x=>d.currency+' '+round(x).toFixed(2);
  const pct=x=>round(x)+'%';
  const up=x=>{rule(x>=0 && x<1e14,'Check the quantity.');return Math.ceil(x-Number.EPSILON*x*3)};
  const sum=(rows,f)=>rows.reduce((n,r,i)=>n+f(r,i),0);
  const days=(start,end)=>(Date.parse(end)-Date.parse(start))/86400000;
  const add=(date,n)=>{const s=new Date(Date.parse(date)+n*86400000).toISOString();rule(s.length===24,'Date outside calendar range.');return s.slice(0,10)};
  const line=r=>round(r.qty*round(r.price));
  const items=rows=>rows.map(r=>r.item+' · '+r.qty+' × '+cash(r.price)+' = '+cash(line(r))).join('\n');
  const total=rows=>round(sum(rows,line));
  const result=fn(d,{cash,round,pct,up,sum,days,add,line,items,total,rule});
  for(const n of Object.values(result)) if(typeof n==='number') rule(Number.isFinite(n)&&Math.abs(n)<1e15,'Result outside supported range.');
  if(d.issuer)Object.assign(result,{'Issued by':d.issuer,'Prepared for':d.client,Reference:d.ref,Date:d.issued});
  return result;
}
