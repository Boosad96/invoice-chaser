// Late Fees in the District of Columbia — what freelancers can charge
// on an overdue invoice. DC has NO cap on a flat late fee on a business
// invoice. The limits come from the District's interest statutes:
// D.C. Code § 28-3301(a) (24%/yr cap on interest on a written payment
// instrument; business loans over $2,500 exempt) and D.C. Code § 28-3302
// (6%/yr default when the contract expresses no interest rate). Key
// caveat, stated honestly: whether an ordinary invoice counts as a
// "written payment instrument" is genuinely UNSETTLED, so the 24% cap
// is presented as covering interest on such an instrument, not as a
// settled cap on an invoice. DC has no freelance-specific payment law.
// Facts resolved in wave 18 against live primary statute text; sources
// below were curl-verified HTTP 200 on 2026-11-18 before citing.
// InvoiceSimple's late-payment rates page returned HTTP 403 and was
// dropped, not cited. The official DC Code section URLs below returned
// HTTP 200 directly, so no mirror substitution was needed.
//
// Guide def (guide === true + sections array) rendered through
// src/diy/guide-template.js and checked by verifyGuide in
// scripts/diy-verify.js.

import { diyGuidePage } from './guide-template.js';

export const lateFeesDistrictOfColumbiaPost = {
  slug: 'late-fees-district-of-columbia',
  path: '/diy/late-fees-district-of-columbia',
  guide: true,
  title: 'Late Fees in Washington DC: What Freelancers Can Charge',
  h1: 'Late fees in Washington DC: what you can charge on an overdue invoice',
  keyword: 'late fees in Washington DC',
  description: 'Washington DC has no cap on a flat invoice late fee, but interest is capped at 24% a year. Learn the 6% silent default and what your contract must say.',
  toolName: 'Late Fees in Washington DC Guide',
  featureList: 'Washington DC late-fee rules in plain English, worked example on a $2,000 invoice, contract wording checklist, silent-contract fallback, 24 percent cap warning, chasing steps',
  crumb: 'Late fees in Washington DC',
  lastUpdated: 'November 18, 2026',
  quickAnswer: 'Washington DC has no cap on a flat late fee on a business invoice, so you may agree any flat fee in your contract. Interest is different: DC law caps interest at 24 percent a year on a written payment instrument, and business loans over $2,500 are exempt from that cap. If your contract says nothing, the default is 6 percent a year, which works out to about $10 for 30 days on a $2,000 invoice.',
  intro: 'If a Washington DC client pays late, there is no single percentage cap to look up for a flat late fee, because DC sets no cap on one. Instead, the District\'s interest rules do the work: interest of up to 24% a year on a written payment instrument under D.C. Code § 28-3301, and a 6% yearly default when your contract says nothing about interest under § 28-3302. This guide explains both in plain English, works them out on a $2,000 invoice, and shows what your contract must say — including one honest caveat: whether an ordinary invoice even counts as a written payment instrument is unsettled.',
  sections: [
    {
      h2: 'What is the rule on late fees in DC?',
      html: '<p>Washington DC has no cap on a flat late fee on a business invoice, which surprises many freelancers who expect a single percentage limit like the ones some other states publish. Instead, DC law caps interest, not flat fees: D.C. Code § 28-3301(a) limits interest to 24% a year on a written payment instrument, and business loans over $2,500 are exempt from that cap. A separate statute, § 28-3302, sets the default at 6% a year when the contract expresses no interest rate. The key caveat is that whether an ordinary invoice counts as a written payment instrument is genuinely unsettled, so do not treat the 24% figure as a settled cap on your invoice. DC also has no freelance-specific payment law, so your contract is your protection.</p>',
    },
    {
      h2: 'What can you charge on a late invoice in DC?',
      html: '<p>Take a $2,000 invoice as a worked example. Because DC sets no cap on a flat late fee, a fee stated in your contract — say $50 — is allowed in full, whatever the percentage works out to. Interest is different. At the 24% yearly cap, 30 days of interest is $39.45: $2,000 × 0.24 ÷ 365 × 30, which is $480 a year, about $1.32 a day, times 30 days. If your contract says nothing, the 6% default applies instead: $2,000 × 0.06 ÷ 365 × 30, which is $120 a year, about $0.33 a day, times 30 days, giving $9.86. Work out your own figures with the <a href="/us-late-fee-calculator">US late fee calculator</a> before you add anything to a reminder.</p>',
    },
    {
      h2: 'What must your contract say about late fees?',
      html: '<p>Put the term in writing before the work starts, and do not rely on a verbal agreement. State the late fee as a flat amount or a percentage of the overdue amount, the date payment is due, and when the fee applies — for example, once payment is more than 7 days late. If you want interest rather than a flat fee, state the yearly rate in the contract, because § 28-3301 governs the rate of interest expressed in a contract and the 24% cap applies to that expressed rate. Keep the wording short and plain so a client can understand it without a lawyer, and put the same term on the invoice itself so the client sees it again when the bill arrives. Use the <a href="/diy/freelance-contract-generator">freelance contract generator</a> to draft payment terms that include the late-fee clause before your next job starts.</p>',
    },
    {
      h2: 'What happens if your contract says nothing about late fees?',
      html: '<p>If your contract is silent on late fees, you cannot add a flat late fee, because a flat fee is a contract term and there is nothing to enforce if the contract never states one. You are not left empty-handed, though: D.C. Code § 28-3302 sets interest at 6% a year when the contract expresses no rate, which is about $0.33 a day on a $2,000 invoice, or $9.86 for 30 days. That interest is modest, so a silent contract still costs you the stronger tool — an uncapped flat fee agreed in advance. The fix is simple and free: add a late-fee clause to your contract and invoice template today, so every future job carries the term before the work begins.</p>',
    },
    {
      h2: 'What does the 24 percent yearly cap actually cover?',
      html: '<p>You may see 24% a year quoted as DC\'s late-fee cap, but it is not a cap on a flat late fee at all. D.C. Code § 28-3301(a) caps interest at 24% a year on a written payment instrument — a signed promise to pay, such as a promissory note — and business loans over $2,500 are exempt from the cap entirely. A flat late fee stated in your contract has no cap in DC, so the 24% figure neither limits it nor authorises it. The honest gap is whether an ordinary business invoice counts as a written payment instrument: that question is genuinely unsettled, with no clear answer in the statute. Until it is settled, the safe course is to state a flat fee in your contract and get advice from a DC lawyer before relying on the 24% cap in a dispute.</p>',
    },
    {
      h2: 'How do you chase a late fee in DC?',
      html: '<p>Charge the fee, then chase it in the same sequence you would chase any late payment: a friendly reminder on the due day, a firm follow-up at 7 days, a phone call at 14 days, a formal notice at 30 days and a final demand letter at 60 days. Follow the full escalation ladder in the guide on <a href="/diy/how-to-chase-a-late-payment">how to chase a late payment</a>, and add the late fee to the reminder once it applies so the client sees the growing total in writing. Work out the exact amount first with the <a href="/us-late-fee-calculator">US late fee calculator</a>, then use the <a href="/diy/late-payment-demand-letter-generator">late payment demand letter generator</a> to draft the final demand if the invoice reaches 60 days overdue. Keep copies of every message, because the paper trail is what a collections agency or a lawyer will ask for first.</p>',
    },
  ],
  faqH2: 'What do people ask about late fees in Washington DC?',
  faqs: [
    { q: 'Can I charge a late fee in DC if my contract does not mention one?', a: 'Not a flat late fee, because a flat fee is a contract term your agreement must state before the work starts. You can collect default interest of 6 percent a year under D.C. Code § 28-3302, which is $0.33 a day on a $2,000 invoice. Add a late-fee clause to your contract so every future invoice carries the stronger term.' },
    { q: 'How much is the late fee on a $2,000 invoice in DC?', a: 'It depends on your contract. A flat late fee has no cap in DC, so a $50 fee stated in your contract is allowed in full. At the 24 percent yearly interest cap the charge is $39.45 for 30 days, and with a silent contract the 6 percent default is $9.86 for 30 days.' },
    { q: 'Does DC cap invoice late fees at 24 percent a year?', a: 'No, not as a flat fee. The 24 percent cap in D.C. Code § 28-3301(a) covers interest on a written payment instrument, and business loans over $2,500 are exempt. A flat late fee in your contract has no cap. Whether an invoice counts as a written payment instrument is unsettled, so do not assume the cap protects your fee.' },
    { q: 'Does DC have a freelance payment law?', a: 'No. Washington DC has no freelance-specific payment law, so there is no Freelance Isn\'t Free Act or Freelance Worker Protection Act giving freelancers extra deadlines or penalties. Your protection is your contract: written payment terms, a due date and a late-fee clause. If a client still does not pay, use reminders, a demand letter, collections or small claims court.' },
    { q: 'What happens if my DC client pays 30 days late?', a: 'If your contract states a flat late fee, add the fee, since DC sets no cap on it. If it states an interest rate, apply that rate for 30 days. If it says nothing, only the 6 percent default applies, which is $9.86 on a $2,000 invoice. Send a reminder and escalate to a demand letter at 60 days overdue.' },
  ],
  sources: [
    { text: 'D.C. Code § 28-3301 — rate of interest expressed in contract', url: 'https://code.dccouncil.gov/us/dc/council/code/sections/28-3301', note: 'Official DC Code — 24% yearly cap on interest on a written payment instrument (curl-verified HTTP 200, 2026-11-18)' },
    { text: 'D.C. Code § 28-3302 — rate of interest not expressed and on judgments', url: 'https://code.dccouncil.gov/us/dc/council/code/sections/28-3302', note: 'Official DC Code — 6% yearly default when the contract expresses no rate (curl-verified HTTP 200, 2026-11-18)' },
    { text: 'Paidnice — Late fee laws by all US states', url: 'https://www.paidnice.com/blog/late-fee-laws-by-all-us-states', note: 'Paidnice — state-by-state late-fee summary (curl-verified HTTP 200, 2026-11-18)' },
    { text: 'USLegal — District of Columbia interest rate laws', url: 'https://loansandlending.uslegal.com/interest/district-of-columbia-interest-rate-laws/', note: 'USLegal — DC interest-rate summary (curl-verified HTTP 200, 2026-11-18)' },
  ],
  related: [
    { title: 'Late fees in Virginia', path: '/diy/late-fees-virginia', note: 'the 5% one-time late charge, 6% open-account interest from day 61, and the 7-day grace rule' },
    { title: 'Late fees in New Jersey', path: '/diy/late-fees-new-jersey', note: 'no flat-fee cap, the 16% loan-interest ceiling, and 6% if the contract is silent' },
    { title: 'Late fees in Nebraska', path: '/diy/late-fees-nebraska', note: '16% open-account charges, and 12% if the contract is silent' },
    { title: 'How to chase a late payment', path: '/diy/how-to-chase-a-late-payment', note: 'the full escalation ladder: reminders, calls and the final demand letter' },
    { title: 'Late payment demand letter generator', path: '/diy/late-payment-demand-letter-generator', note: 'draft the final demand letter from your invoice details at 60 days overdue' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'put payment terms and the late-fee clause in the contract before work starts' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'work out the exact late fee for your invoice before you add it to a reminder' },
  ],
  disclaimer: 'Guide only — not legal advice. District of Columbia late-fee rules come from the statutes cited below, and how they apply to your invoice can depend on your contract, so talk to a DC lawyer before relying on a late fee in a dispute.',
};

export function lateFeesDistrictOfColumbiaPage(opts) {
  return diyGuidePage(lateFeesDistrictOfColumbiaPost, opts);
}
