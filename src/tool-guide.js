import {categoryFor} from './catalogue.js';
import {LLMS_ENTRIES} from './llms.js';

import {steps,core} from './methods.js';
import {recommendations} from './related.js';

export function guide(path) {
  const category=categoryFor.get(path), id=path.slice(5).replace(/-calculator$/, '');
  const [how,formula,example]=core[path] || [steps[id]];
  const note=['building','finish','outdoor'].includes(category.icon)
    ? 'Quantities are estimates. Check package coverage, waste and local building rules before ordering.'
    : 'Treat prefilled rates, fees and dates as examples. Check your agreement, tax year and local rules.';
  const assumption={
    '1099-quarterly-tax':'The state estimate applies your rate to federal taxable income. The set-aside calculator applies it to net profit instead. Additional Medicare Tax is excluded from the half-tax deduction.',
    'tax-set-aside':'This state estimate applies your rate to net profit, before deductions. Additional Medicare Tax is excluded from the half-tax deduction.',
    '1099-vs-w2':'This comparison uses a flat payroll allowance. It does not model wage caps, additional Medicare tax or income tax.',
    'freelance-rate':'The self-employment allowance is a flat planning estimate and does not model a wage cap.',
    'hourly-to-salary-converter':'The salary equivalent assumes a flat allowance for payroll taxes and benefits.',
    'freelance-platform-comparison':'Annual fees multiply the rounded fee per order by the number of orders.',
    'lumber':'Multiply by the number of boards before rounding the volume or cost.',
    'solo-401k-contribution':'Assumes a sole proprietor, no other plan or wages and the maximum eligible catch-up. Check the compensation limit with your plan provider.'
  }[id];
  return `<section class="method"><h2>How do I use this tool?</h2>
    <ol>${how.split('|').map(s=>'<li>'+s+'</li>').join('')}</ol><p class="fine">${note} ${assumption || ""}</p>
    ${formula?`<h3>How it works</h3><p class="formula">${formula}</p>
      <h3>Worked example</h3><p class="worked">${example}</p>`:''}</section>`;
}

export function related(path) {
  const c=categoryFor.get(path),next=recommendations[path];
  return `<section class="next"><h2>What can I use next?</h2><div class="grid">
    ${next.map(p=>`<a href="${p}">${LLMS_ENTRIES[p].title.replaceAll('&','&amp;')}</a>`).join('')}</div>
    <p><a href="${c.path}">Explore ${c.name}</a> · <a href="/how-it-works">Track unpaid invoices</a></p></section>`;
}

export const toolCSS=`
.content .hero{margin-bottom:16px}.content .hero h1{font-size:clamp(1.8rem,4vw,2.6rem);max-width:38ch}
.content .hero .lead{max-width:66ch}.content .card{max-width:none!important}
.content .hero+section>.card,.workbench{border-color:#bcdad2;background:linear-gradient(white,var(--wash));box-shadow:0 8px 32px #11362c09}
.card label{font-size:.94rem}.card input,.card select,.card textarea{background:white}
#diy-results:not(:empty){margin:20px 0;padding:20px;border-radius:14px;background:white;border-left:4px solid var(--brand)}
.method ol{padding-left:24px}.method li{margin-bottom:7px;padding-left:6px}.method li::marker{font-weight:700;color:var(--brand)}
.fine{font-size:var(--small)}.formula,.worked{padding:18px;background:var(--wash);border-radius:12px}
.formula p:last-child,.worked p:last-child{margin-bottom:0}
.next a{font-weight:600}.next .grid a{padding:16px;border:1px solid var(--line);border-radius:12px;text-decoration:none}
.next .grid a:hover{background:var(--wash)}.next p{margin-top:16px}
@media print{header,footer,.crumb,.method,.next,.skip{display:none}}
`;

// Number inputs outside forms don't trigger native constraint validation on click.
// Preserve valid decimals even where a legacy number input defaults to step=1.
export const rangeGuard=`<script type="module">
  const main=document.querySelector('main');
  main.addEventListener('click',e=>{
    if(!e.target.closest('button') || /^(remove|delete|add|\\+|×)/i.test(e.target.innerText))return;
    for(const input of main.querySelectorAll('input[type=number]:enabled')){
      const v=input.valueAsNumber;
      const extreme=Math.abs(v)>1e12 || (v!==0 && Math.abs(v)<1e-6);
      if(input.validity.badInput || input.validity.rangeUnderflow || input.validity.rangeOverflow || extreme || v<0){
        e.preventDefault(); e.stopImmediatePropagation();
        if(extreme || v<0)input.setCustomValidity('Use zero or a positive value from 0.000001 to 1 trillion.');
        input.reportValidity();
        input.setCustomValidity('');
        return;
      }
    }
  },true);
</script>`;
