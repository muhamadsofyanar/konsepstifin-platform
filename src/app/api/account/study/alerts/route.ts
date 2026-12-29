import { getAccountPrincipal } from "@/lib/identity/server";
import { resolveAccountOrigin } from "@/lib/account-origin";
import { getDatabaseClient } from "@/lib/article-store";
import { readAdminJson } from "@/lib/admin-json";
import { checkRateLimit } from "@/lib/rate-limit";
const reply = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function GET() {
  try {
    const p = await getAccountPrincipal();
    if (!p?.active || !p.sessionValid) return reply({}, 401);
    const [row] =
      await getDatabaseClient()`SELECT count(*)::integer AS unread FROM learning_notifications WHERE user_id=${p.userId} AND id>COALESCE((SELECT value::bigint FROM ks_study_marks WHERE user_id=${p.userId} AND kind='goal' AND target='alerts'),0)`;
    return reply({ unread: row.unread });
  } catch {
    return reply({}, 503);
  }
}
export async function PUT(request: Request) {
  try {
    const p = await getAccountPrincipal();
    if (!p?.active || !p.sessionValid) return reply({}, 401);
    if (!(await resolveAccountOrigin(request))) return reply({}, 403);
    if (!checkRateLimit(request, "study-alerts", 30, 60000).allowed)
      return reply({}, 429);
    const body = await readAdminJson(request, 1024).catch(() => null);
    if (
      typeof body?.through !== "string" ||
      !/^[1-9]\d{0,17}$/.test(body.through)
    )
      return reply({}, 400);
    const [saved] =
      await getDatabaseClient()`INSERT INTO ks_study_marks (user_id,kind,target,value)
 SELECT user_id,'goal','alerts',id::text FROM learning_notifications WHERE user_id=${p.userId} AND id=${body.through}::bigint
 ON CONFLICT(user_id,kind,target) DO UPDATE SET value=GREATEST(ks_study_marks.value::bigint,EXCLUDED.value::bigint)::text,updated_at=now()
 RETURNING value`;
    return saved ? reply({ saved: true }) : reply({}, 404);
  } catch {
    return reply({}, 503);
  }
}
