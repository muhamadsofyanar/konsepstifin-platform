import { getPromoterPortal } from "@/lib/network-store";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAccountPrincipal } from "@/lib/identity/server";
import { safeReturnPath } from "@/lib/product-links";
import PartnerHub from "./hub";
import "../../belajar/learning.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Pusat Mitra & Akuisisi Klien | KonsepSTIFIn",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; kit?: string }>;
}) {
  const { tab, kit } = await searchParams;
  const campaign =
    typeof kit === "string" &&
    ["tes-personal", "calon-promotor", "member", "ebook-pg", "customer"].includes(kit)
      ? kit
      : undefined;
  const destination = safeReturnPath(
    "/akun/mitra" + (tab ? "?tab=" + tab : ""),
  );
  const p = await getAccountPrincipal();
  if (!p?.active || !p.sessionValid)
    redirect(
      "/akun/login?next=" +
        encodeURIComponent(
          destination === "/akun" ? "/akun/mitra" : destination,
        ),
    );
  if (!p.roles.some((r) => ["promoter", "affiliate"].includes(r)))
    return (
      <main className="learning-app">
        <h1>Akses mitra diperlukan</h1>
        <Link href="/akun">Kembali ke akun</Link>
      </main>
    );
  const portal =
    p.roles.includes("promoter") && (!tab || tab === "growth")
      ? await getPromoterPortal(p.userId, "", 1, true).catch(() => null)
      : null;
  return (
    <PartnerHub
      pipeline={
        portal
          ? {
              due: portal.due,
              fresh: portal.fresh,
              today: portal.today,
              upcoming: portal.upcoming,
              unscheduled: portal.unscheduled,
            }
          : null
      }
      key={(tab ?? "growth") + (campaign ?? "")}
      kit={campaign}
      roles={p.roles}
      initialTab={tab}
    />
  );
}
