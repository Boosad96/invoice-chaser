// Only rendered after release. Wallet access is triggered by an explicit click.
function checkout(plan) {
  const $=id=>document.getElementById(id);
  const orderKey='checkout-'+plan;
  let timer,poll,ends;
  async function api(action,payload) {
    const res=await fetch('/api/payments/'+action,payload?{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)
    }:{cache:'no-store'});
    const result=await res.json();
    if(!res.ok) throw Error(result.error);
    return result;
  }
  function fail() {
    clearInterval(timer);
    clearTimeout(poll);
    $('clock').textContent='';
    $('instructions').hidden=true;
    $('checkout-status').textContent='Unable to verify payment status. Do not send funds. Reload or contact support.';
  }
  function show(o) {
    clearInterval(timer);
    clearTimeout(poll);
    $('start-order').hidden=true;
    $('instructions').hidden=true;
    $('reference').textContent='Order '+o.id;
    $('clock').textContent='';
    $('observed').textContent=(o.observed||[]).map(amount=>'Observed '+amount+' USDT').join(' · ');
    $('checkout-status').textContent=({
      challenge:'Wallet verification pending',waiting:'Waiting for payment',detected:'Payment detected. Do not pay again.',
      confirming:'Confirming payment. Do not pay again.',confirmed:'Confirmed. Plan activated.',
      review:'Manual review required. Contact support with your order reference.',expired:'Order expired. Do not pay.'
    })[o.status];
    if(['expired','confirmed','review'].includes(o.status)) {
      sessionStorage.removeItem(orderKey);
      return;
    }
    if(o.status==='challenge') {
      $('start-order').hidden=false;
      $('start-order').textContent='Resume verification';
      return;
    }
    if(o.recipient) {
      $('address').textContent=o.recipient;
      $('wallet').textContent=o.wallet;
      $('exact').textContent=o.amount;
      $('qr').src=o.qr;
      ends=Date.now()+1000*(o.expires-o.now);
      const countdown=()=>{
        const s=Math.max(0,Math.floor((ends-Date.now())/1000));
        $('clock').textContent=s?'Window remaining '+Math.floor(s/60)+'m '+s%60+'s':'Window closed. Do not send.';
        $('instructions').hidden=!s;
      };
      countdown();
      timer=setInterval(countdown,1000);
    } else if(o.status==='waiting' && o.now>=o.expires) {
      $('checkout-status').textContent='Window closed. Do not send. Checking finalized blocks for payment.';
    }
    poll=setTimeout(()=>refresh(o.id),15000);
  }
  async function refresh(id) {
    try {show(await api('status?id='+encodeURIComponent(id)));} catch {fail();}
  }
  $('start-order').onclick=async()=>{
    $('start-order').disabled=true;
    try {
      const wallet=window.ethereum;
      if(!wallet || BigInt(await wallet.request({method:'eth_chainId'}))!==56n) {
        $('checkout-status').textContent='Open in a wallet browser on BNB Smart Chain.';
        return;
      }
      const [account]=await wallet.request({method:'eth_requestAccounts'});
      const old=sessionStorage.getItem(orderKey);
      const o=old?await api('status?id='+encodeURIComponent(old)):await api('order',{plan,wallet:account});
      sessionStorage.setItem(orderKey,o.id);
      show(o);
      if(!o.message) return;
      const msg='0x'+Array.from(new TextEncoder().encode(o.message),x=>x.toString(16).padStart(2,'0')).join('');
      const signature=await wallet.request({method:'personal_sign',params:[msg,account]});
      show(await api('proof',{id:o.id,signature}));
    } catch {fail();} finally {$('start-order').disabled=false;}
  };
  for(const key of ['address','exact']) $('copy-'+key).onclick=async()=>{
    try {await navigator.clipboard.writeText($(key).textContent);$('copy-'+key).textContent='Copied';}
    catch {$('copy-'+key).textContent='Select and copy manually';}
  };
  const id=sessionStorage.getItem(orderKey);
  if(id) refresh(id);
}

export function walletPanel(plan) {
  return `<p>Sign in first. Verify a fresh self-custody wallet with a one-time message. This does not authorize spending. Exchange withdrawals and reused wallets require review.</p>
    <p>The 30-minute window starts when the order is created. Activation waits for the full window and chain finality. Send once from the verified wallet only.</p>
    <button class="btn" id="start-order">Verify my wallet</button>
    <p id="checkout-status" role="status"></p><p id="reference" style="overflow-wrap:anywhere"></p><p id="observed" style="overflow-wrap:anywhere"></p><b id="clock"></b>
    <div hidden id="instructions" style="overflow-wrap:anywhere">
      <p>From <code id="wallet"></code></p><strong><span id="exact"></span> USDT</strong>
      <button id="copy-exact">Copy amount</button><p>To <code id="address"></code></p>
      <button id="copy-address">Copy address</button>
      <img id="qr" style="display:block;max-width:100%;margin:16px auto" alt="BEP-20 USDT payment QR">
      <p>Verify the amount, network and recipient in your wallet. Stop if the QR opens a different asset or address.</p>
    </div><noscript>Enable JavaScript in your wallet browser to verify ownership.</noscript>
    <script>(${checkout.toString()})(${JSON.stringify(plan)})</script>`;
}
