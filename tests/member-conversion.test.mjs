import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { memberConversionQuery } from "../src/lib/conversion-query.ts";
test("member cohort excludes staff, deduplicates leads and requires active mapping", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
 create table ks_member_index(id text,active boolean,created_at timestamptz,verified_at timestamptz,acquisition jsonb,roles text[],access_kind text);
 create table ks_study_marks(user_id text,kind text,target text,value text,updated_at timestamptz);
 create table learning_progress(user_id text,completed_at timestamptz);
 insert into learning_progress values('a',now()-interval '8 days'),('c',now());
 insert into ks_study_marks values ('b','read','1','1',now()),('b','favorite','1','1',now()),('b','goal','primary','Promotor',now());
 create table platform_promoter_accounts(user_id text);
 create table public_interest_leads(id int,lead_type text);
 create table lead_status_history(lead_id int,event_type text,details jsonb);
 insert into ks_member_index values
 ('a',true,now(),now(),'{"utm_source":"member","utm_campaign":"baca_gratis"}','{member,promoter}','paid'),
 ('b',true,now(),null,'{}','{member,promoter}','none'),
 ('c',true,now(),now(),'{}','{member,admin}','paid'),
 ('d',true,now()-interval '32 days',now(),'{}','{member}','free');
 insert into platform_promoter_accounts values('a'),('a');
 insert into public_interest_leads values(1,'promoter_candidate'),(2,'test_service');
 insert into lead_status_history values(1,'created','{"requestOwner":"a"}'),(1,'created','{"requestOwner":"a"}'),(2,'created','{"requestOwner":"b"}');
 `);
  const { rows } = await db.query(memberConversionQuery, [30]);
  assert.deepEqual(rows, [
    {
      registered: 2, engaged:1, quiet:1, exploring:1, potential:1,
      verified: 1,
      invited: 1,
      access: 1,
      paid: 1,
      interested: 1,
      promoted: 1,
    },
  ]);
});
