import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { POST } from "./route";
import { GET, PUT } from "./alerts/route";
const user = "00000000-0000-4000-8000-000000000001";
const db = new PGlite();
const origin = vi.hoisted(() => vi.fn(() => true));
vi.mock("@/lib/account-origin", () => ({ resolveAccountOrigin: origin }));
vi.mock("@/lib/identity/server", () => ({
  getAccountPrincipal: () => ({
    userId: user,
    active: true,
    sessionValid: true,
  }),
}));
vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: () => ({ allowed: true }),
}));
async function query(t: TemplateStringsArray, ...args: unknown[]) {
  return (
    await db.query(
      t.reduce((s, v, i) => s + "$" + i + v),
      args,
    )
  ).rows;
}
vi.mock("@/lib/article-store", () => ({
  getDatabaseClient: () =>
    Object.assign(query, {
      begin: (fn: (tx: typeof query) => Promise<void>) => fn(query),
    }),
}));
beforeAll(async () => {
  await db.exec(`CREATE TABLE platform_users(id uuid PRIMARY KEY);
INSERT INTO platform_users VALUES ('${user}');
CREATE TABLE platform_contact_profiles(user_id uuid PRIMARY KEY,reading_type text,updated_at timestamptz);
CREATE TABLE learning_notifications(id bigint PRIMARY KEY,user_id uuid);
INSERT INTO learning_notifications VALUES (1,'${user}'),(3,'${user}'),(4,'00000000-0000-4000-8000-000000000002');`);
  await db.exec(
    readFileSync("scripts/migrations/060-member-study.sql", "utf8"),
  );
}, 30000);
afterAll(async () => {
  await db.close();
});
const req = (body: unknown) =>
  new Request("https://example.test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
it("menolak asal asing dan pilihan tidak valid, menyimpan minat tanpa menimpa profil saat dilewati", async () => {
  origin.mockReturnValueOnce(false);
  expect((await POST(req({ skip: true }))).status).toBe(403);
  const data = { goal: "Promotor", weekly: "3", reading: "Ti" };
  expect((await POST(req({ ...data, weekly: "9" }))).status).toBe(400);
  expect((await POST(req({ ...data, reading: "fake" }))).status).toBe(400);
  expect((await POST(req(data))).status).toBe(200);
  expect((await POST(req({ skip: true }))).status).toBe(200);
  expect(
    await query`select reading_type from platform_contact_profiles`,
  ).toEqual([{ reading_type: "Ti" }]);
  expect(
    await query`select target,value from ks_study_marks where target!='alerts' order by target`,
  ).toEqual([
    { target: "intro", value: "1" },
    { target: "primary", value: "Promotor" },
    { target: "weekly", value: "3" },
  ]);
});
it("membatasi notifikasi per akun dan menjaga posisi baca saat tab lama mengirim ulang", async () => {
  expect(await (await GET()).json()).toEqual({ unread: 2 });
  expect((await PUT(req({ through: "4" }))).status).toBe(404);
  for (const through of ["3", "1"])
    expect((await PUT(req({ through }))).status).toBe(200);
  expect(await (await GET()).json()).toEqual({ unread: 0 });
});
