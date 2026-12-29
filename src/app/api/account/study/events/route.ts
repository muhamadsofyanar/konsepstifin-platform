import { after } from "next/server";
import { getAccountPrincipal } from "@/lib/identity/server";
import { getDatabaseClient } from "@/lib/article-store";
import { readAdminJson } from "@/lib/admin-json";
import { resolveAccountOrigin } from "@/lib/account-origin";
import { checkRateLimit } from "@/lib/rate-limit";
import { canMeasureBooking, recordStudy } from "@/lib/priority-analytics";
export async function POST(req: Request) {
  const reply = (status: number) =>
    new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (!canMeasureBooking(req.headers)) return reply(204);
  if (!checkRateLimit(req, "study-events", 20, 60000).allowed)
    return reply(429);
  if (!(await resolveAccountOrigin(req))) return reply(403);
  const input = await readAdminJson(req, 100).catch(() => null);
  const event = input?.event;
  if (
    !input ||
    Object.keys(input).length !== 1 ||
    typeof event !== "string" ||
    !/^(mission_open|mission_done|guide_open|free_share|promoter_intro|reading_open|day_[1-7]_(open|done))$/.test(
      event,
    )
  )
    return reply(400);
  const p = await getAccountPrincipal();
  if (!p?.active || !p.sessionValid) return reply(401);
  const [consent] =
    await getDatabaseClient()`select 1 from ks_study_marks where user_id=${p.userId} and kind='goal' and target='metrics' and value='1'`;
  if (!consent) return reply(204);
  after(() => recordStudy(event));
  return reply(202);
}
