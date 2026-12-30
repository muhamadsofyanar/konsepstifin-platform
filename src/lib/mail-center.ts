import { createHash } from "node:crypto";
import type { Sql, TransactionSql } from "postgres";
import { type Letter, renderLetter } from "./email-studio.ts";
import { actionURL } from "./identity/action-link.ts";
import { contactSyncActive } from "./mail-lists.ts";

type Preferences = {
  study?: boolean;
  series?: boolean;
  start?: string;
  letters?: Record<string, Letter>;
};
export const readyLinks = () =>
  (process.env.ACCOUNT_LINK_SECRET?.length ?? 0) >= 32 &&
  process.env.PLATFORM_ORIGIN?.replace(/\/$/, "") ===
    "https://konsepstifin.com";

export async function preferences(db: Sql) {
  const [row] =
    await db`select paused,to_jsonb(c)->'mail_preferences' as prefs from ks_mail_control c`;
  if (!row) throw Error("control");
  const p = (row.prefs ?? {}) as Preferences;
  const series =
    p.series ??
    (!row.paused &&
      process.env.EDUCATION_SERIES_ENABLED === "true" &&
      process.env.MAILKETING_SYNC_ENABLED === "true");
  const study =
    p.study ?? (!row.paused && process.env.STUDY_REMINDERS_ENABLED === "true");
  const start = p.start ?? process.env.EDUCATION_SERIES_START;
  return {
    study,
    series,
    start,
    letters: p.letters ?? {},
    sync: await contactSyncActive(db),
  };
}
export async function savePreference(
  q: TransactionSql,
  name: string,
  value: boolean | Letter,
) {
  const [schema] =
    await q`select exists(select from pg_attribute where attrelid='ks_mail_control'::regclass and attname='mail_preferences' and not attisdropped) ready`;
  if (!schema.ready) {
    await q`set local lock_timeout='2s'`;
    await q`alter table ks_mail_control add column if not exists mail_preferences jsonb`;
  }
  const [row] =
    await q`select mail_preferences,paused from ks_mail_control for update`;
  const p = (row.mail_preferences ?? {}) as Preferences;
  if (name === "study" && typeof value === "boolean") p.study = value;
  else if (name === "series" && typeof value === "boolean") {
    if (
      !p.start &&
      !row.paused &&
      process.env.EDUCATION_SERIES_ENABLED === "true" &&
      process.env.MAILKETING_SYNC_ENABLED === "true"
    )
      p.start = process.env.EDUCATION_SERIES_START;
    if (value && (!p.start || !Number.isFinite(Date.parse(p.start))))
      p.start = new Date().toISOString().slice(0, 19) + "Z";
    p.series = value;
  } else if (typeof value === "object")
    p.letters = { ...p.letters, [name]: value };
  else throw Error("invalid preference");
  await q`update ks_mail_control set mail_preferences=${JSON.stringify(p)}::text::jsonb`;
}

export async function audience(q: Sql | TransactionSql, at: string) {
  // Only members who opted in. Never accept recipient addresses from the client.
  const rows =
    await q`select distinct on (lower(u.email)) u.id::text as uid,u.email
 from platform_users u join ks_mail_opt o on o.user_id=u.id and o.email=u.email
 where u.active and u.verified_at is not null and o.stopped_at is null and o.agreed_at<=now()
 and exists(select from platform_user_roles where user_id=u.id and role='member')
 and not exists(select from platform_user_roles where user_id=u.id and role in ('admin','super_admin'))
 and not exists(select from ks_suppression where email=u.email and resolved_at is null)
 and not exists(select from email_notification_outbox b where b.recipient_email=u.email and b.created_by in ('broadcast','edu90','study')
 and ((b.status in ('pending','sending') and abs(extract(epoch from b.available_at-${at}::timestamptz))<259200)
 or (b.status in ('sent','unknown') and coalesce(b.sent_at,b.updated_at)>${at}::timestamptz-interval '72 hours')))
 order by lower(u.email),u.id`;
  return rows;
}
export function digest(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}
export async function queueBroadcast(
  q: TransactionSql,
  at: string,
  letter: Letter,
  proof: string,
) {
  await q`select pg_advisory_xact_lock(904282214)`;
  const rows = await audience(q, at);
  if (!rows.length || digest([letter, at, rows]) !== proof) return 0;
  const group = digest([letter, at]);
  const html = renderLetter("member", letter, true);
  // Persist only the reviewed audience. Each address gets a separate opt-out.
  const actions =
    await q`insert into ks_actions(user_id,email,purpose,expires_at)
 select uid,email,'stop',${at}::timestamptz+interval '365 days' from jsonb_to_recordset(${JSON.stringify(rows)}::text::jsonb) as r(uid uuid,email text)
 returning id,user_id,email`;
  const data = actions.map((a) => ({
    email: a.email,
    uid: a.user_id,
    html: html.replace(
      'href="mailto:cs@stifinmulia.com?subject=Berhenti%20berlangganan">Ajukan berhenti berlangganan',
      'href="' + actionURL("stop", a.id) + '">Berhenti berlangganan',
    ),
  }));
  if (data.some((d) => !d.html.includes("konfirmasi#stop/")))
    throw Error("unsubscribe");
  const inserted =
    await q`insert into email_notification_outbox(event_type,recipient_email,subject,content,dedupe_key,created_by,available_at,expires_at)
 select 'broadcast',email,${letter.subject},html,'broadcast:'||${group}::text||':'||uid,'broadcast',${at}::timestamptz,${at}::timestamptz+interval '24 hours'
 from jsonb_to_recordset(${JSON.stringify(data)}::text::jsonb) as r(email text,uid text,html text) returning id`;
  return inserted.length;
}
export async function allowBroadcast(
  sql: Sql,
  job: { id: string; recipient_email: string; dedupe_key: string },
) {
  if (!readyLinks()) return false;
  const [row] = await sql`select 1 from email_notification_outbox j
 join platform_users u on u.email=j.recipient_email and u.id::text=split_part(j.dedupe_key,':',3)
 join ks_mail_opt o on o.user_id=u.id and o.email=u.email
 where j.id=${job.id} and j.status='sending' and j.dedupe_key=${job.dedupe_key} and j.recipient_email=${job.recipient_email}
 and j.available_at<=now() and j.expires_at>now() and u.active and u.verified_at is not null
 and o.stopped_at is null and o.agreed_at<=j.created_at
 and exists(select from platform_user_roles where user_id=u.id and role='member')
 and not exists(select from platform_user_roles where user_id=u.id and role in ('admin','super_admin'))
 and not exists(select from ks_suppression where email=u.email and resolved_at is null)
 and not exists(select from email_notification_outbox b where b.recipient_email=u.email and b.id<>j.id
 and b.created_by in ('broadcast','study','edu90') and (b.status='sending' or (b.status in ('sent','unknown') and coalesce(b.sent_at,b.updated_at)>now()-interval '72 hours')))`;
  return !!row;
}
