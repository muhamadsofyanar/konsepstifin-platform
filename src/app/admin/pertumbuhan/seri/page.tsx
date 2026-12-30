import { preferences, readyLinks } from "@/lib/mail-center";
import { getDatabaseClient } from "@/lib/article-store";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminPrincipal } from "@/lib/admin-auth";
import styles from "../../../components/growth/growth.module.css";
import SeriesEditor from "./series-editor";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Seri edukasi | KonsepSTIFIn",
  robots: { index: false, follow: false },
};
export default async function EducationSeriesPage() {
  const actor = await getAdminPrincipal();
  if (!actor) redirect("/admin/login");
  if (!actor.roles.includes("super_admin")) redirect("/admin");
  const prefs = await preferences(getDatabaseClient()).catch(() => null);
  const enabled = prefs?.series && prefs.sync && readyLinks() && prefs.start;
  const [report] =
    await getDatabaseClient()`select count(*) filter(where status='sent') accepted,
 count(*) filter(where status in ('pending','sending')) pending,
 count(*) filter(where status in ('unknown','failed')) review,
 count(*) filter(where status='expired') skipped
 from email_notification_outbox where created_by='edu90' and created_at>=now()-interval '30 days'`.catch(
      () => [],
    );
  return (
    <main className="portal-page">
      <div className={styles.workspace}>
        <header className={styles.hero}>
          <div>
            <h1>Seri edukasi 90 hari</h1>
            <p>Catatan Belajar STIFIn Mulia · Satu seri per member.</p>
          </div>
          <Link href="/admin/pertumbuhan">Pusat pertumbuhan</Link>
        </header>
        <section className={styles.card}>
          <h2>
            Pengiriman dari aplikasi ·{" "}
            {!prefs
              ? "status belum tersedia"
              : enabled
                ? "aktif"
                : prefs.series
                  ? "menunggu konfigurasi"
                  : "nonaktif"}
          </h2>
          <p>
            Hanya untuk akun baru berizin dengan email terverifikasi. Jeda
            minimal 72 jam antara email seri dan pengingat belajar. Email yang
            terlewat tidak dirapel.
          </p>
          {report ? (
            <p>
              30 hari terakhir · {report.accepted} diterima API ·{" "}
              {report.pending} dalam antrean · {report.skipped} dilewati ·{" "}
              {report.review} perlu diperiksa
            </p>
          ) : (
            <p>Ringkasan belum tersedia.</p>
          )}
          <Link href="/admin/pengaturan#mailketing">Atur pengiriman →</Link>
        </section>
        {prefs ? (
          <SeriesEditor initial={prefs.letters} />
        ) : (
          <p>Periksa koneksi sebelum menyunting.</p>
        )}
      </div>
    </main>
  );
}
