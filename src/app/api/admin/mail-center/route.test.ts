import { PGlite } from "@electric-sql/pglite";
import { expect, it, vi } from "vitest";
import { GET, POST } from "./route";

const actor = {
  userId: "00000000-0000-4000-8000-000000000001",
  roles: ["admin"],
};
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

import { allowBroadcast } from "@/lib/mail-center";
import type { Sql } from "postgres";
import { readFileSync } from "node:fs";
const send = vi.fn(async (input: unknown) => ({ success: !!input }));
vi.mock("@/lib/mailketing-client", () => ({
  sendMailketingEmail: (input: unknown) => send(input),
  mailketingStatus: async () => ({ configured: true }),
}));
it("requires owner, persists settings, tests only to self, rechecks audience, deduplicates and cancels", async () => {
  vi.stubEnv("ACCOUNT_LINK_SECRET", "s".repeat(36));
  vi.stubEnv("PLATFORM_ORIGIN", "https://konsepstifin.com");
  vi.stubEnv("MAILKETING_SYNC_ENABLED", "false");
  const post = async (action: string, extra: object = {}) =>
    POST(
      new Request("https://example.org", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, confirmed: true, ...extra }),
      }),
    );
  try {
    expect((await GET()).status).toBe(403);
    expect((await post("series", { enabled: true })).status).toBe(403);
    actor.roles = ["super_admin"];
    Object.assign(actor, { email: "admin@example.org" });
    await db.exec(`create table commerce_orders(id bigint primary key);
 create table ks_mail_control(id boolean,paused boolean,contact_sync boolean);
 insert into ks_mail_control values(true,true,true);
 create table ks_mail_jobs(status text,user_id uuid);
 create table platform_users(id uuid,email text,active boolean,verified_at timestamptz);
 create table platform_user_roles(user_id uuid,role text);
 create table ks_mail_opt(user_id uuid,email text,agreed_at timestamptz,stopped_at timestamptz);
 create table ks_suppression(email text,resolved_at timestamptz);
 create table ks_actions(id uuid default gen_random_uuid(),user_id uuid,email text,purpose text,expires_at timestamptz);
 create table platform_admin_audit(id serial,actor_id uuid,action text,target text,details jsonb,created_at timestamptz default now());
 insert into platform_users select gen_random_uuid(),'member'||i||'@example.org',true,now() from generate_series(1,4) i;
 insert into platform_user_roles select id,'member' from platform_users;
 insert into ks_mail_opt select id,email,now(),null from platform_users where email not like 'member4%';
 insert into ks_suppression values('member2@example.org',null);
 update platform_users set verified_at=null where email like 'member3%';`);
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
        .replace("COMMIT;", "") +
        " alter table email_notification_outbox add column outcome text;",
    );
    const letter = {
      subject: "Pesan",
      title: "Latihan",
      body: "Tes <script>",
      cta: "Masuk",
    };
    expect((await post("study", { enabled: true })).status).toBe(200);
    expect((await post("series", { enabled: true })).status).toBe(200);
    expect(
      (await post("save", { event: "member", day: 90, letter })).status,
    ).toBe(200);
    expect(await (await GET()).json()).toMatchObject({
      series: true,
      study: true,
    });
    expect(
      (
        await post("test", {
          event: "broadcast",
          letter,
          recipient: "other@example.org",
        })
      ).status,
    ).toBe(200);
    expect(send.mock.calls[0][0]).toMatchObject({
      recipient: "admin@example.org",
    });
    expect(
      await sql`select mail_preferences->'letters'->'shared-90' as saved from ks_mail_control`,
    ).toEqual([{ saved: letter }]);
    const later = new Date(Date.now() + 7 * 86400000).toISOString();
    const future = await (await post("preview", { at: later, letter })).json();
    expect(future.count).toBe(1);
    expect((await post("queue", { ...future, letter })).status).toBe(200);
    expect(
      await sql`select count(*)::int n from email_notification_outbox where available_at<=now()`,
    ).toEqual([{ n: 0 }]);
    const [planned] = (await (await GET()).json()).history;
    expect((await post("cancel", { campaign: planned.campaign })).status).toBe(
      200,
    );
    await sql`delete from email_notification_outbox where status='expired'`;
    const preview = await (await post("preview", { letter })).json();
    expect(preview.count).toBe(1);
    expect(
      (await post("queue", { ...preview, letter, confirmed: false })).status,
    ).toBe(400);
    expect(
      (
        await post("queue", {
          ...preview,
          letter: { ...letter, title: "Changed" },
        })
      ).status,
    ).toBe(409);
    expect((await post("queue", { ...preview, letter })).status).toBe(200);
    expect((await post("queue", { ...preview, letter })).status).toBe(409);
    const [job] =
      await sql`update email_notification_outbox set status='sending' returning *`;
    expect((job as { content: string }).content).toContain("konfirmasi#stop/");
    expect((job as { content: string }).content).not.toContain("<script>");
    const allowed = () =>
      allowBroadcast(
        sql as unknown as Sql,
        job as { id: string; recipient_email: string; dedupe_key: string },
      );
    expect(await allowed()).toBe(true);
    await sql`update ks_mail_opt set stopped_at=now()`;
    expect(await allowed()).toBe(false);
    await sql`update email_notification_outbox set status='pending'`;
    const [h] = (await (await GET()).json()).history;
    expect((await post("cancel", { campaign: h.campaign })).status).toBe(200);
    expect(await sql`select status from email_notification_outbox`).toEqual([
      { status: "expired" },
    ]);
    expect(send).toHaveBeenCalledTimes(1);
  } finally {
    await db.close();
    vi.unstubAllEnvs();
  }
}, 30000);
