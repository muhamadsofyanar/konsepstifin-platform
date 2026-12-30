import { getAdminPrincipal } from "@/lib/admin-auth";
import { requireAdminRequest } from "@/lib/admin-request";
import { readAdminJson } from "@/lib/admin-json";
import { getDatabaseClient } from "@/lib/article-store";
import { keys, validLetter, renderLetter, type Key } from "@/lib/email-studio";
import { journeySteps, letterId, journeyHtml } from "@/lib/education-series";
import {
  audience,
  digest,
  preferences,
  queueBroadcast,
  readyLinks,
  savePreference,
} from "@/lib/mail-center";
import { mailketingStatus, sendMailketingEmail } from "@/lib/mailketing-client";
const reply = (data: object, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const fail = (message: string, status = 400) => reply({ message }, status);
export async function GET() {
  const actor = await getAdminPrincipal();
  if (!actor?.roles.includes("super_admin"))
    return fail("Khusus Super Admin.", 403);
  try {
    const db = getDatabaseClient();
    const prefs = await preferences(db);
    const [summary] =
      await db`select count(*) filter(where status='sent')::int accepted,count(*) filter(where status in ('pending','sending'))::int pending,count(*) filter(where status in ('failed','unknown'))::int review from email_notification_outbox where created_at>=now()-interval '30 days'`;
    const [contacts] =
      await db`select count(distinct user_id)::int total from ks_mail_jobs where status='done'`;
    const history =
      await db`select split_part(dedupe_key,':',2) as campaign,subject,min(created_at) created,
 min(available_at) scheduled,count(*)::int total,count(*) filter(where status='pending')::int pending,
 count(*) filter(where status='sending')::int sending,count(*) filter(where status='sent')::int accepted,
 count(*) filter(where status in ('failed','unknown'))::int review,count(*) filter(where status='expired')::int skipped
 from email_notification_outbox where created_by='broadcast' group by 1,2 order by min(created_at) desc limit 50`;
    return reply({
      study: prefs.study,
      series: prefs.series,
      sync: prefs.sync,
      summary,
      contacts: contacts.total,
      history,
      links: readyLinks(),
      configured: (await mailketingStatus()).configured,
    });
  } catch {
    return fail(
      "Ringkasan belum tersedia. Periksa koneksi dan tabel email.",
      503,
    );
  }
}
export async function POST(req: Request) {
  const actor = await requireAdminRequest(req);
  if (!actor?.roles.includes("super_admin"))
    return fail("Khusus Super Admin.", 403);
  const b = await readAdminJson(req, 48000).catch(() => null);
  if (!b) return fail("Permintaan tidak valid.");
  const { action, enabled, day, campaign } = b;
  const key = b.event as Key;
  const validDay =
    keys.includes(key) && journeySteps(key).some((s) => s.day === day);
  try {
    const db = getDatabaseClient();
    const confirmed = b.confirmed === true;
    if (
      action === "cancel" &&
      confirmed &&
      typeof campaign === "string" &&
      /^[a-f0-9]{64}$/.test(campaign)
    ) {
      return await db.begin(async (q) => {
        const rows =
          await q`update email_notification_outbox set status='expired',outcome='cancelled',updated_at=now() where created_by='broadcast' and split_part(dedupe_key,':',2)=${campaign} and status='pending' returning id`;
        await q`insert into platform_admin_audit(actor_id,action,target) values(${actor.userId},'mail.broadcast.cancel',${campaign})`;
        return reply({
          message:
            rows.length +
            " pesan menunggu dibatalkan. Pesan yang sedang diproses tidak dapat ditarik.",
        });
      });
    }
    if (
      (action === "series" || action === "study") &&
      typeof enabled === "boolean" &&
      confirmed
    ) {
      if (enabled && !(await mailketingStatus()).configured)
        return fail("Lengkapi token dan pengirim di Integrasi.");
      if (
        enabled &&
        action === "series" &&
        (!readyLinks() || !(await preferences(db)).sync)
      )
        return fail(
          "Aktifkan sinkronisasi kontak dan periksa konfigurasi tautan berhenti berlangganan.",
        );
      await db.begin(async (q) => {
        await savePreference(q, action, enabled);
        if (!enabled)
          await q`update email_notification_outbox set status='expired',outcome='cancelled',updated_at=now() where created_by=${action === "study" ? "study" : "edu90"} and status='pending'`;
        await q`insert into platform_admin_audit(actor_id,action,target) values(${actor.userId},${"mail." + action},${enabled ? "on" : "off"})`;
      });
      return reply({
        message: enabled
          ? "Aktif untuk jadwal berikutnya."
          : "Dijeda. Pesan yang terlewat tidak dirapel.",
      });
    }
    if (!validLetter(b.letter))
      return fail("Lengkapi subjek, judul, isi, dan teks tombol.");
    const { subject, title, body, cta } = b.letter;
    const letter = { subject, title, body, cta };
    if (action === "save" && validDay && confirmed) {
      const id = letterId(key, Number(day));
      await db.begin(async (q) => {
        await savePreference(q, id, letter);
        await q`insert into platform_admin_audit(actor_id,action,target) values(${actor.userId},'mail.series.edit',${id})`;
      });
      return reply({
        message: "Naskah tersimpan untuk pengiriman berikutnya.",
      });
    }
    if (
      action === "test" &&
      confirmed &&
      (validDay || b.event === "broadcast")
    ) {
      const [log] =
        await db`insert into platform_admin_audit(actor_id,action,target)
 select ${actor.userId}::uuid,'mail.preview',${String(b.event)}::text where not exists(select from platform_admin_audit where actor_id=${actor.userId} and action='mail.preview' and created_at>now()-interval '30 seconds') returning id`;
      if (!log) return fail("Tunggu 30 detik sebelum menguji lagi.", 429);
      try {
        const result = await sendMailketingEmail({
          recipient: actor.email,
          subject: "[Uji] " + subject,
          content: validDay
            ? journeyHtml(key, Number(day), letter)
            : renderLetter("member", letter, true),
        });
        return result.success
          ? reply({ message: "Email uji diterima API untuk akun Anda." })
          : fail("Email uji ditolak penyedia.", 502);
      } catch {
        return fail(
          "Status uji belum pasti. Periksa kotak masuk sebelum mengulang.",
          502,
        );
      }
    }
    if (action !== "preview" && action !== "queue")
      return fail("Tindakan tidak valid.");
    if (!readyLinks() || !(await mailketingStatus()).configured)
      return fail("Periksa pengirim dan tautan berhenti berlangganan.");
    const time =
      typeof b.at === "string" && b.at
        ? Date.parse(b.at)
        : action === "preview"
          ? Date.now()
          : NaN;
    if (
      !Number.isFinite(time) ||
      time < Date.now() - (action === "preview" ? 1000 : 300000)
    )
      return fail("Jadwal sudah lewat. Tinjau kembali.");
    const at = new Date(time).toISOString();
    if (action === "preview") {
      const rows = await audience(db, at);
      return reply({
        at,
        count: rows.length,
        proof: digest([letter, at, rows]),
        message: rows.length
          ? "Periksa jadwal dan jumlah penerima."
          : "Belum ada penerima yang memenuhi syarat.",
      });
    }
    if (!confirmed || typeof b.proof !== "string")
      return fail("Tinjau penerima dahulu.");
    const proof = b.proof;
    return await db.begin(async (q) => {
      const count = await queueBroadcast(q, at, letter, proof);
      if (!count)
        return fail("Penerima atau naskah berubah. Tinjau kembali.", 409);
      await q`insert into platform_admin_audit(actor_id,action,target,details) values(${actor.userId},'mail.broadcast.queue',${digest([letter, at])},${JSON.stringify({ count, at })}::text::jsonb)`;
      return reply({ message: count + " pesan masuk antrean." });
    });
  } catch {
    return fail(
      "Belum tersimpan. Periksa riwayat dan akses database sebelum mengulang.",
      503,
    );
  }
}
