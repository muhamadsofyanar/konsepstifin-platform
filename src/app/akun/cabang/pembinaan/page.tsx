import Board from "./board";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAccountPrincipal } from "@/lib/identity/server";
import { readBranchWeek } from "@/lib/growth-operations-store";
import styles from "../../../components/growth/growth.module.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Pembinaan cabang | KonsepSTIFIn",
  robots: { index: false, follow: false },
};
export default async function BranchCoachingPage() {
  const p = await getAccountPrincipal();
  if (!p?.active || !p.sessionValid)
    redirect("/akun/login?next=%2Fakun%2Fcabang%2Fpembinaan");
  if (!p.roles.includes("branch_manager"))
    return (
      <main className="portal-shell">
        <h1>Akses kepala cabang diperlukan</h1>
        <Link href="/akun">Kembali ke akun</Link>
      </main>
    );
  const rows = await readBranchWeek(p.userId).catch(() => null);
  return (
    <main className="portal-shell">
      <div className={styles.workspace}>
        <header className={styles.hero}>
          <div>
            <h1>Ruang pembinaan cabang</h1>
            <p>
              Tinjau ritme kerja tujuh hari terakhir, identifikasi kebutuhan
              bantuan dan siapkan diskusi dengan promotor.
            </p>
          </div>
          <Link href="/akun/cabang">Dashboard cabang</Link>
        </header>
        {rows ? (
          <>
            {rows.length ? (
              <Board
                rows={rows.map((r) => ({
                  branch: String(r.branch_code),
                  branchName: String(r.branch),
                  name: String(r.name),
                  code: String(r.promoter_code),
                  days: Number(r.days),
                  days30: Number(r.days30),
                  previous: Number(r.previous),
                  latest: String(r.latest ?? ""),
                  clients: Number(r.clients),
                  recruits: Number(r.recruits),
                  members: Number(r.members),
                  customers: Number(r.customers),
                }))}
              />
            ) : (
              <section className={styles.card}>
                Belum ada promotor aktif dalam penugasan cabang Anda.
              </section>
            )}
          </>
        ) : (
          <p role="alert" className={styles.warning}>
            Data cabang belum tersedia. Periksa penugasan dan koneksi.
          </p>
        )}
        <section className={styles.card}>
          <h2>Agenda evaluasi pekanan</h2>
          <ol>
            <li>
              Tanyakan kesediaan, pengalaman dan kendala masing-masing promotor.
            </li>
            <li>
              Sepakati satu kegiatan yang dapat dikendalikan untuk setiap jalur
              yang relevan.
            </li>
            <li>Siapkan materi promosi serta pendampingan yang dibutuhkan.</li>
            <li>
              Evaluasi berdasarkan aktivitas dan hasil nyata; bedakan catatan
              agenda dari laporan tes resmi.
            </li>
          </ol>
          <Link className={styles.link} href="/akun/cabang#laporan-tes">
            Bandingkan dengan laporan dan target cabang →
          </Link>
        </section>
      </div>
    </main>
  );
}
