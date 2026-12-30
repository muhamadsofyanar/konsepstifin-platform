import { memberMailReport } from "@/lib/member-mail-report";
import { memberWorkbook } from "@/lib/member-workbook";
import { recordMailEvent } from "@/lib/mail-event";
import { getAdminPrincipal } from "@/lib/admin-auth";
import { requireAdminRequest } from "@/lib/admin-request";
import { getDatabaseClient } from "@/lib/article-store";
import { getIntegrationConfig } from "@/lib/integration-settings";
import { contactSyncActive, fingerprint } from "@/lib/mail-lists";
import { LearningService } from "@/lib/learning-service";
import { readBody } from "@/lib/identity/http";
import { createHash } from "node:crypto";
const reply = (data: object, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const denied = () =>
  reply({ message: "Akses dibatasi untuk pengelola berwenang." }, 403);
const fail = () =>
  reply(
    { message: "Tindakan tidak dapat diproses. Periksa pilihan dan alasan." },
    409,
  );
const staff = (roles: readonly string[]) =>
  roles.some((x) =>
    ["super_admin", "admin", "branch_manager", "instructor"].includes(x),
  );
function memberRows(
  db: ReturnType<typeof getDatabaseClient>,
  params: URLSearchParams,
  page: number,
  limit: number,
) {
  const get = (k: string) => (params.get(k) || "").slice(0, 128);
  const search = "%" + get("q") + "%";
  return db`select id,email,test_state,display_name,created_at,active,verified_at,marketing,access_kind,last_login_at,count(*) over() matches from ks_member_index
 where not roles && array['admin','super_admin','branch_manager','instructor'] and (email ilike ${search} or display_name ilike ${search} or whatsapp_phone ilike ${search})
 and (${get("status")}='' or active::text=${get("status")})
 and (${get("verified")}='' or (verified_at is not null)::text=${get("verified")})
 and (${get("access")}='' or access_kind=${get("access")})
 and (${get("mail")}='' or marketing=${get("mail")})
 and (${get("method")}='' or ${get("method")}=any(methods) or (${get("method")}='password' and password_ready))
 and (${get("interest")}='' or ${get("interest")}=any(interests))
 and (${get("test")}='' or test_state=${get("test")})
 and coalesce(alias,'') ilike ${"%" + get("ref") + "%"}
 and created_at>=coalesce(nullif(${get("from")},'')::date::timestamp at time zone 'Asia/Jakarta','-infinity'::timestamptz)
 and created_at<coalesce((nullif(${get("until")},'')::date+1)::timestamp at time zone 'Asia/Jakarta','infinity'::timestamptz)
 and (${get("last")}='' or last_login_at>=nullif(${get("last")},'')::date::timestamp at time zone 'Asia/Jakarta')
 and (${get("segment")}='' or case ${get("segment")}
 when 'access' then exists(select 1 from learning_purchases p join commerce_orders o on o.id=p.order_id
   where p.user_id=ks_member_index.id and not o.is_simulation and o.state='issued' and o.total>0
   and (select sum(amount) from commerce_ledger where order_id=o.id)=o.total
   and p.snapshot->>'kind'<>'service' and not exists(select from learning_grants g where g.purchase_id=p.id))
 when 'welcome' then active and verified_at is not null and access_kind='none'
 when 'test' then active and marketing='allowed' and test_state='no'
 when 'promoter' then active and marketing='allowed' and test_state='yes' and 'Promotor'=any(interests) and not 'promoter'=any(roles)
 when 'inactive' then active and last_login_at is not null and last_login_at<now()-interval '30 days'
 when 'review' then active and verified_at is null
 else false end)
 order by case when ${get("sort")}='name' then lower(display_name) end,case when ${get("sort")}='last' then last_login_at end desc nulls last,created_at desc,id limit ${limit} offset ${(page - 1) * 20}`;
}
export async function GET(req: Request) {
  const actor = await getAdminPrincipal();
  if (!actor) return denied();
  const owner = actor.roles.includes("super_admin");
  const params = new URL(req.url).searchParams,
    get = (k: string) => (params.get(k) || "").slice(0, 128);
  try {
    const db = getDatabaseClient(),
      id = get("id");
    if (get("contactSync")) {
      if (!owner) return denied();
      return reply({ active: await contactSyncActive(db) });
    }
    if (id) {
      const [me] = await db`select * from ks_member_index where id=${id}`;
      if (!me || staff(me.roles)) return denied();
      const [attempt] =
        await db`select attempts,reset_at from platform_login_attempts where key_hash=${createHash("sha256").update(me.email).digest("hex")} and reset_at>now()`;
      const diagnosis = [
        !me.active ? "Akun dinonaktifkan" : null,
        attempt?.attempts >= 6
          ? "Batas masuk tercapai sampai " + attempt.reset_at
          : null,
        me.password_ready === false
          ? "Belum membuat sandi. Gunakan metode tertaut atau pemulihan."
          : null,
        !me.verified_at ? "Email belum terverifikasi" : null,
        !me.methods.includes("wa")
          ? "Nomor profil tidak dapat digunakan untuk login sebelum ditautkan."
          : null,
      ].filter(Boolean);
      const grants =
        await db`select g.id,p.title,g.source,g.expires_at,g.status,case when g.status<>'active' then 'Tidak aktif' when g.expires_at<=now() then 'Kedaluwarsa' when count(*) filter(where g.status='active' and (g.expires_at is null or g.expires_at>now())) over(partition by g.product_id)>1 then 'Periksa akses bertumpuk atau perpanjangan' when g.purchase_id is not null and (b.user_id is distinct from g.user_id or (b.product_id<>g.product_id and b.snapshot->>'kind'<>'bundle')) then 'Periksa pemilik dan produk' else 'Berlaku' end review from learning_grants g join learning_products p on p.id=g.product_id left join learning_purchases b on b.id=g.purchase_id where g.user_id=${id} order by g.id desc`;
      const orders =
        await db`select o.id,o.number,o.total,o.state,coalesce(l.paid,0) paid,case when o.state='issued' and l.paid=o.total and p.snapshot->>'kind'<>'service' and not exists(select from learning_grants g where g.purchase_id=p.id) then 'Lunas tanpa akses' when o.state='issued' and coalesce(l.paid,0)<o.total then 'Belum lunas' when o.state='cancelled' and l.paid>0 then 'Periksa dana' else 'Tinjau rincian' end review from learning_purchases p join commerce_orders o on o.id=p.order_id left join lateral(select sum(amount) paid from commerce_ledger where order_id=o.id) l on true where p.user_id=${id} and not o.is_simulation order by o.id desc`;
      const classes =
        await db`select p.title,count(*) completed,max(c.completed_at) updated from learning_progress c join learning_lessons l on l.id=c.lesson_id join learning_products p on p.id=l.product_id where c.user_id=${id} group by p.id`;
      const history =
        await db`select event,detail,happened from ks_member_history where user_id=${id} order by happened desc limit 100`;
      const audit =
        await db`select action,created_at,target from platform_admin_audit where target=${id} order by id desc limit 100`;
      const emails =
        await db`select id,event_type,coalesce(outcome,case status when 'sent' then 'accepted' when 'sending' then 'processing' else status end) status,attempts,updated_at from email_notification_outbox where recipient_email=${me.email} order by id desc limit 50`;
      const sync =
        await db`select event,list_id,status,case note when 'added' then 'Kontak baru' when 'already_exists' then 'Sudah terdaftar' else note end as hasil,updated from ks_mail_jobs where user_id=${id}`;
      const consent =
        await db`select allowed,source,version,happened from ks_consent_log where user_id=${id} order by id desc limit 20`;
      const leads =
        await db`select p.id,p.service,p.status,p.created_at from ks_contact_links c join public_interest_leads p on p.id=c.lead_id where c.user_id=${id}`;
      const products =
        await db`select id,title from learning_products where state='published' order by title`;
      return reply({
        owner,
        me,
        leads,
        diagnosis,
        grants,
        orders,
        classes,
        history,
        audit,
        emails,
        sync,
        consent,
        products,
      });
    }
    if (get("monitor")) {
      if (!owner) return denied();
      const [control] =
        await db`select paused,heartbeat,problem,heartbeat>now()-interval '90 seconds' alive from ks_mail_control`;
      const queue =
        await db`select coalesce(outcome,case status when 'sent' then 'accepted' when 'sending' then 'processing' when 'pending' then case when available_at>now() then 'scheduled' else 'pending' end else status end) state,count(*) n,min(created_at) oldest from email_notification_outbox group by 1`;
      const failures =
        await db`select id,status,event_type,attempts,updated_at,case when last_error ~ '^HTTP [0-9]{3}$' then last_error else 'Periksa laporan penyedia' end issue from email_notification_outbox where status in ('failed','unknown') order by updated_at desc limit 50`;
      const blocked =
        await db`select email,reason,created_at from ks_suppression where confirmed_at is null and resolved_at is null order by created_at limit 100`;
      const sync =
        await db`select status,count(*) n from ks_mail_jobs group by status`;
      const journey =
        await db`select s.event,s.delay_minutes,case when s.enabled then 'Aktif' else 'Nonaktif' end state,
        (select count(*) from ks_service_ready r where r.event=s.event and not exists(select 1 from email_notification_outbox n where n.dedupe_key=r.dedupe)) ready,
        (select count(distinct c.user_id) from ks_mail_candidates c where c.event=s.event and not exists(select 1 from ks_mail_jobs j where j.user_id=c.user_id and j.list_id=c.list_id)) eligible
        from ks_service_mail s order by case s.event when 'member' then 1 when 'free' then 2 when 'order' then 3 else 4 end`;
      const config = (await getIntegrationConfig()).mailketing;
      return reply({
        memberMail: await memberMailReport(db, config.apiToken ?? ""),
        journey,
        control,
        queue,
        failures,
        blocked,
        sync,
        configured: !!(config.apiToken && config.fromEmail && config.fromName),
        enabled: await contactSyncActive(db),
      });
    }
    const [metrics] =
      await db`select count(*) total,count(*) filter(where created_at>=date_trunc('day',now(),'Asia/Jakarta')) today,count(*) filter(where created_at>=date_trunc('month',now(),'Asia/Jakarta')) as "month",count(*) filter(where active) active,count(*) filter(where not active) inactive,count(*) filter(where verified_at is null) unverified,count(*) filter(where access_kind='paid') paid,count(*) filter(where access_kind='free') free,count(*) filter(where test_state='yes') tested,count(*) filter(where test_state='no') untested,count(*) filter(where marketing='allowed') allowed,count(*) filter(where marketing='stopped') stopped from ks_member_index where not roles && array['admin','super_admin','branch_manager','instructor']`;
    const page = Math.max(1, Math.min(100000, parseInt(get("page")) || 1));
    const rows = await memberRows(db, params, page, 20);
    return reply({ metrics, rows, owner, page });
  } catch {
    return reply(
      { message: "Data belum tersedia. Periksa skema dan filter." },
      503,
    );
  }
}
export async function POST(req: Request) {
  const actor = await requireAdminRequest(req);
  if (!actor?.roles.includes("super_admin")) return denied();
  try {
    const b = await readBody(req),
      db = getDatabaseClient(),
      id = String(b.id || ""),
      action = String(b.action),
      reason = String(b.reason || "")
        .trim()
        .slice(0, 400),
      n = Number(b.item);
    if (reason.length < 4 || !b.confirmed) return fail();
    if (action === "workbook") {
      if (typeof b.filters !== "string" || b.filters.length > 4096)
        return fail();
      const rows = await memberRows(
        db,
        new URLSearchParams(b.filters),
        1,
        5001,
      );
      if (rows.length > 5000)
        return reply(
          {
            message:
              "Lebih dari 5.000 hasil. Persempit rentang tanggal lalu ekspor kembali.",
          },
          422,
        );
      if (!rows.length)
        return reply({ message: "Tidak ada member yang cocok." }, 422);
      const bytes = memberWorkbook(rows);
      await db`insert into platform_admin_audit(actor_id,action,target,details) values(${actor.userId},'growth.export','member-filter',${JSON.stringify({ reason, count: rows.length })}::text::jsonb)`;
      return new Response(new Uint8Array(bytes), {
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Cache-Control": "private, no-store",
          "Content-Disposition": "attachment; filename=member.xlsx",
        },
      });
    }
    const fp =
      action === "sync"
        ? fingerprint((await getIntegrationConfig()).mailketing.apiToken)
        : "";
    return await db.begin(async (q) => {
      let target = id;
      const check = (rows: readonly unknown[]) => {
        if (!rows.length) throw Error("Not eligible");
      };
      if (action === "pause" || action === "resume") {
        if (b.confirmed !== true) return fail();
        if (action === "resume") {
          const token = (await getIntegrationConfig()).mailketing.apiToken;
          if (!token) return reply({ message: "Simpan token Mailketing di Integrasi dahulu." }, 409);
          const rules = await q`select fingerprint from ks_mail_rules where list_id>0 for share`;
          if (!rules.length || rules.some(r => r.fingerprint !== fingerprint(token)))
            return reply({ message: "Periksa dan simpan list tujuan dengan token saat ini." }, 409);
        }
        const [schema] = await q`select exists(select from pg_attribute where attrelid='ks_mail_control'::regclass
          and attname='contact_sync' and not attisdropped) as ready`;
        if (!schema.ready) {
          await q`set local lock_timeout='2s'`;
          await q`alter table ks_mail_control add column if not exists contact_sync boolean`;
        }
        check(await q`update ks_mail_control set contact_sync=${action === "resume"} returning id`);
        target = "sync";
      } else if (action === "providerEvent") {
        if (
          !(await recordMailEvent(q, {
            email: id,
            type: b.kind,
            date: b.date,
            message_id: b.mid,
          }))
        )
          throw Error("Unknown or duplicate");
        target =
          "provider-event:" + createHash("sha256").update(id).digest("hex");
      } else if (action === "confirmStop") {
        check(
          await q`update ks_suppression set confirmed_at=now() where email=${id} and confirmed_at is null returning email`,
        );
        target =
          "provider-stop:" + createHash("sha256").update(id).digest("hex");
      } else if (action === "retry") {
        check(
          await q`update email_notification_outbox set status='pending',available_at=now(),attempts=0 where id=${n} and status='failed' and last_error ~ '^HTTP 4[0-9]{2}$' and last_error<>'HTTP 408' and (expires_at is null or expires_at>now()) returning id`,
        );
        target = "outbox:" + n;
      } else if (action === "export") {
        target = "member-page";
      } else {
        const [m] = await q`select * from ks_member_index where id=${id}`;
        if (!m || staff(m.roles) || id === actor.userId) return denied();
        const service = new LearningService({
          query: async (t, p = []) => [...(await q.unsafe(t, p as never[]))],
          transaction: (fn) =>
            fn({
              query: async (t, p = []) => [
                ...(await q.unsafe(t, p as never[])),
              ],
            }),
        });
        if (action === "linkLead") {
          check(
            await q`insert into ks_contact_links(lead_id,user_id,confirmed_by) select id,${id},${actor.userId} from public_interest_leads where id=${n} on conflict do nothing returning lead_id`,
          );
        } else if (action === "grant")
          await service.manualGrant(id, n, reason, actor.userId);
        else if (action === "repair") {
          check(
            await q`select 1 from learning_purchases p join commerce_orders o on p.order_id=o.id where o.id=${n} and p.user_id=${id} and o.state='issued' and not o.is_simulation and (select sum(amount) from commerce_ledger where order_id=o.id)=o.total and not exists(select from learning_grants where purchase_id=p.id)`,
          );
          await service.reconcile(n);
        } else if (action === "revoke" || action === "extend") {
          const days = Number(b.days);
          if (
            action === "extend" &&
            (!Number.isInteger(days) || days < 1 || days > 3650)
          )
            return fail();
          check(
            action === "revoke"
              ? await q`update learning_grants set status='revoked',reason=${reason} where id=${n} and user_id=${id} and status='active' returning id`
              : await q`update learning_grants set expires_at=greatest(expires_at,now())+${days}::int*interval '1 day',reason=${reason} where id=${n} and user_id=${id} and expires_at is not null and status='active' returning id`,
          );
          if (action === "extend")
            await q`insert into email_notification_outbox(event_type,recipient_email,subject,content,dedupe_key,created_by) select 'renewed',email,'Masa akses diperpanjang','Lihat masa akses terbaru pada Produk saya.',gen_random_uuid()::text,'rc1' from platform_users where id=${id} and verified_at is not null`;
        } else if (action === "suspend" || action === "restore") {
          if (m.roles.some((r: string) => !["member", "affiliate"].includes(r)))
            return denied();
          check(
            await q`update platform_users set active=${action === "restore"} where id=${id} and active<>${action === "restore"} returning id`,
          );
        } else if (action === "reset" || action === "verify") {
          const [a] = await q`select ks_issue_action(${id},${action}) aid`;
          if (!a.aid)
            return reply(
              {
                message:
                  "Periksa status verifikasi dan akun, atau tunggu dua menit.",
              },
              409,
            );
        } else if (action === "profile") {
          const name = String(b.name || "").trim(),
            phone = String(b.phone || "").replace(/^0/, "62");
          if (
            !name ||
            name.length > 120 ||
            (phone && !/^[1-9]\d{7,14}$/.test(phone))
          )
            return fail();
          await q`insert into platform_contact_profiles(user_id,display_name,whatsapp_phone) values(${id},${name},${phone}) on conflict(user_id) do update set display_name=excluded.display_name,whatsapp_phone=excluded.whatsapp_phone,updated_at=now()`;
        } else if (action === "tags") {
          const tags = Array.from(
            new Set(
              String(b.tags || "")
                .split(",")
                .map((t) => t.trim().slice(0, 50))
                .filter(Boolean),
            ),
          ).slice(0, 25);
          await q`insert into ks_member_details(user_id,tags) values(${id},${q.array(tags)}::text[]) on conflict(user_id) do update set tags=excluded.tags`;
        } else if (action === "sync") {
          check(
            await q`insert into ks_mail_jobs(user_id,event,list_id,fingerprint) select distinct on(c.list_id) c.user_id,c.event,c.list_id,c.fingerprint from ks_mail_candidates c join ks_member_index m on m.id=c.user_id where c.user_id=${id} and m.marketing='allowed' and c.fingerprint=${fp} order by c.list_id,c.event on conflict(user_id,list_id) do update set event=excluded.event,fingerprint=excluded.fingerprint,status='pending',attempts=0,ready=now(),updated=now(),note='Pemeriksaan ulang' where ks_mail_jobs.status in ('failed','cancelled') returning id`,
          );
        } else if (action !== "note") return fail();
        await q`insert into ks_member_history(user_id,actor,event,detail) values(${id},${actor.userId},${action},${reason})`;
      }
      await q`insert into platform_admin_audit(actor_id,action,target,details) values(${actor.userId},${"rc1." + action},${target},${JSON.stringify({ reason, item: n || null })}::text::jsonb)`;
      return reply({ message: "Tindakan dicatat. Periksa status terbaru." });
    });
  } catch {
    return fail();
  }
}
