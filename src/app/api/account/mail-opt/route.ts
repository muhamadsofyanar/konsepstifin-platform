import {resolveAccountOrigin} from '@/lib/account-origin';
import {getAccountPrincipal} from '@/lib/identity/server';
import {getDatabaseClient} from '@/lib/article-store';
export async function DELETE(req:Request){
 if(!await resolveAccountOrigin(req))return new Response(null,{status:403});
 const p=await getAccountPrincipal();
 if(!p?.sessionValid||!p.active)return new Response(null,{status:401});
 await getDatabaseClient().begin(async q=>{
 await q`update ks_mail_opt set stopped_at=now() where user_id=${p.userId} and stopped_at is null`;
 await q`update ks_mail_jobs set status='cancelled',note='Persetujuan dicabut',updated=now() where user_id=${p.userId} and status in ('pending','failed')`;
 });
 return new Response(null,{status:204});
}
