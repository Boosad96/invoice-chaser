// Original line art. All paths use a 24 × 24 grid.
const paths = {
  invoice: 'M5 3h14v19l-3.5-2-3.5 2-3.5-2L5 22z M9 8h6M9 12h6M9 16h3',
  rates: 'M3 18l7-7 4 4 7-9m-7 0h7v7',
  quote: 'M13 3H5a2 2 0 0 0-2 2v15a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6M7 8h4M7 12h2m3 4 1-4 7-8 3 3-8 8zM18 6l3 3',
  cash: 'M3 7v11a2 2 0 0 0 2 2h15V7H5a2 2 0 0 1 0-4h12v4m4 4h-6a2.5 2.5 0 0 0 0 5h6zM16 13.5h.1',
  tax: 'M6 2.5h12a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2M8 7h8M8 12h.2m3.8 0h.2m3.8 0h.2M8 17h.2m3.8 0h.2M16 16v2',
  building:'M2 15v-5h5v5H2v5h10v-5H7m0-5V5h10v5H7m10 0h5v5H12v-5m10 5v5H12',
  finish:'M3 4h14v7H3zM17 7h4v7h-9v2m-2 0h4v6h-4z',
  outdoor:'M2 20h20M8 20v-5H3l4-6H5l4-7 4 7h-2l4 6h-5v5m6-13a3 3 0 1 1 3 5h-1',
  arrow:'M4 12h16m-6-6 6 6-6 6', up:'M6 18 18 6M6 6h12v12',
  search:'M17 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15.5 15.5 21 21',
  down:'m6 9 6 6 6-6', menu:'M3 6h18M3 12h18M3 18h18', close:'M6 6l12 12M6 18 18 6',
  check:'m4 13 5 5L20 6', clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  card:'M2 5h20v14H2zM2 10h20M6 15h4', lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
  cup:'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 9h1a3 3 0 0 1 0 6h-1M7 3v1m4-1v1m4-1v1M3 22h16',
};
export const icon = (name, size=22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;

export const mark = `<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><path fill="#007b69" d="M3 32V4a2 2 0 0 1 2-2h15a13 13 0 0 1 0 26h-2l-5-7h7a6 6 0 0 0 0-12h-9v23z"/><path fill="#007b69" d="m4 16 4-4 7 6 12-12 4 4-16 16z"/><path d="m7 16 8 7 12-12" fill="none" stroke="white" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// The calculator's raised keys are drawn in local coordinates before rotation.
function keypad() {
  return [...'789÷456×123−0.=+'].map((symbol, i) => {
    const x=17+i%4*41, y=89+Math.floor(i/4)*35;
    const op=i%4===3, equals=symbol==='=';
    return `<g transform="translate(${x} ${y})"><rect y="3" width="33" height="26" rx="6" fill="#103d3b"/>
      <rect width="33" height="25" rx="6" fill="${equals?'#40dfae':op?'#91e2ce':'#f9fffb'}"/>
      <text x="16.5" y="18" text-anchor="middle" fill="#103c38" stroke="none" font-weight="bold" font-size="17">${symbol}</text></g>`;
  }).join('');
}

export const artwork = `<svg viewBox="0 0 500 370" class="art" aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg">
<defs>
  <pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.15" fill="#79b5a8"/></pattern>
  <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(36)"><path stroke="#1a7769" stroke-width="1.4" d="M0 0v5"/></pattern>
  <path id="star" d="M0-15Q1-1 14 0Q1 1 0 15Q-1 1-14 0Q-1-1 0-15Z"/>
</defs>
<ellipse cx="249" cy="179" rx="231" ry="159" fill="url(#dots)" opacity=".55"/>
<g stroke="#103f3c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" font-family="Arial,sans-serif">
  <path d="M58 208Q8 291 83 296M369 67Q491 61 452 161" stroke="#3a8d7d" stroke-dasharray="4 8" stroke-width="1.7"/>
  <g transform="translate(95 63) rotate(-12)">
    <rect x="14" y="20" width="206" height="265" rx="10" fill="url(#hatch)" stroke="none"/>
    <rect x="5" y="7" width="206" height="264" rx="9" fill="#9cdeca"/>
    <rect width="206" height="264" rx="9" fill="white"/>
    <path d="M18 19h32v32H18z" fill="#b4efda" stroke="none"/>
    <path d="m26 35 6 6 11-13" stroke-width="4"/>
    <text x="61" y="43" font-size="23" font-weight="bold" letter-spacing="1" fill="#103f3c" stroke="none">INVOICE</text>
    <path d="M21 70h67m-67 13h42m73-13h45m-45 13h45" stroke="#84a59d" stroke-width="4"/>
    <path fill="#adead8" stroke="none" d="M18 102h170v21H18z"/>
    <path d="M24 112h52m72 0h31" stroke="#207967" stroke-width="4"/>
    <path d="M21 141h70m-70 19h87m-87 19h57m-57 19h88" stroke="#b3c9c3" stroke-width="5"/>
    <path d="M20 216h157M21 231h35" stroke="#103f3c"/>
    <path d="M126 231h54" stroke="#008570" stroke-width="7"/>
    <path d="M55 8v-17a9 9 0 0 0-18 0v26a5 5 0 0 0 10 0V-5" stroke-width="3"/>
  </g>
  <g transform="translate(269 81) rotate(12)">
    <rect x="12" y="16" width="190" height="236" rx="21" fill="url(#hatch)" stroke="none"/>
    <rect y="9" width="190" height="236" rx="20" fill="#103f3c"/>
    <rect width="190" height="236" rx="20" fill="#0a8c79"/>
    <rect x="16" y="16" width="158" height="56" rx="9" fill="#194d47"/>
    <rect x="17" y="20" width="156" height="52" rx="8" fill="#d6f7e5"/>
    <path d="M24 27h141" stroke="white"/>
    <text x="161" y="58" font-family="monospace" font-size="29" font-weight="bold" letter-spacing="-1" text-anchor="end" stroke="none" fill="#123a35">1,250.00</text>
    ${keypad()}
  </g>
  <g transform="translate(45 118) rotate(-26)">
    <path fill="url(#hatch)" stroke="none" d="M7 10h23v160l-12 35-11-35z"/>
    <rect y="-7" width="22" height="35" rx="7" fill="#fff"/>
    <path d="M0 13h22v147l-11 32-11-32z" fill="#94e7cd"/>
    <path d="M14 21h8v139l-8 8z" fill="#028472"/>
    <path d="M0 13h22v10H0z" fill="#fff"/>
    <path d="m0 160 7 4 7-4 8 0-11 32z" fill="#fff9de"/>
    <path d="M7 181h8l-4 11z" fill="#123e38"/>
  </g>
  <g transform="translate(377 80)">
    <circle cx="3" cy="5" r="36" fill="#103f3c"/>
    <circle r="36" fill="#7ce6bf"/>
    <circle r="29" stroke-width="1.6"/>
    <path d="m-14 0 9 10 20-22" stroke-width="5"/>
  </g>
  <use href="#star" x="49" y="68" fill="#58d6af"/><use href="#star" x="462" y="225" fill="#fff"/>
  <use href="#star" x="190" y="335" fill="#58d6af"/>
  <path d="m424 41 11-13m-3 23 19-3M51 244l-16 4m24 7-10 13" stroke-width="3"/>
</g></svg>`;
