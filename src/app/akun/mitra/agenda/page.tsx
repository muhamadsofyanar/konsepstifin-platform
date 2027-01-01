import MemberMenu from "../../components/member-menu";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAccountPrincipal } from "@/lib/identity/server";
import { readOwnWeek } from "@/lib/growth-operations-store";
import Week from "./week";
import { wibDay } from "@/lib/pace";
import styles from "../../../components/growth/growth.module.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Agenda promotor | KonsepSTIFIn",
  robots: { index: false, follow: false },
};
export default async function PromoterAgendaPage() {
  const p = await getAccountPrincipal();
  if (!p?.active || !p.sessionValid)
    redirect("/akun/login?next=%2Fakun%2Fmitra%2Fagenda");
  if (!p.roles.includes("promoter"))
    return (
      <main className="portal-shell">
        <h1>Akses promotor diperlukan</h1>
        <Link href="/akun">Kembali ke akun</Link>
      </main>
    );
  const rows = await readOwnWeek(p.userId, true).catch(() => null);
  const today = wibDay();
  return (
    <main className="portal-shell">
      <MemberMenu roles={p.roles} active="/akun/mitra/agenda"/>
      <div className={styles.workspace}>
        <header className={styles.hero}>
          <div>
            <h1>Agenda promotor</h1>
            <p>
              Bangun konsistensi pada empat aktivitas yang dapat dikendalikan.
              Tujuh hari terakhir termasuk hari ini, WIB.
            </p>
          </div>
          <Link href="/akun/mitra?tab=growth#agenda-hari">
            Catat agenda hari ini
          </Link>
        </header>
        {rows ? (
          <Week
            today={today}
            rows={rows.map((r) => ({
              day: String(r.day),
              task: String(r.task),
            }))}
          />
        ) : (
          <p className={styles.warning} role="alert">
            Agenda belum tersedia. Data tidak dihitung sebagai nol.
          </p>
        )}
        <section className={styles.card}>
          <h2>Langkah berikutnya</h2>
          <div className={styles.grid}>
            <article>
              <h3>Get Klien</h3>
              <p>Jawab pertanyaan calon peserta yang bersedia dihubungi.</p>
              <Link href="/akun?kontak=semua#my-leads">
                Buka klien ditugaskan
              </Link>
            </article>
            <article>
              <h3>Get Promotor</h3>
              <p>
                Siapkan percakapan tentang tahapan, pelatihan, dan syarat resmi.
              </p>
              <Link href="/jadi-promotor">Pelajari jalur promotor</Link>
            </article>
            <article>
              <h3>Get Member &amp; Customer</h3>
              <p>
                Bagikan materi atau tawaran belajar yang relevan, tanpa spam.
              </p>
              <Link href="/akun/mitra?tab=products">Pilih produk</Link>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
