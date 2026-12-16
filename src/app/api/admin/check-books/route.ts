import { getAdminPrincipal } from "@/lib/admin-auth";
import { getDatabaseClient } from "@/lib/article-store";
import { readPrivate } from "@/lib/pg-store";
import { safePrivatePath } from "@/lib/learning-service";
import { realpath, open } from "node:fs/promises";
import path from "node:path";
export const dynamic = "force-dynamic";
const reply = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
async function verify(file: unknown) {
  const relative = safePrivatePath(file);
  if (!relative) return false;
  let head: Buffer;
  if (relative.startsWith("db19/") || relative.startsWith("pg19/")) {
    head = (await readPrivate(relative)).subarray(0, 5);
  } else {
    const root = await realpath(
      /* turbopackIgnore: true */ process.env.LEARNING_STORAGE_PATH ||
        path.join(process.cwd(), "storage/learning"),
    );
    const resolved = await realpath(
      /* turbopackIgnore: true */ path.join(root, relative),
    );
    if (!resolved.startsWith(root + path.sep)) return false;
    const handle = await open(/* turbopackIgnore: true */ resolved, "r");
    try {
      if (!(await handle.stat()).isFile()) return false;
      const buffer = Buffer.alloc(5);
      head = buffer.subarray(0, (await handle.read(buffer, 0, 5, 0)).bytesRead);
    } finally {
      await handle.close();
    }
  }
  return (
    head.length > 0 &&
    (!relative.toLowerCase().endsWith(".pdf") || head.toString() === "%PDF-")
  );
}
export async function GET() {
  const actor = await getAdminPrincipal();
  if (!actor?.roles.includes("super_admin")) return reply({}, 403);
  try {
    const rows =
      await getDatabaseClient()`SELECT p.id,p.title,l.file_path FROM learning_products p LEFT JOIN learning_lessons l ON l.product_id=p.id AND l.state='published' AND l.kind='file' WHERE p.kind='ebook' AND p.state='published' AND p.source_product_key IS NULL ORDER BY p.id,l.id`;
    const books = new Map<string, { title: string; ok: boolean }>();
    for (const row of rows) {
      const id = String(row.id);
      const ok = await verify(row.file_path).catch(() => false);
      books.set(id, {
        title: String(row.title),
        ok: ok && books.get(id)?.ok !== false,
      });
    }
    return reply({
      count: books.size,
      failed: [...books.values()].filter((b) => !b.ok).map((b) => b.title),
    });
  } catch {
    return reply({}, 503);
  }
}
