import {
  learningGuard,
  learningJson as reply,
  learningFailure,
} from "@/lib/learning-http";
import { getDatabaseClient } from "@/lib/article-store";
import { validateCopy } from "@/lib/site-copy";
import { readSite } from "@/lib/site-store";
export async function POST(request: Request) {
  try {
    const guard = await learningGuard(request, true, true);
    if (guard.response) return guard.response;
    if (!guard.principal.roles.includes("super_admin"))
      return reply({ message: "Khusus superadmin." }, 403);
    if (
      !request.headers.get("content-type")?.startsWith("application/json") ||
      Number(request.headers.get("content-length")) > 48000
    )
      return reply({ message: "Format atau ukuran data tidak sesuai." }, 400);
    const { key, body, version } = await request.json();
    if (
      typeof key !== "string" ||
      !/^(home|[1-9]\d{0,12})$/.test(key) ||
      !Number.isSafeInteger(version) ||
      version < 0
    )
      return reply({ message: "Halaman tidak valid." }, 400);
    const sql = getDatabaseClient();
    const product =
      key === "home"
        ? null
        : (
            await sql`SELECT kind FROM learning_products WHERE id=${key} AND state<>'archived'`
          )[0];
    if (key !== "home" && !product)
      return reply({ message: "Produk tidak tersedia." }, 404);
    let copy;
    try {
      copy = validateCopy(product ? String(product.kind) : "home", body);
    } catch (e) {
      return reply({ message: (e as Error).message }, 400);
    }
    if (
      copy.featured &&
      !(
        await sql`SELECT id FROM learning_products WHERE id=${copy.featured} AND state='published' AND source_product_key IS NULL`
      ).length
    )
      return reply({ message: "Pilih produk digital terbit." }, 400);
    await sql`CREATE TABLE IF NOT EXISTS ks_site_copy(page_key text PRIMARY KEY,body jsonb NOT NULL,previous jsonb,version integer NOT NULL,updated_at timestamptz NOT NULL DEFAULT now())`;
    const actor = guard.principal.userId;
    const saved = await sql.begin(async (tx) => {
      const rows =
        version === 0
          ? await tx`INSERT INTO ks_site_copy(page_key,body,version) VALUES(${key},${tx.json(copy)},1) ON CONFLICT DO NOTHING RETURNING version`
          : await tx`UPDATE ks_site_copy SET previous=body,body=${tx.json(copy)},version=version+1,updated_at=now() WHERE page_key=${key} AND version=${version} RETURNING version`;
      if (!rows.length) return false;
      await tx`INSERT INTO learning_audit(actor,action,entity,payload) VALUES(${actor},'site.publish',${key},${tx.json({ version: version + 1 })})`;
      return true;
    });
    if (!saved)
      return reply(
        { message: "Halaman telah berubah. Muat ulang sebelum menyimpan." },
        409,
      );
    return reply({ revision: await readSite(key) });
  } catch (e) {
    if ((e as { code?: string }).code === "42501")
      return reply(
        {
          message:
            "Akses penyimpanan ditolak. Periksa izin tabel ks_site_copy.",
        },
        503,
      );
    return learningFailure(e);
  }
}
