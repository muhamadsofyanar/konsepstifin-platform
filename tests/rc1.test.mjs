import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { IdentityStore } from "../src/lib/identity/store.ts";
import { hashPassword } from "../src/lib/identity/password.ts";
import { signAction, checkAction } from "../src/lib/identity/action-link.ts";
test("RC1 signed links reject modification", () => {
  process.env.ACCOUNT_LINK_SECRET = "x".repeat(40);
  const id = crypto.randomUUID(),
    t = signAction(id);
  assert.equal(checkAction(t), id);
  assert.equal(checkAction(t.slice(0, -2) + "zz"), null);
  process.env.ACCOUNT_LINK_SECRET = "y".repeat(40);
  assert.equal(checkAction(t), null);
});
test("RC1 additive upgrade, login, consent, reset, old records and replay", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const q = async (text, v = []) => (await db.query(text, v)).rows;
  const migrate = async (n) => {
    const dir = "scripts/migrations/";
    const f = readdirSync(dir).find((f) =>
      f.startsWith(String(n).padStart(3, "0") + "-"),
    );
    try {
      await db.exec(readFileSync(dir + f, "utf8"));
    } catch (e) {
      throw Error(f + " " + e.message);
    }
  };
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 14, 19, 45, 53, 57, 58])
    await migrate(n);
  const store = new IdentityStore(q),
    pass = "dummy-passphrase",
    hash = await hashPassword(pass);
  const old = await store.createAccount("old@example.test", hash, ["member"]);
  await migrate(59);
  await migrate(59);
  assert.equal((await q("select * from ks_actions")).length, 0);
  for (let i = 0; i < 8; i++)
    assert.ok(await store.login("old@example.test", pass));
  const uid = await store.createAccount(
    "new@example.test",
    hash,
    ["member"],
    null,
    null,
    { name: "Demo", phone: "", mailOpt: true },
  );
  const member = async () =>
    (await q("select * from ks_member_index where id=$1", [uid]))[0];
  assert.equal((await member()).marketing, "waiting");
  assert.equal((await q("select * from ks_actions")).length, 1);
  await q("update platform_users set verified_at=now() where id=$1", [uid]);
  assert.equal((await member()).marketing, "allowed");
  await q("select ks_issue_action($1,'reset')", [uid]);
  await q("update ks_mail_opt set stopped_at=now() where user_id=$1", [uid]);
  assert.equal((await member()).marketing, "stopped");
  assert.equal((await q("select * from ks_suppression")).length, 1);
  assert.equal((await q("select * from ks_consent_log")).length, 2);
  await q("update platform_users set password_hash=$1 where id=$2", [
    await hashPassword("different-password"),
    old,
  ]);
  assert.equal(
    (await q("select * from platform_sessions where revoked_at is null"))
      .length,
    0,
  );
  assert.equal(
    (
      await q(
        "select * from email_notification_outbox where event_type='reset'",
      )
    ).length,
    1,
  );
});
