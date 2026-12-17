import { learningGuard, learningJson, learningFailure } from '@/lib/learning-http';
import {getLearningService} from '@/lib/learning-store';
import {getDatabaseClient} from '@/lib/article-store';
import { getReferralService } from '@/lib/referral-store';
export const dynamic='force-dynamic';
export async function GET(request: Request) {
 try {
  const guard=await learningGuard(request);
  if(guard.response)return guard.response;
  if(!guard.principal!.roles.some(r=>r==='promoter'||r==='affiliate'))return learningJson({message:'Akses mitra diperlukan.'},403);
  const id=guard.principal!.userId;
  const data=await getReferralService().activity(id);
  const [profile]=await Promise.resolve().then(()=>getDatabaseClient()`SELECT referral_target FROM platform_contact_profiles WHERE user_id=${id}`).catch(()=>[]);
  const balance=await Promise.resolve().then(()=>getLearningService().partnerBalance(id)).catch(()=>null);
  const campaigns=await Promise.resolve().then(()=>getDatabaseClient()`SELECT coalesce(nullif(trim(utm_campaign),''),'Tanpa label') AS campaign,coalesce(nullif(trim(utm_medium),''),'Tidak diketahui') AS channel,
 count(*)::int AS requests,count(*) FILTER(WHERE first_contact_at IS NOT NULL)::int AS contacted,
 count(*) FILTER(WHERE sales_result='Closing')::int AS closed
 FROM public_interest_leads WHERE source_partner_user_id=${id} AND created_at>=now()-interval '30 days'
 GROUP BY 1,2 ORDER BY requests DESC,campaign,channel LIMIT 30`).catch(()=>null);
  const paid=await Promise.resolve().then(()=>getDatabaseClient()`with sales as (
  select distinct o.id,p.user_id,o.total from learning_purchases p join commerce_orders o on o.id=p.order_id
  where p.partner_user_id=${id} and o.state='issued' and o.total>0 and not o.is_simulation
  and (select sum(amount) from commerce_ledger where order_id=o.id)>=o.total
  and not exists(select 1 from commerce_ledger where order_id=o.id and kind='refund'))
  select count(distinct id)::int orders,count(distinct user_id)::int buyers,coalesce(sum(total),0) net from sales`).then(r=>r[0]).catch(()=>null);
  return learningJson({...data,paid,campaigns,available:balance?.available??null,target:profile?.referral_target??null});
 } catch(error){return learningFailure(error);}
}
