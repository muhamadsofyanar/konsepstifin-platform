import { test, vi, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { readFileSync } from "node:fs";
import postgres from "postgres";
import { GET, POST } from "./route";
const u = "11111111-1111-4111-8111-111111111111";
let admin = false;
let sql: ReturnType<typeof postgres>;
vi.mock("@/lib/article-store", () => ({ getDatabaseClient: () => sql }));
vi.mock("@/lib/identity/server", () => ({
  getAccountPrincipal: async () => ({
    userId: u,
    active: true,
    sessionValid: true,
    roles: [admin ? "admin" : "member"],
  }),
}));
test("Alur HTTP admin dan member, CSRF, akses, ujian, nilai, sertifikat", async () => {
  const db = await PGlite.create();
  const server = new PGLiteSocketServer({ db, port: 25489, host: "127.0.0.1" });
  await server.start();
  sql = postgres("postgresql://postgres:postgres@127.0.0.1:25489/postgres", {
    max: 1,
    prepare: false,
  });
  try {
    const file = (name: string) =>
      readFileSync("scripts/migrations/" + name + ".sql", "utf8");
    const base = file("007-learning");
    await db.exec(
      `create table platform_users(id uuid primary key,active boolean default true,email text);
create table platform_contact_profiles(user_id uuid,display_name text);
create table commerce_orders(id bigint primary key,lead_id bigint);
` +
        base.slice(
          base.indexOf("CREATE TABLE"),
          base.indexOf("CREATE TABLE IF NOT EXISTS learning_jobs"),
        ) +
        base
          .split("\n")
          .filter((x) =>
            /^CREATE TABLE IF NOT EXISTS learning_(audit|certificates) /.test(
              x,
            ),
          )
          .join("\n") +
        `
insert into platform_users values('${u}',true,'qa@example.test');
insert into platform_contact_profiles values('${u}','QA');
insert into learning_products(slug,title,kind,price,state) values('edukasi-v012-personal-10','Si','course',0,'published');
insert into learning_lessons(product_id,module,title,kind,state) values(1,'A','B','text','published');`,
    );
    await db.exec(file("051-evaluasi"));
    await db.exec(file("052-kurikulum"));
    const origin = "https://example.test";
    vi.stubEnv("PLATFORM_ORIGIN", origin);
    const get = (q = "") => GET(new Request(origin + "/api/v15?p=1" + q));
    const post = (
      action: string,
      id: number,
      rest: object = {},
      source = origin,
    ) =>
      POST(
        new Request(origin + "/api/v15", {
          method: "POST",
          headers: { origin: source },
          body: JSON.stringify({ p: 1, id, action, ...rest }),
        }),
      );
    expect((await get()).status).toBe(403);
    expect((await post("save", 4)).status).toBe(403);
    expect((await post("start", 4, {}, "https://other.test")).status).toBe(403);
    await db.exec(
      `insert into learning_grants(user_id,product_id,source,required_lessons) values('${u}',1,'qa','[1]')`,
    );
    admin = true;
    const data = await (await get("&admin=1")).json();
    expect(data.exams).toHaveLength(4);
    const adminList = async () =>
      (await GET(new Request(origin + "/api/v15?admin=1"))).json();
    expect((await adminList())[0].samples).toBeGreaterThan(0);
    expect(data.lessons[0].main_video).toBe(false);
    await db.exec(
      "update learning_grants set last_lesson_id=1 where product_id=1",
    );
    const snapshot = async () =>
      (await (await get("&admin=1")).json()).lessons.find(
        (l: { id: string }) => Number(l.id) === 1,
      );
    expect((await snapshot()).pending_members).toBe(1);
    await db.exec(
      `insert into learning_progress(user_id,lesson_id) values('${u}',1)`,
    );
    expect(await snapshot()).toMatchObject({
      pending_members: 0,
      completed_members: 1,
    });
    await db.exec("delete from learning_progress where lesson_id=1");
    const count = (await adminList())[0].samples;
    await db.exec(
      "update learning_lessons set kind='video',url='https://youtu.be/abcdefghijk' where id=1",
    );
    expect((await adminList())[0].samples).toBe(count - 1);
    await db.exec("update learning_lessons set kind='text',url='' where id=1");
    expect(
      (await post("course", 0, { data: { ...data.product, automatic: true } }))
        .status,
    ).toBe(200);
    expect(
      (
        await post("save", 4, {
          data: { ...data.exams[3].config, active: true },
        })
      ).status,
    ).toBe(200);
    admin = false;
    expect((await post("start", 4)).status).toBe(400);
    await db.exec(
      `insert into learning_progress(user_id,lesson_id) values('${u}',1)`,
    );
    const a = await (await post("start", 4)).json();
    expect(a.questions).toHaveLength(2);
    expect(a.questions[0]).not.toHaveProperty("key");
    const answers = a.questions.map((q: { type: string }) =>
      q.type === "boolean" ? "Salah" : "Sensing introvert",
    );
    expect((await (await post("submit", a.id, { answers })).json()).score).toBe(
      100,
    );
    expect((await post("submit", a.id, { answers })).status).toBe(400);
    const result = await (await get()).json();
    expect(result.certs).toHaveLength(1);
    expect(result.history[0].score).toBe(100);
    expect(
      (await get("&cert=" + result.certs[0].code)).headers.get("content-type"),
    ).toBe("application/pdf");
    admin = true;
    expect(
      (
        await post("media", 1, {
          data: {
            video: "M7lc1UVf-VE",
            temporary: true,
            books: ["14"],
            objective: "Tujuan uji",
          },
        })
      ).status,
    ).toBe(200);
    expect(
      (
        await post("save", 3, {
          data: { ...data.exams[2].config, shuffle: false, active: true },
        })
      ).status,
    ).toBe(200);
    admin = false;
    expect((await (await get("&l=1")).json()).objective).toBe("Tujuan uji");
    expect((await get("&l=1&book=14")).headers.get("content-type")).toBe(
      "application/pdf",
    );
    expect((await get("&l=1&book=12")).status).toBe(400);
    const essay = await (await post("start", 3)).json();
    expect(
      (
        await (
          await post("submit", essay.id, {
            answers: ["Sensing introvert", "Contoh QA"],
          })
        ).json()
      ).score,
    ).toBeNull();
    const grade = { grades: [60], feedback: "Ulasan QA" };
    expect((await post("grade", essay.id, grade)).status).toBe(403);
    admin = true;
    expect((await post("grade", essay.id, grade)).status).toBe(200);
    admin = false;
    expect((await (await get()).json()).history[0].score).toBe(80);
    await db.exec("update learning_certificates set revoked_at=now()");
    expect((await get("&cert=" + result.certs[0].code)).status).toBe(400);
    admin = true;
    const reissue = await POST(
      new Request(origin + "/api/v15", {
        method: "POST",
        headers: { origin },
        body: JSON.stringify({
          p: 1,
          id: result.certs[0].code,
          action: "reissue",
        }),
      }),
    );
    expect(reissue.status).toBe(200);
    expect((await (await get()).json()).certs[0].code).not.toBe(
      result.certs[0].code,
    );
  } finally {
    vi.unstubAllEnvs();
    await sql.end();
    await server.stop();
    await db.close();
  }
}, 90000);
