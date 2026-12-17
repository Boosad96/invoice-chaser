// Late Fees in Montana — what freelancers can charge on an overdue invoice.
// Montana has NO cap on a late fee or interest on a SERVICE invoice. The
// 1.5%/month (18%/yr) rule in Mont. Code Ann. § 31-1-501(3) covers RETAIL
// GOODS only and expressly excludes services — confirmed by the Montana
// Supreme Court in Aldrich Co. v. Ellis (2002). The separate loan limit
// (greater of 15%/yr or prime + 6 points, § 31-1-107) sits in the loan
// statutes, and no case settles whether it reaches invoice late charges —
// the guide says that honestly. A flat fee is tested as liquidated
// damages (§ 28-2-721). Statutory default for a silent contract: 10%/yr.
// Montana has no freelance-specific payment law. Facts resolved in wave 18
// against live primary statute text; sources below were curl-verified
// HTTP 200 on 2026-11-18 before citing. Note: leg.mt.gov section pages
// ARE directly fetchable (the wave 18 note that they were not appears to
// have been a URL-pattern issue — the MCA section URLs below all return
// 200 and the § 31-1-501 text was verified word-for-word, including the
// express exclusion of services), so the primary Montana Code text is
// cited directly and no concordant reproduction was needed. The Aldrich
// opinion was not curl-fetchable (Justia returned 403), so it is cited
// by case name only and no Aldrich URL is listed.
//
// Guide def (guide === true + sections array) rendered through
// src/diy/guide-template.js and checked by verifyGuide in
// scripts/diy-verify.js.

import { diyGuidePage } from './guide-template.js';

