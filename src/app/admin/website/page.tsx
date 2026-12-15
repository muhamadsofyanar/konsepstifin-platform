import { redirect } from "next/navigation";
import { getAdminPrincipal } from "@/lib/admin-auth";
import { getLearningService } from "@/lib/learning-store";
import { readSite } from "@/lib/site-store";
import { productPath } from "@/lib/product-links";
import Editor from "./editor";
import "./website.css";
export const dynamic = "force-dynamic";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ produk?: string }>;
}) {
  const admin = await getAdminPrincipal();
  if (!admin) redirect("/admin/login");
  if (!admin.roles.includes("super_admin")) redirect("/admin");
  const key = (await searchParams).produk || "home";
  const items = (await getLearningService().catalog(true))
    .filter((p) => p.state !== "archived")
    .map((p) => ({
      id: String(p.id),
      title: String(p.title),
      kind: String(p.kind),
      url: productPath(p),
      featured: !p.source_product_key && p.state === "published",
    }));
  if (key !== "home" && !items.some((p) => p.id === key))
    redirect("/admin/website");
  const revision = await readSite(key).catch(() => null);
  return (
    <main className="portal-page">
      <h1>Editor website</h1>
      {revision ? (
        <Editor key={key} pageKey={key} initial={revision} items={items} />
      ) : (
        <p role="alert">Data belum dapat dimuat. Periksa koneksi database.</p>
      )}
    </main>
  );
}
