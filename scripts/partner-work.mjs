import { readFile } from "node:fs/promises";
import postgres from "postgres";
if (!process.env.DATABASE_URL) throw Error("DATABASE_URL belum tersedia.");
const sql = postgres(process.env.DATABASE_URL, {
  max: 1,
  prepare: false,
  connect_timeout: 10,
});
try {
  await sql.unsafe(
    await readFile(
      new URL("./migrations/056-partner-work.sql", import.meta.url),
      "utf8",
    ),
  );
  const [row] =
    await sql`SELECT count(*) AS n FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='ks_partner_work' AND column_name IN ('user_id','work_day','task')`;
  if (Number(row.n) !== 3) throw Error("Skema belum lengkap.");
  console.log("056 OK · Agenda mitra siap.");
} catch (e) {
  console.error(
    "Migrasi 056 gagal. Periksa hak CREATE dan tabel akun.",
    e.code ?? "",
  );
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
