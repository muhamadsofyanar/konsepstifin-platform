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
  const profile = memberId
    ? await getDatabaseClient()`SELECT c.display_name,c.whatsapp_phone,ARRAY(SELECT DISTINCT g.product_id::text FROM learning_grants g WHERE g.user_id=u.id AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now())) AS ids FROM platform_users u LEFT JOIN platform_contact_profiles c ON c.user_id=u.id WHERE u.id=${memberId}`
        .then((rows) => rows[0])
        .catch(() => null)
    : null;
  return (
    <LearningPortal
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
