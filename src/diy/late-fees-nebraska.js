// Late Fees in Nebraska — what freelancers can charge on an overdue invoice.
// Nebraska's invoice late-fee figures come from three statutes, and the
// trap is mixing them up. Neb. Rev. Stat. § 45-101.04(7) allows charges
// of up to 1 1/3% a month (16% a year) on an open-credit-account balance
// unpaid 30 days or more after the statement, and it expressly covers
// open-credit-account charges by a person who sells goods or services
// on credit. The 16% ceiling does NOT apply to corporations,
// partnerships, LLCs or trusts. The 6% figure in § 45-102 is the rate
// for a LOAN or forbearance, not the invoice default — the invoice
// default, when the contract is silent, is 12% a year under § 45-104.
// Nebraska has no freelance-specific payment law. Facts resolved in
// wave 18 against live primary statute text; sources below were
// curl-verified HTTP 200 on 2026-11-17 before citing. InvoiceSimple's
// late-payment rates page was NOT cited: it returned HTTP 403 on
// curl (2026-11-17), so it was dropped rather than cited unverified.
//
// Guide def (guide === true + sections array) rendered through
// src/diy/guide-template.js and checked by verifyGuide in
// scripts/diy-verify.js.

import { diyGuidePage } from './guide-template.js';

export const lateFeesNebraskaPost = {
  slug: 'late-fees-nebraska',
  path: '/diy/late-fees-nebraska',
  guide: true,
  title: 'Late Fees in Nebraska: What Freelancers Can Charge',
  h1: 'Late fees in Nebraska: what you can charge on an overdue invoice',
  keyword: 'late fees in Nebraska',
  description: 'Nebraska lets freelancers charge up to 16% a year on open-account balances unpaid 30 days after the statement, with a 12% fallback when the contract is silent.',
  toolName: 'Late Fees in Nebraska Guide',
  featureList: 'Nebraska late-fee rules in plain English, worked example on a $2,000 invoice, contract wording checklist, silent-contract fallback at 12%, 6% loan-rate warning, chasing steps',
  crumb: 'Late fees in Nebraska',
  lastUpdated: 'November 18, 2026',
  quickAnswer: 'Nebraska lets you charge up to 16 percent a year on an open-account balance that is unpaid 30 days after the statement, which works out to about 1 and one-third percent a month. If your contract says nothing about late fees, the fallback is 12 percent a year. The 6 percent figure you may see quoted is the loan rate, not the invoice default, so do not use it as your late-fee cap.',
  intro: 'If a Nebraska client pays late, the headline number is 16% a year: Neb. Rev. Stat. § 45-101.04(7) allows charges of up to 1⅓% a month on an open-credit-account balance that is still unpaid 30 days after the statement. That rate is not the whole story, though. If your contract says nothing about late fees, the fallback is 12% a year under § 45-104, and the 6% figure you may see quoted elsewhere is the loan rate under § 45-102, not an invoice rate at all. This guide explains all three figures in plain English, works them out on a $2,000 invoice, and shows what your contract must say.',
  sections: [
    {
      h2: 'What is the rule on late fees in Nebraska?',
      html: '<p>Nebraska sets the invoice late-fee rule in Neb. Rev. Stat. § 45-101.04(7), which allows a person who sells goods or services on credit to charge up to 1⅓% a month — 16% a year — on an open-credit-account balance that is unpaid 30 days or more after the statement. The key condition is the 30-day wait: the balance must still be unpaid a full month after the statement before the charge applies, so this is not a fee you can add on the due date itself. Two limits matter as well. First, the 16% ceiling does not apply to corporations, partnerships, limited liability companies or trusts, so a client organised as one of those sits outside that cap. Second, Nebraska has no freelance-specific payment law, so there is no extra freelancer deadline or penalty on top of these statutes — your contract does the heavy lifting.</p>',
    },
    {
      h2: 'What can you charge on a late invoice in Nebraska?',
      html: '<p>Take a $2,000 invoice as a worked example. At the 16% open-account rate, the charge for 30 days is $2,000 × 0.16 ÷ 365 × 30, which is $26.30. In daily terms that is about $0.88 a day on $2,000, so every extra week late adds roughly $6.14. The working matters because the charge is interest-style, accruing day by day, rather than a flat one-time fee: the longer the invoice stays unpaid after the 30-day statement window, the more the total grows. Work out your own figures with the <a href="/us-late-fee-calculator">US late fee calculator</a> before you add anything to a reminder, and show the calculation to the client so the number does not look invented.</p>',
    },
    {
      h2: 'What must your contract say about late fees?',
      html: '<p>Put the late-fee term in writing before the work starts, and do not rely on a verbal agreement or on adding the term to the invoice after the job is done. State the rate exactly — up to 1⅓% a month, or 16% a year — the date payment is due, and the fact that the charge applies to balances still unpaid 30 days after the statement. Name the statute-free version in plain words a client can understand, because a term the client cannot follow is a term they will dispute. Keep the wording short, put the same term on the invoice itself so the client sees it again when the bill arrives, and keep a signed copy of the contract. Use the <a href="/diy/freelance-contract-generator">freelance contract generator</a> to draft payment terms that include the late-fee clause before your next job starts.</p>',
    },
    {
      h2: 'What happens if your contract says nothing about late fees?',
      html: '<p>If your contract is silent on late fees, you are not left empty-handed, but you fall back to a lower rate. Neb. Rev. Stat. § 45-104 sets the default at 12% a year when the parties have not agreed a rate, which on a $2,000 invoice works out to $2,000 × 0.12 ÷ 365 × 30, or $19.73 for 30 days. That is $6.57 less than the $26.30 the 16% open-account rate would give over the same 30 days, so a silent contract costs you real money on every late invoice. The fix is simple and free: add a late-fee clause to your contract and invoice template today, stating the 16% open-account rate and the 30-day statement window, so every future job carries the term before the work begins.</p>',
    },
    {
      h2: 'What does the 6 percent figure actually cover?',
      html: '<p>You may see a 6% yearly figure quoted as Nebraska\'s late-fee cap, but it is not an invoice cap at all. Neb. Rev. Stat. § 45-102 sets the 6% rate for a loan or forbearance of money — a different transaction from an unpaid invoice for work already done. Treating the loan rate as your invoice rate would undercharge you: it would cap you at 6% when Nebraska law allows up to 16% a year on an open-account balance and 12% a year as the silent-contract fallback. The same section is also where the entity exception lives in spirit: the 16% ceiling in § 45-101.04 does not apply to corporations, partnerships, limited liability companies or trusts, so do not quote the 16% ceiling to a company client as if it bound them. The figures that matter for an invoice are 16% and 12%, and neither one is 6%.</p>',
    },
    {
      h2: 'How do you chase a late fee in Nebraska?',
      html: '<p>Charge the fee, then chase it in the same sequence you would chase any late payment: a friendly reminder on the due day, a firm follow-up at 7 days, a phone call at 14 days, a formal notice at 30 days and a final demand letter at 60 days. Follow the full escalation ladder in the guide on <a href="/diy/how-to-chase-a-late-payment">how to chase a late payment</a>, and add the late fee to the reminder once the 30-day statement window has passed so the client sees the growing total in writing. Work out the exact amount first with the <a href="/us-late-fee-calculator">US late fee calculator</a>, then use the <a href="/diy/late-payment-demand-letter-generator">late payment demand letter generator</a> to draft the final demand if the invoice reaches 60 days overdue. Keep copies of every message, because the paper trail is what a collections agency or a lawyer will ask for first.</p>',
    },
  ],
  faqH2: 'What do people ask about late fees in Nebraska?',
  faqs: [
    { q: 'Can I charge a late fee in Nebraska if my contract does not mention one?', a: 'Yes, at the fallback rate. If your contract is silent, Nebraska law still allows 12 percent a year under § 45-104, which is about $19.73 for 30 days on a $2,000 invoice. The higher 16 percent open-account rate under § 45-101.04 applies to open-credit-account balances unpaid 30 days after the statement. Put a late-fee clause in your contract.' },
    { q: 'How much is the late fee on a $2,000 invoice in Nebraska?', a: 'At the 16 percent open-account rate, a $2,000 invoice unpaid 30 days after the statement accrues $26.30. If your contract says nothing, the 12 percent fallback gives $19.73 for the same 30 days. Work out your own figures with the US late fee calculator before adding the charge to a reminder.' },
    { q: 'Does Nebraska cap invoice late fees at 6 percent a year?', a: 'No. The 6 percent figure in § 45-102 is the rate for loans and forbearances, not for an unpaid invoice. The invoice figures are up to 16 percent a year on an open-account balance under § 45-101.04, and a 12 percent fallback under § 45-104 when your contract is silent. Do not quote 6 percent as your cap.' },
    { q: 'Does the 16 percent ceiling apply to companies and LLCs?', a: 'No. The 16 percent ceiling in § 45-101.04 does not apply to corporations, partnerships, limited liability companies or trusts, so that kind of client sits outside the cap. That does not mean you can charge whatever you like: your contract and other Nebraska law still limit what is enforceable. Get advice from a Nebraska lawyer before charging above 16 percent.' },
    { q: 'Does Nebraska have a freelance payment law?', a: 'No. Nebraska has no freelance-specific payment law, so there is no Freelance Isn\'t Free Act or Freelance Worker Protection Act giving freelancers extra deadlines or penalties. Your protection is your contract: written payment terms, a due date and a late-fee clause. If a client still does not pay, use reminders, a demand letter, collections or small claims court.' },
  ],
  sources: [
    { text: 'Neb. Rev. Stat. § 45-101.04 — open-credit-account charges', url: 'https://nebraskalegislature.gov/laws/statutes.php?statute=45-101.04', note: 'Nebraska Legislature — official statute text, 1⅓% a month / 16% a year on open-account balances unpaid 30+ days after the statement (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'Neb. Rev. Stat. § 45-104 — default interest rate when no rate agreed', url: 'https://nebraskalegislature.gov/laws/statutes.php?statute=45-104', note: 'Nebraska Legislature — official statute text, 12% a year silent-contract fallback (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'Neb. Rev. Stat. § 45-102 — loan and forbearance rate', url: 'https://nebraskalegislature.gov/laws/statutes.php?statute=45-102', note: 'Nebraska Legislature — official statute text, 6% loan/forbearance rate, not an invoice rate (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'Paidnice — Late fee laws by all US states', url: 'https://www.paidnice.com/blog/late-fee-laws-by-all-us-states', note: 'Paidnice — state-by-state late-fee summary (curl-verified HTTP 200, 2026-11-17)' },
  ],
  related: [
    { title: 'Late fees in Montana', path: '/diy/late-fees-montana', note: 'no cap on a service invoice, the 18% figure is retail-goods-only, and 10% if the contract is silent' },
    { title: 'Late fees in Oklahoma', path: '/diy/late-fees-oklahoma', note: 'genuinely no maximum, the 45% figure is a loan rule, and 6% if the contract is silent' },
    { title: 'Late fees in the District of Columbia', path: '/diy/late-fees-district-of-columbia', note: 'no flat-fee cap, the 24% cap on interest in a written payment instrument, and 6% if the contract is silent' },
    { title: 'How to chase a late payment', path: '/diy/how-to-chase-a-late-payment', note: 'the full escalation ladder: reminders, calls and the final demand letter' },
    { title: 'Late payment demand letter generator', path: '/diy/late-payment-demand-letter-generator', note: 'draft the final demand letter from your invoice details at 60 days overdue' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'put payment terms and the late-fee clause in the contract before work starts' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'work out the exact late fee for your invoice before you add it to a reminder' },
  ],
  disclaimer: 'Guide only — not legal advice. Nebraska late-fee rules come from the statutes cited below, and how they apply to your invoice can depend on your contract, so talk to a Nebraska lawyer before relying on a late fee in a dispute.',
};

export function lateFeesNebraskaPage(opts) {
  return diyGuidePage(lateFeesNebraskaPost, opts);
}
