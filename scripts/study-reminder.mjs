import {preferences} from "../src/lib/mail-center.ts";
// Separate opt-in. No marketing enrollment, contacts or extra provider calls.
export function reminderDay(now = new Date()) {
  const local = new Date(now.getTime() + 7 * 3600000);
  return local.getUTCDay() === 1 && local.getUTCHours() === 19
    ? local.toISOString().slice(0, 10)
    : null;
}
export async function prepareStudy(
  sql,
  now = new Date(),
  enabled,
) {
  const day = reminderDay(now);
  if (!day || !(enabled ?? (await preferences(sql)).study)) return;
  function message(text, path = "/akun#latihan", label = "Buka latihan") {
    return `<h2>Waktu latihan Anda</h2><p>${text}</p><p><a href="https://konsepstifin.com${path}">${label}</a></p><p>Anda memilih pengingat mingguan. Untuk berhenti, buka <a href="https://konsepstifin.com/akun#latihan">Pengingat dan privasi</a> dan hapus centang pengingat email.</p>`;
  }
  const body = message(
    "Luangkan lima menit untuk satu kegiatan hari ini. Anda dapat melanjutkan kapan saja.",
  );
  const returning = message(
    "Lanjutkan latihan minggu lalu. Apa satu hal yang berhasil Anda terapkan?",
  );
  const reading = message(
    "Pilih satu gagasan dari bacaan terakhir untuk dicoba hari ini.",
    "/akun/ebook",
    "Lanjutkan membaca",
  );
  await sql`insert into email_notification_outbox(event_type,recipient_email,subject,content,dedupe_key,created_by,expires_at)
 select 'study_weekly',u.email,'Lima menit untuk latihan minggu ini',
 case when exists(select from ks_study_marks x where x.user_id=u.id and x.kind='daily' and x.target between (${day}::date-7)::text and (${day}::date-1)::text) then ${returning}::text
 when exists(select from ks_study_marks x where x.user_id=u.id and x.kind='read' and x.updated_at>=${day + "T00:00:00+07:00"}::timestamptz-interval '7 days') then ${reading}::text
 else ${body}::text end,'study:'||u.id||':'||${day}::text,'study',${day + "T20:00:00+07:00"}::timestamptz
 from ks_study_marks m join platform_users u on u.id=m.user_id join ks_mail_opt o on o.user_id=u.id and o.email=u.email
 where m.kind='goal' and m.target='reminder' and m.value='1' and m.updated_at>=o.agreed_at and o.stopped_at is null
 and u.active and u.verified_at is not null and exists(select 1 from ks_mail_control c where id and coalesce((to_jsonb(c)->'mail_preferences'->>'study')::boolean,not paused))
 and not exists(select from ks_suppression where email=u.email and resolved_at is null)
 and not exists(select from email_notification_outbox b where b.recipient_email=u.email and b.created_by in ('edu90','broadcast')
    and ((b.status='sending' or (b.status='pending' and b.available_at<now()+interval '72 hours')) or (b.status in ('sent','unknown') and coalesce(b.sent_at,b.updated_at)>now()-interval '72 hours')))
 and not exists(select from ks_study_marks d where d.user_id=u.id and d.kind='daily' and d.target=${day})
 and not exists(select from email_notification_outbox where dedupe_key='study:'||u.id||':'||${day}::text)
 order by m.updated_at limit 10 on conflict(dedupe_key) do nothing`;
}
export async function allowStudy(
  sql,
  job,
  now = new Date(),
  enabled,
) {
  const day = reminderDay(now);
  if (!day || !(enabled ?? (await preferences(sql)).study)) return false;
  const [valid] =
    await sql`select 1 from ks_study_marks m join platform_users u on u.id=m.user_id
 join ks_mail_opt o on o.user_id=u.id and o.email=u.email
 where 'study:'||u.id||':'||${day}::text=${job.dedupe_key} and u.email=${job.recipient_email}
 and m.kind='goal' and m.target='reminder' and m.value='1' and m.updated_at>=o.agreed_at and o.stopped_at is null
 and u.active and u.verified_at is not null and exists(select 1 from ks_mail_control c where id and coalesce((to_jsonb(c)->'mail_preferences'->>'study')::boolean,not paused))
 and not exists(select from ks_suppression where email=u.email and resolved_at is null)
 and not exists(select from email_notification_outbox b where b.recipient_email=u.email and b.created_by in ('edu90','broadcast')
    and (b.status='sending' or (b.status in ('sent','unknown') and coalesce(b.sent_at,b.updated_at)>now()-interval '72 hours')))
 and not exists(select from ks_study_marks d where d.user_id=u.id and d.kind='daily' and d.target=${day})`;
  return !!valid;
}
