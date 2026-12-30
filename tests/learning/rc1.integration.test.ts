import { it, expect, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import postgres from "postgres";
import { signAction } from "../../src/lib/identity/action-link";
import { hashPassword, verifyPassword } from "../../src/lib/identity/password";
import { GET, POST } from "../../src/app/api/admin/members/route";
import { POST as account } from "../../src/app/api/account/security/route";
const ctx = vi.hoisted(() => ({
  owner: "11111111-1111-4111-8111-111111111111",
  id: "22222222-2222-4222-8222-222222222222",
  role: "super_admin",
  db: null as ReturnType<typeof postgres> | null,
}));
vi.mock("@/lib/article-store", () => ({ getDatabaseClient: () => ctx.db }));
vi.mock("@/lib/admin-auth", () => ({
  getAdminPrincipal: async () => ({ userId: ctx.owner, roles: [ctx.role] }),
}));
vi.mock("@/lib/admin-request", () => ({
  requireAdminRequest: async () => ({ userId: ctx.owner, roles: [ctx.role] }),
}));
vi.mock("@/lib/account-origin", () => ({
  resolveAccountOrigin: async () => true,
}));
vi.mock("@/lib/identity/server", () => ({
  getAccountPrincipal: async () => ({
    active: true,
    sessionValid: true,
    userId: ctx.id,
  }),
}));
vi.mock("@/lib/integration-settings", () => ({
  getIntegrationConfig: async () => ({ mailketing: {} }),
}));
const req = (body: object) =>
  new Request("https://example.test/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
it("RC1 real SQL routes, owner boundaries, one-use reset and subscription history", async () => {
  vi.stubEnv("PLATFORM_ORIGIN", "https://example.test");
  vi.stubEnv("ACCOUNT_LINK_SECRET", "d".repeat(64));
  const db = await PGlite.create();
  const server = new PGLiteSocketServer({ db, host: "127.0.0.1", port: 0 });
  await server.start();
  const sql = (ctx.db = postgres(
    "postgres://postgres:postgres@" + server.getServerConn() + "/postgres",
    { max: 1, prepare: false, onnotice: () => {} },
  ));
  try {
    for (const n of [
      1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 14, 19, 45, 53, 57, 58, 59,
    ]) {
      const dir = "scripts/migrations/",
        f = readdirSync(dir).find((x) =>
          x.startsWith(String(n).padStart(3, "0") + "-"),
        );
      await sql.unsafe(readFileSync(dir + f, "utf8"));
    }
    const hash = await hashPassword("dummy-password");
    await sql`insert into platform_users(id,email,password_hash) values(${ctx.id},'demo@example.test',${hash}),(${ctx.owner},'owner@example.test',${hash})`;
    await sql`insert into platform_user_roles(user_id,role) values(${ctx.id},'member'),(${ctx.owner},'super_admin')`;
    const listing = await GET(
      new Request(
        "https://example.test/?q=demo&from=2000-01-01&verified=false",
      ),
    );
    expect(listing.status).toBe(200);
    expect((await listing.json()).rows).toHaveLength(1);
    const post = (action: string, extra = {}) =>
      POST(
        req({
          action,
          id: ctx.id,
          confirmed: true,
          reason: "Synthetic QA",
          ...extra,
        }),
      );
    for(const segment of ["access","review","welcome","test","promoter","inactive"]) {
      const response=await GET(new Request("https://example.test/?segment="+segment));
      expect(response.status).toBe(200);
      expect((await response.json()).rows).toHaveLength(segment==="review"?1:0);
    }
    const sheet=await post("workbook",{filters:"segment=review"});
    expect(sheet.status).toBe(200);
    expect(sheet.headers.get("Content-Type")).toContain("spreadsheetml");
    expect(new Uint8Array(await sheet.arrayBuffer()).slice(0,2)).toEqual(new Uint8Array([80,75]));
    expect((await post("workbook",{filters:"segment=access"})).status).toBe(422);
    ctx.role = "admin";
    expect((await post("workbook",{filters:""})).status).toBe(403);
    expect((await post("suspend")).status).toBe(403);
    ctx.role = "super_admin";
    for (const action of ["note", "suspend", "restore", "tags", "profile"])
      expect(
        (await post(action, { name: "Demo", tags: "Baca,Karier" })).status,
        action,
      ).toBe(200);
    await sql`insert into learning_products(slug,title,kind,state,price,access_days) values('demo','Demo','course','published',0,30)`;
    for (const action of ["grant", "extend", "revoke"])
      expect((await post(action, { item: 1, days: 30 })).status, action).toBe(
        200,
      );
    const details = await GET(
      new Request("https://example.test/?id=" + ctx.id),
    );
    expect(details.status).toBe(200);
    expect(JSON.stringify(await details.json())).not.toContain(hash);
    const monitor = await GET(new Request("https://example.test/?monitor=1"));
    expect(monitor.status).toBe(200);
    expect((await monitor.json()).memberMail.tokenReady).toBe(false);
    const invoke = (action: string, extra = {}) =>
      account(req({ action, ...extra }));
    expect((await invoke("resend")).status).toBe(200);
    for (const action of ["verify", "reset"]) {
      if (action === "reset") expect((await post("reset")).status).toBe(200);
      const [a] =
        await sql`select id from ks_actions where purpose=${action} and used_at is null`;
      const body = { token: signAction(a.id), password: "new-password-123" };
      expect((await invoke(action, body)).status, action).toBe(200);
      expect((await invoke(action, body)).status).toBe(400);
    }
    expect(
      await verifyPassword(
        "new-password-123",
        (
          await sql`select password_hash from platform_users where id=${ctx.id}`
        )[0].password_hash,
      ),
    ).toBe(true);
    expect(
      (
        await invoke("preferences", {
          test: "yes",
          interests: ["Karier"],
          goal: "demo",
          workshops: "",
        })
      ).status,
    ).toBe(200);
    expect((await invoke("optin", { agree: true })).status).toBe(200);
    const link = await (await invoke("link")).json();
    expect(
      (await invoke("stop", { token: link.url.split("/").pop() })).status,
    ).toBe(200);
    expect((await invoke("optin", { agree: true })).status).toBe(409);
  } finally {
    await sql.end({ timeout: 2 });
    await server.stop();
    await db.close();
    vi.unstubAllEnvs();
  }
}, 60000);
