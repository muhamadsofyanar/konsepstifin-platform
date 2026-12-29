import Link from 'next/link';
import HomeCatalog from '../components/home-catalog';
import { PublicHeader, PublicFooter } from '../public-site-shell';
export const metadata = {title:'Sudah Tes STIFIn | KonsepSTIFIn',description:'Pilih pembelajaran dan jalur kemitraan setelah tes.'};
export const dynamic = 'force-dynamic';
export default function Page(){return <div className="public-site journey-site"><PublicHeader active="tested" announcement="Lanjutkan perjalanan setelah tes" ctaHref="/belajar?tab=catalog" ctaLabel="Jelajahi kelas"/><main id="main-content"><section className="hub-purpose ks-after-test">
  <div><span>SETELAH TES</span><h1>Pahami hasil tes STIFIn Anda.</h1></div>
  <div>
    <p>Pilih satu saran dari sesi pembahasan. Coba saat belajar atau berkomunikasi di rumah, lalu catat apa yang membantu.</p>
    <nav aria-label="Setelah tes" className="ks-after-links">
      <Link className="public-cta" href="/edukasi">Baca panduan →</Link>
      <Link href="#kelas">Pilih kelas</Link>
      <Link href="/kontak">Tanya hasil</Link>
    </nav>
    <small>Gunakan hasil tes bersama pengalaman dan pertimbangan lain.</small>
  </div>
</section>
<HomeCatalog/></main><PublicFooter/></div>}
