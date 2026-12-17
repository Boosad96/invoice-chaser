// How to Write an Invoice — invoice anatomy, required fields, payment
// terms and the mistakes that delay payment, linking to the site's free
// invoice template, receipt maker, US late fee calculator and reminder
// email generator. Figures are presented as general practice, not legal
// or tax advice: no deadlines, tax rates or late-fee rules are invented
// here, and where rules vary by country or state the guide says so.
//
// Guide def (guide === true + sections array) rendered through
// src/diy/guide-template.js and checked by verifyGuide in
// scripts/diy-verify.js. Sources below were curl-verified HTTP 200 on
// 2026-11-17 before being cited.
//
// SCOPE NOTE (Wave 17, Builder C — C7 embeddable widgets): the embed
// feature was assessed NOT CLEAN and deferred. layout() in src/pages.js
// has no option to suppress the site header, nav and footer; the route
// dispatch in src/index.js calls DIY_ROUTES[path]() with no arguments,
// so a ?embed=1 query never reaches a page function; and diyToolPage()
// in src/diy/template.js renders the full page (formula, worked example,
// coverage table, FAQs, sources, related links), so a stripped embed
// view needs changes in src/index.js and src/diy/template.js — both
// outside this builder's allowed files. This guide is the substitute
// build for C7.

import { diyGuidePage } from './guide-template.js';

