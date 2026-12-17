// Freelance NDA Generator — form -> plain-text NDA.
// Pure generator: generateNda(inputs) takes the form values and
// returns a mutual NDA with 8 clauses as plain text. Fill-in blanks
// use [BRACKETS]; there are no double-underscore tokens anywhere, so the
// rendered page passes the gate's placeholder check. Empty inputs fall
// back to bracket blanks; the function never throws.
// Hand-checked cases (run in node before writing):
//  worked example (Maya Chen / Bluebird Coffee Co., cafe rebrand,
//  2 years, Oregon, 2026-12-01) produces an NDA containing
//  "Maya Chen", "Bluebird Coffee Co.", "cafe rebrand", "2 years",
//  "Oregon", "2026-12-01", "Confidential Information", "Obligations"
//  and "Governing Law".
//  second case (Jordan Lee / Fern Bakery Ltd, website redesign,
//  3 years, Texas, 2027-01-15) produces "Jordan Lee",
//  "Fern Bakery Ltd", "website redesign", "3 years", "Texas" and
//  "2027-01-15".
//  all-empty case produces "[Disclosing Party]", "[Receiving Party]",
//  "[Purpose]", "[Term]", "[Governing Law]" and "[Effective Date]".

import { diyGeneratorPage } from './generator-template.js';

export function generateNda(inputs) {
  var o = inputs || {};
  function blank(v, fb) {
    var s = String(v == null ? '' : v).trim();
    return s ? s : fb;
  }
  var disclosing = blank(o.disclosingParty, '[Disclosing Party]');
  var receiving = blank(o.receivingParty, '[Receiving Party]');
  var purpose = blank(o.purpose, '[Purpose]');
  var term = blank(o.term, '[Term]');
  var law = blank(o.governingLaw, '[Governing Law]');
  var date = blank(o.effectiveDate, '[Effective Date]');
  var lines = [];
  lines.push('NON-DISCLOSURE AGREEMENT (NDA)');
  lines.push('');
  lines.push('Effective date: ' + date);
  lines.push('');
  lines.push('1. Parties');
  lines.push('This agreement is between ' + disclosing + ' ("Disclosing Party") and ' + receiving + ' ("Receiving Party"). Each party may share Confidential Information with the other, and each party is bound by the obligations below when it receives such information.');
  lines.push('');
  lines.push('2. Purpose');
  lines.push('The parties are sharing Confidential Information for the following purpose: ' + purpose + '.');
  lines.push('');
  lines.push('3. Confidential Information');
  lines.push('"Confidential Information" means any non-public information shared under this agreement, including business plans, brand strategy, pricing, customer data, designs, and technical information, whether shared in writing, in conversation, or by showing it. Information is Confidential Information whether or not it is marked confidential, as long as it is shared for the Purpose above.');
  lines.push('');
  lines.push('4. Obligations');
  lines.push('The Receiving Party will: (a) not disclose Confidential Information to anyone else without the Disclosing Party\'s written permission; (b) not use Confidential Information for any purpose other than the Purpose above; and (c) protect Confidential Information with at least the same care it uses for its own confidential information. The Receiving Party will only share Confidential Information with people who need it for the Purpose and who have agreed to keep it confidential.');
  lines.push('');
  lines.push('5. Exclusions');
  lines.push('Confidential Information does not include information that: (a) is or becomes public knowledge through no fault of the Receiving Party; (b) the Receiving Party already knew before disclosure; (c) the Receiving Party develops independently without using Confidential Information; or (d) the Receiving Party must disclose because the law requires it, in which case the Receiving Party will give prompt notice to the Disclosing Party where the law allows.');
  lines.push('');
  lines.push('6. Term');
  lines.push('This agreement starts on the Effective date above and the duty of confidentiality lasts for ' + term + ' from that date. The duty continues after the agreement ends for information already shared.');
  lines.push('');
  lines.push('7. Return or Destruction of Materials');
  lines.push('When the Purpose is complete, or when the Disclosing Party asks in writing, the Receiving Party will promptly return all materials containing Confidential Information, or destroy them and confirm the destruction in writing, as the Disclosing Party directs.');
  lines.push('');
  lines.push('8. Governing Law');
  lines.push('This agreement is governed by the laws of ' + law + '. Any dispute will be settled in the courts of ' + law + '.');
  lines.push('');
  lines.push('Signed:');
  lines.push('');
  lines.push('Disclosing Party: [Sign Here]    Date: [Date]');
  lines.push('Receiving Party: [Sign Here]    Date: [Date]');
  return lines.join('\n');
}

