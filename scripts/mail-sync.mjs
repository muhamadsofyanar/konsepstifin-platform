import {fingerprint,subscribe} from '../src/lib/mail-lists.ts';
import {getIntegrationConfig} from '../src/lib/integration-settings.ts';
export async function sync(db){
 const [schema]=await db`select to_regclass('ks_mail_candidates') present`;
 if(!schema.present)return;
 const token=(await getIntegrationConfig()).mailketing.apiToken;
 if(!token)return;
 const fp=fingerprint(token);
 const [job]=await db.begin(async q=>{
 await q`insert into ks_mail_jobs(user_id,event,list_id,fingerprint)
 select c.user_id,c.event,c.list_id,c.fingerprint from ks_mail_candidates c
 where c.fingerprint=${fp} and not exists(select 1 from ks_mail_jobs j where j.user_id=c.user_id and j.list_id=c.list_id)
 order by c.user_id,c.event limit 100 on conflict do nothing`;
 return q`update ks_mail_jobs set status='sending',updated=now(), attempts=attempts+1
 where id=(select j.id from ks_mail_jobs j join ks_mail_rules r on r.event=j.event and r.list_id=j.list_id
 join ks_mail_opt c on c.user_id=j.user_id and c.stopped_at is null
 where j.fingerprint=${fp} and r.fingerprint=j.fingerprint and
 ((j.status='pending' and j.ready<=now()) or (j.status='sending' and j.updated<now()-interval '3 minutes'))
 order by j.ready,j.id for update of j skip locked limit 1) returning *`;
 });
 if(!job)return;
 const [row]=await db`select u.email from ks_mail_candidates c join platform_users u on u.id=c.user_id
 where c.user_id=${job.user_id} and c.list_id=${job.list_id} and c.fingerprint=${fp} and c.event=${job.event}`;
 let status='cancelled',note='Tidak memenuhi syarat';
 if(row){
 try{note=await subscribe(token,Number(job.list_id),row.email);status='done'}
 catch(e){
 note=/^HTTP \d{3}$/.test(e.message)?e.message:'Periksa koneksi atau respons API';
 status=job.attempts>=4||/^HTTP 4(?!29)/.test(note)?'failed':'pending';
 }}
 await db`update ks_mail_jobs set status=${status},note=${note},updated=now(),
 ready=now()+interval '1 minute' * attempts where id=${job.id} and status='sending' and attempts=${job.attempts}`;
}
