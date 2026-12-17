// Critical styles are inline so content can be read without script or a second request.
export const baseCSS = `
:root{--ink:#102e2d;--muted:#4d6362;--brand:#007967;--deep:#005f52;--mint:#e1f6ef;--wash:#f1faf7;--line:#d9e5e1;--paper:#fff;--small:.875rem;--lead:1.16rem;--title:clamp(2rem,4vw,3.2rem);--section:clamp(1.5rem,2.4vw,2rem);--radius:16px;--gutter:clamp(18px,5vw,72px);--space:clamp(32px,5vw,64px);--shadow:0 6px 20px #1039310b}
*{box-sizing:border-box}html{scroll-padding-top:1rem}body{margin:0;font:1rem/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;color:var(--ink);background:var(--paper);overflow-wrap:anywhere}
a{color:var(--deep);text-underline-offset:3px}a:hover{color:var(--brand)}
h1,h2,h3,p{margin:0 0 1rem}h1,h2,h3{font-weight:700;line-height:1.14;letter-spacing:-.038em;text-wrap:balance}
h1{font-size:var(--title)}h2{font-size:var(--section);margin-top:2.3rem}h3{font-size:1.2rem;letter-spacing:-.02em}p,li{color:var(--muted)}
svg{flex-shrink:0;vertical-align:middle}button,input,select,textarea{font:inherit;color:inherit;min-width:0}button,summary{cursor:pointer}button{background:none;border:0;padding:0}
a,button,input,textarea,select,summary{touch-action:manipulation}
:focus-visible{outline:3px solid var(--brand);outline-offset:4px}
[hidden]{display:none!important}.sr,.skip:not(:focus){position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}.skip:focus{display:block;padding:12px}
.wrap{width:min(1160px,100% - 2 * var(--gutter));margin:auto}
.btn,.link,.brand,.sign,.navrow,.links,.between,.inline{display:flex;align-items:center;gap:10px}
.btn,.link,.brand,.sign{display:inline-flex;font-weight:650;text-decoration:none;line-height:1.25}
.btn,.sign{justify-content:center;min-height:44px;border-radius:10px;padding:12px 20px;font-size:.96rem;border:1px solid transparent}
.btn{background:var(--brand);color:white}.btn:hover{color:white;background:var(--deep)}
.btn.ghost,.sign{color:var(--ink);border-color:#cbdad6;background:white}.btn.ghost:hover,.sign:hover{background:var(--wash);border-color:var(--brand)}
.link{color:var(--deep);min-height:44px}.link:hover{text-decoration:underline}
.brand{color:var(--ink);font-size:1.52rem;font-weight:750;letter-spacing:-.055em;gap:7px}
.brand svg{width:34px;height:34px}.between,.navrow{justify-content:space-between}.inline{flex-wrap:wrap}
header{border-bottom:1px solid var(--line);position:relative;z-index:5;background:white}.navrow{min-height:78px}.links{gap:clamp(20px,3vw,42px)}
.links a,.links summary,.mobile summary{font-size:.97rem;font-weight:550;color:var(--ink);text-decoration:none;display:flex;align-items:center;gap:6px;min-height:44px}
.links a:hover,.links summary:hover,.links [aria-current]{color:var(--brand)}
summary{list-style:none}summary::-webkit-details-marker{display:none}.mobile{display:none}
details{position:relative}.pop{position:absolute;top:100%;left:-20px;min-width:266px;padding:12px;border:1px solid var(--line);background:white;border-radius:var(--radius);box-shadow:0 12px 30px #112c2920}
.pop a{display:flex;align-items:center;min-height:44px;padding:8px 12px;text-decoration:none;border-radius:8px}.pop a:hover{background:var(--wash)}
footer{background:#f6faf9;border-top:1px solid var(--line);font-size:.94rem;margin-top:var(--space)}
.foot{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:32px;padding-block:44px}
.foot nav a{display:block;width:fit-content;padding:5px 0;color:var(--muted);text-decoration:none}.foot a:hover{text-decoration:underline}
.foot strong{display:block;margin-bottom:10px}.foot p{max-width:29ch;margin-top:12px}
.crumb{font-size:var(--small);color:var(--muted);margin-bottom:24px}.crumb span{margin:0 9px;color:var(--muted)}
.content{max-width:880px;margin:auto;padding:clamp(26px,4vw,52px) var(--gutter) 0;box-sizing:content-box}
.content h1{max-width:30ch}.content .hero{margin-bottom:1.5rem}.content .card h2:first-child,.content .card h3:first-child{margin-top:0}
.eyebrow{color:var(--deep);font-size:.78rem;letter-spacing:.1em;font-weight:700;text-transform:uppercase;margin:0 0 12px}.lead{font-size:var(--lead);max-width:62ch}
.card,.note,.panel{background:white;border:1px solid var(--line);border-radius:var(--radius);padding:clamp(18px,3vw,32px);margin:20px 0;box-shadow:var(--shadow)}
.card>:last-child,.panel>:last-child{margin-bottom:0}.note{background:var(--wash);padding:16px 20px;box-shadow:none;color:var(--ink)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:16px}
label{display:block;font-weight:600;margin:14px 0 6px;min-width:0}input,textarea,select{border:1px solid #849e99;border-radius:9px;background:white;padding:11px 13px;width:100%;max-width:100%;min-height:44px;font-size:1rem}
textarea{resize:vertical}input[type=checkbox]{width:20px;min-height:20px;accent-color:var(--brand)}.content select:has(+ input){width:auto;flex:0 0 auto;max-width:48%}
.content form p:has(button){margin-top:18px}
@media(max-width:640px){
 .content span[style*="display:flex"]:has(>label){flex-wrap:wrap}
 .c-row,.e-row{display:grid!important;grid-template-columns:1fr 1fr;border-bottom:1px solid var(--line);padding-bottom:12px}
 .c-row input:first-child,.e-row select{grid-column:1/-1}
 .c-row button{grid-column:2;justify-self:end}
}
input::placeholder,textarea::placeholder{color:#617371}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{padding:12px;text-align:left;border-bottom:1px solid var(--line);font-size:.94rem}th{background:var(--wash)}
code{background:var(--wash);padding:.15em .3em;border-radius:4px}pre{background:var(--ink);color:white;padding:16px;border-radius:10px;overflow:auto}
.content table{display:block;overflow-x:auto;max-width:100%;overscroll-behavior-inline:contain}.content table:has(input) td{min-width:112px}
.content .card,.content .card>*{min-width:0;max-width:100%}.content label>input,.content label>select{max-width:100%}
.account{max-width:450px}.account form{margin-block:24px}.account .btn{width:100%}
@media(max-width:820px){
 .navrow{min-height:66px}.links{display:none}.mobile{display:block}.mobile .pop{right:0;left:auto;max-height:75vh;overflow:auto;min-width:min(270px,86vw)}.mobile summary{width:44px;justify-content:center}
 .brand{font-size:1.32rem}.brand svg{width:30px}.sign{margin-left:auto;padding:8px 13px;font-size:var(--small)}
 .foot{grid-template-columns:1fr 1fr;gap:24px}.content .card{padding:16px}
}
@media(max-width:520px){.sign svg{display:none}.foot{column-gap:12px}.foot .brand{font-size:1.15rem}.foot .brand svg{width:25px}.content label{flex-basis:100%!important}.content input,.content select{min-width:0!important}.content .btn{white-space:normal}}
@media print{header,footer,.skip,.crumb,.no-print{display:none!important}.content{padding:0}.content table{display:table}.card{box-shadow:none}}
`;

