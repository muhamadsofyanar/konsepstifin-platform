import { canMeasureBooking } from "@/lib/priority-analytics";
import { getAccountPrincipal } from "@/lib/identity/server";
import { resolveAccountOrigin } from "@/lib/account-origin";
import { getDatabaseClient } from "@/lib/article-store";
import { readAdminJson } from "@/lib/admin-json";
import { choices } from "@/lib/reading-choice";
import { validMark, goals } from "@/lib/member-study";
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
      : await sql`SELECT kind,target,value FROM ks_study_marks WHERE user_id=${p.userId} AND kind NOT IN ('note','page') AND (kind<>'daily' OR target IN (SELECT target FROM ks_study_marks WHERE user_id=${p.userId} AND kind='daily' ORDER BY target DESC LIMIT 8)) ORDER BY updated_at DESC`;
    if (lesson) return reply({ marks });
    const email =
      process.env.STUDY_REMINDERS_ENABLED === "true" &&
      !!(
        await sql`SELECT 1 FROM ks_member_index WHERE id=${p.userId} AND marketing='allowed'`.catch(
          () => [],
        )
      ).length;
    return reply({
      marks,
      features: { email, analytics: canMeasureBooking(request.headers) },
    });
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
    if (kind === "goal" && target === "reminder") {
      if (process.env.STUDY_REMINDERS_ENABLED !== "true") return reply({}, 403);
      const [allowed] =
        await sql`SELECT 1 FROM ks_member_index WHERE id=${p.userId} AND marketing='allowed'`;
      if (!allowed) return reply({}, 403);
    }
    if (
      kind === "goal" &&
      target === "metrics" &&
      !canMeasureBooking(request.headers)
    )
      return reply({}, 403);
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

// Only changes reading preferences. Test records, permissions and contact fields stay untouched.
export async function POST(request: Request) {
  try {
    const p = await getAccountPrincipal();
    if (!p?.active || !p.sessionValid) return reply({}, 401);
    if (!(await resolveAccountOrigin(request))) return reply({}, 403);
    if (!checkRateLimit(request, "study-setup", 20, 60000).allowed)
      return reply({}, 429);
    const input = await readAdminJson(request, 2000).catch(() => null);
    if (!input || typeof input !== "object") return reply({}, 400);
    const { goal, reading, weekly, skip } = input;
    if (
      skip !== true &&
      (typeof goal !== "string" ||
        (reading !== undefined &&
          (typeof reading !== "string" || !choices.includes(reading))) ||
        typeof weekly !== "string" ||
        !goals.includes(goal) ||
        !["", "1", "3", "5", "7"].includes(weekly))
    )
      return reply({}, 400);
    const sql = getDatabaseClient();
    await sql.begin(async (tx) => {
      if (
        skip !== true &&
        typeof goal === "string" &&
        typeof weekly === "string"
      ) {
        await tx`INSERT INTO ks_study_marks(user_id,kind,target,value) VALUES (${p.userId},'goal','primary',${goal})
 ON CONFLICT(user_id,kind,target) DO UPDATE SET value=excluded.value,updated_at=now()`;
        if (weekly)
          await tx`INSERT INTO ks_study_marks(user_id,kind,target,value) VALUES (${p.userId},'goal','weekly',${weekly})
 ON CONFLICT(user_id,kind,target) DO UPDATE SET value=excluded.value,updated_at=now()`;
        else
          await tx`DELETE FROM ks_study_marks WHERE user_id=${p.userId} AND kind='goal' AND target='weekly'`;
        if (typeof reading === "string")
          await tx`INSERT INTO platform_contact_profiles(user_id,reading_type) VALUES(${p.userId},${reading})
 ON CONFLICT(user_id) DO UPDATE SET reading_type=excluded.reading_type,updated_at=now()`;
      }
      await tx`INSERT INTO ks_study_marks(user_id,kind,target,value) VALUES (${p.userId},'goal','intro','1')
 ON CONFLICT(user_id,kind,target) DO NOTHING`;
    });
    return reply({ saved: true });
  } catch {
    return unavailable();
  }
}
