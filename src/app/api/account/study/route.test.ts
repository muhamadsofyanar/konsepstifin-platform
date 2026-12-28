import { beforeAll, afterAll, expect, it, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { GET, PUT } from "./route";
import { validMark, dayWib } from "@/lib/member-study";
const context = vi.hoisted(() => ({
  id: "00000000-0000-4000-8000-000000000001",
  origin: true,
  active: true,
}));
vi.mock("@/lib/identity/server", () => ({
  getAccountPrincipal: async () => ({
    userId: context.id,
    active: context.active,
    sessionValid: true,
  }),
}));
vi.mock("@/lib/account-origin", () => ({
  resolveAccountOrigin: async () => context.origin,
}));
vi.mock("@/lib/article-store", () => ({
  getDatabaseClient:
    () =>
    async (strings: TemplateStringsArray, ...args: unknown[]) => {
      const text = strings.reduce(
        (s, part, i) => s + (i ? "$" + i : "") + part,
        "",
      );
      return (await db.query(text, args)).rows;
    },
}));
let db: PGlite;
const owner = context.id,
  other = owner.slice(0, -1) + "2";
const url = "https://example.test/api/account/study";
const put = (kind: string, target: string, value: string) =>
  PUT(
    new Request(url, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, target, value }),
    }),
  );
const marks = async (suffix = "") =>
  (await (await GET(new Request(url + suffix))).json()).marks;
beforeAll(async () => {
  db = await PGlite.create();
  await db.exec(`CREATE TABLE platform_users(id uuid PRIMARY KEY);
 INSERT INTO platform_users VALUES('${owner}'),('${other}');
 CREATE TABLE learning_products(id bigint,kind text,state text,source_product_key text);
 INSERT INTO learning_products VALUES(1,'ebook','published',null),(2,'ebook','draft',null);
 CREATE TABLE learning_lessons(id bigint,product_id bigint,unlock_days int,state text);
 INSERT INTO learning_lessons VALUES(8,1,0,'published'),(9,1,30,'published');
 CREATE TABLE learning_grants(user_id uuid,product_id bigint,started_at timestamptz,expires_at timestamptz,status text,required_lessons jsonb);
 INSERT INTO learning_grants VALUES('${owner}',1,now(),null,'active','[8]');`);
  const migration = await readFile(
    "scripts/migrations/060-member-study.sql",
    "utf8",
  );
  await db.exec(migration);
  await db.exec(migration);
}, 45000);
afterAll(async () => {
  await db?.close();
});
it("keeps notes scoped to the session and lesson and checks access", async () => {
  expect((await put("note", "8", "Uji")).status).toBe(200);
  expect((await put("note", "9", "Terkunci")).status).toBe(403);
  expect(await marks()).toEqual([]);
  expect((await marks("?lesson=8"))[0].value).toBe("Uji");
  context.id = other;
  expect(await marks("?lesson=8")).toEqual([]);
  expect((await put("page", "8", "4")).status).toBe(403);
  context.id = owner;
  expect((await put("note", "8", "")).status).toBe(200);
  expect(await marks("?lesson=8")).toEqual([]);
});
it("upserts marks and rejects draft products, foreign origins and inactive accounts", async () => {
  context.id = owner;
  for (const page of ["2", "7"])
    expect((await put("page", "8", page)).status).toBe(200);
  expect(await marks("?lesson=8")).toEqual([
    { kind: "page", target: "8", value: "7" },
  ]);
  expect((await put("favorite", "2", "1")).status).toBe(403);
  for (const [kind, target] of [
    ["favorite", "1"],
    ["daily", dayWib()],
    ["read", "1"],
    ["step", "8"],
  ])
    expect((await put(kind, target, "1")).status).toBe(200);
  expect(await marks()).toHaveLength(4);
  context.origin = false;
  expect((await put("step", "1", "1")).status).toBe(403);
  context.origin = true;
  context.active = false;
  expect((await GET(new Request(url))).status).toBe(401);
  context.active = true;
});
it("bounds payloads and rolls over at midnight WIB", () => {
  expect(dayWib(Date.parse("2026-12-28T17:00:00Z"))).toBe("2026-12-29");
  for (const [kind, target, value] of [
    ["note", "2", "x".repeat(2001)],
    ["page", "3", "0"],
    ["step", "9", "1"],
    ["daily", "2000-01-01", "1"],
    ["goal", "primary", "other"],
  ])
    expect(validMark({ kind, target, value })).toBeNull();
  expect(
    validMark({ kind: "step", target: "1", value: "1", userId: other }),
  ).toBeNull();
});
