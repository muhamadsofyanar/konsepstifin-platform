import { contactSyncActive, fingerprint, subscribe } from "../src/lib/mail-lists.ts";
import { getIntegrationConfig } from "../src/lib/integration-settings.ts";
export async function sync(db) {
  const [schema] = await db`select to_regclass('ks_mail_candidates') present`;
  if (!schema.present) return;
  const [rc] = await db`select to_regclass('ks_mail_control') present`;
  if (!rc.present) return;
  if (!(await contactSyncActive(db))) return;
  const token = (await getIntegrationConfig()).mailketing.apiToken;
  if (!token) return;
  const fp = fingerprint(token);
  // Eligible new consent supersedes an older cancelled job, never a historical list dump.
  // A crashed worker may already have received provider acceptance.
  await db`update ks_mail_jobs set status='unknown',updated=now(),note='Periksa penerimaan di Mailketing'
    where status='sending' and updated<now()-interval '3 minutes'`;
  await db`update ks_mail_jobs j set status='pending',attempts=0,updated=now(),ready=now(),event=c.event,fingerprint=c.fingerprint,note='Izin baru'
 from ks_mail_candidates c join ks_mail_opt o on o.user_id=c.user_id cross join ks_mail_control ctl
 where j.user_id=c.user_id and j.list_id=c.list_id and j.status in ('cancelled','failed','done')
 and o.agreed_at>j.updated and o.agreed_at>=ctl.installed_at and c.fingerprint=${fp}`;
  const [job] = await db.begin(async (q) => {
    await q`insert into ks_mail_jobs(user_id,event,list_id,fingerprint)
 select c.user_id,c.event,c.list_id,c.fingerprint from ks_mail_candidates c
 where c.fingerprint=${fp} and not exists(select 1 from ks_mail_jobs j where j.user_id=c.user_id and j.list_id=c.list_id)
 order by c.user_id,c.event limit 100 on conflict do nothing`;
    return q`update ks_mail_jobs set status='sending',updated=now(), attempts=attempts+1
 where id=(select j.id from ks_mail_jobs j join ks_mail_rules r on r.event=j.event and r.list_id=j.list_id
 join ks_mail_opt c on c.user_id=j.user_id and c.stopped_at is null
 where j.fingerprint=${fp} and r.fingerprint=j.fingerprint and
 j.status='pending' and j.ready<=now()
 order by j.ready,j.id for update of j skip locked limit 1) returning *`;
  });
  if (!job) return;
  // A pause after claiming must not permanently cancel an eligible contact.
  if (!(await contactSyncActive(db))) {
    await db`update ks_mail_jobs set status='pending', attempts=attempts-1, updated=now()
      where id=${job.id} and status='sending' and attempts=${job.attempts}`;
    return;
  }
  const [row] =
    await db`select u.email from ks_mail_candidates c join platform_users u on u.id=c.user_id
 where c.user_id=${job.user_id} and c.list_id=${job.list_id} and c.fingerprint=${fp} and c.event=${job.event}`;
  let status = "cancelled",
    note = "Tidak memenuhi syarat";
  if (
    row &&
    (
      (
        await db`select 1 from ks_member_index m where m.id=${job.user_id} and m.marketing='allowed' and m.email=${row.email}`
      ).length)
  ) {
    try {
      note = await subscribe(token, Number(job.list_id), row.email);
      status = "done";
    } catch (e) {
      note = /^HTTP \d{3}$/.test(e.message)
        ? e.message
        : "Periksa koneksi atau respons API";
      status =
        note === "HTTP 429" ? (job.attempts >= 4 ? "failed" : "pending")
          : /^HTTP 4/.test(note) && note !== "HTTP 408" ? "failed" : "unknown";
    }
  }
  await db`update ks_mail_jobs set status=${status},note=${note},updated=now(),
 ready=now()+interval '1 minute' * power(2,least(attempts-1,6)) where id=${job.id} and status='sending' and attempts=${job.attempts}`;
  return status;
}

// Drain small bursts sequentially. Stop on rate limits, uncertain delivery or a pause.
// Each job rechecks the active token, permission, current list and withdrawal status.
export async function syncBatch(db, stopping = () => false) {
  for (let i = 0; i < 5 && !stopping(); i++) {
    if ((await sync(db)) !== "done") break;
  }
}
