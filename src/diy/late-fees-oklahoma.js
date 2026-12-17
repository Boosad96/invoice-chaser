// Late Fees in Oklahoma — what freelancers can charge on an overdue invoice.
// Oklahoma has GENUINELY NO maximum on business-invoice late fees. The
// limits come from elsewhere: a fixed late fee must be a reasonable
// estimate of the creditor's loss (Okla. Stat. tit. 15, §§ 214–215), and
// when the contract agrees no rate, the statutory default is 6%/yr.
// The 45% figure quoted online is the UCCC non-consumer-loan reference
// rate (14A §§ 3-605, 5-107(2); Barnes v. Helfenbein, 1976 OK 33) — a
// LOAN rule, not an invoice cap, and the guide says so plainly.
// Oklahoma has no freelance-specific payment law. Facts resolved in
// wave 18 against live primary statute text; sources below were
// curl-verified HTTP 200 on 2026-11-17 before citing. Substitution
// note: the official oklegislature.gov section pages for tit. 15 and
// tit. 14A return a soft-404 "File Not Found" body, and law.justia.com
// returns 403, so the official Oklahoma Statutes index and the OSCN
// Title 15 index (which lists § 214) are cited instead. InvoiceSimple
// also returns 403 and was dropped, not cited.
//
// Guide def (guide === true + sections array) rendered through
// src/diy/guide-template.js and checked by verifyGuide in
// scripts/diy-verify.js.

import { diyGuidePage } from './guide-template.js';

