import { getDatabaseClient } from "@/lib/article-store";
import { redirect } from "next/navigation";
import { oldProductPath } from "@/lib/product-links";
import { getAccountPrincipal } from "@/lib/identity/server";
import LearningPortal from "./portal";
import "./learning.css";
export const dynamic = "force-dynamic";
export const metadata = {
  robots: { index: false, follow: true },
  alternates: { canonical: "/belajar" },
  title: "Kelas dan Produk Digital | KonsepSTIFIn",
  description:
    "Temukan kelas dan materi KonsepSTIFIn. Belajar melalui satu akun dan lanjutkan progres Anda.",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  let signedIn = false;
  let memberId = "";
  let roles: readonly string[] = [];
  try {
    const p = await getAccountPrincipal();
    signedIn = !!p?.active && !!p?.sessionValid;
    roles = p?.roles ?? [];
    if (signedIn && p) memberId = p.userId;
  } catch {}
  const params = await searchParams;
  if (params.product && /^[a-zA-Z0-9-]{1,100}$/.test(params.product))
    redirect(oldProductPath(params.product, params.kind));
  const tab = params.tab;
  if (
    !signedIn &&
    ["classes", "support", "orders", "certificates"].includes(tab ?? "")
  )
    redirect("/akun/login?next=" + encodeURIComponent("/belajar?tab=" + tab));
  // Only send titles and IDs for personal notes on currently accessible lessons, never the text.
  const notes = memberId && (!tab||tab==="classes")
    ? await getDatabaseClient()`SELECT l.product_id::text AS product,l.id::text AS lesson,l.title
        FROM ks_study_marks m JOIN learning_lessons l ON l.id::text=m.target
        JOIN learning_products p ON p.id=l.product_id AND p.state<>'draft'
        WHERE m.user_id=${memberId} AND m.kind='note' AND l.state='published'
        AND COALESCE(trim(l.body),'') !~* '^(Video sementara untuk uji tampilan|Materi latihan sementara untuk )'
        AND EXISTS(SELECT 1 FROM learning_grants g WHERE g.user_id=m.user_id AND g.product_id=l.product_id
          AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now())
          AND (l.preview OR g.started_at+l.unlock_days*interval '24 hours'<=now()))
        ORDER BY m.updated_at DESC LIMIT 100`.then(rows=>rows.map(r=>({product:String(r.product),lesson:String(r.lesson),title:String(r.title)}))).catch(()=>null)
    : [];
  const profile = memberId && tab==="catalog"
    ? await getDatabaseClient()`SELECT c.display_name,c.whatsapp_phone,ARRAY(SELECT DISTINCT g.product_id::text FROM learning_grants g WHERE g.user_id=u.id AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now())) AS ids FROM platform_users u LEFT JOIN platform_contact_profiles c ON c.user_id=u.id WHERE u.id=${memberId}`
        .then((rows) => rows[0])
        .catch(() => null)
    : null;
  return (
    <LearningPortal owner={memberId} notes={notes}
      contact={
        profile
          ? {
              name: String(profile.display_name ?? ""),
              phone: String(profile.whatsapp_phone ?? ""),
            }
          : undefined
      }
      ownedIds={profile?.ids?.map(Number)}
      key={(tab ?? "classes") + "-" + (params.jenis ?? "all")}
      signedIn={signedIn}
      roles={roles}
      initialTab={tab}
      initialProduct={params.product}
      initialKind={params.jenis}
    />
  );
}
