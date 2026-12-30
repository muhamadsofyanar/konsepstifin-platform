import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import {
  reminderDay,
  allowStudy,
  prepareStudy,
} from "../scripts/study-reminder.mjs";
test("Monday reminders are optional, deduplicated and rechecked before delivery", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const run = async (s, ...args) =>
    (
      await db.query(
        s.reduce((a, x, i) => a + (i ? "$" + i : "") + x, ""),
        args,
      )
    ).rows;
  const user = "00000000-0000-4000-8000-000000000001";
  const mon = new Date("2026-12-28T12:05:00Z");
  assert.equal(reminderDay(mon), "2026-12-28");
  assert.equal(reminderDay(new Date("2026-12-28T13:00:00Z")), null);
  assert.equal(reminderDay(new Date("2026-12-29T12:05:00Z")), null);
  await db.exec(`create table platform_users(id uuid primary key,email text,active boolean,verified_at timestamptz);
 create table commerce_orders(id bigint primary key);
 create table ks_mail_opt(user_id uuid,email text,agreed_at timestamptz,stopped_at timestamptz);
 create table ks_mail_control(id boolean,paused boolean);
 create table ks_suppression(email text,resolved_at timestamptz);
 insert into ks_mail_control values(true,false);
 insert into platform_users values('${user}','demo@example.test',true,now());
 insert into ks_mail_opt values('${user}','demo@example.test',now()-interval '1 hour',null);`);
  await db.exec(
    readFileSync("scripts/migrations/060-member-study.sql", "utf8"),
  );
  const migration = readFileSync(
    "scripts/migrations/014-checkout-moota-mailketing.sql",
    "utf8",
  );
  await db.exec(
    migration
      .slice(
        migration.indexOf(
          "CREATE TABLE IF NOT EXISTS email_notification_outbox",
        ),
      )
      .replace("COMMIT;", ""),
  );
  const jobs = () => run`select * from email_notification_outbox`;
  await prepareStudy(run, mon, true);
  assert.equal((await jobs()).length, 0);
  await run`insert into ks_study_marks(user_id,kind,target,value) values(${user},'goal','reminder','1')`;
  await run`insert into ks_study_marks(user_id,kind,target,value,updated_at) values(${user},'read','7','1','2026-12-26')`;
  await prepareStudy(run, mon, false);
  assert.equal((await jobs()).length, 0);
  await db.exec("alter table ks_mail_control add column mail_preferences jsonb; update ks_mail_control set paused=true,mail_preferences=jsonb_build_object('study',true)");
  await prepareStudy(run,mon);
  assert.equal((await jobs()).length,1);
  await db.exec("update ks_mail_control set paused=false,mail_preferences=null");
  await prepareStudy(run, mon, true);
  await prepareStudy(run, mon, true);
  const [job] = await jobs();
  assert.equal((await jobs()).length, 1);
  assert.match(job.content, /Lanjutkan membaca/);
  await db.exec("delete from email_notification_outbox");
  await run`insert into ks_study_marks(user_id,kind,target,value) values(${user},'daily','2026-12-24','1')`;
  await prepareStudy(run, mon, true);
  assert.match((await jobs())[0].content,/latihan minggu lalu/);
  assert.equal(await allowStudy(run, job, mon, true), true);
  assert.equal(await allowStudy(run, job, mon, false), false);
  for (const [change, restore] of [
    [
      "update ks_mail_control set paused=true",
      "update ks_mail_control set paused=false",
    ],
    [
      "update platform_users set verified_at=null",
      "update platform_users set verified_at=now()",
    ],
    [
      "update ks_mail_opt set stopped_at=now()",
      "update ks_mail_opt set stopped_at=null",
    ],
    [
      "insert into ks_suppression values('demo@example.test',null)",
      "delete from ks_suppression",
    ],
    [
      `insert into ks_study_marks(user_id,kind,target,value) values('${user}','daily','2026-12-28','1')`,
      "delete from ks_study_marks where kind='daily'",
    ],
    ["delete from ks_study_marks", "select 1"],
  ]) {
    await db.exec(change);
    assert.equal(await allowStudy(run, job, mon, true), false);
    await db.exec(restore);
  }
});
