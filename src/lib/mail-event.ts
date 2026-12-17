import { createHash } from "node:crypto";
import type postgres from "postgres";
export async function recordMailEvent(
  q: postgres.TransactionSql,
  b: Record<string, unknown>,
) {
  const email = String(b.email || "")
      .trim()
      .toLowerCase(),
    kind = String(b.type),
    date = String(b.date || ""),
    mid = String(b.message_id || "");
  if (
    ![
      "unsubscribe",
      "bounce",
      "complaint",
      "delivered",
      "emailopen",
      "emailclick",
    ].includes(kind) ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    email.length > 254 ||
    !date ||
    date.length > 80 ||
    mid.length > 255
  )
    throw Error("Invalid event");
  const key = createHash("sha256")
    .update(JSON.stringify([kind, email, mid, date]))
    .digest("hex");
  const [member] =
    await q`select id from platform_users where email=${email} for update`;
  if (!member) return false;
  const inserted =
    await q`insert into ks_provider_events(event_key,user_id,kind,occurred,message_id) values(${key},${member.id},${kind},${date},${mid}) on conflict do nothing returning event_key`;
  if (!inserted.length) return false;
  if (["bounce", "complaint", "unsubscribe"].includes(kind)) {
    await q`update ks_mail_opt set stopped_at=now(),source=${"provider-" + kind} where user_id=${member.id} and stopped_at is null`;
    await q`insert into ks_suppression(email,reason) values(${email},${kind}) on conflict(email) do update set reason=case when ks_suppression.reason in ('bounce','complaint') then ks_suppression.reason else excluded.reason end,created_at=now(),confirmed_at=null,resolved_at=null`;
  }
  if (mid && ["bounce", "delivered"].includes(kind))
    await q`update email_notification_outbox set outcome=${kind === "bounce" ? "bounced" : "delivered"},updated_at=now() where recipient_email=${email} and provider_response->>'messageId'=${mid} and status='sent' and outcome is distinct from 'bounced'`;
  return true;
}
