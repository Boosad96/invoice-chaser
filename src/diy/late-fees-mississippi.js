// Late Fees in Mississippi — what freelancers can charge on an overdue invoice.
// Mississippi has NO cap on a late fee for an obligation over $2,000 where
// the rate is agreed in writing: Miss. Code Ann. § 75-17-1(5) expressly
// overrides the 15% corporate tier in § 75-17-1(3). For $2,000 or less, a
// written rate is limited to the greater of 10%/yr or 5 points over the Fed
// discount rate on 90-day commercial paper. Statutory default on a silent
// contract: 8%/yr under § 75-17-1(1). Flat-fee wrinkle, UNCONFIRMED scope:
// § 75-17-27 caps a "late payment charge" at the greater of $5 or 4% of the
// delinquency (15-day wait, once per installment), but its installment/loan
// language leaves whether it reaches a plain business invoice unconfirmed,
// so the guide states that honestly and does not present it as an invoice
// rule. Mississippi has no freelance-specific payment law. Facts resolved
// in wave 18 against live primary statute text; sources below were
// curl-verified HTTP 200 on 2026-11-17 before citing. The official
// Mississippi Legislature site was unreachable via curl and Justia returned
// a 403 Cloudflare challenge, so the statute text is cited from the CSBS
// PDF mirror and FindLaw instead (Oregon precedent in wave 18).
//
// Guide def (guide === true + sections array) rendered through
// src/diy/guide-template.js and checked by verifyGuide in
// scripts/diy-verify.js.

import { diyGuidePage } from './guide-template.js';

