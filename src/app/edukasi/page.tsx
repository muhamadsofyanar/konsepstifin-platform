import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedArticles } from '@/lib/article-store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Artikel dan Edukasi STIFIn | Konsep STIFIn',
  description: 'Baca materi tentang penggunaan hasil secara bertanggung jawab, komunikasi keluarga, proses belajar, dan kolaborasi.',
  alternates: { canonical: '/edukasi' },
};

export default async function EducationPage({ searchParams }: { searchParams: Promise<{ q?: string; kategori?: string }> }) {
  const [featured, ...otherArticles] = await getPublishedArticles();

  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q.trim() : '';
  const category = typeof params.kategori === 'string' ? params.kategori : '';
  const all = featured ? [featured, ...otherArticles] : [];
  const categories = [...new Set(all.map(item => item.category))].sort();
  const filtering = Boolean(query || category);
  const shown = filtering ? all.filter(item => (!category || item.category === category)
    && [item.title, item.excerpt, item.category].join(' ').toLocaleLowerCase('id').includes(query.toLocaleLowerCase('id'))) : otherArticles;

  const hasProfileGuide = [featured, ...otherArticles].some((item) => item?.slug === 'sembilan-profil-stifin');

  if (!featured) return <main id="main-content" className="education-main"><section className="education-empty"><span>PUSAT EDUKASI</span><h1>Artikel sedang disiapkan.</h1><p>Tim kami sedang menyiapkan materi edukasi terbaru. Silakan kembali lagi dalam beberapa waktu.</p><Link className="public-cta" href="/">Kembali ke beranda</Link></section></main>;

  return <main id="main-content" className="education-main">
    <section className="education-hero">
      <div><span>PUSAT EDUKASI</span><h1>Artikel dan riset STIFIn</h1><p>Pilih materi tentang penggunaan hasil, komunikasi keluarga, proses belajar, atau kolaborasi. Temukan pula sembilan profil STIFIn dan penelitian yang membahas penerapannya.</p>{hasProfileGuide && <Link className="public-cta" href="/edukasi/sembilan-profil-stifin">Jelajahi sembilan profil →</Link>}</div>
      <aside><b>Pustaka penelitian</b><p>Telusuri publikasi STIFIn dari 2015 hingga 2026 beserta sumbernya.</p><Link href="/edukasi/riset/pustaka">Buka bibliografi →</Link></aside>
    </section>

    {!filtering && <section className="featured-article">
      <div className={`article-cover ${featured.tone}`}><span>{featured.category}</span><b>01</b><small>ARTIKEL PILIHAN</small></div>
      <div className="featured-copy"><span>{featured.category} · {featured.readTime}</span><h2>{featured.title}</h2><p>{featured.excerpt}</p><div><time dateTime={featured.publishedAt}>{featured.publishedLabel}</time><Link href={`/edukasi/${featured.slug}`}>Baca artikel →</Link></div></div>
    </section>}

    <section id="daftar-artikel" className="education-library">
      <div className="education-section-head"><div><span>ARTIKEL TERBARU</span><h2>Wawasan yang dapat diterapkan sehari-hari.</h2></div><p>Topik akan terus ditambah untuk kebutuhan personal, keluarga, pendidikan, dan organisasi.</p></div>
      <form action="/edukasi#daftar-artikel" className="article-finder">
        <label>Cari artikel<input name="q" type="search" defaultValue={query} placeholder="Judul atau topik" /></label>
        <label>Kategori<select name="kategori" defaultValue={category}><option value="">Semua kategori</option>{categories.map(item => <option key={item}>{item}</option>)}</select></label>
        <button type="submit">Cari</button>{filtering && <Link href="/edukasi#daftar-artikel">Hapus filter</Link>}
      </form>
      {filtering && <p role="status">{shown.length ? `${shown.length} artikel ditemukan.` : 'Belum ada artikel yang cocok. Coba kata lain atau hapus filter.'}</p>}
      <div className="article-grid">{shown.map((article, index) => <article className="article-card" key={article.slug}>
        <Link className={`article-cover ${article.tone}`} href={`/edukasi/${article.slug}`}><span>{article.category}</span><b>{String(index + (filtering ? 1 : 2)).padStart(2, '0')}</b><small>{article.readTime}</small></Link>
        <div><span>{article.category}</span><h3><Link href={`/edukasi/${article.slug}`}>{article.title}</Link></h3><p>{article.excerpt}</p><div className="article-card-meta"><time dateTime={article.publishedAt}>{article.publishedLabel}</time><Link href={`/edukasi/${article.slug}`} aria-label={`Baca ${article.title}`}>→</Link></div></div>
      </article>)}</div>
    </section>

    <section className="education-cta"><div><span>SUDAH SIAP MEMBANDINGKAN LAYANAN?</span><h2>Lihat paket tes tanpa meninggalkan konteks penggunaannya.</h2><p>Formulir layanan mencatat kebutuhan dan kota untuk pencocokan promotor. Jadwal tetap berdasarkan konfirmasi.</p></div><Link className="public-cta big" href="/tes-stifin#layanan">Bandingkan layanan tes →</Link></section>
  </main>;
}
