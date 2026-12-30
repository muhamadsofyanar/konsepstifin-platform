import {savePreference} from "../src/lib/mail-center.ts";
import { memberMailReport } from "../src/lib/member-mail-report.ts";
import { fingerprint } from "../src/lib/mail-lists.ts";
import { syncBatch } from "../scripts/mail-sync.mjs";
import { prepareEducation, educationContent } from "../scripts/education-journey.mjs";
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
  const sql = (parts,...params)=>q(parts.reduce((a,x,i)=>a+(i?'$'+i:'')+x,''),params);
  sql.begin=fn=>fn(sql);
  const report = async()=>Object.fromEntries((await memberMailReport(sql,"demo")).counts.map(x=>[x.state,x.n]));
  await sql`update ks_mail_rules set list_id=96087, fingerprint=${fingerprint("demo")}, since=now() where event='member'`;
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
  assert.deepEqual(await report(), {none:1,verify:1});
  assert.equal((await q("select * from ks_actions")).length, 1);
  await q("update platform_users set verified_at=now() where id=$1", [uid]);
  assert.equal((await member()).marketing, "allowed");
  assert.deepEqual(await report(),{none:1,ready:1});
  const saved={...process.env};
  t.after(()=>{process.env=saved});
  delete process.env.DATABASE_URL;
  process.env.MAILKETING_API_TOKEN="demo";
  process.env.MAILKETING_SYNC_ENABLED="true";
  const sent=[];
  t.mock.method(globalThis,"fetch",async(_,options)=>{
    const body=JSON.parse(options.body);
    sent.push(body);
    return Response.json({success:true,data:{list_id:96087,status:"added"}});
  });
  await syncBatch(sql);
  assert.equal(sent.length,0);
  await sql`update ks_mail_control set paused=false`;
  await syncBatch(sql); await syncBatch(sql);
  assert.deepEqual(sent,[{email:"new@example.test",list_id:96087}]);
  assert.deepEqual(await report(),{none:1,added:1});
  process.env.PLATFORM_ORIGIN="https://konsepstifin.com";
  process.env.ACCOUNT_LINK_SECRET="s".repeat(36);
  process.env.EDUCATION_SERIES_START="2020-01-01T00:00:00Z";
  await sql`update platform_users set created_at=now()-interval '4 days' where id=${uid}`;
  await sql`update ks_mail_rules set since=now()-interval '5 days'`;
  await sql`update ks_mail_opt set agreed_at=now()-interval '4 days'`;
  await sql`update ks_mail_jobs set updated=now()-interval '73 hours'`;
  process.env.EDUCATION_SERIES_ENABLED="false";
  const queued=()=>sql`select * from email_notification_outbox where created_by='edu90'`;
  await prepareEducation(sql);
  assert.equal((await queued()).length,0);
  process.env.EDUCATION_SERIES_ENABLED="true";
  process.env.EDUCATION_SERIES_START="2099-01-01T00:00:00Z";
  await prepareEducation(sql);
  assert.equal((await queued()).length,0);
  process.env.EDUCATION_SERIES_START="2020-01-01T00:00:00Z";
  await sql`insert into ks_mail_jobs(user_id,event,list_id,fingerprint,status,note,updated)
    values(${uid},'free',96088,${fingerprint("demo")},'done','added',now()-interval '72 hours')`;
  await prepareEducation(sql);await prepareEducation(sql);
  assert.equal((await queued()).length,1);
  const [letter]=await queued();
  assert.equal(letter.content,"member");
  await sql`delete from ks_mail_jobs where list_id=96088`;
  const html=await educationContent(sql,letter);
  assert.match(html,/Halo, Demo!/);
  assert.match(html,/konfirmasi#stop[/]/);
  await savePreference(sql,'member-3',{subject:letter.subject,title:"Judul uji",body:"Naskah tersimpan",cta:"Buka"});
  assert.match(await educationContent(sql,letter),/Naskah tersimpan/);
  await sql`update ks_mail_control set paused=true`;
  assert.equal(await educationContent(sql,letter),null);
  await sql`update ks_mail_control set paused=false`;
  await sql`update ks_mail_opt set stopped_at=now() where user_id=${uid}`;
  assert.equal(await educationContent(sql,letter),null);
  await sql`update ks_suppression set resolved_at=now()`;
  await sql`update ks_mail_opt set stopped_at=null where user_id=${uid}`;
  await sql`update email_notification_outbox set status='sent',sent_at=now() where created_by='edu90'`;
  await sql`update ks_mail_jobs set updated=now()-interval '169 hours'`;
  await prepareEducation(sql);
  assert.equal((await queued()).length,1);
  await sql`update ks_mail_jobs set note='already_exists'`;
  assert.deepEqual(await report(),{none:1,existing:1});
  assert.equal((await memberMailReport(sql,"changed")).changed,true);
  await q("select ks_issue_action($1,'reset')", [uid]);
  await q("update ks_mail_opt set stopped_at=now() where user_id=$1", [uid]);
  assert.equal((await member()).marketing, "stopped");
  assert.deepEqual(await report(),{none:1,stopped:1});
  assert.equal((await q("select * from ks_suppression")).length, 1);
  assert.equal((await q("select * from ks_consent_log")).length, 5);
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
