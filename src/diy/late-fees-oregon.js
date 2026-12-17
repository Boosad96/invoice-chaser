// Late Fees in Oregon — state guide.
// Oregon has NO cap on a late fee or agreed interest rate on an ordinary
// business invoice: the contract rate governs, and 9% per year under
// ORS 82.010(1) is only the default when the parties agreed no rate.
// The often-quoted 12% figure is a cap on LOANS of $50,000 or less under
// ORS 82.010(3), not on invoices — a guide misapplied the loan-usury
// subsection to invoices. Worked example checked by hand 2026-11-17:
// $2,000 at 1.5%/month (18%/yr) for 30 days = $29.59; at the 9% default
// for 30 days = $14.79.
//
// Guide def (guide === true + sections array) rendered through
// src/diy/guide-template.js and checked by verifyGuide in
// scripts/diy-verify.js. Sources below were curl-verified HTTP 200 on
// 2026-11-17 before being cited. Note: the official Oregon Legislature
// page (oregonlegislature.gov/bills_laws/ors/ors082.html) returns HTTP 403
// to curl — a bot wall, not a dead page: its text was confirmed live via
// the search index and a page fetch on 2026-11-17, and it matches the
// oregon.public.law mirror cited below word for word on ORS 82.010.

import { diyGuidePage } from './guide-template.js';

