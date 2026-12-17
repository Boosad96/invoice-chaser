// Late fees in New Jersey — the state rule, in plain English.
// New Jersey has NO statutory cap on a flat late fee on a business
// invoice. What the law does cap is interest on a loan or forbearance:
// N.J.S.A. 31:1-1 sets a 16%/yr civil-usury ceiling when the rate is in
// a written contract and 6%/yr when no rate is agreed in writing, with
// loans/forbearances of $50,000+ exempt from the 16% ceiling and
// corporations, LLCs and LLPs unable to plead civil usury at all
// (N.J.S.A. 31:1-6). The 30%/50% figures in N.J.S.A. 2C:21-19(a) are
// CRIMINAL-usury thresholds for loans, not an invoice cap, and the
// "$50,000 sole proprietor" version found in one guide fuses those
// thresholds with the unrelated $50,000 civil-cap exemption.
// Court interest (N.J. Ct. R. 4:42-11) governs interest once a case
// reaches court, not the invoice rate: for 2026, 4.5%/yr up to $20,000
// and 6.5%/yr above it. New Jersey has no freelance-specific payment
// law (bills A1526/S1048 in 2018-2019 never became law). All figures
// verified against the statute text 2026-11-17.
//
// Guide def (guide === true + sections array) rendered through
// src/diy/guide-template.js and checked by verifyGuide in
// scripts/diy-verify.js. Sources below were curl-verified HTTP 200 on
// 2026-11-17 before being cited; the Justia statute URLs 403'd via
// curl, so the David Rich law-firm explainer and Paidnice are cited
// instead (njleg.state.nj.us does not serve the codified Title 31 text).

import { diyGuidePage } from './guide-template.js';

