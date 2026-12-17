import {toolPaths} from './catalogue.js';
import {walletPanel} from './payments/client.js';
import { layout, SITE_URL, esc } from './site.js';
import { icon } from './art.js';
import { PLAN_PRICES } from './verify.js';

const plans = {
  starter: {name:'Starter', capacity:25},
  pro: {name:'Pro', capacity:100},
};
const styles = `
.planRow{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:32px 0}
.planRow .card{display:flex;flex-direction:column;padding:22px;margin:0}.planRow .btn{margin-top:auto}
.price{display:block;font-size:1.9rem;font-weight:700;letter-spacing:-.04em;line-height:1.3;font-variant-numeric:tabular-nums}
.terms{font-size:.94rem}.checkGrid{display:grid;grid-template-columns:1fr 1.15fr;gap:24px;align-items:start;margin-top:26px}
.checkGrid .panel{margin:0;padding:24px}.planSelect{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:18px 0}
.planSelect a{border-radius:12px;padding:14px;border:1px solid #9dbcb4;color:var(--ink);text-decoration:none}
.planSelect a[aria-current],.planSelect a:hover{background:var(--wash);border-color:var(--brand);box-shadow:inset 0 0 0 1px var(--brand)}
.planSelect b,.planSelect small{display:block}.planSelect small{color:var(--muted)}
.total{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:18px 0 0;border-top:1px solid var(--line);padding-top:18px}
.paymentInfo{border-radius:12px;background:var(--wash);padding:18px;margin:16px 0}.paymentInfo h3{margin:6px 0}
.paymentInfo p{margin:0}
.paymentInfo p:not(:empty)+p,.paymentInfo button{margin-top:12px}
.paymentInfo #checkout-status{font-weight:700;color:var(--deep);margin-top:14px}
#instructions{padding:16px;margin-top:16px;background:white;border:1px solid var(--line);border-radius:12px}
#instructions strong,#instructions code{display:block}
#instructions strong{font-size:1.45rem;margin-top:14px}
#instructions button{margin:8px 0 16px}
#qr{image-rendering:pixelated}
.paymentInfo .inline{color:var(--deep);font-weight:700}.cardOption{border-top:1px solid var(--line);padding-top:16px;color:var(--muted)}
.panel h2{font-size:1.32rem;margin:0}.status{display:flex;align-items:flex-start;gap:12px;background:#fff8e7;border:1px solid #ecd8aa;border-radius:12px;padding:16px;color:#704800}
.status svg{margin-top:2px}.status strong{display:block}.fine{font-size:var(--small)}
@media(max-width:770px){.planRow,.checkGrid{grid-template-columns:1fr}.planRow .card,.checkGrid .panel{padding:18px}}
`;
const policy=`<p class="terms">A paid plan lasts 30 days and requires manual renewal. Only USDT on BNB Smart Chain (BEP-20) is supported. Crypto payments are final, with no chargebacks. The owner handles refunds manually at their discretion.</p>`;
const pause=`<div class="status">${icon('clock')}<div><strong>Checkout paused</strong>Do not send funds. New payments and automatic plan activation are unavailable.</div></div>`;

function productPage(path,title,description,body) {
  return layout(title,body,path,{description,styles,jsonld:JSON.stringify({
    '@context':'https://schema.org','@type':'WebPage',name:title,url:SITE_URL+path,description
  })});
}

export function howItWorksPage(){
  return productPage('/how-it-works','Invoice Chaser for freelancers','Track due dates, draft reminders for days 7, 14 and 30, and log follow-ups. Automatic delivery is paused.',`
    <p class="eyebrow">Invoice Chaser</p><h1>Follow up on unpaid invoices</h1>
    <p class="lead">See what’s overdue and prepare the next email from one dashboard. A free account tracks three active invoices.</p>
    <div class="note"><strong>Automatic delivery is paused.</strong> Send reminders from your own email account and mark them sent in the dashboard.</div>
    <div class="inline"><a class="btn" href="/signup">Create a free account ${icon('arrow',18)}</a><a class="btn ghost" href="/login">Sign in</a></div>
    <h2>From invoice to final notice</h2>
    <div class="card"><h3>1. Add an invoice</h3><p>Enter the client’s name, email, amount and due date or import rows from a CSV. Include your own payment link if you have one. Clients pay you directly.</p></div>
    <div class="card"><h3>2. Review the reminder queue</h3><p>Preview a polite nudge seven days after the due date, a firmer follow-up at day 14 and a final notice at day 30. Edit your <a href="/templates">message templates</a> to suit the client.</p></div>
    <div class="card"><h3>3. Record the outcome</h3><p>After emailing a reminder, mark it sent. Pause the invoice if a client has a question. Mark it paid to clear pending reminders.</p></div>
    <p>Compare <a href="/pricing">invoice limits</a> or <a href="/reminder-email-generator">draft a single reminder without an account</a>.</p>`);
}

