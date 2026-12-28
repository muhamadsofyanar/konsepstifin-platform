import { getAccountPrincipal } from "@/lib/identity/server";
import { resolveAccountOrigin } from "@/lib/account-origin";
import { getDatabaseClient } from "@/lib/article-store";
import { readAdminJson } from "@/lib/admin-json";
import { validMark } from "@/lib/member-study";
import { checkRateLimit } from "@/lib/rate-limit";
const reply = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const unavailable = () =>
  reply({ message: "Penyimpanan belajar belum tersedia." }, 503);
export async function GET(request: Request) {
  try {
    const p = await getAccountPrincipal();
    if (!p?.active || !p.sessionValid) return reply({}, 401);
    const sql = getDatabaseClient();
    const lesson = new URL(request.url).searchParams.get("lesson");
    if (lesson !== null && !/^[1-9]\d{0,14}$/.test(lesson))
      return reply({}, 400);
    const marks = lesson
      ? await sql`SELECT kind,target,value FROM ks_study_marks WHERE user_id=${p.userId} AND (
          (kind IN ('note','page') AND target=${lesson})
          OR (kind='favorite' AND target=(SELECT product_id::text FROM learning_lessons WHERE id=${lesson}::bigint AND state='published'))
        )`
      : await sql`SELECT kind,target,value FROM ks_study_marks WHERE user_id=${p.userId} AND kind NOT IN ('note','page') AND (kind<>'daily' OR updated_at>now()-interval '8 days') ORDER BY updated_at DESC`;
    return reply({ marks });
  } catch {
    return unavailable();
  }
}
export async function PUT(request: Request) {
  try {
    const p = await getAccountPrincipal();
    if (!p?.active || !p.sessionValid) return reply({}, 401);
    if (!(await resolveAccountOrigin(request))) return reply({}, 403);
    if (!checkRateLimit(request, "study-mark", 90, 60000).allowed)
      return reply({}, 429);
    const mark = validMark(
      await readAdminJson(request, 12000).catch(() => ({})),
    );
    if (!mark) return reply({}, 400);
    const { kind, target, value } = mark;
    const sql = getDatabaseClient();
    if (!value) {
      await sql`DELETE FROM ks_study_marks WHERE user_id=${p.userId} AND kind=${kind} AND target=${target}`;
      return reply({ saved: true });
    }
    if (kind === "favorite") {
      const [book] =
        await sql`SELECT 1 FROM learning_products WHERE id=${target} AND kind='ebook' AND state='published' AND source_product_key IS NULL`;
      if (!book) return reply({}, 403);
    }
    if (["note", "page", "read"].includes(kind)) {
      const [access] =
        await sql`SELECT 1 FROM learning_grants g JOIN learning_lessons l ON l.product_id=g.product_id
 WHERE g.user_id=${p.userId} AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now())
 AND g.started_at+l.unlock_days*interval '1 day'<=now()
 AND (l.state='published' OR (l.state='archived' AND g.required_lessons @> jsonb_build_array(l.id)))
 AND (CASE WHEN ${kind}::text='read' THEN g.product_id ELSE l.id END)=${target}::bigint LIMIT 1`;
      if (!access) return reply({}, 403);
    }
    await sql`INSERT INTO ks_study_marks(user_id,kind,target,value) VALUES(${p.userId},${kind},${target},${value})
 ON CONFLICT(user_id,kind,target) DO UPDATE SET value=excluded.value,updated_at=now()`;
    return reply({ saved: true });
  } catch {
    return unavailable();
  }
}
