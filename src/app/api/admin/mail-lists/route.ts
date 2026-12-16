import {getAdminPrincipal} from '@/lib/admin-auth';
import {requireAdminRequest} from '@/lib/admin-request';
import {readAdminJson} from '@/lib/admin-json';
import {getDatabaseClient} from '@/lib/article-store';
import {getIntegrationConfig} from '@/lib/integration-settings';
import {lists,events,fingerprint} from '@/lib/mail-lists';
const reply=(data:object,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const fail=()=>reply({message:'Periksa migrasi 057 dan akses database.'},503);
export async function GET(){
 const actor=await getAdminPrincipal();
 if(!actor?.roles.includes('super_admin'))return reply({message:'Khusus Super Admin.'},403);
 try{
 const db=getDatabaseClient();
 const token=(await getIntegrationConfig()).mailketing.apiToken;
 const rules=await db`select event,list_id,label,list_id>0 and fingerprint<>${fingerprint(token)} changed from ks_mail_rules`;
 const jobs=await db`select id,event,list_id,status,note,updated from ks_mail_jobs order by updated desc limit 20`;
 const counts=await db`select status,count(*) n from ks_mail_jobs group by status`;
 const [opt]=await db`select count(*) n from ks_mail_opt where stopped_at is null`;
 let options:Awaited<ReturnType<typeof lists>>=[],warning='';
 try{options=await lists(token)}catch{warning='Daftar gagal dimuat. Periksa token Mailketing dan coba lagi.'}
 return reply({rules,jobs,counts,contacts:opt.n,options,warning});
 }catch{return fail()}
}
export async function POST(req:Request){
 const actor=await requireAdminRequest(req);
 if(!actor?.roles.includes('super_admin'))return reply({message:'Khusus Super Admin.'},403);
 try{
 const body=await readAdminJson(req);
 const db=getDatabaseClient();
 if(body.retry){
 if(!/^\d{1,18}$/.test(String(body.retry)))return reply({message:'ID tidak valid.'},400);
 const rows=await db`update ks_mail_jobs set status='pending',ready=now(),attempts=0,note='',updated=now()
 where id=${String(body.retry)} and status='failed' and exists(select 1 from ks_mail_candidates c
 where c.user_id=ks_mail_jobs.user_id and c.list_id=ks_mail_jobs.list_id and c.event=ks_mail_jobs.event and c.fingerprint=ks_mail_jobs.fingerprint) returning id`;
 return rows.length?reply({message:'Masuk antrean kembali.'}):reply({message:'Periksa persetujuan, status dan list.'},409);
 }
 if(!events.every(k=>Number.isSafeInteger(body[k])&&Number(body[k])>=0))return reply({message:'Pilihan tidak lengkap.'},400);
 const token=(await getIntegrationConfig()).mailketing.apiToken;
 const fp=fingerprint(token);
 const options=events.some(k=>body[k])?await lists(token).catch(()=>null):[];
 if(!options||events.some(k=>body[k]&&!options.some(x=>x.id===body[k])))return reply({message:'List tidak dapat divalidasi. Muat ulang daftar.'},400);
 await db.begin(async q=>{
 for(const key of events){
 const id=Number(body[key]),name=options.find(x=>x.id===id)?.name??'';
 await q`update ks_mail_rules set list_id=${id},label=${name},fingerprint=${fp},
 since=case when list_id=${id} and fingerprint=${fp} then since else now() end where event=${key}`;
 }
 await q`update ks_mail_jobs j set status='cancelled',note='Aturan berubah',updated=now() where status in ('failed','pending') and not exists(select 1 from ks_mail_rules r where r.event=j.event and r.list_id=j.list_id and r.fingerprint=j.fingerprint)`;
 await q`insert into platform_admin_audit(actor_id,action,target,details) values (${actor.userId},'mail.lists.saved','mailketing',${JSON.stringify(events.map(k=>[k,body[k]]))}::text::jsonb)`;
 });
 return reply({message:'Tersimpan. Pilihan baru berlaku untuk aktivitas berikutnya.'});
 }catch{return fail()}
}
