import {preferences} from "../src/lib/mail-center.ts";
import {
  journeySteps,
  letterId,
  journeyHtml,
  seriesListIds,
} from "../src/lib/education-series.ts";
import { fingerprint } from "../src/lib/mail-lists.ts";
import { getIntegrationConfig } from "../src/lib/integration-settings.ts";
import { actionURL } from "../src/lib/identity/action-link.ts";

const schedule = JSON.stringify(
  Object.entries(seriesListIds).flatMap(([event, list]) =>
    journeySteps(event).map(({ day }) => ({ event, list, day })),
  ),
);
async function due(sql, job = null) {
  const {start,series,sync,letters}=await preferences(sql);
  if (
    !series || !sync ||
    !start ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(start) ||
    !Number.isFinite(Date.parse(start)) ||
    (process.env.ACCOUNT_LINK_SECRET?.length ?? 0) < 32 ||
    process.env.PLATFORM_ORIGIN?.replace(/\/$/, "") !==
      "https://konsepstifin.com"
  )
    return [];
  const token = (await getIntegrationConfig()).mailketing.apiToken;
  if (!token) return [];
  // Anchor permanently to the first addition. No catch-up, no new series on later purchases.
  const rows=await sql`with first_list as (
  select distinct on(user_id) user_id,event,list_id,updated,fingerprint
  from ks_mail_jobs where status='done' and note='added'
  order by user_id,updated,id
 ), eligible as (
  select u.id,u.email,j.event,s.day,cp.display_name,
    'edu90:'||u.id||':'||s.day as dedupe,
    j.updated+(s.day+1)*interval '24 hours' as expiry
  from first_list j
  join platform_users u on u.id=j.user_id
  join ks_mail_opt o on o.user_id=u.id and o.email=u.email
  join jsonb_to_recordset(${schedule}::text::jsonb) s(event text,list bigint,day int)
   on s.event=j.event and s.list=j.list_id and s.day=floor(extract(epoch from now()-j.updated)/86400)
  left join platform_contact_profiles cp on cp.user_id=u.id
  where u.active and u.verified_at is not null and u.created_at>=${start}::timestamptz
   and o.agreed_at>=${start}::timestamptz and o.agreed_at<=j.updated and o.stopped_at is null
   and j.fingerprint=${fingerprint(token)}
   and exists(select from platform_user_roles where user_id=u.id and role='member')
   and not exists(select from platform_user_roles where user_id=u.id and role in ('admin','super_admin'))
   and (s.day<>82 or not exists(select from platform_user_roles where user_id=u.id and role in ('promoter','branch_manager')))
   and exists(select from ks_mail_candidates c where c.user_id=u.id and c.event=j.event and c.list_id=j.list_id and c.fingerprint=j.fingerprint)
   and not exists(select from ks_suppression where email=u.email and resolved_at is null)
   and not exists(select from email_notification_outbox b where b.recipient_email=u.email
    and b.created_by in ('study','edu90','broadcast') and b.id<>${job?.id ?? 0}
    and ((b.status='sending' or (b.status='pending' and b.available_at<now()+interval '72 hours')) or (b.status in ('sent','unknown') and coalesce(b.sent_at,b.updated_at)>now()-interval '72 hours')))
 )
 select * from eligible e where case when ${!!job}::boolean then
 e.dedupe=${job?.dedupe_key ?? ""} and e.email=${job?.recipient_email ?? ""}
 else not exists(select from email_notification_outbox b where b.dedupe_key=e.dedupe) end
 order by expiry,id limit 20`;
  return rows.map(row=>({...row,custom:letters[letterId(row.event,row.day)]}));
}
function letter(row) {
  return row.custom ?? journeySteps(row.event).find((step) => step.day === row.day);
}
export async function prepareEducation(sql) {
  for (const row of await due(sql)) {
    const step = letter(row);
    await sql`insert into email_notification_outbox(event_type,recipient_email,subject,content,dedupe_key,created_by,expires_at)
  values('education90',${row.email},${step.subject},${row.event},${row.dedupe},'edu90',${row.expiry})
  on conflict(dedupe_key) do nothing`;
  }
}
export async function educationContent(sql, job) {
  if (job.created_by !== "edu90" || job.event_type !== "education90")
    return null;
  const [row] = await due(sql, job);
  if (!row || job.content !== row.event || job.subject !== letter(row).subject)
    return null;
  // Separate link per delivery so a new letter never invalidates a previous opt-out.
  const [action] =
    await sql`insert into ks_actions(user_id,email,purpose,expires_at)
 values(${row.id},${row.email},'stop',now()+interval '365 days') returning id`;
  const url = actionURL("stop", action.id);
  return journeyHtml(row.event, row.day, letter(row), row.display_name ?? "")
    .replace('href="mailto:cs@stifinmulia.com?subject=Berhenti%20berlangganan">Ajukan berhenti berlangganan', 'href="'+url+'">Berhenti berlangganan');
}