export function pricingPage(){
  return productPage('/pricing','Invoice Chaser pricing and invoice limits','Compare the free plan for three active invoices with Starter and Pro. Paid checkout and automatic email delivery are paused.',`
    <p class="eyebrow">Invoice Chaser</p><h1>Plans and invoice limits</h1>
    <p class="lead">Choose by the number of open invoices you track at once. Paused invoices count toward the limit. Paid invoices do not.</p>
    ${pause}
    <div class="planRow">
      <section class="card"><h3>Free</h3><span class="price">$0</span><p>3 active invoices</p><a href="/signup" class="btn">Start free</a></section>
      ${Object.entries(plans).map(([id,p])=>`<section class="card"><h3>${p.name}</h3><span class="price">${PLAN_PRICES[id]} USDT</span>
      <p>${p.capacity} active invoices<br>30 days</p><a class="btn ghost" href="/pay?plan=${id}">Preview ${p.name}</a></section>`).join('')}
    </div>
    <p>All plans include CSV import, editable templates and a reminder queue. <strong>Automatic email delivery is paused.</strong> You can still preview and send reminders yourself.</p>
    <h2>Payment terms</h2>${policy}
    <a class="link" href="/how-it-works">How Invoice Chaser works ${icon('arrow',18)}</a>`);
}

export function payPage(plan,active=false) {
  const id=plan==='pro'?'pro':'starter';
  const selected=plans[id];
  return layout(`${selected.name} checkout preview`,`
    <p class="eyebrow">Invoice Chaser</p><h1>Checkout${active?'':' preview'}</h1>${active?'':pause}
    <div class="checkGrid">
      <section class="panel"><h2>Choose a plan</h2>
        <nav class="planSelect" aria-label="Plan preview">${Object.entries(plans).map(([key,p])=>`<a href="/pay?plan=${key}" ${id===key?'aria-current="page"':''}>
          <b>${p.name} ${id===key?icon('check',18):''}</b><small>${PLAN_PRICES[key]} USDT</small></a>`).join('')}</nav>
        <p>${selected.capacity} active invoices for 30 days</p>
        <div class="total"><span>Plan price</span><b class="price">${PLAN_PRICES[id]} USDT</b></div>
      </section>
      <section class="panel"><h2>Payment method</h2>
        <div class="paymentInfo"><div class="inline">${icon('lock',18)} USDT · BEP-20</div><h3>BNB Smart Chain</h3>
          ${active?walletPanel(id):'<p class="fine">No order has been created. The receiving address, QR code and payment window are unavailable.</p>'}</div>
        <p class="fine">Only the exact amount on the correct network qualifies. Underpayments and overpayments require manual review. Funds sent on another network may be unrecoverable.</p>
        <div class="cardOption inline">${icon('card')} Card payments · unavailable</div>
      </section>
    </div>
    <h2>Before you pay</h2>${policy}
    <p>Already sent a payment? <a href="/contact">Contact support</a> before taking any further action. Never share a seed phrase or private key.</p>
    <a href="/pricing" class="link">Compare plans ${icon('arrow',18)}</a>`, '/pay', {
      styles,robots:'noindex, follow',description:'Preview the '+selected.name+' plan for Invoice Chaser. Payments and automatic activation are paused.'
    });
}

export function faqPage(){
  const answers=[
    ['Do the free tools require an account?', `No. All ${toolPaths.length-1} interactive tools run in your browser. The reminder template library is also free. Only Invoice Chaser needs an account.`],
    ['What does Invoice Chaser cost?', 'Free covers three active invoices. Starter covers 25 for 19 USDT and Pro covers 100 for 49 USDT. Paid plans last 30 days. New purchases are paused.'],
    ['Will reminders go out automatically?', 'Automatic email delivery is paused. Preview a reminder, send it yourself and mark it sent in the dashboard to record the date.'],
    ['What if my client replies or pays?', 'Pause the invoice while you discuss a question or a promised payment. Mark it paid when the payment arrives to remove any pending reminders.'],
    ['Can I edit the reminders?', 'Yes. The three editable email templates cover days 7, 14 and 30 after the due date. Check the recipient, balance and link before you send.'],
    ['Do I need accounting software?', 'No. Enter invoices individually or import a CSV with client names, emails, amounts and due dates. You may also include a payment link.'],
    ['Who receives my clients’ payments?', 'Your clients pay you directly through your own payment instructions. PayChaser does not receive or hold client funds.'],
    ['Which currencies can I use?', 'Invoice Chaser supports USD, EUR, GBP and INR. Check the jurisdiction and units shown on each calculator. US tax and state fee rules do not apply everywhere.'],
    ['Can I charge a late fee?', 'Check your agreement and the law that applies to the invoice. The calculator estimates amounts and cannot determine whether you can collect them.'],
    ['What happens when my plan expires?', 'Your account returns to the free limit of three active invoices. There is no automatic renewal.']
  ];
  return layout('PayChaser tools and Invoice Chaser FAQ',`<h1>Frequently asked questions</h1>
    ${answers.map(([q,a])=>`<section class="card"><h3>${esc(q)}</h3><p>${esc(a)}</p></section>`).join('')}
    <a class="link" href="/contact">Contact support ${icon('arrow',18)}</a>`,'/faq',{
    description:'Find answers about PayChaser tools, client payments, CSV imports, reminder schedules, limits and account access.',
    breadcrumbs:[['FAQ','/faq']],jsonld: JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',
    mainEntity:answers.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))})});
}
