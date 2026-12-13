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
  return learningJson({...data,available:balance?.available??null,target:profile?.referral_target??null});
 } catch(error){return learningFailure(error);}
}
