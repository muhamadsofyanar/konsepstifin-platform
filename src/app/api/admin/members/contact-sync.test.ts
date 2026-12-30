import { PGlite } from "@electric-sql/pglite";
import { expect, it, vi } from "vitest";
import { fingerprint } from "@/lib/mail-lists";
import { GET, POST } from "./route";

const actor = { userId: "owner", roles: ["admin"] };
vi.mock("@/lib/admin-auth", () => ({ getAdminPrincipal: async () => actor }));
vi.mock("@/lib/admin-request", () => ({
  requireAdminRequest: async () => actor,
}));
vi.mock("@/lib/integration-settings", () => ({
  getIntegrationConfig: async () => ({ mailketing: { apiToken: "test" } }),
}));
const db = new PGlite();
const sql = Object.assign(
  async (parts: TemplateStringsArray, ...args: unknown[]) =>
    (
      await db.query(
        parts.reduce((s, p, i) => s + (i ? "$" + i : "") + p, ""),
        args,
      )
    ).rows,
  {
    begin: async (run: (q: unknown) => Promise<Response>) => {
      await db.exec("begin");
      try {
        const result = await run(sql);
        await db.exec("commit");
        return result;
      } catch (e) {
        await db.exec("rollback");
        throw e;
      }
    },
  },
);
vi.mock("@/lib/article-store", () => ({ getDatabaseClient: () => sql }));

it("allows only the owner to opt in with valid destinations, then pause independently of reminders", async () => {
  const url = "https://example.org/api/admin/members?contactSync=1";
  const read = () => GET(new Request(url));
  const write = (action: string, confirmed = true) =>
    POST(
      new Request(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, confirmed, reason: "Uji lokal" }),
      }),
    );
  try {
    expect((await read()).status).toBe(403);
    expect((await write("resume")).status).toBe(403);
    actor.roles = ["super_admin"];
    await db.exec(`create table ks_mail_control(id boolean primary key,paused boolean);
   insert into ks_mail_control values(true,true);
   create table ks_mail_rules(list_id bigint,fingerprint text);
   insert into ks_mail_rules values(96087,'stale');
   create table platform_admin_audit(actor_id text,action text,target text,details jsonb);`);
    expect(await (await read()).json()).toEqual({ active: false });
    expect((await write("resume")).status).toBe(409);
    await sql`update ks_mail_rules set fingerprint=${fingerprint("test")}`;
    expect((await write("resume", false)).status).toBe(409);
    expect((await write("resume")).status).toBe(200);
    expect(await (await read()).json()).toEqual({ active: true });
    expect(await sql`select paused from ks_mail_control`).toEqual([
      { paused: true },
    ]);
    expect((await write("pause")).status).toBe(200);
    expect(await (await read()).json()).toEqual({ active: false });
    expect(
      await sql`select action from platform_admin_audit order by action`,
    ).toEqual([{ action: "rc1.pause" }, { action: "rc1.resume" }]);
  } finally {
    await db.close();
  }
}, 20000);