export const lateFeesMississippiPost = {
  slug: 'late-fees-mississippi',
  path: '/diy/late-fees-mississippi',
  guide: true,
  title: 'Late Fees in Mississippi: What Freelancers Can Charge',
  h1: 'Late fees in Mississippi: what you can charge on an overdue invoice',
  keyword: 'late fees in Mississippi',
  description: 'Mississippi has no cap on late fees over $2,000 when the rate is agreed in writing. Learn the 10% limit at or under $2,000 and the 8% fallback rate.',
  toolName: 'Late Fees in Mississippi Guide',
  featureList: 'Mississippi late-fee rules in plain English, worked example on a $2,000 invoice, contract wording checklist, silent-contract fallback, 15 percent figure explained, chasing steps',
  crumb: 'Late fees in Mississippi',
  lastUpdated: 'November 18, 2026',
  quickAnswer: 'Mississippi has no cap on a late fee for an obligation over $2,000 when the rate is agreed in writing, so a freelancer can charge whatever yearly rate the contract states on a larger invoice. On an invoice of $2,000 or less, a written rate is limited to the greater of 10 percent a year or 5 points over the Federal Reserve discount rate. If the contract says nothing about late fees, the fallback is 8 percent a year.',
  intro: 'If a Mississippi client pays late, the answer depends on the size of the invoice, because Mississippi sets no single percentage cap. On an obligation over $2,000, there is no cap at all when the rate is agreed in writing. On $2,000 or less, a written rate is limited to the greater of 10% a year or 5 points over the Federal Reserve discount rate, and a silent contract falls back to 8% a year. This guide explains each tier in plain English, works them out on a $2,000 invoice, and shows what your contract must say for the stronger rates to apply.',
  sections: [
    {
      h2: 'What is the rule on late fees in Mississippi?',
      html: '<p>Mississippi has no single cap on invoice late fees, so the rule depends on the size of the obligation and whether the rate was agreed in writing. Under Miss. Code Ann. § 75-17-1(5), there is no cap on an obligation over $2,000 where the parties agree the rate in writing, and that subsection expressly overrides the 15% corporate tier in § 75-17-1(3). For an obligation of $2,000 or less, a written rate is limited to the greater of 10% a year or 5 points over the Federal Reserve discount rate on 90-day commercial paper. If the contract says nothing at all, the legal rate of 8% a year under § 75-17-1(1) applies instead. Mississippi sets no statutory grace period for business invoices, so the due date in your contract is the date that counts.</p>',
    },
    {
      h2: 'What can you charge on a late invoice in Mississippi?',
      html: '<p>Take a $2,000 invoice as a worked example. At the 10% a year written rate allowed for $2,000 or less, the charge for 30 days late is $16.44, worked out as $2,000 × 10% ÷ 365 × 30. If the same invoice is over $2,000, the no-cap rule changes the picture: a $5,000 invoice at an agreed rate of 18% a year would run $73.97 for 30 days, worked out as $5,000 × 18% ÷ 365 × 30. Those figures are simple interest for one 30-day period, so a longer delay keeps adding at the same daily rate — about $0.55 a day on the $2,000 invoice at 10%, and about $2.47 a day on the $5,000 invoice at 18%. Work out your own figures with the <a href="/us-late-fee-calculator">US late fee calculator</a> before you add anything to a reminder.</p>',
    },
    {
      h2: 'What must your contract say about late fees?',
      html: '<p>The rate must be agreed in writing before the work starts, because the no-cap rule for obligations over $2,000 and the 10% written-rate limit for $2,000 or less both turn on a written agreement. State the yearly rate as a number, the date payment is due, and the day the charge starts running, so there is no argument later about when the clock began. Name the rate exactly and keep it within the limit for the invoice size: up to the greater of 10% a year or 5 points over the discount rate on $2,000 or less, and whatever rate you agree for a larger obligation. Put the same term on the invoice itself so the client sees it again when the bill arrives. Use the <a href="/diy/freelance-contract-generator">freelance contract generator</a> to draft payment terms that include the late-fee clause before your next job starts.</p>',
    },
    {
      h2: 'What happens if your contract says nothing about late fees?',
      html: '<p>If your contract is silent on late fees, you fall back to the legal rate of 8% a year under § 75-17-1(1), which applies to notes, accounts and contracts with no agreed rate. On a $2,000 invoice that works out to $13.15 for 30 days late, calculated as $2,000 × 8% ÷ 365 × 30, or about $0.44 a day. That fallback is real money, but it is weaker than the 10% written rate, which would have given you $16.44 for the same 30 days, and far weaker than an agreed rate on a larger invoice. A silent contract also gives you no flat late fee to add, since the flat-charge rule in § 75-17-27 only applies if the charge is contracted for in writing. The fix is simple and free: add a late-fee clause to your contract and invoice template today, so every future job carries the term before the work begins.</p>',
    },
    {
      h2: 'What does the 15 percent figure actually cover — and what about the $5-or-4% flat-fee rule?',
      html: '<p>You may see 15% a year quoted as Mississippi\'s late-fee cap, but it is not the cap for most invoices. The 15% figure comes from § 75-17-1(3), a tier for partnerships, associations and corporations, and § 75-17-1(5) expressly overrides it: on an obligation over $2,000 where the rate is agreed in writing, there is no cap at all. Quoting 15% as a general cap would understate what you may charge on a larger invoice. There is also a separate flat-fee rule in § 75-17-27, which caps a late payment charge at the greater of $5 or 4% of the delinquency, only after the payment is more than 15 days past due, only once per installment, and only if contracted for in writing. Its installment and loan language leaves whether it reaches a plain business invoice unconfirmed, so do not treat it as either a cap on your invoice or a permission to add a flat fee — stay within the § 75-17-1 rate limits above and ask a Mississippi lawyer before relying on it.</p>',
    },
    {
      h2: 'How do you chase a late fee in Mississippi?',
      html: '<p>Charge the fee, then chase it in the same sequence you would chase any late payment: a friendly reminder on the due day, a firm follow-up at 7 days, a phone call at 14 days, a formal notice at 30 days and a final demand letter at 60 days. Follow the full escalation ladder in the guide on <a href="/diy/how-to-chase-a-late-payment">how to chase a late payment</a>, and add the late fee to the reminder once it applies so the client sees the growing total in writing. Work out the exact amount first with the <a href="/us-late-fee-calculator">US late fee calculator</a>, then use the <a href="/diy/late-payment-demand-letter-generator">late payment demand letter generator</a> to draft the final demand if the invoice reaches 60 days overdue. Keep copies of every message, because the paper trail is what a collections agency or a lawyer will ask for first.</p>',
    },
  ],
  faqH2: 'What do people ask about late fees in Mississippi?',
  faqs: [
    { q: 'Can I charge a late fee in Mississippi if my contract does not mention one?', a: 'You cannot charge an agreed rate, because the written-rate rules only apply when the rate is agreed in writing. You fall back to the legal rate of 8 percent a year under § 75-17-1(1), which is $13.15 for 30 days on a $2,000 invoice. Add a late-fee clause to your contract so future invoices carry the written rate.' },
    { q: 'How much is the late fee on a $2,000 invoice in Mississippi?', a: 'At the 10 percent yearly written rate for $2,000 or less, the charge is $16.44 for 30 days: $2,000 times 10 percent divided by 365 times 30. If your contract says nothing, the 8 percent fallback gives $13.15 for the same 30 days. Check your own invoice with the US late fee calculator before you add a charge.' },
    { q: 'Does Mississippi cap invoice late fees at 15 percent a year?', a: 'No. The 15 percent figure comes from § 75-17-1(3), the corporate tier, and § 75-17-1(5) expressly overrides it. On an obligation over $2,000 with the rate agreed in writing, Mississippi sets no cap at all. For $2,000 or less, the written rate is capped at the greater of 10 percent a year or 5 points over the discount rate.' },
    { q: 'Can I add a flat $5 or 4% late fee to a Mississippi invoice?', a: 'Not on a plain business invoice. Section 75-17-27 caps a late payment charge at the greater of $5 or 4 percent of the delinquency, after 15 days and once per installment, but its installment and loan language leaves its reach to business invoices unconfirmed. Stick to the § 75-17-1 yearly rates and ask a Mississippi lawyer first.' },
    { q: 'Does Mississippi have a freelance payment law?', a: 'No. Mississippi has no freelance-specific payment law, so no Freelance Isn\'t Free Act gives freelancers extra deadlines or penalties. Only New York, Illinois, California and New York City have one. Your protection is your contract: payment terms, a due date and a late-fee clause. If a client does not pay, use reminders, a demand letter, collections or small claims court.' },
  ],
  sources: [
    { text: 'Miss. Code Ann. § 75-17-1 — legal rate of interest; finance charges', url: 'https://www.csbs.org/sites/default/files/2020-09/Mississippi%20Statutes_0.pdf', note: 'Mississippi statute text (CSBS mirror) — 8% legal rate, 10% written contract rate, no-cap rule over $2,000 (curl-verified HTTP 200, 2026-11-17; official legislature site unreachable, Justia 403)' },
    { text: 'Miss. Code Ann. § 75-17-27 — late payment charges', url: 'https://codes.findlaw.com/ms/title-75-regulation-of-trade-commerce-and-investments/ms-code-sect-75-17-27/', note: 'FindLaw — $5 or 4% late payment charge, 15-day wait, once per installment (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'Paidnice — Maximum late fee laws by state, 2026 update', url: 'https://www.paidnice.com/blog/late-fee-laws-by-all-us-states', note: 'Paidnice — Mississippi: no cap over $2,000, 10% limit at or under $2,000, 8% without a written rate (curl-verified HTTP 200, 2026-11-17)' },
  ],
  related: [
    { title: 'Late fees in Virginia', path: '/diy/late-fees-virginia', note: 'the 5% one-time late charge, 6% open-account interest from day 61, and the 7-day grace rule' },
    { title: 'Late fees in Oregon', path: '/diy/late-fees-oregon', note: 'no cap on an agreed rate, 9% a year if the contract is silent' },
    { title: 'Late fees in Oklahoma', path: '/diy/late-fees-oklahoma', note: 'genuinely no maximum, the 45% figure is a loan rule, and 6% if the contract is silent' },
    { title: 'How to chase a late payment', path: '/diy/how-to-chase-a-late-payment', note: 'the full escalation ladder: reminders, calls and the final demand letter' },
    { title: 'Late payment demand letter generator', path: '/diy/late-payment-demand-letter-generator', note: 'draft the final demand letter from your invoice details at 60 days overdue' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'put payment terms and the late-fee clause in the contract before work starts' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'work out the exact late fee for your invoice before you add it to a reminder' },
  ],
  disclaimer: 'Guide only — not legal advice. Mississippi late-fee rules come from the statutes cited below, and how they apply to your invoice can depend on your contract, so talk to a Mississippi lawyer before relying on a late fee in a dispute.',
};

export function lateFeesMississippiPage(opts) {
  return diyGuidePage(lateFeesMississippiPost, opts);
}
