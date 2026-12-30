import {allowBroadcast} from "../src/lib/mail-center.ts";
import { educationContent } from "./education-journey.mjs";
import { allowStudy } from "./study-reminder.mjs";
import { actionURL } from "../src/lib/identity/action-link.ts";
export function decision(status, attempts) {
  if (!status || status === 408 || status >= 500 || status < 400)
    return "unknown";
  return status === 429 && attempts < 4 ? "pending" : "failed";
}
export async function hydrate(sql, job) {
  if(job.created_by==="broadcast" || job.event_type==="broadcast")return job.created_by==="broadcast" && job.event_type==="broadcast" && await allowBroadcast(sql,job) ? job.content : null;
  if (job.created_by==="edu90" || job.event_type==="education90") return educationContent(sql,job);
  if (job.event_type === "study_weekly")
    return job.created_by==="study" && await allowStudy(sql,job) ? job.content : null;
  if (job.created_by !== "rc1" || !["verify", "reset"].includes(job.event_type))
    return job.content;
  const [a] =
    await sql`select a.id,a.purpose from ks_actions a join platform_users u on u.id=a.user_id where 'action:'||a.id=${job.dedupe_key} and a.email=u.email and a.email=${job.recipient_email} and u.active and a.expires_at>now() and a.used_at is null and (a.purpose='reset' or u.verified_at is null)`;
  if (!a) return null;
  const url = actionURL(a.purpose, a.id);
  return (
    '<h2>KonsepSTIFIn</h2><p><a href="' +
    url +
    '">' +
    (a.purpose === "reset" ? "Atur ulang kata sandi" : "Verifikasi email") +
    "</a></p><p>Tautan berlaku " +
    (a.purpose === "reset" ? "30 menit" : "24 jam") +
    " sejak permintaan dan hanya dapat digunakan sekali. Abaikan jika Anda tidak memintanya.</p>"
  );
}
export async function deliver(sql, job, send, rc) {
  try {
    if (
      ["expiring", "ended"].includes(job.event_type) &&
      job.created_by === "rc1"
    ) {
      const [valid] =
        await sql`select 1 from learning_grants g join platform_users u on u.id=g.user_id where u.active and u.email=${job.recipient_email} and u.verified_at is not null and g.status='active' and 'term:'||g.id||':'||extract(epoch from g.expires_at)||':'||(g.expires_at>now())=${job.dedupe_key} and not exists(select from learning_grants other where other.user_id=g.user_id and other.product_id=g.product_id and other.status='active' and (other.expires_at is null or other.expires_at>g.expires_at))`;
      if (!valid) {
        await sql`update email_notification_outbox set status='expired',outcome='cancelled',updated_at=now() where id=${job.id}`;
        return;
      }
    }
    const content = await hydrate(sql, job);
    if (!content) {
      await sql`update email_notification_outbox set status='expired',outcome='cancelled',updated_at=now() where id=${job.id} and status='sending'`;
      return;
    }
    if (rc) {
      const [blocked] =
        await sql`select 1 from ks_suppression where email=${job.recipient_email} and reason in ('bounce','complaint') and resolved_at is null`;
      if (blocked) {
        await sql`update email_notification_outbox set status='expired',outcome='suppressed',updated_at=now() where id=${job.id}`;
        return;
      }
    }
    const result = await send({
      recipient: job.recipient_email,
      subject: job.subject,
      content,
    });
    const status = result.success
      ? "sent"
      : decision(result.status, Number(job.attempts));
    const delay = 2 ** Math.min(6, Number(job.attempts) - 1);
    const response = JSON.stringify({
      messageId: result.messageId || "",
      http: result.status,
    });
    await sql`update email_notification_outbox set status=${status},available_at=now()+${delay}::int*interval '1 minute',provider_response=${response}::text::jsonb,last_error=${result.success ? "" : "HTTP " + result.status},sent_at=case when ${result.success} then now() else null end,updated_at=now() where id=${job.id} and status='sending' and attempts=${job.attempts}`;
  } catch {
    await sql`update email_notification_outbox set status='unknown',last_error='Periksa penerimaan di penyedia sebelum mengulang.',updated_at=now() where id=${job.id} and status='sending' and attempts=${job.attempts}`;
  }
}
export async function deadlines(sql) {
  await sql`insert into email_notification_outbox(event_type,recipient_email,subject,content,dedupe_key,created_by,expires_at)
 select case when g.expires_at>now() then 'expiring' else 'ended' end,u.email,
 case when g.expires_at>now() then 'Masa akses segera berakhir' else 'Masa akses berakhir' end,
 'Periksa masa berlaku produk Anda di menu Produk saya. Progres belajar tetap tersimpan.',
 'term:'||g.id||':'||extract(epoch from g.expires_at)||':'||(g.expires_at>now()),'rc1',case when g.expires_at>now() then g.expires_at else g.expires_at+interval '1 day' end
 from learning_grants g join platform_users u on u.id=g.user_id join ks_mail_control c on c.id
 where u.active and u.verified_at is not null and g.status='active' and g.expires_at between now()-interval '1 day' and now()+interval '3 days'
 and g.created_at>=c.installed_at and not exists(select from learning_grants x where x.user_id=g.user_id and x.product_id=g.product_id and x.status='active' and (x.expires_at is null or x.expires_at>g.expires_at))
 on conflict(dedupe_key) do nothing`;
}
