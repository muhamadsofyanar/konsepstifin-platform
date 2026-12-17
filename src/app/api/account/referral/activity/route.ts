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
  return learningJson({...data,campaigns,available:balance?.available??null,target:profile?.referral_target??null});
 } catch(error){return learningFailure(error);}
}
