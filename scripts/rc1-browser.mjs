// Synthetic standalone test. Never connect to a supplied customer database.
import { temporaryPostgres } from "./test-postgres.mjs";
import { spawn } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createServer } from "node:net";
import { signAction } from "../src/lib/identity/action-link.ts";
import { hashPassword } from "../src/lib/identity/password.ts";
import assert from "node:assert/strict";
if (!process.env.SMOKE_PG_BIN || !process.env.LAUNCH_QA_MODULE)
  throw Error("Set SMOKE_PG_BIN and LAUNCH_QA_MODULE");
const { chromium } = await import(process.env.LAUNCH_QA_MODULE);
const { db, url } = await temporaryPostgres(process.env.SMOKE_PG_BIN);
const port = await new Promise((resolve) => {
  const s = createServer();
  s.listen(0, "127.0.0.1", () => {
    const p = s.address().port;
    s.close(() => resolve(p));
  });
});
const origin = "http://127.0.0.1:" + port;
const password = randomBytes(20).toString("hex"),
  email = "demo@example.test";
process.env.ACCOUNT_LINK_SECRET = randomBytes(40).toString("hex");
let server, browser;
try {
  for (const n of [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 14, 19, 45, 53, 55, 57, 58, 59,
  ]) {
    const dir = "scripts/migrations/",
      f = readdirSync(dir).find((x) =>
        x.startsWith(String(n).padStart(3, "0") + "-"),
      );
    await db.query(readFileSync(dir + f, "utf8"));
  }
  await db.query(
    "with u as (insert into platform_users(id,email,password_hash) values(gen_random_uuid(),'owner@example.test',$1) returning id) insert into platform_user_roles select id,'super_admin' from u",
    [await hashPassword(password)],
  );
  server = spawn(process.execPath, [".next/standalone/server.js"], {
    env: {
      PATH: process.env.PATH,
      NODE_ENV: "production",
      DATABASE_URL: url,
      PLATFORM_ORIGIN: origin,
      ACCOUNT_LINK_SECRET: process.env.ACCOUNT_LINK_SECRET,
      PORT: String(port),
      HOSTNAME: "127.0.0.1",
    },
    stdio: "ignore",
  });
  for (let i = 0; i < 60; i++) {
    if (
      await fetch(origin + "/api/health")
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await new Promise((r) => setTimeout(r, 250));
  }
  browser = await chromium.launch({
    executablePath: process.env.LAUNCH_CHROMIUM,
    headless: true,
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(10000);
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(origin + "/")
      ? r.continue()
      : r.abort(),
  );
  const visit = async (path) => {
    await page.goto(origin + path, { waitUntil: "networkidle" });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "Overflow " + path.split("#")[0],
    );
  };
  await visit("/akun/daftar?utm_source=demo");
  for (const [name, value] of Object.entries({
    name: "Demo",
    email,
    password,
    confirm: password,
  }))
    await page.locator("input[name=" + name + "]").fill(value);
  await page.locator("button[type=submit]").click();
  await page.getByText("Akun Anda sudah dibuat.", { exact: true }).waitFor();
  console.log("PASS registration 390px without phone or region");
  const [row] = (
    await db.query(
      "select a.id,u.acquisition from ks_actions a join platform_users u on u.id=a.user_id where purpose='verify'",
    )
  ).rows;
  assert.equal(row.acquisition.utm_source, "demo");
  await visit("/akun/konfirmasi#verify/" + signAction(row.id));
  await page.getByRole("button", { name: "Verifikasi alamat email" }).click();
  await page.getByText("Email terverifikasi. Silakan masuk.").waitFor();
  await visit("/akun/login?next=/akun/keamanan");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await page.click("button[type=submit]");
  await page.waitForURL(origin + "/akun/keamanan");
  await page.getByText("Email terverifikasi", { exact: true }).waitFor();
  await page.locator("input[type=checkbox][required]").check();
  await page.getByText("Berikan persetujuan").click();
  await page.getByText("Berhenti berlangganan", { exact: true }).click();
  await page.getByText(/Izin lokal dicabut/).waitFor();
  console.log("PASS verified login, preferences and withdrawal");
  await page.context().clearCookies();
  await visit("/akun/konfirmasi");
  await page.fill("input[name=email]", email);
  await page.getByRole("button", { name: "Minta tautan" }).click();
  await page.getByText(/Jika akun memenuhi syarat/).waitFor();
  const [reset] = (
    await db.query(
      "select id from ks_actions where purpose='reset' and used_at is null",
    )
  ).rows;
  await visit("/akun/konfirmasi#reset/" + signAction(reset.id));
  await page.fill("input[name=password]", randomBytes(20).toString("hex"));
  await page.getByRole("button", { name: "Buat kata sandi baru" }).click();
  await page.getByText(/Kata sandi berubah/).waitFor();
  assert.equal(
    (
      await db.query(
        "select count(*)::int n from platform_sessions where revoked_at is null",
      )
    ).rows[0].n,
    0,
  );
  console.log("PASS self-service reset and session revocation");
  const response = await page.request.post(origin + "/api/admin/login", {
    headers: { origin },
    data: { email: "owner@example.test", password },
  });
  assert.equal(response.status(), 200);
  await visit("/admin/member");
  await page.getByText("Lihat detail").first().click();
  await page.getByText("Detail member").waitFor();
  await page.getByRole("button", { name: "Keamanan", exact: true }).click();
  await page.getByText("Kirim tautan reset").waitFor();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("button", { name: "Mailketing", exact: true }).click();
  await page.getByText("Antrean email", { exact: true }).waitFor();
  console.log("PASS admin list, member details and mail monitor");
} finally {
  await browser?.close();
  server?.kill();
  await db.close();
}