export const directoryCSS = `
.banner{background:#eef9f5;border-bottom:1px solid #d8ebe5}
.heroRow{display:grid;grid-template-columns:1.45fr 1fr;align-items:center;gap:30px;padding-block:clamp(36px,4.5vw,62px)}
.heroRow h1{font-size:clamp(2.45rem,4.22vw,3.55rem);font-weight:750;line-height:1.075;letter-spacing:-.052em;margin:0 0 18px;text-wrap:initial}
.heroRow h1 span{color:var(--brand)}.promise{font-size:clamp(1.1rem,1.6vw,1.35rem);letter-spacing:-.015em;margin:0 0 28px;color:#405c58}
.art{display:block;width:100%;max-height:336px;overflow:visible;justify-self:end}
.searchBox{background:white;display:flex;align-items:center;gap:13px;padding:7px 8px 7px 19px;border:1px solid #bfd6cf;border-radius:14px;box-shadow:0 5px 12px #1d564a0c,0 2px 4px #1d564a08;max-width:600px}
.searchBox>svg{color:#56736e}.searchBox:focus-within{outline:3px solid #148371;outline-offset:2px}
.searchBox input{padding:0;border:0;outline:0;background:transparent;flex:1;font-size:1.05rem}
.searchBox .btn{min-height:46px;padding-inline:24px}.searchBox kbd{font:14px monospace;padding:3px 8px;background:#f6faf8;border:1px solid var(--line);color:var(--muted);border-radius:6px}
.suggestions{font-size:.9rem;display:flex;gap:8px 16px;flex-wrap:wrap;margin:15px 0 0;align-items:center}.suggestions a{font-weight:550}
.directory{padding-block:clamp(30px,3.2vw,46px) 16px}.directory h2,.panel h2,.sectionHead h2{margin:0}
.sectionHead{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:22px}
.sectionHead .link{font-size:.96rem}
.categoryGrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.category,.toolLink{border-radius:var(--radius);padding:22px 23px;background:white;border:1px solid var(--line);text-decoration:none;color:var(--ink);box-shadow:0 2px 3px #153c3505}
.category:hover,.toolLink:hover{border-color:#6db2a1;box-shadow:var(--shadow);background:#fbfefc}
.tileIcon{background:var(--mint);color:var(--brand);display:inline-grid;place-items:center;border-radius:12px;width:46px;height:46px}
.category .between>svg,.toolLink>svg{color:#67817c}.category:hover .between>svg,.toolLink:hover>svg{color:var(--brand)}
.category strong{display:block;font-size:1.18rem;letter-spacing:-.025em;margin:17px 0 3px;line-height:1.24}
.category small,.toolLink small{font-size:.93rem;color:var(--muted)}
.results{display:grid;grid-template-columns:1fr 1fr;gap:12px}.toolLink{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:18px 20px}
.toolLink small{display:block;line-height:1.5;margin-top:4px}.toolLink b{letter-spacing:-.015em;font-size:1.08rem}
.hub{padding-block:40px}.hub h1{margin:18px 0 12px}.hub .lead{margin-bottom:0}.hub .tileIcon{background:#d2f2e7}
.product{margin-block:38px 24px;background:#103b37;color:white;border-radius:20px;display:grid;grid-template-columns:1.35fr 1fr;gap:40px;padding:clamp(24px,4vw,52px);align-items:center}
.product h2{margin:0 0 12px}.product p{color:#d9eae7;max-width:52ch}.product .eyebrow{color:#9ae5cf}.product a{color:white}.product .btn{background:#b3efdd;color:#123c37}
.sequence{border-radius:14px;padding:12px 24px;background:#ffffff0c;margin:0}.sequence li{display:flex;align-items:center;gap:20px;padding-block:13px;color:white}.sequence li+li{border-top:1px solid #ffffff26}.sequence strong{color:#a2ead4;min-width:56px}
.sponsor{border-radius:14px;border:1px dashed #93afa7;display:flex;align-items:center;justify-content:center;gap:14px;padding:20px;font-size:.96rem;color:var(--muted)}.sponsor strong{text-transform:uppercase;letter-spacing:.1em;font-size:.75rem;color:var(--deep)}
@media(max-width:1080px){.category{padding:19px}.categoryGrid{gap:14px}.category strong{font-size:1.05rem}.heroRow{grid-template-columns:1.6fr 1fr;gap:15px}.heroRow h1{font-size:4.35vw}}
@media(max-width:910px){.categoryGrid{grid-template-columns:repeat(2,minmax(0,1fr))}.category strong{font-size:1.12rem}.searchBox kbd{display:none}.suggestions{gap:6px 12px;font-size:.85rem}.heroRow{grid-template-columns:1.7fr 1fr}.heroRow h1{font-size:4.5vw}.searchBox .btn{padding-inline:15px}}
@media(max-width:700px){.heroRow,.product,.results{grid-template-columns:1fr}.heroRow{padding-block:32px}.heroRow h1{text-wrap:balance;font-size:clamp(1.8rem,8.6vw,2.9rem);max-width:22ch;margin-bottom:13px}.art{display:none}.promise{margin-bottom:19px}.categoryGrid{gap:12px}.sectionHead{margin-bottom:14px}.sectionHead h2{font-size:1.38rem}.sectionHead .link{font-size:.85rem;gap:4px}.category{padding:15px}.category strong{margin:12px 0 3px;font-size:1rem}.tileIcon{width:37px;height:37px;border-radius:10px}.tileIcon svg{width:22px}.category small{font-size:.84rem}.searchBox{gap:9px;padding:5px 5px 5px 12px}.searchBox input{font-size:1rem}.suggestions{margin-top:12px}.product{gap:22px}.sponsor{align-items:start;flex-direction:column;gap:4px}.directory{padding-top:22px}.hub{padding-block:26px}}
@media(max-width:475px){.suggestions a:last-child,.searchBox>svg{display:none}.sectionHead h2{font-size:1.22rem}.category .between>svg{width:18px}.category{padding:13px}.category strong{line-height:1.22}.sectionHead .link svg{display:none}.searchBox .btn{font-size:.9rem}}

@media(max-width:700px){
 .categoryGrid{gap:10px}
 .category{display:grid;grid-template-columns:32px 1fr;column-gap:10px;row-gap:3px;padding:11px 12px;align-content:center;min-height:78px}
 .category .between{grid-row:1/3;align-self:center}
 .category strong{margin:0;font-size:.95rem}
 .category .between>svg{display:none}
 .category .tileIcon{width:32px;height:34px;border-radius:9px}
 .category .tileIcon svg{width:20px}.category small{line-height:1.35}
 .category small{font-size:.8rem}
 .heroRow{padding-block:26px}
}
@media(max-width:370px){
 .category{grid-template-columns:23px 1fr;column-gap:7px;padding:10px 7px}
 .category .tileIcon{background:none;width:23px}
 .category strong{font-size:.875rem}
 .searchBox input::placeholder{font-size:.875rem}
 .suggestions{gap:9px}
}
`;
