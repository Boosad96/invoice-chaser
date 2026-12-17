import {toolPaths} from './catalogue.js';
import { layout, SITE_URL, esc } from './site.js';
import { icon } from './art.js';

function article(path, title, description, body, type='WebPage'){
  return layout(title,`<p class="eyebrow">PayChaser</p><h1>${esc(title)}</h1>${body}`,path,{
    description,jsonld:JSON.stringify({'@context':'https://schema.org','@type':type,name:title,url:SITE_URL+path,description})
  });
}

export function aboutPage(){
  return article('/about','About PayChaser','A solo builder’s collection of browser tools for freelancers, tradespeople and small businesses, plus Invoice Chaser for tracking unpaid invoices.',`
    <p class="lead">I build PayChaser for people who do the work and handle the paperwork themselves.</p>
    <h2>From a quote to a paid invoice</h2>
    <p>A painter can <a href="/diy/paint-calculator">estimate paint</a>, <a href="/diy/freelance-quote-generator">write a quote</a> and <a href="/invoice-template">create an invoice</a> without opening an account. A consultant can <a href="/diy/freelance-rate-calculator">work out an hourly rate</a> before taking on a project.</p>
    <p>I maintain these tools as a solo builder. The catalogue includes ${toolPaths.length-1} interactive tools and one collection of sample payment reminders. The calculators and document generators run in your browser.</p>
    <h2>When an invoice is overdue</h2>
    <p><a href="/how-it-works">Invoice Chaser</a> is a separate account-based service for tracking invoices and preparing follow-up emails. Automatic email delivery and new paid subscriptions are paused.</p>
    <h2>Check the assumptions</h2>
    <p>Prices, tax years, material yields and local rules can change. Check the assumptions against your agreement, supplier or local authority. If a result looks wrong, send the page address and an example using made-up figures.</p>
    <a class="link" href="/contact">Report a problem ${icon('arrow',18)}</a>`,'AboutPage');
}

export function contactPage(){
  return article('/contact','Support and contact','Ask about your account, report a calculation error or get help with an invoice or past plan payment.',`
    <p class="lead">For a tool issue, include the page name, what you expected and what happened. Use sample figures and leave out client details.</p>
    <p class="note">If you sent a plan payment, include only the public transaction hash and network. Do not send more funds, passwords, private keys or recovery phrases.</p>
    <form method="post" action="/api/contact" id="contactForm" class="panel">
      <label for="name">Your name</label><input id="name" name="name" autocomplete="name" maxlength="200" required>
      <label for="email">Email for a reply</label><input id="email" name="email" type="email" autocomplete="email" required>
      <label for="message">How can I help?</label><textarea id="message" name="message" rows="5" maxlength="5000" required></textarea>
      <p class="fine">PayChaser saves your message for the site owner to read. <a href="/privacy">Privacy details</a></p>
      <button class="btn" type="submit">Send message ${icon('arrow',18)}</button>
      <p id="contactResult" role="status"></p>
    </form>
    <script>
      document.getElementById('contactForm').addEventListener('submit',async function(e){
        e.preventDefault();
        const button=this.querySelector('button'),status=document.getElementById('contactResult');
        button.disabled=true;
        status.textContent='Sending…';
        try {
          const res=await fetch(this.action,{method:'POST',body:new FormData(this)});
          if(!res.ok)throw new Error();
          this.reset();
          status.textContent='Message saved for the site owner.';
        } catch {
          status.textContent='Unable to confirm receipt. Check the details and try again.';
        } finally { button.disabled=false; }
      });
    </script>`,'ContactPage');
}

