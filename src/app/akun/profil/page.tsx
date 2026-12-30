import { ordinaryMember } from "@/lib/ordinary-member";
import MemberMenu from "../components/member-menu";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getDatabaseClient } from "@/lib/article-store";
import { getAccountPrincipal } from "@/lib/identity/server";
import { methods } from "@/lib/identity/alternative";
import MailStop from './mail-stop';
import Profile from "./profile";
export default async function Page() {
  const p = await getAccountPrincipal();
  if (!p?.sessionValid || !p.active)
    redirect("/akun/login?next=%2Fakun%2Fprofil");
  const subscribed=await Promise.resolve().then(async()=> (await getDatabaseClient()`select 1 from ks_mail_opt where user_id=${p.userId} and stopped_at is null`).length>0).catch(()=>false);
  const row = await Promise.resolve()
    .then(async () => {
      const sql = getDatabaseClient();
      const [r] =
        await sql`SELECT to_jsonb(c)->>'district' AS district,to_jsonb(c)->>'reading_type' AS reading_type,
 to_jsonb(c)->>'province' AS province,to_jsonb(c)->>'city' AS city,c.display_name,c.whatsapp_phone,
 to_jsonb(c)->>'avatar' AS avatar,to_jsonb(c)->>'bio' AS bio,to_jsonb(c)->>'referral_target' AS referral_target,
 (SELECT count(*)=2 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='platform_contact_profiles' AND column_name IN ('province','city')) AS region_ready,
 (SELECT count(*)=2 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='platform_contact_profiles' AND column_name IN ('district','reading_type')) AS preferences_ready,
 (SELECT count(*)=3 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='platform_contact_profiles' AND column_name IN ('avatar','bio','referral_target')) AS extra_ready
 FROM platform_users u LEFT JOIN platform_contact_profiles c ON c.user_id=u.id WHERE u.id=${p.userId}`;
      if (!r) return null;
      const learning =
        await sql`SELECT phone FROM platform_learning_alerts WHERE user_id=${p.userId}`.catch(
          () => null,
        );
      const service =
        await sql`SELECT phone FROM member_service_alerts WHERE user_id=${p.userId}`.catch(
          () => null,
        );
      return {
        ...r,
        suggestion: (!r.display_name || !r.whatsapp_phone) ? (await sql`SELECT o.customer_name AS name,o.customer_phone AS phone FROM learning_purchases lp JOIN commerce_orders o ON o.id=lp.order_id WHERE lp.user_id=${p.userId} AND o.customer_name<>'' AND o.customer_phone<>'' ORDER BY lp.created_at DESC LIMIT 1`.catch(()=>[]))[0]??null : null,
        avatar: r.avatar,
        learningReady: !!learning,
        phone: learning?.[0]?.phone || "",
        serviceReady: !!service,
        servicePhone: service?.[0]?.phone || "",
      };
    })
    .catch((e) => {
      console.error("profile.load", e?.code);
      return null;
    });
  return (
    <main className="portal-shell"><MemberMenu roles={p.roles} active="/akun/profil"/><section className="ks-connect ks-profile">
      <h1>Profil saya</h1>
      {row ? (
        <Profile
          key={String(row.avatar ?? "").length + String(row.phone)}
          initial={row}
          email={p.email ?? ""}
          enabled={methods().wa && process.env.LEARNING_WA_ALERTS === "true"}
          partner={p.roles.some((r) => ["affiliate", "promoter"].includes(r))}
        />
      ) : (
        <p>
          Profil belum dapat dimuat. <Link href="/akun/profil">Coba lagi</Link>{" "}
          atau <Link href="/kontak">hubungi tim</Link>.
        </p>
      )}
      {ordinaryMember(p.roles)&&<Link href="/akun#fokus-belajar">Atur minat belajar</Link>}
      <Link href="/akun/metode-masuk">Kelola metode masuk</Link>
    <a href="/akun/keamanan">Keamanan dan preferensi email</a>{subscribed&&<MailStop/>}</section></main>
  );
}