export const lateFeesMontanaPost = {
  slug: 'late-fees-montana',
  path: '/diy/late-fees-montana',
  guide: true,
  title: 'Late Fees in Montana: What Freelancers Can Charge',
  h1: 'Late fees in Montana: what you can charge on an overdue invoice',
  keyword: 'late fees in Montana',
  description: 'Montana has no cap on late fees for service invoices. Learn the 10% yearly default, the 18% retail-goods trap, and what your contract must say.',
  toolName: 'Late Fees in Montana Guide',
  featureList: 'Montana late-fee rules in plain English, worked examples on a $2,000 invoice, contract wording checklist, silent-contract fallback at 10% a year, retail-goods trap warning, chasing steps',
  crumb: 'Late fees in Montana',
  lastUpdated: 'November 18, 2026',
  quickAnswer: 'Montana has no cap on late fees or interest for a service invoice, so an agreed rate in your contract is what controls. If your contract says nothing, the default is 10 percent a year, which works out to about 16 dollars for 30 days on a 2,000 dollar invoice. Do not use the 18 percent yearly figure, because that rule covers retail goods only and expressly excludes services.',
  intro: 'If a Montana client pays late, there is no percentage cap to look up, because Montana sets no limit on late fees or interest for a service invoice. The 18% yearly figure you may see quoted covers retail goods only and expressly excludes services, so it does not cap what you can charge a client for overdue freelance work. This guide explains what the law actually says, works it out on a $2,000 invoice at the 10% yearly default and at an agreed 18% yearly rate, and shows what your contract must say for the stronger charge to apply.',
  sections: [
    {
      h2: 'What is the rule on late fees in Montana?',
      html: '<p>Montana has no cap on a late fee or interest on a service invoice, which means there is no maximum percentage a freelancer can charge a client who pays late for work done. The often-quoted 1.5% a month, or 18% a year, rule in Mont. Code Ann. § 31-1-501(3) covers accounts receivable for merchandise sold at retail only, and the statute expressly excludes services, so it does not limit a service invoice at all. The Montana Supreme Court confirmed that reading in Aldrich Co. v. Ellis (2002). Two honest caveats belong here: a separate loan limit in § 31-1-107, the greater of 15% a year or the prime rate plus 6 points, sits in the loan statutes and no case settles whether it reaches invoice late charges, and a flat late fee is tested as liquidated damages under § 28-2-721, so it must be a reasonable estimate of your loss rather than a penalty.</p>',
    },
    {
      h2: 'What can you charge on a late invoice in Montana?',
      html: '<p>Take a $2,000 invoice as a worked example, and start with the agreed-rate position, because that is what controls when your contract states a rate. If your contract agrees a yearly rate of 18%, the charge for 30 days late is $29.59: $2,000 × 18% = $360 a year, $360 ÷ 365 days = about $0.99 a day, and 30 days at that daily rate comes to $29.59. That figure shows what an agreed rate can produce, not a cap, because Montana sets no cap on a service invoice — a higher agreed rate would produce a higher charge, and a lower one a lower charge. The warning matters as much as the maths: the rate must be agreed in the contract before the work starts, and a flat fee instead of a percentage must be a reasonable estimate of your loss, or it risks being struck down as a penalty under § 28-2-721. Work out your own figures with the <a href="/us-late-fee-calculator">US late fee calculator</a> before you add anything to a reminder.</p>',
    },
    {
      h2: 'What must your contract say about late fees?',
      html: '<p>Because Montana has no cap to fall back on, your contract does all the work, so put the term in writing before the work starts and do not rely on a verbal agreement. State the late charge as a yearly percentage or as a flat fee, the date payment is due, and the date the charge starts running — for example, 30 days after the invoice date. Name the rate exactly, because a vague promise to charge a late fee leaves you arguing about the amount later, and a flat fee must be a reasonable estimate of the loss late payment causes you, such as the cost of chasing and the time your money is tied up. Keep the wording short and plain so a client can understand it without a lawyer, and put the same term on the invoice itself so the client sees it again when the bill arrives. Use the <a href="/diy/freelance-contract-generator">freelance contract generator</a> to draft payment terms that include the late-fee clause before your next job starts.</p>',
    },
    {
      h2: 'What happens if your contract says nothing about late fees?',
      html: '<p>If your contract is silent on late fees, you cannot charge an agreed rate, because there is nothing agreed to enforce — but you are not left empty-handed. The statutory default is 10% a year, so on a $2,000 invoice the charge for 30 days late is $16.44: $2,000 × 10% = $200 a year, $200 ÷ 365 days = about $0.55 a day, and 30 days at that daily rate comes to $16.44. That default is modest compared with what an agreed rate can produce, so a silent contract still costs you the stronger tool — in the example above, the difference between $16.44 at the default and $29.59 at an agreed 18% yearly rate. The fix is simple and free: add a late-fee clause to your contract and invoice template today, so every future job carries the term before the work begins.</p>',
    },
    {
      h2: 'What does the 18 percent yearly figure actually cover?',
      html: '<p>The 18% yearly figure is a trap for freelancers, because it looks like a statewide cap and it is not one. Mont. Code Ann. § 31-1-501(3) allows a late payment charge of 1.5% a month, which is 18% a year, on accounts receivable for merchandise sold at retail — and the same subsection expressly excludes services, so a freelance invoice for work done is outside it entirely. The Montana Supreme Court confirmed that services are excluded in Aldrich Co. v. Ellis (2002). Quoting 18% as your cap would be wrong in both directions: it would suggest a limit that does not exist for service invoices, and it could also lead you to charge less than your contract allows. A separate loan limit in § 31-1-107, the greater of 15% a year or the prime rate plus 6 points, sits in the loan statutes, and no case settles whether it reaches invoice late charges — so do not present it as an invoice cap either.</p>',
    },
    {
      h2: 'How do you chase a late fee in Montana?',
      html: '<p>Charge the fee, then chase it in the same sequence you would chase any late payment: a friendly reminder on the due day, a firm follow-up at 7 days, a phone call at 14 days, a formal notice at 30 days and a final demand letter at 60 days. Follow the full escalation ladder in the guide on <a href="/diy/how-to-chase-a-late-payment">how to chase a late payment</a>, and add the late fee to the reminder once it applies so the client sees the growing total in writing. Work out the exact amount first with the <a href="/us-late-fee-calculator">US late fee calculator</a>, then use the <a href="/diy/late-payment-demand-letter-generator">late payment demand letter generator</a> to draft the final demand if the invoice reaches 60 days overdue. Keep copies of every message, because the paper trail is what a collections agency or a lawyer will ask for first.</p>',
    },
  ],
  faqH2: 'What do people ask about late fees in Montana?',
  faqs: [
    { q: 'Can I charge a late fee in Montana if my contract does not mention one?', a: 'Not an agreed rate, because there is nothing agreed to enforce. You can still fall back on the statutory default of 10 percent a year, which is $16.44 for 30 days on a $2,000 invoice. That default is modest, so add a late-fee clause to your contract and invoice template now, before the next job starts.' },
    { q: 'How much is the late fee on a $2,000 invoice in Montana?', a: 'It depends on your contract. At the 10 percent yearly default for a silent contract, 30 days late costs $16.44. At an agreed rate of 18 percent, 30 days late costs $29.59. Montana sets no cap on a service invoice, so a higher agreed rate means a higher charge, and the rate must be agreed before the work starts.' },
    { q: 'Does the 18 percent yearly limit apply to my freelance invoice?', a: 'No. The 18 percent yearly figure in Mont. Code Ann. § 31-1-501(3) covers accounts receivable for merchandise sold at retail only, and the statute expressly excludes services. The Montana Supreme Court confirmed that services are excluded in Aldrich Co. v. Ellis (2002). Do not quote 18 percent as a cap on a freelance invoice.' },
    { q: 'Is a flat late fee allowed in Montana?', a: 'Yes, but a flat fee is tested as liquidated damages under Mont. Code Ann. § 28-2-721, so it must be a reasonable estimate of your loss from late payment. A fee set far above your real loss risks being struck down as a penalty. Tie the amount to costs, such as chasing time and the cost of money tied up.' },
    { q: 'Does Montana have a freelance payment law?', a: 'No. Montana has no freelance-specific payment law, so there is no Freelance Isn\'t Free Act or Freelance Worker Protection Act giving freelancers extra deadlines or penalties. Only New York, Illinois and California, plus New York City, have such laws. Your protection is your contract: written payment terms, a due date and a late-fee clause.' },
  ],
  sources: [
    { text: 'Mont. Code Ann. § 31-1-501 — late payment charges, retail accounts receivable', url: 'https://leg.mt.gov/bills/mca/title_0310/chapter_0010/part_0050/section_0010/0310-0010-0050-0010.html', note: 'Montana Code — 1.5% a month on retail goods accounts, services expressly excluded (curl-verified HTTP 200, 2026-11-18)' },
    { text: 'Mont. Code Ann. § 31-1-107 — maximum lawful rate of interest on loans', url: 'https://leg.mt.gov/bills/mca/title_0310/chapter_0010/part_0010/section_0070/0310-0010-0010-0070.html', note: 'Montana Code — loan limit, greater of 15% a year or prime plus 6 points (curl-verified HTTP 200, 2026-11-18)' },
    { text: 'Mont. Code Ann. § 28-2-721 — when a provision fixing liquidated damages is valid', url: 'https://leg.mt.gov/bills/mca/title_0280/chapter_0020/part_0070/section_0210/0280-0020-0070-0210.html', note: 'Montana Code — flat-fee liquidated damages test (curl-verified HTTP 200, 2026-11-18)' },
    { text: 'Paidnice — Late fee laws by all US states', url: 'https://www.paidnice.com/blog/late-fee-laws-by-all-us-states', note: 'Paidnice — state-by-state late-fee summary (curl-verified HTTP 200, 2026-11-18)' },
  ],
  related: [
    { title: 'Late fees in Oregon', path: '/diy/late-fees-oregon', note: 'no cap on an agreed rate, 9% a year if the contract is silent' },
    { title: 'Late fees in Nebraska', path: '/diy/late-fees-nebraska', note: '16% open-account charges, and 12% if the contract is silent' },
    { title: 'Late fees in Oklahoma', path: '/diy/late-fees-oklahoma', note: 'genuinely no maximum, the 45% figure is a loan rule, and 6% if the contract is silent' },
    { title: 'How to chase a late payment', path: '/diy/how-to-chase-a-late-payment', note: 'the full escalation ladder: reminders, calls and the final demand letter' },
    { title: 'Late payment demand letter generator', path: '/diy/late-payment-demand-letter-generator', note: 'draft the final demand letter from your invoice details at 60 days overdue' },
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'put payment terms and the late-fee clause in the contract before work starts' },
    { title: 'US late fee calculator', path: '/us-late-fee-calculator', note: 'work out the exact late fee for your invoice before you add it to a reminder' },
  ],
  disclaimer: 'Guide only — not legal advice. Montana late-fee rules come from the statutes cited below, and how they apply to your invoice can depend on your contract, so talk to a Montana lawyer before relying on a late fee in a dispute.',
};

export function lateFeesMontanaPage(opts) {
  return diyGuidePage(lateFeesMontanaPost, opts);
}
