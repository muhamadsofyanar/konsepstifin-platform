import Stories from './components/stories';
import CompareTests from './components/compare-tests';
import {testOffers} from '@/lib/conversion-plan';
import CalculatorLink from './components/calculator-link';
import VisitorPathFinder from './visitor-path-finder';
import {publicCopy} from '@/lib/site-store';
import {getLearningService} from '@/lib/learning-store';
import {productPath} from '@/lib/product-links';
import HomeMotion from './components/home-motion';
import PackagePicker from './components/package-picker';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getPublishedArticles } from '@/lib/article-store';
import { PublicFooter, PublicHeader } from './public-site-shell';
import { getPublicManagedProducts } from '@/lib/product-store';
import { catalogAmount, formatRupiah } from '@/lib/catalog-presentation';
import { familyTestPrice } from '@/lib/family-test-price';
import { promoDate } from '@/lib/offer-summary';
import './home-editorial.css';
import ActivityGallery from './activity-gallery';
import PublicInterestAction from './public-interest-action';
import { getActivePromotion } from '@/lib/promotion-store';
import HomeCatalog from './components/home-catalog';
import './components/commerce-focus.css';

export const dynamic = 'force-dynamic';

const defaults: Metadata = {
  title: 'Tes STIFIn, E-course & Pengembangan Diri | KonsepSTIFIn',
  description: 'Kenali layanan tes STIFIn, jelajahi kelas dan ebook, atau pelajari jalur affiliate dan promotor sesuai kebutuhan Anda.',
  alternates: { canonical: '/' },
  openGraph: { title: 'Temukan Layanan Tes STIFIn | KonsepSTIFIn', description: 'Pilih layanan untuk diri sendiri, keluarga, sekolah, atau organisasi. Pelajari proses dan langkah berikutnya dengan jelas.', url: '/', type: 'website' },
};