export function privacyPage(){
  return article('/privacy','Privacy','What stays in the browser, what PayChaser stores for accounts and support, and how to control optional Google Analytics page views.',`
    <p class="lead">The free tools calculate and generate documents in your browser. Invoice Chaser accounts and support messages use server storage.</p>
    <h2>Free tools and browsing</h2>
    <p>Typing in a free tool does not upload your inputs or files to PayChaser. Downloads stay on your device. Anything you copy, print or share goes to the destination you choose.</p>
    <p>Cloudflare serves these pages and receives web requests, including your IP address, requested URL and browser information. Some tools can read values from a prefilled link. A URL can appear in server logs and browser history. Keep client details, payment links and amounts out of URLs.</p>
    <h2>Accounts and reminders</h2>
    <p>Invoice Chaser stores your email, salted password hash, business name, currency, plan and session records in Cloudflare D1. A secure, HttpOnly session cookie keeps you signed in for up to 30 days. Sign out to clear the session.</p>
    <p>The dashboard saves invoices, including rows imported from CSV, client names, emails, amounts, due dates, payment links, reminder templates, queue entries and sent logs. When email delivery is active, Resend processes the recipient, subject and message. Automatic reminder delivery is currently paused.</p>
    <h2>Support, payments and the ChatGPT plugin</h2>
    <p>The contact form stores your name, email and message. For plan payments, records can include the user ID, plan, amount, transaction hash, public sender address, signed wallet challenge, order reference, time and status. Blockchain transactions are public. Verification can send a transaction hash to blockchain providers. Payment notifications can include account and transaction details for the owner.</p>
    <p>The ChatGPT plugin sends the arguments you provide to our server to calculate fees or draft text. The plugin handler does not save these requests to the account database or send drafted emails. Your use of ChatGPT is also subject to its own privacy settings.</p>
    <h2>Optional page views</h2>
    <p>With your permission, Google Analytics can count views of About and our blog guides. It can receive device and request information and set analytics cookies. We exclude tool pages, search, account pages, forms and checkout. We do not use ad scripts or send tool actions to Analytics.</p>
    <div class="panel"><p>Choose whether to allow analytics in this browser. Your choice is stored locally. Global Privacy Control or Do Not Track overrides permission.</p>
      <label class="inline" id="preference" hidden><input type="checkbox" id="views"> Allow Google Analytics page views</label>
      <p role="status" id="saved"></p><noscript>Analytics is off without JavaScript.</noscript>
    </div>
    <script>
    (function(){
      const box=document.getElementById('views'),saved=document.getElementById('saved');
      if(navigator.globalPrivacyControl||navigator.doNotTrack==='1'){saved.textContent='Analytics is off in this browser.';return;}
      function unavailable(){box.disabled=true;saved.textContent='Local storage unavailable. Analytics is off.';}
      try{box.checked=localStorage.getItem('pc-views')==='yes';}catch(e){unavailable();return;}
      document.getElementById('preference').hidden=false;
      box.addEventListener('change',function(){
        try{
          if(box.checked)localStorage.setItem('pc-views','yes');
          else localStorage.removeItem('pc-views');
          saved.textContent=box.checked?'Enabled for future visits.':'Disabled for future visits.';
        }catch(e){unavailable();}
      });
    })();
    </script>
    <p>Turning off page views prevents future loads on new visits. Use your browser settings to clear existing analytics cookies.</p>
    <h2>Retention and deletion</h2>
    <p>There is no automatic deletion schedule for account, support or payment records. Deleting an invoice removes its reminders but can leave sent logs. <a href="/contact">Contact the owner</a> to request access, corrections or account deletion. Public blockchain history cannot be deleted by PayChaser.</p>`);
}

export function termsPage(){
  return article('/terms','Terms of use','Terms for PayChaser calculators, templates and Invoice Chaser, including permitted use, payment finality and limits on estimates.',`
    <p class="lead">You can use the free tools to prepare estimates, invoices and documents for your own work. Review the result before you rely on it or share it.</p>
    <h2>Calculators and templates</h2>
    <p>Results depend on your inputs and the assumptions shown. Check local tax and late-fee rules, prices and measurements. Templates are starting points. Consult a qualified adviser for legal, financial or tax advice specific to your situation.</p>
    <h2>Invoice Chaser accounts</h2>
    <p>Keep your login private. Use only client information you have permission to process. Send reminders for legitimate invoices and stop when the invoice is paid. Do not use the service for spam, harassment or misleading demands.</p>
    <p>You are responsible for your payment links, invoice accuracy and communications. Your clients pay you directly. Automatic email delivery is paused, so check due dates and send your own follow-ups.</p>
    <h2>Paid plans</h2>
    <p>Paid checkout is paused. Do not transfer funds. A paid plan lasts 30 days with manual renewal. Only USDT on BNB Smart Chain (BEP-20) matches the supported network. Crypto transfers are final and have no chargebacks. Refunds are manual and at the owner’s discretion, subject to applicable law.</p>
    <p>See <a href="/pricing">plan limits</a> and our <a href="/privacy">privacy policy</a>. If you have a question about a past payment, <a href="/contact">contact support</a>.</p>`);
}
