import { timingSafeEqual, createHash } from "node:crypto";
import { readBody } from "@/lib/identity/http";
import { getDatabaseClient } from "@/lib/article-store";
import { recordMailEvent } from "@/lib/mail-event";
const hash = (s: string) => createHash("sha256").update(s).digest();
export async function POST(req: Request) {
  const secret = process.env.MAILKETING_EVENT_SECRET;
  if (
    !secret ||
    secret.length < 32 ||
    !timingSafeEqual(
      hash("Bearer " + secret),
      hash(req.headers.get("authorization") || ""),
    )
  )
    return new Response(null, { status: 403 });
  try {
    const body = await readBody(req);
    await getDatabaseClient().begin((q) => recordMailEvent(q, body));
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 400 });
  }
}
