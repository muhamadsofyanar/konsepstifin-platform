import {getDatabaseClient} from './article-store';
import {getIntegrationConfig,type PaymentOptions} from './integration-settings';
import {doitMode,requestDoit,checkoutDoitMode} from './doit';
import {getLearningService} from './learning-store';

export async function createDoitPayment(orderId:number,user:string) {
  const sql=getDatabaseClient();
  const [o]=await sql`SELECT o.* FROM commerce_orders o JOIN learning_purchases p ON p.order_id=o.id
    WHERE o.id=${orderId} AND p.user_id=${user} AND o.state='issued' AND NOT o.is_simulation
    AND NOT EXISTS(SELECT 1 FROM commerce_ledger WHERE order_id=o.id)`;
  const {payments}=await getIntegrationConfig();
  const mode=checkoutDoitMode(payments);
  if (!mode || o?.doit?.mode!==mode || o.moota_invoice_id || o.doit.status==='expired' || o.doit.status==='paid')
    throw Error('Tagihan Doit tidak tersedia.');
  if (!o.doit.id) {
    // A stable order number makes concurrent requests and timeout retries identical.
    const invoice=await requestDoit(o.number,Number(o.total),payments);
    await sql`UPDATE commerce_orders SET doit=doit || ${sql.json(invoice)},updated_at=now()
      WHERE id=${orderId} AND doit->>'status'='new' AND state='issued' AND doit->>'mode'=${mode}`;
  }
  const [row]=await sql`SELECT doit FROM commerce_orders WHERE id=${orderId} AND state='issued'
    AND doit->>'status'='pending' AND (doit->>'expires')::timestamptz>now()
    AND NOT EXISTS(SELECT 1 FROM commerce_ledger WHERE order_id=${orderId})`;
  if (!row) throw Error('Periksa status pembayaran di Pembelian saya.');
  return {invoice:{paymentUrl:row.doit.url,expiresAt:row.doit.expires},order:{paymentStatus:'unpaid'}};
}

export async function processDoit(event:{id:string;type:string;data:{reference:string;id:string;amount:number;status:string}},settings?:PaymentOptions) {
  const options=settings??(await getIntegrationConfig()).payments;
  if(process.env.NODE_ENV==="production"&&options.mode==="sandbox")return 422;
  if (!['payment.paid','payment.expired'].includes(event?.type)) return 200;
  const p=event.data, paid=event.type==='payment.paid';
  if (!p || typeof event.id!=='string' || !event.id || typeof p.reference!=='string' || typeof p.id!=='string'
    || !Number.isSafeInteger(p.amount) || p.status!==(paid?'paid':'expired')) return 400;
  const sql=getDatabaseClient();
  const outcome=await sql.begin(async tx=>{
    const [o]=await tx`SELECT * FROM commerce_orders WHERE number=${p.reference} FOR UPDATE`;
    if (!o?.doit || o.is_simulation || o.doit.mode!==doitMode(options) || Number(o.total)!==p.amount) return {code:422};
    if (!o.doit.id) return {code:503};
    if (o.doit.id!==p.id) return {code:422};
    if (o.doit.status==='paid') return {code:200,orderId:paid?Number(o.id):undefined};
    if (!paid) {
      await tx`UPDATE commerce_orders SET doit=doit || '{"status":"expired"}'::jsonb WHERE id=${o.id}`;
      return {code:200};
    }
    const [prior]=await tx`SELECT id FROM commerce_ledger WHERE order_id=${o.id} LIMIT 1`;
    if (o.state!=='issued'||prior) return {code:409};
    await tx`INSERT INTO commerce_ledger(order_id,kind,amount,reason,reference,actor)
      VALUES(${o.id},'receipt',${p.amount},'Pembayaran Doit.id',${p.id},'doit:webhook')`;
    await tx`INSERT INTO commerce_audit(order_id,action,operation_key,payload,actor)
      VALUES(${o.id},'receipt',${'doit:'+event.id},${JSON.stringify({provider:'doit',payment:p.id,amount:p.amount,event:event.id})},'doit:webhook')`;
    await tx`UPDATE commerce_orders SET doit=doit || ${tx.json({status:'paid',event:event.id})},updated_at=now() WHERE id=${o.id}`;
    return {code:200,orderId:Number(o.id)};
  });
  if ('orderId' in outcome && outcome.orderId) {
    try {await getLearningService().reconcile(outcome.orderId);}
    catch {console.error('Doit: rekonsiliasi tertunda',outcome.orderId);return 503;}
  }
  return outcome.code;
}