export async function generateMetadata():Promise<Metadata>{
 const c=await publicCopy('home');
 if(!c.seoTitle&&!c.seoDescription)return defaults;
 const title=c.seoTitle||String(defaults.title),description=c.seoDescription||String(defaults.description);
 return {...defaults,title,description,openGraph:{title,description,url:'/',type:'website'}}
}
export default async function Home() {
 const c=await publicCopy('home');
 const featured=c.featured?(await getLearningService().catalog().catch(()=>[])).find(p=>String(p.id)===c.featured&&!p.source_product_key):null;

  const [latestArticles, promo, products] = await Promise.all([
    getPublishedArticles(3), getActivePromotion(), getPublicManagedProducts('test')
  ]);
  const family = products.find(p=>p.productKey==='paketKeluarga') ?? products.find(p=>p.productKey==='paketKeluargaPlus');
  const schemes = family && promo.familyActive ? promo.settings.familySchemes : [];
  const packages = products.filter(p=>['tesPersonal','tesPasangan','paketKeluarga','paketKeluargaPlus'].includes(p.productKey)
    && (!schemes.length || !p.productKey.startsWith('paketKeluarga'))).map(p=>{
    const count = p.productKey==='tesPersonal' ? 1 : p.productKey==='tesPasangan' ? 2 : 0;
    const amount = catalogAmount(p.price);
    return { count: count || Number(p.priceNote?.match(/(\d+)\s+peserta/i)?.[1]??0), title: count===1 ? 'Personal' : count===2 ? 'Berdua' : p.title,
      participants: count ? 'Untuk '+count+' peserta' : 'Paket keluarga',
      price: p.price || 'Tanyakan harga', detail: count && amount && amount%count===0 ? count+' × '+formatRupiah(amount/count) : p.priceNote,
      href:'/produk/layanan/'+p.productKey };
  });
  if (family) for (const item of schemes) {
    const total = familyTestPrice(item,promo.settings.minimumPaidTestPrice);
    packages.push({count:item.paidTests+item.freeTests,title:'Family '+item.paidTests+'+'+item.freeTests,
      participants:'Untuk '+(item.paidTests+item.freeTests)+' peserta',price:formatRupiah(total),
      detail:item.paidTests+' × '+formatRupiah(total/item.paidTests)+' + '+item.freeTests+' gratis',
      href:'/produk/layanan/'+family.productKey+'?paket='+encodeURIComponent(item.key)});
  }
  const bonus = Math.max(0,...schemes.map(s=>s.freeTests));
  return <div className="public-site journey-site commerce-home">
    <PublicHeader active="home" announcement={c.announcement||"Tes tatap muka · Pilih kota dan ajukan jadwal"} />
    <main id="main-content">
      <HomeMotion/>
      <section className="km-intro">
        <div>
          <small>{schemes.length ? 'Promo Tes STIFIn' : 'Tes STIFIn untuk keluarga'}</small>
          <h1 style={{overflowWrap:'anywhere'}}>{c.headline||'Kenali diri,'}<br/><em>{c.accent||'pahami keluarga.'}</em></h1>
          <p>{c.intro||'Kenali cara anak belajar dan cara pasangan berkomunikasi melalui Tes STIFIn dan diskusi bersama promotor.'}</p>
          <div className="km-actions">
            <PublicInterestAction className="km-request" linkKey="tesPersonal" label={c.cta||"Cek jadwal & lokasi"} service="Bantuan memilih layanan STIFIn" leadType="test_service" familyPromo={schemes.length ? {minimumPaidTestPrice:promo.settings.minimumPaidTestPrice,schemes} : undefined}/>
            <CalculatorLink>Hitung biaya →</CalculatorLink>{c.phone&&<a href={'https://wa.me/'+c.phone} rel="noopener noreferrer" target="_blank">WhatsApp tim ↗</a>}
          </div>
        </div>
        <figure>
          {c.banner||c.mobile?<picture>{c.mobile&&<source media="(max-width: 740px)" srcSet={c.mobile}/>}<img style={{width:'100%',height:'auto'}} src={c.banner||'/images/keluarga-membaca.webp'} alt={c.alt}/></picture>:<Image src="/images/keluarga-membaca.webp" alt="Ayah dan ibu membaca bersama kedua anaknya" width={1448} height={1086} sizes="(max-width:800px) 92vw, 46vw" preload/>}
          <figcaption>{bonus ? 'Hingga '+bonus+' tes gratis' : 'Tes tatap muka'}</figcaption>
        </figure>
      </section>
      <nav className="ks-paths" aria-label="Pilih kebutuhan Anda">
        <Link href="#paket"><small>01 · Layanan</small><strong>Bandingkan paket tes →</strong><span>Personal, pasangan atau keluarga</span></Link>
        <Link href="/sudah-tes"><small>02 · Hasil tes</small><strong>Saya sudah tes →</strong><span>Temukan langkah setelah tes</span></Link>
        <Link href="#kelas"><small>03 · Ruang belajar</small><strong>Kelas dan e-book ↓</strong><span>Jelajahi materi pengembangan diri</span></Link>
        <Link href="/jadi-promotor"><small>04 · Kemitraan</small><strong>Menjadi promotor →</strong><span>Kenali program dan cara bergabung</span></Link>
      </nav>
      {featured&&<section className="section"><small>PILIHAN KAMI</small><h2>{String(featured.title)}</h2><p>{String(featured.description||'').slice(0,240)}</p><Link className="lr-button" href={productPath(featured)}>Lihat produk →</Link></section>}
      <details className="visitor-choice" id="panduan"><summary>Masih bingung memilih? <span>Pilih sesuai kebutuhan ↓</span></summary><VisitorPathFinder/></details>
      <section className="km-pricing"  id="paket">
        <small>{schemes.length ? promoDate(promo.settings.startDate)+' – '+promoDate(promo.settings.endDate) : 'Layanan tatap muka'}</small>
        <h2>Pilih paket Tes STIFIn</h2>
        <CompareTests offers={testOffers(products,promo.familyActive?promo.settings.familySchemes:[],promo.settings.minimumPaidTestPrice)}/>
        <PackagePicker items={packages}/>
        <p>Tim akan mengonfirmasi jadwal dan lokasi sebelum pembayaran. <Link href="/tes-stifin#layanan">Lihat semua layanan →</Link></p>
      </section>
      <ActivityGallery />
      <Stories copy={c}/>
      <HomeCatalog />
      <section className="home-faq section" aria-labelledby="home-faq-title">
        <div className="section-heading"><span>PERTANYAAN SEBELUM MEMULAI</span><h2 id="home-faq-title">Seputar Tes STIFIn</h2></div>
        <div className="faq-list">{c.question&&<details><summary>{c.question}<span>＋</span></summary><p>{c.answer}</p></details>}
          <details><summary>Apakah saya harus membuat akun untuk mengajukan tes?<span>＋</span></summary><p>Tidak. Pengunjung dapat mengirim permintaan layanan tanpa akun. Akun berguna untuk akses kelas, ebook, pembelian, dan aktivitas mitra.</p></details>
          <details><summary>Apa yang terjadi setelah saya mengirim formulir?<span>＋</span></summary><p>Anda menerima nomor referensi. Tim akan meninjau kebutuhan dan mengonfirmasi cakupan promotor, jadwal, harga, serta instruksi pembayaran. Formulir bukan bukti pembayaran atau kepastian jadwal.</p></details>
          <details><summary>Apakah tes bisa dilakukan secara online?<span>＋</span></summary><p>Pemindaian sidik jari untuk layanan tes yang ditampilkan dilakukan secara tatap muka. Hubungi tim untuk memastikan pilihan wilayah dan jadwal.</p></details>
          <details><summary>Apakah hasil STIFIn merupakan diagnosis?<span>＋</span></summary><p>Bukan. Informasi dan pembahasan STIFIn digunakan untuk edukasi dan refleksi pengembangan diri. Hasilnya tidak menggantikan penilaian profesional atau diagnosis medis dan psikologis.</p></details>
          <details><summary>Apakah ada promo untuk keluarga atau workshop?<span>＋</span></summary><p>Program promo pusat ditampilkan pada website selama periode aktif. Skema Family Test dan harga workshop mengikuti ketentuan pusat serta dikonfirmasi kembali sebelum pembayaran.</p></details>
        </div>
      </section>

      <nav className="v3-journey" aria-label="Belajar dan kemitraan">
        <Link href="/belajar?tab=catalog&jenis=course">Jelajahi e-course →</Link>
        <Link href="/belajar?tab=catalog&jenis=ebook">Cari e-book →</Link>
        <Link href="/belajar?tab=classes">Kelas saya →</Link>
        <Link href="/affiliate">Program affiliate →</Link>
      </nav>

      <section className="commerce-partner" aria-labelledby="commerce-partner-title"><div><span className="eyebrow">JALUR PROMOTOR</span><h2 id="commerce-partner-title">Bantu lebih banyak orang mengenal STIFIn</h2><p>Pelajari jalur promotor, edukasi calon peserta dan peluang menjual kelas melalui program mitra sesuai ketentuan.</p></div><Link className="public-cta big" href="/jadi-promotor">Pelajari cara menjadi promotor →</Link></section>
      {latestArticles.length > 0 && <section className="section home-education hub-education">
        <div className="education-section-head"><div><span>ARTIKEL TERBARU</span><h2>Belajar dari situasi yang dekat dengan keseharian.</h2></div><div><p>Pahami konsep STIFIn melalui contoh tentang diri, keluarga, pendidikan, pekerjaan, dan organisasi.</p><Link href="/edukasi">Lihat semua artikel →</Link></div></div>
        <div className="home-article-grid">{latestArticles.map((article, index) => <article key={article.slug}>
          <Link className={`article-cover ${article.tone}`} href={`/edukasi/${article.slug}`}><span>{article.category}</span><b>{String(index + 1).padStart(2, '0')}</b><small>{article.readTime}</small></Link>
          <div><span>{article.category}</span><h3><Link href={`/edukasi/${article.slug}`}>{article.title}</Link></h3><p>{article.excerpt}</p><Link href={`/edukasi/${article.slug}`}>Baca artikel →</Link></div>
        </article>)}</div>
      </section>}

      <section className="home-entry-paths" aria-labelledby="home-entry-paths-title">
        <div className="home-entry-heading"><span>SUDAH TERDAFTAR?</span><h2 id="home-entry-paths-title">Lanjutkan dari akun yang sesuai.</h2><p>Pengunjung baru dapat langsung melihat layanan. Jika sudah memiliki akun, pilih jalur masuk di bawah.</p></div>
        <div className="home-entry-grid">
          <article className="home-entry-card">
            <span className="home-entry-icon" aria-hidden="true">01</span><div><h3>Pelanggan atau anggota</h3><p>Masuk untuk memeriksa aktivitas, kelas, pembelian, atau pesanan yang terkait dengan akun Anda.</p></div><Link href="/akun/login?next=%2Fakun">Masuk ke akun <span aria-hidden="true">→</span></Link>
          </article>
          <article className="home-entry-card featured">
            <span className="home-entry-icon" aria-hidden="true">02</span><div><h3>Promotor aktif</h3><p>Buka pusat promotor untuk melanjutkan aktivitas sesuai peran dan akses yang telah diberikan.</p></div><Link href="/akun/login?next=%2Fakun">Masuk ke portal promotor <span aria-hidden="true">→</span></Link>
          </article>
        </div>
      </section>


      <section className="hub-final">
        <div><span>PILIH SATU LANGKAH</span><h2>Tidak perlu memahami semua pilihan sekaligus. Pilih kebutuhan utama Anda, lalu tim membantu langkah berikutnya.</h2></div>
        <div><Link className="public-cta big" href="/tes-stifin">Saya ingin tes STIFIn →</Link><Link href="/jadi-promotor#year-end-workshop">Saya dari cabang / ingin bermitra</Link></div>
      </section>
    </main>
    <PublicFooter />
  </div>;
}
