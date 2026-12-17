import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { deliver, decision, hydrate, deadlines } from "../scripts/rc1-mail.mjs";
import { recordMailEvent } from "../src/lib/mail-event.ts";
test("RC1 delivery classifies ambiguous statuses without automatic replay", () => {
  for (const status of [200, 202, 408, 500, 502, 503, 504])
    assert.equal(decision(status, 1), "unknown");
  assert.equal(decision(429, 3), "pending");
  assert.equal(decision(429, 4), "failed");
  assert.equal(decision(422, 1), "failed");
});
test("RC1 delivery uses synthetic provider only, keeps consent separate and deduplicates callbacks", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const sql = async (s, ...v) =>
    (
      await db.query(
        s.reduce((a, x, i) => a + (i ? "$" + i : "") + x, ""),
        v,
      )
    ).rows;
  for (const n of [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 14, 19, 45, 53, 57, 58, 59,
  ]) {
    const dir = "scripts/migrations/",
      f = readdirSync(dir).find((x) =>
        x.startsWith(String(n).padStart(3, "0") + "-"),
      );
    await db.exec(readFileSync(dir + f, "utf8"));
  }
  process.env.ACCOUNT_LINK_SECRET = "s".repeat(48);
  process.env.PLATFORM_ORIGIN = "https://example.test";
  const id = crypto.randomUUID(),
    email = "qa@example.test";
  await sql`insert into platform_users(id,email,password_hash) values(${id},${email},'dummy')`;
  await sql`insert into platform_user_roles values(${id},'member')`;
  const [job] =
    await sql`update email_notification_outbox set status='sending',attempts=1 returning *`;
  assert.match(await hydrate(sql, job), /konfirmasi#verify/);
  const sent = [];
  await deliver(
    sql,
    job,
    async (body) => {
      sent.push(body);
      return { status: 200, success: true, messageId: "qa1" };
    },
    true,
  );
  assert.equal(sent.length, 1);
  assert.equal(
    (await sql`select status from email_notification_outbox`)[0].status,
    "sent",
  );
  const event = {
    type: "delivered",
    email,
    date: "2026-12-10",
    message_id: "qa1",
  };
  assert.ok(await recordMailEvent(sql, event));
  assert.equal(await recordMailEvent(sql, event), false);
  assert.equal(
    (await sql`select outcome from email_notification_outbox`)[0].outcome,
    "delivered",
  );
  await sql`update platform_users set verified_at=now() where id=${id}`;
  await sql`insert into ks_mail_opt(user_id,email) values(${id},${email})`;
  await recordMailEvent(sql, { ...event, type: "unsubscribe" });
  assert.equal(
    (await sql`select marketing from ks_member_index`)[0].marketing,
    "stopped",
  );
  await sql`select ks_issue_action(${id},'reset')`;
  const [next] =
    await sql`update email_notification_outbox set status='sending',attempts=1 where status='pending' returning *`;
  await deliver(
    sql,
    next,
    async () => {
      sent.push("reset");
      throw Error("timeout");
    },
    true,
  );
  assert.equal(sent.length, 2);
  assert.equal(
    (
      await sql`select status from email_notification_outbox where id=${next.id}`
    )[0].status,
    "unknown",
  );
  await recordMailEvent(sql, { ...event, type: "bounce" });
  await sql`insert into learning_products(slug,title,kind,state,price) values('qa','Demo','course','published',0)`;
  await sql`insert into learning_grants(user_id,product_id,source,expires_at) values(${id},1,'free',now()+interval '2 days')`;
  await deadlines(sql);
  await deadlines(sql);
  const queued =
    await sql`update email_notification_outbox set status='sending',attempts=1 where status='pending' returning *`;
  assert.equal(queued.length, 1);
  await deliver(
    sql,
    queued[0],
    async () => {
      sent.push("unexpected");
    },
    true,
  );
  assert.equal(sent.length, 2);
  assert.equal(
    (
      await sql`select outcome from email_notification_outbox where id=${queued[0].id}`
    )[0].outcome,
    "suppressed",
  );
});