export const lateFeesNewJerseyPost = {
  slug: 'late-fees-new-jersey',
  path: '/diy/late-fees-new-jersey',
  guide: true,
  title: 'Late Fees in New Jersey: What Freelancers Can Charge',
  h1: 'Late fees in New Jersey: what freelancers can charge',
  keyword: 'late fees in New Jersey',
  description: 'New Jersey late fee rules: no cap on flat fees, the 16 percent civil ceiling, a worked example on a 2,000 dollar invoice, and the silent-contract fallback.',
  toolName: 'Late Fees in New Jersey Guide',
  featureList: 'New Jersey late fee rule in plain English, worked example on a 2,000 dollar invoice at 16 percent and 6 percent, contract wording checklist, silent-contract fallback, criminal usury figures explained',
  crumb: 'Late fees in New Jersey',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'New Jersey has no statutory cap on a flat late fee on a business invoice, so the rate you agreed in writing is what counts. Put the rate in writing and keep it at or below 16 percent a year, because that ceiling is the only civil cap in play. On a 2000 dollar invoice at 16 percent a year, 30 days late adds about 26 dollars in interest.',
  intro: 'New Jersey has no statutory cap on a flat late fee on a business invoice, so the rate in your written contract is what counts — and the safe course is to keep it at or below 16 percent a year. This guide explains the rule in plain English, works out the exact amount on a 2,000 dollar invoice, and shows what to do when the contract says nothing at all.',
  sections: [
    {
      h2: 'What is the rule on late fees in New Jersey?',
      html: '<p>New Jersey has no statutory cap on a flat late fee on a business invoice, so there is no single number in state law that says what you may charge. What the law does cap is interest on a loan or forbearance: under N.J.S.A. 31:1-1, the civil usury ceiling is 16 percent a year when the rate is in a written contract, and 6 percent a year when no rate is agreed in writing. Loans and forbearances of 50,000 dollars or more are exempt from the 16 percent ceiling entirely, and a corporation, LLC or LLP client cannot plead civil usury at all under N.J.S.A. 31:1-6. A late fee on an invoice is not the same thing as interest on a loan, but the 16 percent ceiling is the only civil cap in play, so it is the number to respect.</p>',
    },
    {
      h2: 'What can you charge on a late invoice?',
      html: '<p>Take a 2,000 dollar invoice that is 30 days late. At 16 percent a year, the annual interest is 320 dollars, and 30 days of it is 320 dollars times 30 divided by 365, which comes to 26 dollars and 30 cents — about 88 cents a day. If your contract is silent on the rate, the 6 percent default applies instead: 120 dollars a year, and 30 days of it is 120 dollars times 30 divided by 365, which comes to 9 dollars and 86 cents — about 33 cents a day. A flat late fee is a different choice from a percentage rate: a flat fee of, say, 25 dollars per late invoice is simpler to state, but it must be in the contract before the work starts, and keeping any fee modest makes the client more likely to pay it without arguing.</p>',
    },
    {
      h2: 'What must the contract say about late fees?',
      html: '<p>Put the late fee in writing before the work starts, because a fee agreed after the invoice is already late is hard to enforce. State the rate as a percentage per year or a flat amount, the day it starts — usually the day after the due date — and whether it is charged once or keeps accruing while the invoice stays unpaid. Name the due date and the payment method on the invoice itself, so the client cannot say the terms were unclear. Use the <a href="/diy/freelance-contract-generator">freelance contract generator</a> to put payment terms, the due date and the late fee in the contract before work begins, and keep a signed copy of every contract you send.</p>',
    },
    {
      h2: 'What happens if the contract is silent on late fees?',
      html: '<p>If your contract says nothing about late fees, you cannot add a flat fee after the fact, and the fallback is the 6 percent a year default rate for interest when no rate is agreed in writing. On a 2,000 dollar invoice that is 9 dollars and 86 cents for 30 days late — a small amount, and one more reason to agree the rate up front. If the dispute reaches court, a different set of numbers applies: under New Jersey Court Rule 4:42-11, post-judgment interest for 2026 is 4.5 percent a year for judgments up to 20,000 dollars and 6.5 percent a year above that. Court interest governs what a judgment earns once a case reaches court; it does not set the rate you can charge on the invoice itself.</p>',
    },
    {
      h2: 'What do the 30 percent and 50 percent figures actually mean?',
      html: '<p>Two figures from New Jersey law get quoted as a late fee cap, and neither one is. Under N.J.S.A. 2C:21-19(a), the 30 percent and 50 percent figures are criminal usury thresholds for loans: a loan above 30 percent a year is not authorized, except a loan to a corporation, LLC or LLP, which may go up to 50 percent a year. They are about criminal lending, not about what you can charge on a business invoice, so they do not cap your late fee. One guide online also claims a 50,000 dollar sole proprietor exemption, which is a garble: it fuses the criminal thresholds with the unrelated 50,000 dollar exemption from the 16 percent civil cap in N.J.S.A. 31:1-1(e)(1). If a source quotes 30 percent, 50 percent or 50,000 dollars as your invoice cap, it is mixing up three different rules.</p>',
    },
    {
      h2: 'How do you chase a late fee in New Jersey?',
      html: '<p>Charge the fee, then chase the invoice the same way you would anywhere else: a friendly reminder on the due day, a firm follow-up at 7 days, a phone call at 14 days and a formal notice at 30 days. Follow the step-by-step escalation ladder in the <a href="/diy/how-to-chase-a-late-payment">guide on how to chase a late payment</a>, and work out the exact amount with the <a href="/us-late-fee-calculator">US late fee calculator</a> before you mention it to the client. At 60 days, send a final demand letter stating the invoice, the amount owed including the late fee and a final deadline, using the <a href="/diy/late-payment-demand-letter-generator">late payment demand letter generator</a> to draft it. Keep every message short, keep copies of everything, and stop new work at 30 days until the balance is paid.</p>',
    },
  ],
  faqH2: 'What do people ask about late fees in New Jersey?',
  faqs: [
    { q: 'Can I charge a late fee in New Jersey if my contract does not mention one?', a: 'Not reliably. Without a written term, New Jersey law defaults to 6 percent a year as the interest rate, so a silent contract leaves you with that rate and no flat fee to add. Put the fee in writing before work starts, keep it at or below 16 percent a year, and state when it starts to avoid disputes.' },
    { q: 'Is 30 percent the legal late fee cap in New Jersey?', a: 'No. The 30 percent figure is a criminal usury threshold for loans, not a cap on invoice late fees. A loan above 30 percent a year is not authorized, except a loan to a corporation, LLC or LLP, which may go up to 50 percent a year. Neither figure limits what you can charge on an invoice.' },
    { q: 'What rate should I put in my contract to stay safe?', a: 'Put the rate in writing and keep it at or below 16 percent a year. That is the safe course, because 16 percent is the only civil cap in play under New Jersey law. State the rate, the day it starts, and whether it is a flat fee or a percentage, so both sides agree before work begins.' },
    { q: 'Does New Jersey have a freelance payment law?', a: 'No. New Jersey has no freelance-specific payment law. Bills A1526 and S1048 were introduced in 2018 and 2019 but never became law, so freelancers in New Jersey rely on their written contract and the general interest rules above. Only New York and Illinois have enacted freelance payment acts, so no state deadline backs up your invoice.' },
  ],
  sources: [
    { text: 'David Rich — What rate of interest can my business lawfully charge in New Jersey?', url: 'https://www.davidrichlaw.com/what-rate-of-interest-can-my-business-lawfully-charge-in-new-jersey/', note: 'David Rich law firm — New Jersey interest and usury rates explained (curl-verified HTTP 200, 2026-11-17; Justia statute URLs returned 403 via curl)' },
    { text: 'Paidnice — Late fee laws by all US states', url: 'https://www.paidnice.com/blog/late-fee-laws-by-all-us-states', note: 'Paidnice — late fee laws by state, including New Jersey (curl-verified HTTP 200, 2026-11-17)' },
  ],
  related: [
    { title: 'Late fees in Virginia', path: '/diy/late-fees-virginia', note: 'the 5% one-time late charge, 6% open-account interest from day 61, and the 7-day grace rule' },
    { title: 'Late fees in Oregon', path: '/diy/late-fees-oregon', note: 'no cap on an agreed rate, 9% a year if the contract is silent' },
    { title: 'Late fees in Mississippi', path: '/diy/late-fees-mississippi', note: 'no cap over $2,000 where the rate is agreed in writing, and 8% if the contract is silent' },
    { title: 'How to chase a late payment', path: '/diy/how-to-chase-a-late-payment', note: 'the step-by-step escalation ladder: reminders, calls and the final demand letter' },
    { title: 'Late payment demand letter generator', path: '/diy/late-payment-demand-letter-generator', note: 'draft the final demand letter from your invoice details at 60 days overdue' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'work out the exact late fee to mention to the client, where your terms allow one' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'put payment terms and late fees in the contract before work starts' },
    { title: 'Reminder email generator', path: '/reminder-email-generator', note: 'draft the friendly due-day reminder and the 7-day follow-up in under a minute' },
  ],
  disclaimer: 'Guide only — not legal advice. New Jersey interest and usury rules govern loans and forbearances, not a simple invoice cap, so check the statute text or talk to a New Jersey lawyer before charging a late fee or starting a claim.',
};

export function lateFeesNewJerseyPage(opts) {
  return diyGuidePage(lateFeesNewJerseyPost, opts);
}