export const lateFeesOregonPost = {
  slug: 'late-fees-oregon',
  path: '/diy/late-fees-oregon',
  guide: true,
  title: 'Late Fees in Oregon: What Freelancers Can Charge in 2026',
  h1: 'Late fees in Oregon: no cap on invoices, but put your rate in writing',
  keyword: 'late fees in Oregon',
  description: 'Oregon has no cap on late fees for business invoices. Learn the 9 percent default rate, the 12 percent loan myth, and how to charge late fees in Oregon.',
  toolName: 'Late Fees in Oregon Guide',
  featureList: 'Oregon late-fee rule in plain English, worked example on a $2,000 invoice, what the contract must say, the 9 percent default rate, the 12 percent loan myth explained, how to chase a late fee',
  crumb: 'Late fees in Oregon',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'Oregon puts no cap on the late fee or interest rate you can charge on an invoice, so the rate in your contract is the rate that applies. If your contract names no rate, Oregon law fills the gap at 9 percent a year on money after it becomes due. On a 2000 dollar invoice that is about 15 dollars for 30 days late, while an 18 percent contract rate is about 30 dollars for the same 30 days.',
  intro: 'If a client in Oregon pays late, the late fee you can charge is the one you wrote into your contract — Oregon law sets no cap on the rate for an ordinary business invoice. If your contract says nothing, the state fills the gap at 9 percent a year, which is about 15 dollars on a 2,000 dollar invoice that is 30 days late. This guide works through the rule, a worked example on a 2,000 dollar invoice, and the 12 percent figure that many guides get wrong.',
  sections: [
    {
      h2: 'What is the rule on late fees in Oregon?',
      html: '<p>Oregon sets no maximum late fee and no maximum agreed interest rate on an ordinary business invoice, so the rate you and your client agreed in the contract is the rate that applies. The only rate the statute states is a fallback: under ORS 82.010(1), if the parties have not otherwise agreed to a rate of interest, the rate is nine percent per year, payable on all moneys after they become due, and open accounts bear interest from the date of the last item. The same section proves nine percent is a default and not a ceiling, because subsection (2)(e) expressly contemplates a contract bearing more than nine percent interest — a judgment on such a contract bears the contract rate. The judgment rate is otherwise nine percent as well. In short, Oregon law does not cap what you can agree; it only supplies a rate when you agreed nothing.</p>',
    },
    {
      h2: 'What can you charge on a late invoice in Oregon?',
      html: '<p>Take a 2,000 dollar invoice that is 30 days late. If your contract charges 1.5 percent per month, that is 18 percent per year, so the annual interest is 2,000 dollars times 18 percent, which is 360 dollars a year. For 30 days you charge a 30-day slice of that year: 360 dollars times 30 divided by 365, which is 29.59 dollars, making the total owed 2,029.59 dollars. If your contract is silent, the nine percent default applies instead: 2,000 dollars times 9 percent is 180 dollars a year, and 180 dollars times 30 divided by 365 is 14.79 dollars, making the total owed 2,014.79 dollars. Count simple interest on the days actually late, starting the day after the due date, on a 365-day year, and do not compound the fee unless your contract says so. Check the maths with the <a href="/us-late-fee-calculator">US late fee calculator</a> before you put the figure on a reminder.</p>',
    },
    {
      h2: 'What must your contract say about late fees?',
      html: '<p>Your contract should state the late-fee rate twice over: once as a monthly rate and once as an annual rate, so there is no argument about which one applies — for example, 1.5 percent per month, 18 percent per year. It should also say when interest starts, normally the day after the due date; how it is calculated, simple interest on the unpaid balance; whether there is a grace period; and whether the fee is interest or a flat charge. State the payment terms as well, such as net 30, and get the contract signed before the work starts, because a fee added after the invoice is already late is far harder to collect. Repeat the same terms on the invoice itself, and use the <a href="/diy/freelance-contract-generator">freelance contract generator</a> to put them in writing before the next job begins.</p>',
    },
    {
      h2: 'What happens if your contract is silent on late fees?',
      html: '<p>If your contract says nothing about late fees, you are not left with nothing: Oregon law supplies the nine percent per year default under ORS 82.010(1), which applies to all moneys after they become due and to any contract to pay interest where no rate was specified. Open accounts bear interest from the date of the last item, so keep a clear record of the due date and the last charge. The default rate runs until the money is paid, and if the dispute ever reaches a judgment, the judgment also bears nine percent unless your contract carried a higher rate. Silence costs you real money — on a 2,000 dollar invoice 30 days late, the default pays 14.79 dollars where an 18 percent contract rate would have paid 29.59 dollars — so the fix is to add a rate to your next contract.</p>',
    },
    {
      h2: 'Does the 12 percent cap apply to invoices in Oregon?',
      html: '<p>No. The 12 percent figure comes from ORS 82.010(3), which says no person shall make a business or agricultural loan of 50,000 dollars or less at more than the greater of 12 percent per year or five points over the Federal Reserve discount rate on 90-day commercial paper — and the same cap applies to any other loan of 50,000 dollars or less. The key word is loan: the subsection caps interest on money lent, and an unpaid invoice is not a loan, because no money was ever lent to the client. The 50,000 dollar threshold is the size of the loan, not the size of an invoice. Some guides lifted the 12 percent and 50,000 dollar figures out of this loan-usury subsection and pasted them onto invoices, which is a misreading. For an invoice, the only numbers that matter are your contract rate, or the nine percent default if you agreed none.</p>',
    },
    {
      h2: 'How do you chase a late fee in Oregon?',
      html: '<p>Chase the fee the same way you chase the invoice: a friendly reminder on the due day, a firm follow-up at 7 days, a phone call at 14 days, a formal notice at 30 days and a final demand letter at 60 days, adding the late fee to the amount owed at each step. The full ladder, with wording for every step, is in the guide on <a href="/diy/how-to-chase-a-late-payment">how to chase a late payment</a>, and the <a href="/diy/late-payment-demand-letter-generator">late payment demand letter generator</a> drafts the final letter from your invoice details, including the fee. Work out the exact figure first with the <a href="/us-late-fee-calculator">US late fee calculator</a>, and keep a copy of everything you send. One thing Oregon does not give you is a freelance-specific payment law: there is no Oregon equivalent of New York\'s Freelance Isn\'t Free Act, and the only US freelance-payment laws are in California, Illinois and New York, plus New York City.</p>',
    },
  ],
  faqH2: 'What do people ask about late fees in Oregon?',
  faqs: [
    { q: 'Can I charge any late fee I want in Oregon?', a: 'Yes, if the client agreed to it in the contract — Oregon sets no cap on the rate for a business invoice. Put the rate in the contract or invoice terms the client accepted before the work starts. An agreed term you can show is far easier to collect than a fee invented after the invoice is late.' },
    { q: 'What interest rate applies if my contract has no late fee clause?', a: 'The nine percent per year default under ORS 82.010(1) applies to money after it becomes due when the parties agreed no rate. On a 2,000 dollar invoice that is 180 dollars a year, or 14.79 dollars for 30 days late. Open accounts bear interest from the date of the last item, so keep a clear due date on every invoice.' },
    { q: 'Is there a 12 percent cap on late fees in Oregon?', a: 'No. The 12 percent figure caps interest on a loan of 50,000 dollars or less under ORS 82.010(3), at the greater of 12 percent a year or five points over the Federal Reserve discount rate. An unpaid invoice is not a loan, so the cap never touches it. Guides quoting 12 percent for invoices are misreading the loan-usury subsection.' },
    { q: 'Does Oregon have a freelance payment law?', a: 'No. Oregon has no freelance-specific payment law and no equivalent of New York\'s Freelance Isn\'t Free Act, so freelancers rely on their contract and the general interest rules in ORS 82.010. The only US states with freelance-payment laws are California, Illinois and New York, plus New York City. Put payment terms and late fees in every contract.' },
    { q: 'How much is the late fee on a 2,000 dollar invoice 30 days late?', a: 'With a contract rate of 1.5 percent per month, or 18 percent per year, the fee is 29.59 dollars: 2,000 dollars times 18 percent is 360 dollars a year, times 30 divided by 365. With no contract rate, the nine percent default gives 14.79 dollars for the same 30 days. Check the figure with the US late fee calculator.' },
  ],
  sources: [
    { text: 'ORS 82.010 — Legal rate of interest; effect of violation (Oregon Public Law mirror of the official statute text)', url: 'https://oregon.public.law/statutes/ors_82.010', note: 'Full text of ORS 82.010: 9% default rate, judgment rate, and the 12% loan cap (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'Paidnice — Late fee laws by all US states', url: 'https://www.paidnice.com/blog/late-fee-laws-by-all-us-states', note: 'Paidnice — state-by-state late fee laws (curl-verified HTTP 200, 2026-11-17)' },
    { text: 'US Legal — Oregon interest rate laws: loans and lending', url: 'https://loansandlending.uslegal.com/interest/oregon-interest-rate-laws/', note: 'US Legal — Oregon interest rate laws, 9% legal rate unless the parties agreed otherwise (curl-verified HTTP 200, 2026-11-17)' },
  ],
  related: [
    { title: 'Late fees in Virginia', path: '/diy/late-fees-virginia', note: 'the 5% one-time late charge, 6% open-account interest from day 61, and the 7-day grace rule' },
    { title: 'Late fees in New Jersey', path: '/diy/late-fees-new-jersey', note: 'no flat-fee cap, the 16% loan-interest ceiling, and 6% if the contract is silent' },
    { title: 'Late fees in Montana', path: '/diy/late-fees-montana', note: 'no cap on a service invoice, the 18% figure is retail-goods-only, and 10% if the contract is silent' },
    { title: 'How to chase a late payment', path: '/diy/how-to-chase-a-late-payment', note: 'the full escalation ladder, with wording for every step from the due day to the final demand' },
    { title: 'Late payment demand letter generator', path: '/diy/late-payment-demand-letter-generator', note: 'draft the final demand letter from your invoice details, including the late fee' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'work out the exact late fee on your invoice before you bill it' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'put payment terms and a late-fee rate in the contract before work starts' },
    { title: 'Reminder email generator', path: '/reminder-email-generator', note: 'draft the friendly due-day reminder and the 7-day follow-up in under a minute' },
  ],
  disclaimer: 'Guide only — not legal advice. Late-fee rules differ by state, so check your local rules or talk to a local lawyer before charging a late fee, sending a final demand letter or starting a claim.',
};

export function lateFeesOregonPage(opts) {
  return diyGuidePage(lateFeesOregonPost, opts);
}
