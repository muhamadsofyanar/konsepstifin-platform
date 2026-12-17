import {getAdminPrincipal} from '@/lib/admin-auth';
import {requireAdminRequest} from '@/lib/admin-request';
import {readAdminJson} from '@/lib/admin-json';
import {getDatabaseClient} from '@/lib/article-store';
<<<<<<< HEAD
import {service,keys,renderLetter,validLetter,type Key} from '@/lib/email-studio';
=======
import {keys,renderLetter,validLetter,type Key} from '@/lib/email-studio';
>>>>>>> 148fa8c22877880666e1c9203d6b390a77f50a6b
import {mailketingStatus,sendMailketingEmail} from '@/lib/mailketing-client';
const reply=(data:object,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const forbidden=()=>reply({message:'Khusus Super Admin.'},403);
const unavailable=()=>reply({message:'Periksa migrasi 014, 057, 058 dan pengaturan Mailketing.'},503);
export async function GET(){
 const actor=await getAdminPrincipal();
 if(!actor?.roles.includes('super_admin'))return forbidden();
 try{
 const db=getDatabaseClient();
 const rules=await db`select s.event,s.enabled,s.delay_minutes,s.letter,s.education,r.list_id,r.label from ks_service_mail s left join ks_mail_rules r on r.event=s.event`;
 const jobs=await db`select id,event_type,status,updated_at,attempts from email_notification_outbox
 where created_by='v32' order by updated_at desc limit 30`;
 const {configured}=await mailketingStatus();
 return reply({rules,jobs,configured});
 }catch{return unavailable()}
}
export async function POST(request:Request){
 const actor=await requireAdminRequest(request);
 if(!actor?.roles.includes('super_admin'))return forbidden();
 try{
 const body=await readAdminJson(request,48000);
 const key=body.event as Key;
 if(!keys.includes(key)||!validLetter(body.letter))return reply({message:'Periksa subjek, judul, isi dan tombol.'},400);
 const db=getDatabaseClient();
 if(body.action==='test'){
 const [log]=await db`INSERT INTO platform_admin_audit(actor_id,action,target,details)
 SELECT ${actor.userId}::uuid,'mail.preview',${key},'{}'::jsonb WHERE NOT EXISTS (
 SELECT FROM platform_admin_audit WHERE actor_id=${actor.userId} AND action='mail.preview' AND created_at>now()-interval '30 seconds') RETURNING id`;
 if(!log)return reply({message:'Tunggu 30 detik sebelum menguji lagi.'},429);
 try{
 const result=await sendMailketingEmail({recipient:actor.email,subject:'[Uji] '+body.letter.subject,content:renderLetter(key,body.letter,false,key==='order'?'Contoh pesanan':key==='member'?'':'Contoh produk')});
 return result.success?reply({message:'Mailketing menerima email uji. Cek inbox akun admin.'}):reply({message:'Uji ditolak. Periksa token, pengirim dan kuota.'},502);
 }catch{return reply({message:'Status uji belum pasti. Periksa inbox dan log penyedia sebelum mencoba lagi.'},502)}
 }
<<<<<<< HEAD
 const {education,enabled,delay}=body;const letter=service[key];
=======
 const {letter,education,enabled,delay}=body;
>>>>>>> 148fa8c22877880666e1c9203d6b390a77f50a6b
 if(body.action!=='save'||typeof enabled!=='boolean'||!validLetter(education)||typeof delay!=='number'||!Number.isInteger(delay)||delay<0||delay>1440)return reply({message:'Lengkapi kedua naskah dan jeda 0–1440 menit.'},400);
 if(enabled&&!(await mailketingStatus()).configured)return reply({message:'Konfigurasikan token dan pengirim dahulu.'},400);
 await db.begin(async q=>{
 const updated=await q`update ks_service_mail set enabled=${enabled},delay_minutes=${delay},
 since=case when ${enabled} and not enabled then now() else since end,
 updated_at=now(),letter=${JSON.stringify(letter)}::text::jsonb,education=${JSON.stringify(education)}::text::jsonb where event=${key} returning event`;
 if(!updated.length)throw Error('rule');
 if(!enabled)await q`update email_notification_outbox set status='expired',updated_at=now() where created_by='v32' and status='pending' and event_type=${'v32_'+key}`;
 await q`insert into platform_admin_audit(actor_id,action,target,details) values(${actor.userId},'mail.template.saved',${key},${JSON.stringify({enabled,delay})}::text::jsonb)`;
 });
 return reply({message:enabled?'Email layanan aktif. Naskah edukasi disimpan untuk ekspor.':'Tersimpan. Pengiriman layanan ini nonaktif.'});
 }catch{return unavailable()}
}
