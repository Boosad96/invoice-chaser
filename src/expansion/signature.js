import {tool} from './model.js';

function signatureApp(){
  const by=id=>document.getElementById(id);
  const canvas=by('ink'),ctx=canvas.getContext('2d'),field=by('signed-name'),save=by('save-ink');
  const message=by('ink-status');
  let active=null;
  function clear(){
    active=null;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    save.disabled=true;
    message.textContent='Draw below or enter a name.';
  }
  function style(){
    ctx.strokeStyle=ctx.fillStyle=by('ink-color').value;
    ctx.lineWidth=6;
    ctx.lineCap=ctx.lineJoin='round';
  }
  function ready(){
    save.disabled=false;
    message.textContent='Ready to download. The white background will be transparent.';
  }
  function type(){
    clear();
    const text=field.value.trim();
    if(!text)return;
    style();
    ctx.font='italic 112px Georgia, serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(text,450,150,810);
    ready();
  }
  function point(e){
    const box=canvas.getBoundingClientRect();
    return [(e.clientX-box.left)*canvas.width/box.width,(e.clientY-box.top)*canvas.height/box.height];
  }
  canvas.onpointerdown=e=>{
    if(active!==null || e.button!==0)return;
    if(field.value){field.value='';clear();}
    style();
    active=e.pointerId;
    canvas.setPointerCapture(active);
    const [x,y]=point(e);
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+0.1,y);ctx.stroke();ready();
  };
  canvas.onpointermove=e=>{
    if(active!==e.pointerId)return;
    ctx.lineTo(...point(e));ctx.stroke();
  };
  canvas.onlostpointercapture=()=>{active=null;};
  field.oninput=type;
  by('ink-color').onchange=()=>{if(field.value)type();};
  by('clear-ink').onclick=()=>{field.value='';clear();field.focus();};
  save.onclick=()=>{
    const a=document.createElement('a');
    a.download='signature.png';a.href=canvas.toDataURL('image/png');a.click();
  };
}
function panel(){
  return `<div class="card workbench">
    <label>Type a name<input id="signed-name" maxlength="60" autocomplete="off" placeholder="Your name"></label>
    <label>Ink for new strokes<select id="ink-color"><option value="#102e2d">Black green</option><option value="#162da6">Blue</option><option value="#000000">Black</option></select></label>
    <p id="ink-status" role="status">Draw below or enter a name.</p>
    <canvas id="ink" width="900" height="300" aria-label="Signature preview and drawing area" style="width:100%;height:auto;background:white;outline:1px dashed #78958f;border-radius:10px;touch-action:none"></canvas>
    <p class="fine">Typing replaces the drawing. Drawing over a typed name starts a new signature. Only use your own signature.</p>
    <div class="inline"><button id="save-ink" disabled class="btn">Download PNG</button><button id="clear-ink" class="link">Clear signature</button></div>
    </div><script>(${signatureApp.toString()})()</script>`;
}
export const signature={...tool(22,'electronic-signature-maker','Electronic signature maker','Draw or type your own signature and download a transparent PNG without uploading it.',
 {},null,
 'Choose an ink colour.|Type your name or draw in the box with a finger, pen or mouse.|Download the PNG and insert it into your document.',
 'The drawing surface maps each stroke to a 900 × 300 pixel canvas. Typed text is centred and fitted to the canvas. The PNG retains transparency.',
 'A signature 900 pixels wide placed at 3 inches wide on a page has 300 pixels per inch. Keep the aspect ratio to avoid stretching.',
 'Does the image authenticate a contract?~No. A PNG carries no identity verification, timestamp or audit trail.|Where does my signature go?~The canvas stays in this tab. Clear it after downloading and keep the image secure.'),
 custom:panel,document:true};