export const lateFeesOklahomaPost = {
  slug: 'late-fees-oklahoma',
  path: '/diy/late-fees-oklahoma',
  guide: true,
  title: 'Late Fees in Oklahoma: What Freelancers Can Charge',
  h1: 'Late fees in Oklahoma: what you can charge on an overdue invoice',
  keyword: 'late fees in Oklahoma',
  description: 'Oklahoma has no maximum on business-invoice late fees. Learn the 6 percent yearly default, the 45 percent loan trap, and what your contract must say.',
  toolName: 'Late Fees in Oklahoma Guide',
  featureList: 'Oklahoma late-fee rules in plain English, worked example on a $2,000 invoice, contract wording checklist, silent-contract fallback, loan-cap warning, chasing steps',
  crumb: 'Late fees in Oklahoma',
  lastUpdated: 'November 18, 2026',
  quickAnswer: 'Oklahoma has no maximum on business-invoice late fees, so there is no percentage cap to look up before you bill a late client. If your contract says nothing about late fees, Oklahoma law supplies a default of 6 percent a year, which is about 33 cents a day on a $2,000 invoice. Watch out for the 45 percent figure quoted online, because that rate covers non-consumer loans, not invoices.',
  intro: 'If an Oklahoma client pays late, there is no maximum late fee to look up, because Oklahoma sets no cap on business-invoice late fees at all. What the law does set is a default: when your contract says nothing about late fees, interest runs at 6 percent a year, which is $9.86 for 30 days on a $2,000 invoice. This guide explains that default, the agreed-rate position, the 45 percent figure that traps freelancers, and what your contract must say for a late fee to hold up.',
  sections: [
    {
      h2: 'What is the rule on late fees in Oklahoma?',
      html: '<p>Oklahoma has genuinely no maximum on business-invoice late fees, which puts it in the small group of states that set no percentage cap at all. That does not mean you can charge anything you like without consequence. A fixed late fee must be a reasonable estimate of the loss you suffer from late payment, under Okla. Stat. tit. 15, §§ 214–215, so a fee wildly out of proportion to the harm can be struck down as a penalty. Interest is a separate question from a fixed fee: when the parties have agreed no rate, the statutory default is 6 percent a year. The trap to avoid is the 45 percent figure quoted online, which comes from the Uniform Consumer Credit Code and covers non-consumer loans, not invoices.</p>',
    },
    {
      h2: 'What can you charge on a late invoice in Oklahoma?',
      html: '<p>Take a $2,000 invoice as a worked example. If your contract says nothing about late fees, the statutory default of 6 percent a year applies, which runs at about $0.33 a day: $2,000 × 0.06 ÷ 365 × 30 = $9.86 for 30 days late. If your contract agrees a rate instead, Oklahoma\'s no-cap position means the agreed rate can produce a larger figure: at an agreed 18 percent a year, the same 30 days cost $2,000 × 0.18 ÷ 365 × 30 = $29.59. That larger figure is only available because the rate was agreed in the contract, and any fixed late fee on top must still be a reasonable estimate of your loss under tit. 15, §§ 214–215. Work out your own figures with the <a href="/us-late-fee-calculator">US late fee calculator</a> before you add anything to a reminder.</p>',
    },
    {
      h2: 'What must your contract say about late fees?',
      html: '<p>Your contract is where a late fee is won or lost in Oklahoma, because the no-cap position only helps you if the rate or fee was agreed before the work started. Put the term in writing and do not rely on a verbal agreement. State the late-fee rate or fixed amount exactly, the date payment is due, and the day the fee starts applying. Keep the fixed fee modest and tied to a real loss — a week of chasing, bank charges, or the cost of covering the gap — because tit. 15, §§ 214–215 require a fixed fee to be a reasonable estimate of loss, and an inflated fee can be struck down as a penalty. Put the same term on the invoice itself so the client sees it again when the bill arrives. Use the <a href="/diy/freelance-contract-generator">freelance contract generator</a> to draft payment terms that include the late-fee clause before your next job starts.</p>',
    },
    {
      h2: 'What happens if your contract says nothing about late fees?',
      html: '<p>If your contract is silent on late fees, you cannot invent a fixed fee after the fact and expect it to hold up, because a fixed fee must be agreed and must be a reasonable estimate of your loss. You are not left empty-handed, though: Oklahoma law supplies a default rate of 6 percent a year on the unpaid amount, which is about $0.33 a day on a $2,000 invoice, or $9.86 for 30 days late. That interest is modest, so a silent contract still costs you the stronger tool — the agreed rate or fixed fee you could have written in before the work began. The fix is simple and free: add a late-fee clause to your contract and invoice template today, so every future job carries the term before the work starts.</p>',
    },
    {
      h2: 'What does the 45 percent figure actually cover?',
      html: '<p>You may see 45 percent quoted as Oklahoma\'s late-fee cap, but it is not an invoice cap at all, and treating it as one is the most common mistake freelancers make about this state. The 45 percent figure is the reference rate for non-consumer loans under the Oklahoma Uniform Consumer Credit Code, Okla. Stat. tit. 14A, §§ 3-605 and 5-107(2), as discussed in Barnes v. Helfenbein, 1976 OK 33. A loan is a different transaction from an unpaid invoice for work already done, so the loan rate does not cap what you can charge on an invoice, and it does not authorise a 45 percent invoice rate either. The figures that matter for an invoice are the agreed rate in your contract, the reasonable-estimate limit on fixed fees under tit. 15, §§ 214–215, and the 6 percent yearly default when your contract is silent.</p>',
    },
    {
      h2: 'How do you chase a late fee in Oklahoma?',
      html: '<p>Charge the fee, then chase it in the same sequence you would chase any late payment: a friendly reminder on the due day, a firm follow-up at 7 days, a phone call at 14 days, a formal notice at 30 days and a final demand letter at 60 days. Follow the full escalation ladder in the guide on <a href="/diy/how-to-chase-a-late-payment">how to chase a late payment</a>, and add the late fee to the reminder once it applies so the client sees the growing total in writing. Work out the exact amount first with the <a href="/us-late-fee-calculator">US late fee calculator</a>, then use the <a href="/diy/late-payment-demand-letter-generator">late payment demand letter generator</a> to draft the final demand if the invoice reaches 60 days overdue. Keep copies of every message, because the paper trail is what a collections agency or a lawyer will ask for first.</p>',
    },
  ],
  faqH2: 'What do people ask about late fees in Oklahoma?',
  faqs: [
    { q: 'Can I charge a late fee in Oklahoma if my contract does not mention one?', a: 'You cannot add a fixed late fee that was never agreed, because a fee must be in the contract and be a reasonable estimate of your loss. Oklahoma law gives you the default of 6 percent a year, about 33 cents a day on a 2000 dollar invoice. Add a late-fee clause to your contract so future invoices carry it.' },
    { q: 'How much is the late fee on a $2,000 invoice in Oklahoma?', a: 'With no agreed rate, the default of 6 percent a year gives $9.86 for 30 days late on a $2,000 invoice, about 33 cents a day. If your contract agrees a rate, the figure is larger: at an agreed 18 percent a year, the same 30 days cost $29.59. Any fixed fee must be a reasonable estimate of your loss.' },
    { q: 'Does Oklahoma cap invoice late fees at 45 percent a year?', a: 'No. The 45 percent figure is the reference rate for non-consumer loans under the Oklahoma Uniform Consumer Credit Code, sections 3-605 and 5-107, discussed in Barnes v. Helfenbein. A loan is not an invoice, so the rate neither caps invoice late fees nor authorises a 45 percent invoice charge. Oklahoma has no maximum on business-invoice late fees.' },
    { q: 'What if my Oklahoma client pays 10 days late?', a: 'Oklahoma sets no grace period for business invoices, so a client who pays 10 days late is already late and the agreed fee or default interest applies from the due date. Send a polite reminder first, then a firmer follow-up if the payment slips further. Check your contract, because it may set its own grace period that overrides the rule.' },
    { q: 'Does Oklahoma have a freelance payment law?', a: 'No. Oklahoma has no freelance-specific payment law, so there is no Freelance Isn\'t Free Act or Freelance Worker Protection Act giving freelancers extra deadlines or penalties. Only New York, Illinois and California, plus New York City, have such a law. Your protection is your contract: written payment terms, a due date and a late-fee clause.' },
  ],
  sources: [
    { text: 'Paidnice — Late fee laws by all US states', url: 'https://www.paidnice.com/blog/late-fee-laws-by-all-us-states', note: 'Paidnice — Oklahoma has no maximum late fee or grace period for business invoices; fixed fee must be a reasonable estimate of loss; 6% a year with no agreed rate (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'Oklahoma Statutes — official index (Oklahoma Legislature)', url: 'https://www.oklegislature.gov/osstatuestitle.html', note: 'Official Oklahoma Statutes index — tit. 15, §§ 214–215 and tit. 14A, §§ 3-605, 5-107 (curl-verified HTTP 200, 2026-11-17; individual section pages return a soft-404 body, so the index is cited)' },
    { text: 'OSCN — Oklahoma Title 15 index (Contracts)', url: 'https://www.oscn.net/applications/oscn/index.asp?ftdb=STOKST15&level=1', note: 'Oklahoma Supreme Court Network — Title 15 index listing § 214, Provisions in Contract to Fix Damages Void Except as Provided (curl-verified HTTP 200, 2026-11-17)' },
  ],
  related: [
    { title: 'Late fees in Mississippi', path: '/diy/late-fees-mississippi', note: 'no cap over $2,000 where the rate is agreed in writing, and 8% if the contract is silent' },
    { title: 'Late fees in Montana', path: '/diy/late-fees-montana', note: 'no cap on a service invoice, the 18% figure is retail-goods-only, and 10% if the contract is silent' },
    { title: 'Late fees in Nebraska', path: '/diy/late-fees-nebraska', note: '16% open-account charges, and 12% if the contract is silent' },
    { title: 'How to chase a late payment', path: '/diy/how-to-chase-a-late-payment', note: 'the full escalation ladder: reminders, calls and the final demand letter' },
    { title: 'Late payment demand letter generator', path: '/diy/late-payment-demand-letter-generator', note: 'draft the final demand letter from your invoice details at 60 days overdue' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'put payment terms and the late-fee clause in the contract before work starts' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'work out the exact late fee for your invoice before you add it to a reminder' },
  ],
  disclaimer: 'Guide only — not legal advice. Oklahoma late-fee rules come from the statutes cited below, and how they apply to your invoice can depend on your contract, so talk to an Oklahoma lawyer before relying on a late fee in a dispute.',
};

export function lateFeesOklahomaPage(opts) {
  return diyGuidePage(lateFeesOklahomaPost, opts);
}
