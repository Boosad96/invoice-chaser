// How to Chase a Late Payment — the escalation ladder, as a guide.
// Day-by-day cadence (pre-due, due day, 7 / 14 / 30 / 60 days), tone
// progression (friendly -> firm -> formal), phone scripts for the calls,
// and the final demand letter, linking to the site's live late payment
// demand letter generator. Cadence figures are presented as general
// practice, not legal advice: no deadlines or late-fee rules are
// invented here, and where rules vary by state the guide says so and
// links to the US late fee calculator.
//
// Guide def (guide === true + sections array) rendered through
// src/diy/guide-template.js and checked by verifyGuide in
// scripts/diy-verify.js. Sources below were curl-verified HTTP 200 on
// 2026-11-17 before being cited.

import { diyGuidePage } from './guide-template.js';

export const howToChaseALatePaymentPost = {
  slug: 'how-to-chase-a-late-payment',
  path: '/diy/how-to-chase-a-late-payment',
  guide: true,
  title: 'How to Chase a Late Payment: Escalation Ladder Guide',
  h1: 'How to chase a late payment without losing the client',
  keyword: 'chase a late payment',
  description: 'Chase a late payment step by step: a friendly reminder, a firm follow-up, a phone script and a final demand letter, with the exact day-by-day cadence.',
  toolName: 'How to Chase a Late Payment Guide',
  featureList: 'day-by-day escalation ladder, reminder wording for each step, phone scripts for day 7, 14 and 30 calls, final demand letter checklist, late-fee guidance',
  crumb: 'How to chase a late payment',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'Chase a late payment in 5 steps: a friendly reminder on the due day, a firm follow-up at 7 days, a phone call at 14 days, a formal notice at 30 days and a final demand letter at 60 days. Most overdue invoices are paid after the second reminder, so stay polite, keep every message short and put each new deadline in writing. This guide gives you the wording for every step, including phone scripts and the demand letter.',
  intro: 'An unpaid invoice is usually a forgotten invoice, not a refusal to pay, so chasing a late payment is a sequence of short, polite nudges that get firmer over time. This guide walks you through the full ladder: a reminder before the due date, a friendly note on the day it is due, a firm follow-up at 7 days, a phone call at 14 days, a formal notice at 30 days and a final demand letter at 60 days. Each step below gives you the tone to use and the words to send, so you can collect the money and keep the client.',
  sections: [
    {
      h2: 'What should you do before the invoice is due?',
      html: '<p>Most late payments are prevented before the due date, not fixed after it. Send the invoice the day the work is finished, while the job is fresh in the client\'s mind, and use the <a href="/invoice-template">free invoice template</a> so the amount, the due date and the payment details are all on one page. Then confirm the client received it: a short message asking them to confirm the invoice arrived catches wrong email addresses and missing attachments early. Two or three days before the due date, send one friendly note that the payment is coming due and restates the amount and the date. This pre-due reminder feels like good service rather than chasing, and it gives the client time to fix a problem — a missing purchase order, an approver on holiday — before the invoice is actually late.</p>',
    },
    {
      h2: 'What do you send on the due day?',
      html: '<p>On the due day itself, send a short, friendly reminder that the payment is due today. Keep it to three or four lines: thank the client for the work, state the invoice number and the amount, and give the payment details again so they do not have to search for the original invoice. Use the <a href="/reminder-email-generator">reminder email generator</a> to draft it in under a minute. Do not apologise for asking, and do not add a threat — a calm note on the due day reads as professional bookkeeping, and most clients who simply forgot will pay within a day or two of receiving it.</p>',
    },
    {
      h2: 'How do you chase an invoice 7 days late?',
      html: '<p>At 7 days overdue, the tone moves from friendly to direct. Send a short follow-up email asking whether there is a problem with the invoice, and then call the same day — email alone is easy to ignore, but a call gets an answer. Try this script: "Hi, this is [your name] from [your business]. I am calling about invoice [number] for [amount], which was due on [date]. Can you tell me when it will be paid?" Then stop talking and listen. If they promise a date, repeat it back — "So payment will arrive by Friday the 20th" — and send a confirmation email the same day so the promise is in writing.</p>',
    },
    {
      h2: 'What changes when an invoice is 14 days overdue?',
      html: '<p>At 14 days overdue, be firmer and put the next deadline in writing. Call again, and this time say the invoice is now 14 days overdue and ask for a specific payment date, not a vague promise. A useful script is: "Invoice [number] for [amount] is now 14 days overdue. I need a payment date today so I can plan my work — when will it be paid?" If your contract or invoice terms allow a late fee, mention it now, and work out the amount with the <a href="/us-late-fee-calculator">US late fee calculator</a> — late-fee caps differ by state, so only charge what your terms and local rules allow. Follow the call with a written summary the same day.</p>',
    },
    {
      h2: 'What should you do at 30 days overdue?',
      html: '<p>At 30 days overdue, the chase becomes formal. Send a written notice — email and, if you can, post — stating the invoice number, the amount owed including any late fee, and a firm payment deadline, usually 7 more days. Say plainly that no further work will start until the balance is paid, and that the next step is a final demand letter. Keep the tone businesslike rather than angry: you want the client to pay, not to argue. Save a copy of everything you send, because this paper trail is what a collections agency or a lawyer will ask for first if the invoice stays unpaid.</p>',
    },
    {
      h2: 'What does a final demand letter say at 60 days?',
      html: '<p>At 60 days overdue, send a final demand letter. It should name the client, the invoice number and the original due date, state the total owed including any late fee, and give a final deadline — usually 7 or 14 days from the date of the letter. It should also state what happens next if the deadline passes, such as handing the debt to a collections agency or starting a small-claims action, but only promise steps you are actually prepared to take. Use the <a href="/diy/late-payment-demand-letter-generator">late payment demand letter generator</a> to draft it from your invoice details, print it, and send it by a method that proves delivery.</p>',
    },
    {
      h2: 'What do you say on the phone when a client will not pay?',
      html: '<p>Phone calls work when emails do not, because a client has to answer a direct question. Stay calm and polite on every call, even when the invoice is 60 days old — anger makes people defensive and less likely to pay. Ask one question at a time: is there a problem with the invoice, who approves payment, and on what date will it be paid. If the client says they cannot pay in full, ask what they can pay this week and agree a written payment plan with dates and amounts. After every call, send a short email confirming what was agreed, so the client cannot later say the conversation never happened.</p>',
    },
  ],
  faqH2: 'What do people ask about chasing late payments?',
  faqs: [
    { q: 'How long should I wait before chasing a late payment?', a: 'Do not wait at all. Remind on the due day, follow up at 7 days, call at 14 days, send a formal notice at 30 days and a final demand at 60 days. Most overdue invoices are paid after the first or second reminder, so waiting only leaves your money sitting in someone else\'s bank account.' },
    { q: 'Can I charge a late fee on an overdue invoice?', a: 'Yes, but only if the fee was agreed before the work started, in your contract or on the invoice. Late-fee caps differ by state, so check your local rules first. Work out the amount with the US late fee calculator, add it to the next reminder, and keep it modest so the client pays the invoice.' },
    { q: 'What should a final demand letter include?', a: 'A final demand letter should name the client, the invoice number and the original due date, state the total owed including any late fee, and give a final deadline, usually 7 or 14 days from the date of the letter. It should also say what happens next if the deadline passes, and only promise steps you are prepared to take.' },
    { q: 'Should I stop work when a client does not pay?', a: 'Yes, pause new work once an invoice is 30 days overdue, and say so in writing before you stop, so the client cannot claim surprise. Finish work in progress only if stopping it would damage the client or your reputation. Never hand over finished files or deliverables until the overdue balance is paid, because then your leverage is gone.' },
    { q: 'When should I hand an unpaid invoice to a collections agency?', a: 'Consider a collections agency only after the final demand deadline has passed with no payment, at 60 to 90 days overdue. An agency takes a share of whatever it recovers, so weigh that fee against the amount owed. For small invoices, a small-claims action may cost less, but check your local rules first, because limits and fees differ by state.' },
  ],
  sources: [
    { text: 'Properly Paid — How to chase late payments: reminders, calls and final demands', url: 'https://www.properlypaid.com/guides/how-to-chase-late-payments/', note: 'Properly Paid — chasing late payments guide (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'InvoiceGrid — Chasing clients for payment: timing, tone and follow-up', url: 'https://invoicegrid.escalixstudio.com/blog/chasing-clients-for-payment', note: 'InvoiceGrid — chasing clients for payment (curl-verified HTTP 200, 2026-11-17)' },
  ],
  related: [
    { title: 'Late payment demand letter generator', path: '/diy/late-payment-demand-letter-generator', note: 'draft the final demand letter from your invoice details at 60 days overdue' },
    { title: 'Reminder email generator', path: '/reminder-email-generator', note: 'draft the friendly due-day reminder and the 7-day follow-up in under a minute' },
    { title: 'Free invoice template', path: '/invoice-template', note: 'send a clear invoice before the due date, with the amount, due date and payment details' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'work out the late fee to mention at 14 days, where your terms and state rules allow one' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'put payment terms and late fees in the contract before work starts' },
  ],
  disclaimer: 'Guide only — not legal advice. Payment rules, late-fee caps and collection steps differ by state and country, so check your local rules or talk to a local lawyer before sending a final demand letter or starting a claim.',
};

export function howToChaseALatePaymentPage(opts) {
  return diyGuidePage(howToChaseALatePaymentPost, opts);
}
