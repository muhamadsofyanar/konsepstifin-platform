import { getDatabaseClient } from "@/lib/article-store";
import { getAccountPrincipal } from "@/lib/identity/server";
import { resolveAccountOrigin } from "@/lib/account-origin";
import { readBody } from "@/lib/identity/http";
import { verifyPassword, hashPassword } from "@/lib/identity/password";
import { checkAction, actionURL } from "@/lib/identity/action-link";
import { checkRateLimit } from "@/lib/rate-limit";
const reply = (message: string, status = 200, data: object = {}) =>
  Response.json(
    { message, ...data },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
const invalid = () =>
  reply("Tautan tidak berlaku atau sudah digunakan. Minta tautan baru.", 400);
export async function GET() {
  try {
    const p = await getAccountPrincipal();
    if (!p?.active || !p.sessionValid)
      return reply("Masuk terlebih dahulu.", 401);
    const [me] =
      await getDatabaseClient()`select email,verified_at,password_ready,methods,marketing,interests,goal,test_state,workshops,alias,access_kind,roles,last_login_at from ks_member_index where id=${p.userId}`;
    return me
      ? reply("", 200, { me })
      : reply("Halaman ini khusus member.", 403);
  } catch {
    return reply("Pengaturan belum tersedia.", 503);
  }
}
export async function POST(req: Request) {
  if (!(await resolveAccountOrigin(req)))
    return reply("Buka situs resmi untuk melanjutkan.", 403);
  if (!checkRateLimit(req, "account-security", 20, 900000).allowed)
    return reply("Tunggu 15 menit lalu coba lagi.", 429);
  try {
    const b = await readBody(req),
      db = getDatabaseClient();
    const action = String(b.action);
    if (action === "request") {
      const email = String(b.email).trim().toLowerCase();
      if (email.length > 254 || !/^\S+@\S+\.\S+$/.test(email))
        return reply("Periksa alamat email.", 400);
      await db`select ks_issue_action(id,case when verified_at is null then 'verify' else 'reset' end) from platform_users u where email=${email} and exists(select from platform_user_roles where user_id=u.id and role='member')`;
      return reply(
        "Jika akun memenuhi syarat, periksa email dan folder spam. Bila alamat belum terverifikasi, verifikasi dahulu lalu minta reset kembali.",
      );
    }
    if (["verify", "reset", "stop"].includes(action)) {
      const id = checkAction(String(b.token));
      if (!id) return invalid();
      return await db.begin(async (q) => {
        const [u] =
          await q`select u.id,u.email,u.active from platform_users u join ks_actions a on u.id=a.user_id and a.email=u.email where a.id=${id} and a.purpose=${action} and a.used_at is null and a.expires_at>now() for update of u`;
        if (!u || (!u.active && action !== "stop")) return invalid();
        if (
          action === "reset" &&
          (
            await q`select 1 from platform_user_roles where user_id=${u.id} and role in ('admin','super_admin')`
          ).length
        )
          return invalid();
        const hash = action === "reset" ? await hashPassword(b.password) : null;
        const rows =
          await q`update ks_actions set used_at=now() where id=${id} and used_at is null and expires_at>now() returning id`;
        if (!rows.length) return invalid();
        if (action === "verify")
          await q`update platform_users set verified_at=now() where id=${u.id}`;
        if (hash)
          await q`update platform_users set password_hash=${hash} where id=${u.id}`;
        if (action === "stop")
          await q`update ks_mail_opt set stopped_at=now(),source='link' where user_id=${u.id} and stopped_at is null`;
        await q`insert into ks_member_history(user_id,event) values(${u.id},${action})`;
        return reply(
          action === "verify"
            ? "Email terverifikasi. Silakan masuk."
            : hash
              ? "Kata sandi berubah. Silakan masuk kembali."
              : "Izin dicabut di platform. Penghentian di penyedia perlu dikonfirmasi.",
        );
      });
    }
    const p = await getAccountPrincipal();
    if (!p?.active || !p.sessionValid) return reply("Masuk kembali.", 401);
    const uid = p.userId;
    return await db.begin(async (q) => {
      const [u] =
        await q`select * from platform_users u where id=${uid} and active and exists(select from platform_user_roles where user_id=u.id and role='member') and not exists(select from platform_user_roles where user_id=u.id and role in ('admin','super_admin')) for update`;
      if (!u) return reply("Akses terbatas untuk member.", 403);
      if (action === "resend") {
        const [result] = await q`select ks_issue_action(${uid},'verify') as id`;
        return reply(
          result.id
            ? "Permintaan verifikasi masuk antrean."
            : "Sudah terverifikasi atau tunggu dua menit.",
        );
      } else if (action === "password") {
        if (
          typeof b.current !== "string" ||
          !(await verifyPassword(b.current, u.password_hash))
        )
          return reply(
            "Sandi lama tidak cocok. Gunakan pemulihan email jika belum membuat sandi.",
            400,
          );
        await q`update platform_users set password_hash=${await hashPassword(b.password)} where id=${uid}`;
      } else if (action === "preferences") {
        const interests = [
          "Parenting",
          "Pendidikan",
          "Karier",
          "Keluarga",
          "Bisnis",
          "Pengembangan diri",
          "Promotor",
        ].filter((x) => Array.isArray(b.interests) && b.interests.includes(x));
        if (!["yes", "no", "unknown"].includes(b.test))
          return reply("Periksa status tes.", 400);
        await q`insert into ks_member_details(user_id,goal,interests,test_state,workshops) values(${uid},${String(b.goal).slice(0, 300)},${q.array(interests)}::text[],${b.test},${String(b.workshops).slice(0, 300)}) on conflict(user_id) do update set goal=excluded.goal,interests=excluded.interests,test_state=excluded.test_state,workshops=excluded.workshops`;
        if (
          (
            await q`select 1 from information_schema.columns where table_schema=current_schema() and table_name='platform_contact_profiles' and column_name='reading_type'`
          ).length
        ) {
          await q`update platform_contact_profiles set reading_type=case when ${b.test}='yes' then case when reading_type in ('','untested') then 'tested' else reading_type end when ${b.test}='no' then 'untested' else '' end where user_id=${uid} and reading_type in ('','tested','untested')`;
        }
      } else if (action === "optin" && b.agree === true) {
        if (!u.verified_at)
          return reply("Verifikasi email terlebih dahulu.", 400);
        const blocked =
          await q`select 1 from ks_suppression where email=${u.email} and resolved_at is null and (reason<>'unsubscribe' or confirmed_at is null)`;
        if (blocked.length)
          return reply(
            "Hubungi bantuan untuk memeriksa status penghentian sebelumnya.",
            409,
          );
        await q`update ks_suppression set resolved_at=now() where email=${u.email} and reason='unsubscribe' and confirmed_at is not null`;
        await q`insert into ks_mail_opt(user_id,email,source) values(${uid},${u.email},'preferences') on conflict(user_id) do update set email=excluded.email,source=excluded.source,agreed_at=now(),stopped_at=null where ks_mail_opt.stopped_at is not null`;
      } else if (action === "optout") {
        await q`update ks_mail_opt set stopped_at=now(),source='preferences' where user_id=${uid} and stopped_at is null`;
      } else if (action === "link") {
        const [row] = await q`select ks_issue_action(${uid},'stop') as id`;
        if (!row.id)
          return reply("Tunggu dua menit sebelum meminta tautan baru.", 429);
        return reply(
          "Tautan pribadi berlaku satu tahun. Jangan membagikannya.",
          200,
          { url: actionURL("stop", row.id) },
        );
      } else return reply("Pilihan tidak valid.", 400);
      await q`insert into ks_member_history(user_id,event) values(${uid},${action})`;
      return reply(
        action === "password"
          ? "Sandi berhasil diubah. Masuk kembali."
          : action === "optout"
            ? "Izin lokal dicabut. Penghentian eksternal menunggu konfirmasi."
            : "Perubahan disimpan.",
      );
    });
  } catch {
    return reply("Permintaan gagal. Periksa isian dan coba kembali.", 400);
  }
}
