import Link from 'next/link';
import CourseCover from '../belajar/course-cover';
import { getLearningService } from '@/lib/learning-store';
import { homeDigitalProducts, catalogPrice } from '@/lib/public-catalog';
import { currentPublicCopy, formatRupiah } from '@/lib/catalog-presentation';
import { productPath } from '@/lib/product-links';
import '../belajar/learning.css';
import './home-catalog.css';

export default async function HomeCatalog() {
  const rows = await Promise.resolve().then(() => getLearningService().catalog()).catch(() => null);
  const products = homeDigitalProducts(rows ?? []);
  return <section id="kelas" className="learning-app home-catalog" aria-labelledby="home-catalog-title">
    <div className="lr-section-title"><div><span className="lr-eyebrow">RUANG BELAJAR</span><h2 id="home-catalog-title">Kembangkan potensi dengan kelas dan ebook</h2><p>Pilih materi sesuai kebutuhan Anda. <Link href="/edukasi">Belajar dari contoh sehari-hari →</Link></p></div><Link className="lr-button lr-secondary" href="/belajar?tab=catalog">Lihat semua produk →</Link></div>
    {products.length ? <div className="lr-grid lr-catalog-grid">{products.map(p => <article className="lr-card" key={String(p.id)}><Link href={productPath(p)} aria-label={`Lihat ${String(p.title)}`}><CourseCover artKey={p.slug} coverUrl={p.cover_url} title={p.title} kind={p.kind}/></Link><span className="ks-kind">{p.kind==='course'?'Kelas':p.kind==='ebook'?'E-book':p.kind==='webinar'?'Webinar':'Program'}</span><h3>{String(p.title)}</h3><p className="lr-catalog-description">{currentPublicCopy(String(p.description ?? ''))}</p><div className="lr-price">{catalogPrice(p) === null ? 'Konfirmasi harga' : catalogPrice(p) === 0 ? 'Gratis' : formatRupiah(catalogPrice(p)!)}</div><Link className="lr-button" href={productPath(p)}>Lihat detail produk →</Link></article>)}</div> : <p className="lr-empty">{rows === null ? 'Produk belum dapat ditampilkan saat ini.' : 'Jelajahi katalog untuk melihat pilihan program yang tersedia.'}</p>}
  </section>;
}
