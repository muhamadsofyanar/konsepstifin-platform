import type { getDatabaseClient } from "./article-store";
import { fingerprint } from "./mail-lists.ts";

// One outcome per account for the current member list. Do not expose addresses or credentials.
export async function memberMailReport(
  db: ReturnType<typeof getDatabaseClient>,
  token: string,
) {
  const [rule] = await db`select list_id::text, label, since,
    fingerprint <> ${fingerprint(token)} as changed from ks_mail_rules where event='member'`;
  const rows = await db`
    select case
      when not u.active then 'inactive'
      when o.stopped_at is not null then 'stopped'
      when o.email is distinct from u.email or o.user_id is null then 'none'
      when exists(select 1 from ks_suppression s where s.email=u.email and s.resolved_at is null) then 'blocked'
      when u.verified_at is null then 'verify'
      when coalesce(r.list_id,0)=0 then 'unmapped'
      when o.agreed_at<r.since then 'before'
      when j.id is null then 'ready'
      when j.status='unknown' then 'unknown'
      when j.fingerprint<>r.fingerprint then 'review'
      when j.status='done' and j.note='already_exists' then 'existing'
      when j.status='done' and j.note='added' then 'added'
      else j.status end as state, count(*)::int as n
    from platform_users u
    left join ks_mail_opt o on o.user_id=u.id
    left join ks_mail_rules r on r.event='member'
    left join ks_mail_jobs j on j.user_id=u.id and j.list_id=r.list_id
    where u.created_at>=now()-interval '30 days'
      and exists(select 1 from platform_user_roles p where p.user_id=u.id and p.role='member')
    group by 1 order by 2 desc,1`;
  return {
    list: rule?.list_id ?? "0",
    name: rule?.label ?? "",
    since: rule?.since,
    tokenReady: !!token,
    changed: !!rule?.changed,
    counts: rows.map(({ state, n }) => ({ state, n })),
  };
}
