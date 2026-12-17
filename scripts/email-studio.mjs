import {service,renderLetter,validLetter} from '../src/lib/email-studio.ts';
export async function prepareMail(sql){
 const [ready]=await sql`SELECT to_regclass('ks_service_ready') IS NOT NULL AS enabled`;
 if(!ready.enabled)return;
 const batch=await sql`SELECT r.* FROM ks_service_ready r WHERE NOT EXISTS
 (SELECT FROM email_notification_outbox o WHERE o.dedupe_key=r.dedupe)
 ORDER BY happened LIMIT 10`;
 for(const row of batch){
<<<<<<< HEAD
 const letter=service[row.event];
=======
 const letter=row.letter??service[row.event];
>>>>>>> 148fa8c22877880666e1c9203d6b390a77f50a6b
 if(!validLetter(letter))continue;
 const html=renderLetter(row.event,letter,false,row.detail);
 await sql`INSERT INTO email_notification_outbox(event_type,order_id,recipient_email,subject,content,dedupe_key,created_by,expires_at)
 SELECT 'v32_'||event,order_id,email,${letter.subject},${html},dedupe,'v32',happened+interval '3 days'
 FROM ks_service_ready WHERE dedupe=${row.dedupe} AND email=${row.email}
 ON CONFLICT(dedupe_key) DO NOTHING`;
 }
}
export async function stillValid(sql,job){
 if(job.created_by!=='v32')return true;
 const [row]=await sql`SELECT 1 FROM ks_service_ready WHERE dedupe=${job.dedupe_key} AND email=${job.recipient_email} LIMIT 1`;
 if(row)return true;
 await sql`UPDATE email_notification_outbox SET status='expired',last_error='Peristiwa atau penerima sudah tidak sesuai',updated_at=now() WHERE id=${job.id} AND status='sending'`;
 return false;
}
