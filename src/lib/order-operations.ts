import type { CommerceQuery } from './commerce-service';
import { purchaseAccess } from './purchase-access';

/** Status only; no recipient addresses, email content, tokens, or provider responses. */
export async function readOrderOperations(q:CommerceQuery, orderId:number) {
 if(!Number.isSafeInteger(orderId)||orderId<1)throw new Error('Invalid order ID');
 const core=await q.query(`SELECT p.id,p.user_id,p.product_id,p.snapshot,p.referral_alias,
   p.partner_user_id IS NOT NULL AS attributed,
   COALESCE((SELECT jsonb_agg(jsonb_build_object('product_id',g.product_id,'status',g.status,'expires_at',g.expires_at))
      FROM learning_grants g WHERE g.purchase_id=p.id AND g.user_id=p.user_id),'[]'::jsonb) AS order_grants,
   (SELECT j.attempts FROM learning_jobs j WHERE j.order_id=p.order_id) AS attempts,
   COALESCE((SELECT jsonb_agg(jsonb_build_object('state',e.state,'amount',e.amount) ORDER BY e.id)
      FROM affiliate_entries e WHERE e.purchase_id=p.id AND e.user_id=p.partner_user_id),'[]'::jsonb) AS commissions
   FROM learning_purchases p WHERE p.order_id=$1`,[orderId]).catch(()=>null);
 const [purchase]=core??[];
 const emails=await q.query(`SELECT event_type,status,attempts,updated_at FROM email_notification_outbox
   WHERE order_id=$1 ORDER BY id DESC LIMIT 20`,[orderId]).catch(()=>null);
 const lists=purchase?.user_id?await q.query(`SELECT r.event,r.list_id,r.label,
   (u.active AND c.stopped_at IS NULL AND c.email=u.email AND c.user_id IS NOT NULL) AS opted,
   j.status,j.updated
   FROM ks_mail_rules r JOIN platform_users u ON u.id=$1
   LEFT JOIN ks_mail_opt c ON c.user_id=u.id
   LEFT JOIN ks_mail_jobs j ON j.user_id=u.id AND j.list_id=r.list_id AND j.fingerprint=r.fingerprint
   WHERE r.event IN ('order','paid') ORDER BY r.event`,[purchase.user_id]).catch(()=>null):[];
 return {
   available:core!==null,linked:!!purchase,
   access:purchase?purchaseAccess(purchase):null,
   attempts:purchase?.attempts==null?null:Number(purchase.attempts),
   attributed:purchase?.attributed===true,
   alias:String(purchase?.referral_alias??''),
   commissions:Array.isArray(purchase?.commissions)?purchase.commissions as {state:string;amount:number}[]:[],
   emails:emails?.map(r=>({event:String(r.event_type),status:String(r.status),attempts:Number(r.attempts),updated:String(r.updated_at)}))??null,
   lists:lists?.map(r=>({event:String(r.event),listId:Number(r.list_id),label:String(r.label),opted:r.opted===true,status:r.status==null?null:String(r.status)}))??null,
 };
}
export type OrderOperations=Awaited<ReturnType<typeof readOrderOperations>>;