export const howToWriteAnInvoicePost = {
  slug: 'how-to-write-an-invoice',
  path: '/diy/how-to-write-an-invoice',
  guide: true,
  title: 'How to Write an Invoice: Fields, Terms & Mistakes',
  h1: 'How to write an invoice that gets paid on time',
  keyword: 'how to write an invoice',
  description: 'Learn how to write an invoice that gets paid: the 7 fields every invoice needs, payment terms, and the mistakes that delay payment — with a free template.',
  toolName: 'How to Write an Invoice Guide',
  featureList: '7 required invoice fields, invoice numbering and dating, payment terms, line-item descriptions, common mistakes, free invoice template',
  crumb: 'How to write an invoice',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'Write an invoice in 7 steps: your business name and contact details, the client name and address, a unique invoice number, the date and due date, a list of the work with prices, the total amount due and your payment details. Send it the day the work is finished with payment terms of 14 or 30 days. A clear invoice gets paid faster than a vague one, and this guide shows every field to include and the mistakes to avoid.',
  intro: 'An invoice is a written request for payment, and a good one answers every question a client could ask before they ask it: what the work was, how much it costs, when it is due and how to pay. This guide covers the 7 fields every invoice needs, the payment terms that get you paid on time, and the mistakes that send invoices to the bottom of the pile. It also links to a free invoice template you can copy, so you can send your next invoice today instead of putting it off.',
  sections: [
    {
      h2: 'What is an invoice?',
      html: '<p>An invoice is a written request for payment that tells the client exactly what they owe, for what work, and by when. It is also your record of the sale: if a payment is late or disputed, the invoice is the document that proves what was agreed, when the work was done and how much was charged. Freelancers, tradespeople and small businesses all use the same basic format, whether the invoice is a PDF attached to an email, a paper form handed over on site, or a page made with an online tool. The law in most places does not demand a specific layout, but tax authorities do expect certain details on every invoice, and a client cannot pay what they cannot understand. A good invoice is short, specific and complete: one page, every field filled in, and nothing left for the client to ask about.</p>',
    },
    {
      h2: 'What should every invoice include?',
      html: '<p>Every invoice needs 7 fields, and missing any one of them is the most common reason a payment stalls. First, your business name, address and contact details, so the client knows who is asking and where to reply. Second, the client name and address, so the invoice reaches the right person and the right accounts department. Third, a unique invoice number — never reuse one — so both sides can refer to the same bill. Fourth, the date the invoice was issued and the date payment is due. Fifth, a line-by-line list of the work or goods, with quantities and prices. Sixth, the total amount due, with any tax shown as a separate line. Seventh, your payment details: how to pay, and where the money should go. Use the <a href="/invoice-template">free invoice template</a> to get all 7 fields on one page without building the layout yourself.</p>',
    },
    {
      h2: 'How do you number and date an invoice?',
      html: '<p>Number your invoices in one unbroken sequence, starting at 1 or at 1001 if you prefer a longer-looking number, and never skip or reuse a number. A gap in the sequence looks like a missing invoice to a tax authority and to a client who checks, so if you cancel an invoice, keep its number on file marked as cancelled rather than giving it to the next job. The issue date is the day you send the invoice, and the due date is the issue date plus your payment terms — 14 days for a 14-day term, 30 days for a 30-day term. Write both dates in full, with the month spelled out, so a client in another country cannot read 03/04 as the wrong month. If you work for the same client every month, keep the numbering running across months instead of restarting it.</p>',
    },
    {
      h2: 'What payment terms should you put on an invoice?',
      html: '<p>Payment terms are the deal you offer on every invoice, and the standard choices are payment on receipt, Net 7, Net 14 or Net 30 — the number is the days the client has to pay. Net 30 is the most common term for freelancers and small businesses, Net 14 suits smaller jobs, and payment on receipt suits one-off work where you hand over the goods at the same time. Put the terms and the due date on the invoice itself, not buried in a separate document the client never opens. If you charge a late fee, it must have been agreed before the work started, in your contract or on the invoice — a fee invented after the invoice is already late is hard to enforce, and the amount you may charge is capped in some US states, so work it out with the <a href="/diy/us-late-fee-calculator">US late fee calculator</a> before you mention it. State every way the client can pay — bank transfer, card or payment link — and name one preferred method so the client does not stall choosing between three.</p>',
    },
    {
      h2: 'How do you describe the work on an invoice?',
      html: '<p>Describe the work the way the client will recognise it: one line per job, with the date it was done, what was delivered, the quantity and the price. A line that says website homepage design, 6 hours at 50 dollars an hour, is clear; a line that says services is not, and vague lines are the ones clients query instead of paying. If the job had several parts, list each part separately rather than folding everything into one round number — a client who can see the parts can approve the total without asking for a breakdown. Include materials as their own lines with the quantity and unit price, and keep the wording the same as the quote or contract the client already accepted, so nothing on the invoice surprises them. When the client pays, send a <a href="/diy/receipt-maker">receipt</a> that matches the invoice number and amount, so both sides have a closed record of the same transaction.</p>',
    },
    {
      h2: 'What mistakes make invoices go unpaid?',
      html: '<p>Most unpaid invoices are not refused — they are stuck, and the same 6 mistakes cause most of the stuck ones. The first is sending the invoice late: an invoice sent a month after the work is finished arrives when the client has moved on, so send it the day the work is done. The second is no due date, which tells the client the payment can wait forever. The third is a wrong amount or a missing line, which forces the client to query the invoice instead of paying it. The fourth is no payment details, which leaves a willing client with nowhere to send the money. The fifth is a vague description, which reads like a guess rather than a bill. The sixth is sending the invoice to the wrong person — a site manager instead of accounts — so ask who handles payments before you send it, and confirm the client received it.</p>',
    },
    {
      h2: 'When should you send an invoice and what if it is not paid?',
      html: '<p>Send the invoice the day the work is finished, while the job is fresh in the client\'s mind, and ask the client to confirm it arrived — that one message catches wrong email addresses and missing attachments before the invoice is actually late. If the due date passes with no payment, do not wait: send a polite reminder on the due date, a firmer follow-up at 7 days, and call at 14 days, using the <a href="/reminder-email-generator">reminder email generator</a> to draft each message in under a minute. At 30 days overdue, send a formal notice and pause new work until the balance is paid, and at 60 days send a final demand letter. The full day-by-day ladder, with phone scripts and the wording for every step, is in the <a href="/diy/how-to-chase-a-late-payment">guide to chasing a late payment</a> — and the best protection of all is a contract agreed before the work starts, made with the <a href="/diy/freelance-contract-generator">freelance contract generator</a>, so payment terms and late fees are settled while everyone is still friendly.</p>',
    },
  ],
  faqH2: 'What do people ask about writing an invoice?',
  faqs: [
    { q: 'How long should I give a client to pay an invoice?', a: '14 or 30 days is standard for most freelancers and small businesses, and 30 days is the most common term. Put the due date on the invoice itself, not just in your terms, so the client sees it without hunting. Shorter terms of 7 days suit small one-off jobs, while large companies may need 30 days to pay.' },
    { q: 'Do I need to add tax to my invoice?', a: 'Charge tax only if you are registered to collect it and the work is taxable. Most freelance services in the US are not subject to sales tax, while VAT-registered businesses in the UK must charge VAT. When tax applies, show it as a separate line with the rate and the amount, and include your tax number on the invoice.' },
    { q: 'Can I send an invoice by email as a PDF?', a: 'Yes, a PDF attached to an email is the standard way for most freelancers to send an invoice. Use a file name with the invoice number, and put the amount and due date in the email itself. Keep a copy of the sent email and the PDF, because that is your proof of what was billed and when.' },
    { q: 'What should I do if a client does not pay my invoice?', a: 'Send a polite reminder on the due date, a firmer follow-up at 7 days, a phone call at 14 days, a formal notice at 30 days and a final demand letter at 60 days. Keep every message short and save a copy of everything you send. Pause work at 30 days, and only promise steps you are prepared to take.' },
  ],
  sources: [
    { text: 'GOV.UK — Invoicing and taking payment from customers: what an invoice must include', url: 'https://www.gov.uk/invoicing-and-taking-payment-from-customers', note: 'GOV.UK — required invoice details (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'FreshBooks — How to write an invoice: fields, numbering and payment terms', url: 'https://www.freshbooks.com/hub/invoicing/how-to-write-an-invoice', note: 'FreshBooks — invoice writing guide (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'IRS — Recordkeeping for small businesses: keeping invoices and records', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/recordkeeping', note: 'IRS — business recordkeeping (curl-verified HTTP 200, 2026-11-17)' },
  ],
  related: [
    { title: 'Free invoice template', path: '/invoice-template', note: 'build an invoice with all 7 fields on one page, ready to send' },
    { title: 'Receipt maker', path: '/diy/receipt-maker', note: 'make a receipt that matches the invoice number and amount once the client pays' },
    { title: 'US late fee calculator', path: '/diy/us-late-fee-calculator', note: 'work out the late fee you may charge, where your terms and state rules allow one' },
    { title: 'Reminder email generator', path: '/reminder-email-generator', note: 'draft the due-day reminder and the 7-day follow-up in under a minute' },
    { title: 'How to chase a late payment', path: '/diy/how-to-chase-a-late-payment', note: 'the day-by-day escalation ladder, phone scripts and final demand letter at 60 days' },
  ],
  disclaimer: 'Guide only — not legal or tax advice. Invoice and tax rules differ by country and by state, so check your local rules or talk to a local accountant before relying on any invoice wording for tax or legal purposes.',
};

export function howToWriteAnInvoicePage(opts) {
  return diyGuidePage(howToWriteAnInvoicePost, opts);
}
