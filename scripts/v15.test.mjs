import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";
test("P05: instalasi dua kali, prasyarat, nilai, sertifikat dan pencabutan", async () => {
  const db = new PGlite();
  try {
    const file = (name) =>
      readFile(new URL("migrations/" + name + ".sql", import.meta.url), "utf8");
    const base = await file("007-learning");
    await db.exec(
      `create table platform_users(id uuid primary key, active boolean default true);
create table platform_contact_profiles(user_id uuid, display_name text);
create table commerce_orders(id bigint primary key,lead_id bigint);
` +
        base.slice(
          base.indexOf("CREATE TABLE"),
          base.indexOf("CREATE TABLE IF NOT EXISTS learning_jobs"),
        ) +
        "\n" +
        base
          .split("\n")
          .find((x) =>
            x.startsWith("CREATE TABLE IF NOT EXISTS learning_certificates"),
          ),
    );
    const u = "'11111111-1111-4111-8111-111111111111'";
    await db.exec(`insert into platform_users values(${u});insert into platform_contact_profiles values(${u},'Peserta QA');
insert into learning_products(slug,title,kind,price) values('edukasi-v012-personal-10','Si','course',0);
insert into learning_lessons(product_id,module,title,kind) values(1,'A','B','text');
insert into learning_grants(user_id,product_id,source,required_lessons) values(${u},1,'tes','[1]');`);
    for (let i = 0; i < 2; i++)
      for (const f of ["051-evaluasi", "052-kurikulum"])
        await db.exec(await file(f));
    const rows = async (q) => (await db.query(q)).rows;
    assert.equal((await rows("select * from ks_exams")).length, 4);
    await db.exec(`update ks_courses set automatic=true; update ks_exams set config=config||'{"active":true}'::jsonb;
insert into learning_progress(user_id,lesson_id) values(${u},1);
insert into ks_attempts(student,exam,snapshot,deadline,submitted) select ${u},id,config,now(),now() from ks_exams where config->>'required'='true';
update ks_attempts set score=69;`);
    const cert = () => rows("select * from learning_certificates");
    assert.equal((await cert()).length, 0);
    await db.exec(
      "update ks_attempts set score=70;update ks_attempts set score=80",
    );
    assert.equal((await cert()).length, 1);
    await db.exec(
      "update learning_certificates set revoked_at=now();update ks_attempts set score=90",
    );
    assert.ok((await cert())[0].revoked_at);
    await db.exec("truncate learning_products cascade");
    const catalog = JSON.parse(
      await readFile(new URL("v14/catalog.json", import.meta.url), "utf8"),
    );
    await db.query(
      "insert into learning_products(slug,title,kind,price) select slug,headline,'course',0 from jsonb_to_recordset($1::jsonb) as r(slug text,headline text) where slug ~ '^edukasi-v012-(personal|fundamental)-[0-9]+$'",
      [JSON.stringify(catalog.products)],
    );
    await db.query(
      "insert into learning_lessons(product_id,module,title,kind) select p.id,r.chapter,r.heading,'text' from jsonb_to_recordset($1::jsonb) as r(slug text,chapter text,heading text) join learning_products p on p.slug=r.slug",
      [JSON.stringify(catalog.lessons)],
    );
    for (const f of ["051-evaluasi", "052-kurikulum"])
      await db.exec(await file(f));
    const [summary] = await rows(
      "select count(distinct(product_id,module))::int modules,count(*)::int lessons,count(distinct video)::int videos from learning_lessons join ks_media on lesson=id where books<>'[]'::jsonb",
    );
    assert.deepEqual(summary, { modules: 108, lessons: 256, videos: 1 });
    assert.equal((await rows("select * from ks_exams")).length, 72);
  } finally {
    await db.close();
  }
});
