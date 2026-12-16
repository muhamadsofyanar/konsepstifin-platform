import { getAccountPrincipal } from "@/lib/identity/server";
import { getDatabaseClient } from "@/lib/article-store";
import { resolveAccountOrigin } from "@/lib/account-origin";
import { wibDay } from "@/lib/pace";
import { readAdminJson } from "@/lib/admin-json";
const reply = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
async function work(request?: Request) {
  if (request && !(await resolveAccountOrigin(request))) return reply({}, 403);
  const p = await getAccountPrincipal();
  if (
    !p?.sessionValid ||
    !p.active ||
    !p.roles.some((r) => ["promoter", "affiliate"].includes(r))
  )
    return reply({}, 403);
  const day = wibDay();
  try {
    const sql = getDatabaseClient();
    if (request) {
      const b = await readAdminJson(request, 1024).catch(() => null);
      if (
        !b ||
        b.day !== day ||
        typeof b.task !== "string" ||
        !["tes-personal", "calon-promotor", "ebook-pg", "customer"].includes(
          b.task,
        ) ||
        typeof b.done !== "boolean"
      )
        return reply({}, 400);
      if (b.done)
        await sql`INSERT INTO ks_partner_work VALUES(${p.userId},${day},${b.task}) ON CONFLICT DO NOTHING`;
      else
        await sql`DELETE FROM ks_partner_work WHERE user_id=${p.userId} AND work_day=${day} AND task=${b.task}`;
    }
    const rows =
      await sql`SELECT task FROM ks_partner_work WHERE user_id=${p.userId} AND work_day=${day}`;
    return reply({ day, items: rows.map((r) => r.task) });
  } catch {
    return reply({}, 503);
  }
}
export async function GET() {
  return work();
}
export async function POST(request: Request) {
  return work(request);
}
