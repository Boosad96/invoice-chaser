// Read-only EVM support. No client-supplied asset, amount, receipt or RPC URL.
import { secp256k1 } from '@noble/curves/secp256k1.js';
import { keccak_256 } from '@noble/hashes/sha3.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';

export const USDT_BEP20 = '0x55d398326f99059fF775485246999027B3197955';
export const PAY_TO = '0xB202F2AB1257de36c0A52f8d1c227CCba4a95Fd2';
export const TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
export const PLAN_PRICES = Object.freeze({starter:'19',pro:'49'});
export const bsc = Object.freeze({
  chain:56, token:USDT_BEP20.toLowerCase(), recipient:PAY_TO.toLowerCase(),
  symbol:'USDT', decimals:18, prices:PLAN_PRICES, name:'BNB Smart Chain (BEP-20)',
});
export const assetId = a => a.chain+'/'+a.token;
export const digest = bytes => '0x'+bytesToHex(keccak_256(bytes));
export const hex = s => hexToBytes(s.slice(2));
export function ensure(ok, message='Invalid payment evidence') {
  if (!ok) throw new Error(message);
}
export function address(value) {
  ensure(typeof value==='string' && /^0x[0-9a-f]{40}$/i.test(value) && BigInt(value)>0n);
  return value.toLowerCase();
}
export function parseUnits(value, decimals) {
  ensure(typeof value==='string' && value.length<=80 && /^(0|[1-9]\d*)(\.\d+)?$/.test(value));
  const [whole, fraction='']=value.split('.');
  ensure(Number.isInteger(decimals) && decimals>=0 && decimals<=77 && fraction.length<=decimals);
  const units=BigInt(whole+fraction.padEnd(decimals,'0'));
  ensure(units < 1n<<256n);
  return units;
}
export function formatUnits(units, decimals) {
  ensure(typeof units==='bigint' && units>=0n && units<1n<<256n);
  ensure(Number.isInteger(decimals) && decimals>=0 && decimals<=77);
  const scale=10n**BigInt(decimals);
  const fraction=String(units%scale).padStart(decimals,'0').replace(/0+$/,'');
  return String(units/scale)+(fraction?'.'+fraction:'');
}
export function planUnits(plan,a=bsc) {
  ensure(Object.hasOwn(a.prices,plan));
  return parseUnits(a.prices[plan],a.decimals);
}
export const formatUsdt = units => formatUnits(units,bsc.decimals);

// EIP-191 personal_sign. The random reference is bound to a single session user in D1.
export function challenge(o) {
  return [
    'https://paychaserhq.com · Invoice Chaser wallet verification',
    'Prove wallet ownership only. No transfer, approval or permission to spend.',
    'Order '+o.id, 'Plan '+o.plan, 'Wallet '+o.wallet, 'Chain/token '+o.asset,
    'Recipient '+o.recipient, 'Amount '+o.amount+' ('+o.units+' base units)',
    'Nonce '+o.nonce, 'Expires '+new Date(o.expires*1000).toISOString(),
  ].join('\n');
}
export function signer(message, signature) {
  ensure(typeof signature==='string' && /^0x[0-9a-f]{130}$/i.test(signature));
  const bytes=hex(signature);
  const recovery=bytes[64]>=27?bytes[64]-27:bytes[64];
  ensure(recovery===0 || recovery===1);
  const encoder=new TextEncoder();
  const hash=keccak_256(encoder.encode('\x19Ethereum Signed Message:\n'+encoder.encode(message).length+message));
  const sig=secp256k1.Signature.fromBytes(bytes.slice(0,64));
  ensure(!sig.hasHighS());
  const point=sig.addRecoveryBit(recovery).recoverPublicKey(hash);
  return '0x'+bytesToHex(keccak_256(point.toBytes(false).slice(1)).slice(-20));
}
