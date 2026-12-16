import Link from "next/link";
import { getDatabaseClient } from "@/lib/article-store";
export async function launchSummary() {
  try {
    const [row] = await getDatabaseClient()`WITH catalog AS (
 SELECT p.id,p.kind,p.description,p.cover_url,
 (SELECT count(*) FROM learning_lessons d WHERE d.product_id=p.id AND d.state='draft') AS drafts,
 count(l.id) FILTER (WHERE l.kind='file' AND nullif(trim(l.file_path),'') IS NOT NULL) AS files,
 count(distinct lower(trim(l.title))) FILTER (WHERE nullif(trim(CASE WHEN l.kind='file' THEN l.file_path WHEN l.kind='text' THEN l.body ELSE l.url END),'') IS NOT NULL) AS lessons
 FROM learning_products p LEFT JOIN learning_lessons l ON l.product_id=p.id AND l.state='published'
 WHERE p.state='published' AND p.source_product_key IS NULL GROUP BY p.id)
 SELECT count(*)::int AS products, sum(drafts)::int AS drafts, count(*) FILTER(WHERE drafts>0)::int AS pending,
 count(*) FILTER(WHERE nullif(trim(description),'') IS NULL OR (kind='course' AND lessons<7) OR (kind='ebook' AND files=0))::int AS review,
 count(*) FILTER(WHERE nullif(trim(cover_url),'') IS NULL)::int AS defaults,
 (SELECT count(*)::int FROM platform_users u JOIN platform_user_roles r ON r.user_id=u.id WHERE r.role='member' AND u.created_at>=now()-interval '7 days') AS members,
 (SELECT count(distinct w.user_id)::int FROM ks_partner_work w JOIN platform_user_roles r ON r.user_id=w.user_id AND r.role='promoter' WHERE w.work_day BETWEEN (now() AT TIME ZONE 'Asia/Jakarta')::date-6 AND (now() AT TIME ZONE 'Asia/Jakarta')::date) AS partners FROM catalog`;
    return row;
  } catch (e) {
    console.error("launch.summary", (e as { code?: string }).code);
    return null;
  }
}
export function LaunchSummary({
  row,
}: {
  row: Awaited<ReturnType<typeof launchSummary>>;
}) {
  return (
    <section className="portal-card">
      <h2>Kesiapan operasional</h2>
      {row ? (
        <>
          <p>
            {String(row.members)} member baru dalam 7 hari ·{" "}
            {String(row.partners)} promotor mencentang agenda dalam 7 hari
            kalender WIB.
          </p>
          <p>
            {String(row.products)} produk digital terbit · {String(row.review)}{" "}
            perlu ditinjau · {String(row.defaults)} memakai sampul otomatis.
          </p>
          <p>
            {Number(row.drafts ?? 0)} materi draf pada {Number(row.pending ?? 0)} produk terbit. Periksa sebelum menerbitkan.
          </p>
          <small>
            Periksa deskripsi kosong, kelas dengan kurang dari tujuh materi
            berisi dan ebook tanpa file tercatat. Sampul bawaan boleh digunakan.
          </small>
        </>
      ) : (
        <p role="alert">
          Ringkasan belum tersedia. Periksa diagnostik dan skema 056.
        </p>
      )}
      <nav className="ks-jump">
        <Link href="/admin/pengaturan#member-terdaftar">Kelola member</Link>
        <Link href="/admin/pesanan?doit=outstanding">Periksa sisa pembayaran</Link>
        <Link href="/admin/pesanan?doit=simulation">Tinjau simulasi</Link>
        <Link href="/admin/kelas?section=products">Audit katalog</Link>
        <Link href="/admin/pengaturan#status">Diagnostik dan file ebook</Link>
      </nav>
    </section>
  );
}