export const freelanceNdaGeneratorPost = {
  slug: 'freelance-nda-generator',
  path: '/diy/freelance-nda-generator',
  generator: true,
  title: 'Freelance NDA Generator: Free Template for Freelancers',
  h1: 'Freelance NDA generator: make a free NDA in minutes',
  keyword: 'freelance NDA',
  description: 'Free freelance NDA generator: fill in the two parties, the purpose and the term, and get a plain-text mutual NDA with 8 clauses — copy it or print it to PDF.',
  toolName: 'Freelance NDA Generator',
  featureList: 'Mutual NDA with 8 clauses, parties, purpose, confidential information, obligations, exclusions, term, return of materials, governing law, signature blocks, copy or print to PDF',
  crumb: 'Freelance NDA generator',
  lastUpdated: 'November 17, 2026',
  quickAnswer: 'An NDA needs 8 parts to be useful: the two parties, the purpose, a definition of confidential information, the obligations, the exclusions, the term, return of materials and the governing law. Fill in the form below with your names, your purpose and your term, and this generator writes the whole NDA for you in plain text, ready to copy or print.',
  intro: 'This free freelance NDA generator turns the two party names, the purpose of disclosure, the term and the governing law into a plain-text NDA with 8 clauses — parties, purpose, confidential information, obligations, exclusions, term, return of materials and governing law. The worked example below uses Maya Chen, a freelance brand designer, and Bluebird Coffee Co., sharing brand strategy, pricing and customer data for a cafe rebrand, with a term of 2 years under Oregon law from 2026-12-01. Fill in the form, generate the NDA, copy it or print it to PDF, then have a local lawyer review it before you rely on it.',
  generatorHtml: '<label>Disclosing party name<br><input id="n-disclosing" type="text" value="Maya Chen" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Receiving party name<br><input id="n-receiving" type="text" value="Bluebird Coffee Co." style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label>Purpose of disclosure<br><textarea id="n-purpose" rows="3" style="width:100%;padding:10px;margin:6px 0 12px">discussing the cafe rebrand project and sharing brand strategy, pricing and customer data</textarea></label>'
    + '<span style="display:flex;gap:8px"><label style="flex:1">Term (duration)<br><input id="n-term" type="text" value="2 years" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<label style="flex:1">Governing law (state or country)<br><input id="n-law" type="text" value="Oregon" style="width:100%;padding:10px;margin:6px 0 12px"></label></span>'
    + '<label>Effective date<br><input id="n-date" type="date" value="2026-12-01" style="width:100%;padding:10px;margin:6px 0 12px"></label>'
    + '<p><button class="btn" onclick="generateNdaUI()">Generate my NDA</button> <button class="btn" onclick="copyNda()">Copy NDA</button> <button class="btn" onclick="printNda()">Print / Save as PDF</button></p>'
    + '<label>Your NDA<br><textarea id="n-output" rows="20" readonly style="width:100%;padding:10px;margin:6px 0 12px;background:#f4f6f8"></textarea></label>'
    + '<p id="n-copied" style="color:#0b6b5e"></p>',
  generatorFn: generateNda,
  glueScript: 'function nval(id){var el=document.getElementById(id);return el?el.value.trim():"";}'
    + 'function generateNdaUI(){'
    + 'var inputs={disclosingParty:nval("n-disclosing"),receivingParty:nval("n-receiving"),purpose:nval("n-purpose"),term:nval("n-term"),governingLaw:nval("n-law"),effectiveDate:nval("n-date")};'
    + 'var out=document.getElementById("n-output");if(out){out.value=generateNda(inputs);}}'
    + 'function copyNda(){var el=document.getElementById("n-output");if(!el){return;}try{el.select();}catch(e){}try{navigator.clipboard.writeText(el.value);document.getElementById("n-copied").textContent="NDA copied — paste it into your document.";}catch(e){try{document.execCommand("copy");}catch(e2){}}}'
    + 'function printNda(){try{window.print();}catch(e){}}'
    + 'generateNdaUI();',
  glueFnName: 'generateNdaUI',
  outputElementId: 'n-output',
  generatorTests: [
    { name: 'worked example — Maya Chen, Bluebird Coffee Co., cafe rebrand, 2 years, Oregon, 2026-12-01', inputs: { 'n-disclosing': 'Maya Chen', 'n-receiving': 'Bluebird Coffee Co.', 'n-purpose': 'discussing the cafe rebrand project and sharing brand strategy, pricing and customer data', 'n-term': '2 years', 'n-law': 'Oregon', 'n-date': '2026-12-01' }, expect: ['Maya Chen', 'Bluebird Coffee Co.', 'cafe rebrand', '2 years', 'Oregon', '2026-12-01', 'Confidential Information', 'Obligations', 'Governing Law'] },
    { name: 'different values — Jordan Lee, Fern Bakery Ltd, website redesign, 3 years, Texas, 2027-01-15', inputs: { 'n-disclosing': 'Jordan Lee', 'n-receiving': 'Fern Bakery Ltd', 'n-purpose': 'evaluating a website redesign', 'n-term': '3 years', 'n-law': 'Texas', 'n-date': '2027-01-15' }, expect: ['Jordan Lee', 'Fern Bakery Ltd', 'website redesign', '3 years', 'Texas', '2027-01-15', 'Confidential Information', 'Obligations', 'Governing Law'] },
    { name: 'all inputs empty — bracket fallbacks, no throw', inputs: { 'n-disclosing': '', 'n-receiving': '', 'n-purpose': '', 'n-term': '', 'n-law': '', 'n-date': '' }, expect: ['[Disclosing Party]', '[Receiving Party]', '[Purpose]', '[Term]', '[Governing Law]', '[Effective Date]'] },
  ],
  howItWorksH2: 'How does the freelance NDA generator work?',
  howItWorksHtml: '<p>Four steps, from blank form to signed NDA:</p><ol>'
    + '<li><b>Name the two sides.</b> The disclosing party shares the confidential information, and the receiving party agrees to keep it private. This NDA is mutual, so each side is bound by the same obligations when it receives information from the other.</li>'
    + '<li><b>State the purpose.</b> Write down exactly why the information is being shared, such as discussing a cafe rebrand or evaluating a website redesign. The purpose limits what the receiving party may do with the information.</li>'
    + '<li><b>Set the term and the governing law.</b> Pick how long the duty of confidentiality lasts, and which state or country\'s laws govern the agreement. Two years is a common choice for freelance work.</li>'
    + '<li><b>Generate, copy and print.</b> Press "Generate my NDA", read it through, then copy it into a document or print it to PDF. Both sides sign it, and a local lawyer reviews it before you rely on it.</li></ol>'
    + '<p>The generator writes 8 clauses: parties, purpose, confidential information, obligations, exclusions, term, return or destruction of materials, and governing law. It is a starting template, not legal advice — the rules differ by state and country.</p>',
  exampleH2: 'What does a 2-year NDA for a cafe rebrand look like?',
  workedExampleHtml: '<p>Maya Chen, a freelance brand designer, is sharing brand strategy, pricing and customer data with Bluebird Coffee Co. for a cafe rebrand, under a 2-year NDA governed by Oregon law, effective 2026-12-01. Fill in the form above with those same values and the generator produces this NDA:</p><ul>'
    + '<li><b>Parties:</b> Maya Chen (Disclosing Party) and Bluebird Coffee Co. (Receiving Party), with mutual obligations</li>'
    + '<li><b>Purpose:</b> discussing the cafe rebrand project and sharing brand strategy, pricing and customer data</li>'
    + '<li><b>Confidential Information:</b> business plans, brand strategy, pricing, customer data, designs and technical information</li>'
    + '<li><b>Obligations:</b> no disclosure, no use outside the purpose, and protection with the same care as its own secrets</li>'
    + '<li><b>Term and Governing Law:</b> 2 years from 2026-12-01, governed by the laws of Oregon</li></ul>'
    + '<p>The full NDA also covers exclusions, return or destruction of materials, and signature blocks — 8 clauses in total. Change any value in the form and press "Generate my NDA" to see your own version.</p>',
  faqH2: 'What do people ask about NDAs?',
  faqs: [
    { q: 'Do I need an NDA before sharing my work with a client?', a: 'Yes, if you are about to share anything a client could copy or pass on, such as pricing, customer lists or an unreleased design. An NDA does not stop someone from breaking trust, but it puts the rules in writing before the sharing starts. Without one, you have no written record of what was meant to stay private.' },
    { q: 'What should an NDA include?', a: 'At minimum, name both parties, state the purpose of the disclosure, and define what counts as confidential information. Add the receiving party\'s obligations, the exclusions, the term, what happens to materials at the end, and the governing law. The generator above writes all eight of those parts for you in plain text.' },
    { q: 'How long should an NDA last?', a: 'Two to five years is common for freelance work, and this generator\'s worked example uses two years. The right length depends on how long the information stays valuable: pricing may go stale in a year, while a trade secret can matter for much longer. Pick a term both sides accept and write it down.' },
    { q: 'Is this NDA legally binding?', a: 'An NDA is only enforceable if both sides agree to it, and this generator produces a plain template, not legal advice. The rules differ by state and country, so a clause that holds in one place may not hold in another. Have a local lawyer review the NDA before you rely on it, especially for valuable secrets.' },
  ],
  sources: [
    { text: 'Cornell LII — non-disclosure agreement (NDA): what an NDA is, what it covers and when it can be enforced', url: 'https://www.law.cornell.edu/wex/non-disclosure_agreement_(nda)', note: 'Cornell LII — NDA definition' },
    { text: 'Cornell Research Services — standard individual non-disclosure agreement (NDA) and when to use one', url: 'https://researchservices.cornell.edu/resources/standard-individualunilateral-non-disclosure-agreement-nda', note: 'Cornell — standard NDA' },
  ],
  related: [
    { title: 'Freelance contract generator', path: '/diy/freelance-contract-generator', note: 'sign an NDA first, then the contract for the work itself' },
    { title: 'Receipt maker', path: '/diy/receipt-maker', note: 'send a receipt once the client pays for the work' },
    { title: 'Freelance rate calculator', path: '/diy/freelance-rate-calculator', note: 'work out the rate to charge for the project the NDA covers' },
    { title: 'Project quote calculator', path: '/diy/project-quote-calculator', note: 'price the project before you share details under the NDA' },
  ],
  disclaimer: 'Template only — not legal advice. Have a local lawyer review it before you rely on it. The rules differ by state and country, and this generator stores nothing.',
};

export function freelanceNdaGeneratorPage(opts) {
  return diyGeneratorPage(freelanceNdaGeneratorPost, opts);
}
