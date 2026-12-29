import 'server-only';
import {transferAccount} from './learning-transfer';
import {getIntegrationConfig,type PaymentOptions} from './integration-settings';
export async function checkoutOptions(){
 const {payments:p,moota}=await getIntegrationConfig();
 const mode=checkoutDoitMode(p);
 const enabled=!!(p.mootaEnabled&&moota.apiToken&&moota.bankAccountId&&moota.webhookSecret);
 return {manual:!enabled&&!mode&&Boolean(await transferAccount()),doit:mode,moota:enabled,primary:mode&&(!enabled||p.primary==='doit')?'doit' as const:'moota' as const};
}
import { createHmac, timingSafeEqual } from 'node:crypto';

export function doitMode(options?:PaymentOptions):'live'|'sandbox'|null {
  const mode = options?.mode ?? process.env.DOIT_MODE;
  const key = options?.apiKey ?? process.env.DOIT_API_KEY ?? '';
  if (!(options?.signingSecret??process.env.DOIT_SIGNING_SECRET)?.trim()) return null;
  if (mode === 'sandbox' && /^pb_test_\S+$/.test(key)) return mode;
  if (mode === 'live' && /^pb_live_\S+$/.test(key)) return mode;
  return null;
}

export function verifyDoit(raw: string, header: string, options?:PaymentOptions) {
  const secret = options?.signingSecret ?? process.env.DOIT_SIGNING_SECRET;
  const parts = /^t=(\d+),\s*v1=([a-fA-F0-9]{64})$/.exec(header);
  if (!parts || !secret?.trim()) return false;
  const digest = createHmac('sha256', secret).update(parts[1]+'.'+raw).digest();
  return timingSafeEqual(digest, Buffer.from(parts[2], 'hex'));
}

export async function requestDoit(reference: string, amount: number, options?:PaymentOptions) {
  if (!doitMode(options) || !Number.isSafeInteger(amount) || amount <= 0) throw Error('Konfigurasi atau nominal tidak valid.');
  const response = await fetch('https://pay.doit.id/v1/payments', {
    method:'POST', redirect:'error', cache:'no-store', signal:AbortSignal.timeout(12000),
    headers:{Authorization:'Bearer '+(options?.apiKey??process.env.DOIT_API_KEY),'Content-Type':'application/json','Idempotency-Key':reference},
    body:JSON.stringify({reference,amount,rail:'any',expires_in:86400})
  });
  if (!response.ok) throw Error('Tagihan Doit belum tersedia.');
  const p = await response.json();
  if (p?.reference !== reference || p.amount !== amount || typeof p.id !== 'string' || !/^pay_[\w-]+$/.test(p.id)
    || typeof p.hosted_url !== 'string' || !/^https:\/\/pay\.doit\.id\/p\/[\w-]+$/.test(p.hosted_url)
    || !(Date.parse(p.expires_at)>Date.now()) || p.status!=='pending') throw Error('Respons tagihan tidak valid.');
  return {id:p.id,url:p.hosted_url,expires:p.expires_at,status:'pending'};
}

export function checkoutDoitMode(options?:PaymentOptions) {
  if(options?.doitEnabled===false|| (process.env.NODE_ENV==='production'&&doitMode(options)==='sandbox'))return null;
  return process.env.DOIT_PAUSE === 'true' ? null : doitMode(options);
}
