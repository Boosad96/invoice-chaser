// Late Fees in Virginia — what freelancers can charge on an overdue invoice.
// Virginia has NO general annual cap on invoice late fees. The limits come
// from two separate statutes: Va. Code § 6.2-400 (a one-time late charge of
// up to 5% of the overdue installment, only if the contract states it, with
// payment within 7 calendar days of the due date counting as timely) and
// Va. Code § 6.2-301(C) (6%/yr interest on open account, no written credit
// agreement, unpaid 60 days after the invoice, accruing from day 61).
// The 12%/yr figure in § 6.2-303(A) caps interest on a LOAN, not on an
// invoice — the guide says so plainly. Residual caveat, stated honestly:
// no court ruling was found confirming § 6.2-400 for a plain business
// invoice, so the 5% charge is presented as applying "if § 6.2-400
// applies" and the safe course. Virginia has no freelance-specific
// payment law. Facts researched live from the statute text 2026-11-17;
// sources below were curl-verified HTTP 200 on 2026-11-17 before citing.
//
// Guide def (guide === true + sections array) rendered through
// src/diy/guide-template.js and checked by verifyGuide in
// scripts/diy-verify.js.

import { diyGuidePage } from './guide-template.js';

export const lateFeesVirginiaPost = {
  slug: 'late-fees-virginia',
  path: '/diy/late-fees-virginia',
  guide: true,
  title: 'Late Fees in Virginia: What Freelancers Can Charge',
  h1: 'Late fees in Virginia: what you can charge on an overdue invoice',
  keyword: 'late fees in Virginia',
  description: 'Virginia has no annual cap on invoice late fees. Learn the 5% one-time charge, the 6% yearly open-account interest, and what your contract must say.',
  toolName: 'Late Fees in Virginia Guide',
  featureList: 'Virginia late-fee rules in plain English, worked example on a $2,000 invoice, contract wording checklist, silent-contract fallback, loan-cap warning, chasing steps',
  crumb: 'Late fees in Virginia',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'Virginia has no general annual cap on invoice late fees, so the limits come from two separate Virginia statutes. If your contract states a late charge, you may add a one-time charge of up to 5% of the overdue amount once payment is more than 7 days late. On an open account with no written credit agreement, you may also collect 6% yearly interest starting on day 61 after the invoice.',
  intro: 'If a Virginia client pays late, there is no single percentage cap to look up, because Virginia sets no general annual limit on invoice late fees. Instead, two statutes do the work: a one-time charge of up to 5% of the overdue amount if your contract states it, and 6% yearly interest on an open account once the invoice is 60 days unpaid. This guide explains both in plain English, works them out on a $2,000 invoice, and shows what your contract must say for the stronger charge to apply.',
  sections: [
    {
      h2: 'What is the rule on late fees in Virginia?',
      html: '<p>Virginia has no general annual cap on invoice late fees, which surprises many freelancers who expect a single percentage limit like the ones some other states publish. Instead, two separate Virginia statutes set the limits, and each one works differently. The first is Va. Code § 6.2-400, which allows a seller to impose a one-time late charge of up to 5% of the overdue installment if the contract states the charge. The second is Va. Code § 6.2-301, which allows 6% yearly interest on an open account when there is no written credit agreement and payment is not made within 60 days after the invoice. One honest caveat: no court ruling was found confirming that § 6.2-400 covers a plain business invoice, so treat the 5% charge as applying if § 6.2-400 applies to your sale, and follow the safe course in the sections below.</p>',
    },
    {
      h2: 'What can you charge on a late invoice in Virginia?',
      html: '<p>Take a $2,000 invoice as a worked example. If your contract states a late charge and the client pays more than 7 days after the due date, you may add a one-time charge of up to 5% of the overdue amount, which is $100 on a $2,000 invoice. Separately, if the sale is on open account with no written credit agreement and the invoice is still unpaid 60 days after it was issued, interest of 6% a year starts accruing on day 61. That interest runs at about $0.33 a day on $2,000, so 30 days past day 61 adds $9.86. The two mechanisms are separate, not alternatives to choose between, so if both apply to your invoice the charges come to $109.86 on top of the $2,000 principal, for a total of $2,109.86. Work out your own figures with the <a href="/us-late-fee-calculator">US late fee calculator</a> before you add anything to a reminder.</p>',
    },
    {
      h2: 'What must your contract say about late fees?',
      html: '<p>The 5% charge only works if your contract states it before the work starts, so put the term in writing and do not rely on a verbal agreement. State the late charge as a percentage of the overdue amount, the date payment is due, and the fact that a charge applies once payment is more than 7 days late. Name the percentage exactly — up to 5% — because a charge above 5% is void as to the excess only under § 6.2-400(D), which means you keep the 5% part and lose only the amount above it. Keep the wording short and plain so a client can understand it without a lawyer, and put the same term on the invoice itself so the client sees it again when the bill arrives. Use the <a href="/diy/freelance-contract-generator">freelance contract generator</a> to draft payment terms that include the late-fee clause before your next job starts.</p>',
    },
    {
      h2: 'What happens if your contract says nothing about late fees?',
      html: '<p>If your contract is silent on late fees, you cannot add the 5% one-time charge, because § 6.2-400 only allows the charge when the contract states it. You are not left empty-handed, though: if the sale is on open account with no written credit agreement and the invoice is still unpaid 60 days after it was issued, § 6.2-301(C) allows interest of 6% a year from day 61, which is about $0.33 a day on a $2,000 invoice. That interest is modest, so a silent contract still costs you the stronger tool — the $100 one-time charge in the example above. The fix is simple and free: add a late-fee clause to your contract and invoice template today, so every future job carries the term before the work begins.</p>',
    },
    {
      h2: 'What does the 12 percent yearly cap actually cover?',
      html: '<p>You may see a 12% yearly figure quoted as Virginia\'s late-fee cap, but it is not an invoice cap at all. Va. Code § 6.2-303(A) caps interest at 12% a year on a loan, which is a different transaction from an unpaid invoice for work already done. Applying the loan cap to an invoice would be a mistake in either direction: it would suggest a limit that does not exist for invoices, since Virginia has no general annual cap on invoice late fees, and it could also lead you to charge a yearly rate that no invoice statute supports. The figures that matter for an invoice are the 5% one-time charge under § 6.2-400 and the 6% yearly open-account interest under § 6.2-301, and neither one is 12%.</p>',
    },
    {
      h2: 'How do you chase a late fee in Virginia?',
      html: '<p>Charge the fee, then chase it in the same sequence you would chase any late payment: a friendly reminder on the due day, a firm follow-up at 7 days, a phone call at 14 days, a formal notice at 30 days and a final demand letter at 60 days. Follow the full escalation ladder in the guide on <a href="/diy/how-to-chase-a-late-payment">how to chase a late payment</a>, and add the late fee to the reminder once it applies so the client sees the growing total in writing. Work out the exact amount first with the <a href="/us-late-fee-calculator">US late fee calculator</a>, then use the <a href="/diy/late-payment-demand-letter-generator">late payment demand letter generator</a> to draft the final demand if the invoice reaches 60 days overdue. Keep copies of every message, because the paper trail is what a collections agency or a lawyer will ask for first.</p>',
    },
  ],
  faqH2: 'What do people ask about late fees in Virginia?',
  faqs: [
    { q: 'Can I charge a late fee in Virginia if my contract does not mention one?', a: 'Not the 5 percent charge, because that charge only applies when the contract states it. If the sale is on open account with no written credit agreement and the invoice is unpaid after 60 days, you may collect 6 percent yearly interest from day 61. Add a late-fee clause to your contract now so future invoices carry it.' },
    { q: 'How much is the late fee on a $2,000 invoice in Virginia?', a: 'If your contract states a late charge and payment is more than 7 days late, the charge is up to 5 percent, which is $100 on a $2,000 invoice. Open-account interest of 6 percent a year from day 61 adds about $0.33 a day, or $9.86 for 30 days. The two are separate, so check which apply to your invoice.' },
    { q: 'Does Virginia cap invoice late fees at 12 percent a year?', a: 'No. The 12 percent yearly figure in Va. Code § 6.2-303(A) caps interest on a loan, not on an invoice. Virginia has no annual cap on invoice late fees. The invoice figures are a charge of up to 5 percent under § 6.2-400, if your contract states it, and 6 percent open-account interest under § 6.2-301 from day 61.' },
    { q: 'What if my Virginia client pays 5 days late?', a: 'Payment within 7 calendar days after the due date counts as timely under § 6.2-400, so a client who pays 5 days late owes no late charge. Send a polite thank-you and note the pattern if it repeats. The 7-day grace period applies every time, so the charge only starts once a payment is more than 7 days late.' },
    { q: 'Does Virginia have a freelance payment law?', a: 'No. Virginia has no freelance-specific payment law, so there is no Freelance Isn\'t Free Act or Freelance Worker Protection Act giving freelancers extra deadlines or penalties. Your protection is your contract: written payment terms, a due date and a late-fee clause. If a client still does not pay, use reminders, a demand letter, collections or small claims court.' },
  ],
  sources: [
    { text: 'Va. Code § 6.2-400 — late charges on instalment sales', url: 'https://law.lis.virginia.gov/vacode/title6.2/chapter4/section6.2-400/', note: 'Virginia statute — 5% one-time late charge, 7-day timely-payment window (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'Va. Code § 6.2-301 — legal rate of interest; open-account interest', url: 'https://law.lis.virginia.gov/vacode/title6.2/chapter3/section6.2-301/', note: 'Virginia statute — 6% yearly legal rate, open-account interest from day 61 (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'Paidnice — Late fee laws by all US states', url: 'https://www.paidnice.com/blog/late-fee-laws-by-all-us-states', note: 'Paidnice — state-by-state late-fee summary (curl-verified HTTP 200, 2026-11-17)' },
  ],
  related: [
    { title: 'Late fees in New Jersey', path: '/diy/late-fees-new-jersey', note: 'no flat-fee cap, the 16% loan-interest ceiling, and 6% if the contract is silent' },
    { title: 'Late fees in Oregon', path: '/diy/late-fees-oregon', note: 'no cap on an agreed rate, 9% a year if the contract is silent' },
    { title: 'Late fees in the District of Columbia', path: '/diy/late-fees-district-of-columbia', note: 'no flat-fee cap, the 24% cap on interest in a written payment instrument, and 6% if the contract is silent' },
    { title: 'How to chase a late payment', path: '/diy/how-to-chase-a-late-payment', note: 'the full escalation ladder: reminders, calls and the final demand letter' },
    { title: 'Late payment demand letter generator', path: '/diy/late-payment-demand-letter-generator', note: 'draft the final demand letter from your invoice details at 60 days overdue' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'put payment terms and the late-fee clause in the contract before work starts' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'work out the exact late fee for your invoice before you add it to a reminder' },
  ],
  disclaimer: 'Guide only — not legal advice. Virginia late-fee rules come from the statutes cited below, and how they apply to your invoice can depend on your contract, so talk to a Virginia lawyer before relying on a late fee in a dispute.',
};

export function lateFeesVirginiaPage(opts) {
  return diyGuidePage(lateFeesVirginiaPost, opts);
}
