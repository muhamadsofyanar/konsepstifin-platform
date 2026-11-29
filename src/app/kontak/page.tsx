import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicFooter, PublicHeader } from '../public-site-shell';
import PublicInterestAction from '../public-interest-action';

export const metadata: Metadata = { title: 'Kontak Konsep STIFIn | Konsep STIFIn', description: 'Hubungi Konsep STIFIn untuk kebutuhan Tes STIFIn, promotor, dan kerja sama wilayah.', alternates: { canonical: '/kontak' } };
export default function ContactPage() {
  return <div className="public-site journey-site">
    <PublicHeader active="home" announcement="Bantuan layanan, pembelajaran, dan kerja sama mitra" ctaHref="#pilih-jalur" ctaLabel="Pilih kebutuhan" />
    <main id="main-content" className="trust-page">
      <section className="trust-hero">
        <span>KONTAK</span>
        <h1>Bagaimana kami bisa membantu?</h1>
        <p>Hubungi tim untuk menjadwalkan tes, mempelajari cara menjadi promotor, atau meminta bantuan terkait akun dan pembelian.</p>
      </section>
      <section id="pilih-jalur" className="trust-grid">
        <article>
          <span>LAYANAN TES STIFIn</span>
          <h2>Untuk peserta tes</h2>
          <p>Cantumkan kota dan jumlah peserta. Simpan nomor referensi agar tim dapat membantu mengatur promotor dan jadwal tes.</p>
          <PublicInterestAction leadType="test_service" captureLead className="public-cta" linkKey="tesPersonal" label="Ajukan layanan tes →" service="Bantuan memilih layanan STIFIn" />
          <Link href="/tes-stifin#layanan">Bandingkan paket tes</Link>
        </article>
        <article>
          <span>JALUR CALON PROMOTOR</span>
          <h2>Untuk calon promotor</h2>
          <p>Tanyakan tahap yang ingin Anda pelajari, mulai dari Preview, WSL, hingga aktivasi ID dan scanner.</p>
          <PublicInterestAction leadType="promoter_candidate" captureLead className="public-cta" linkKey="previewPromotor" label="Minta konsultasi promotor →" service="Bantuan memahami tahapan promotor" />
          <Link href="/jadi-promotor">Pelajari seluruh tahap</Link>
        </article>
      </section>
      <section id="affiliate" className="trust-grid contact-support-grid"><article><span>KERJA SAMA AFFILIATE</span><h2>Ingin menjadi mitra rekomendasi?</h2><p>Gunakan akun Anda, lalu ajukan permohonan aktivasi affiliate melalui Bantuan. Jelaskan rencana kerja sama agar admin dapat meninjaunya. Pendaftaran akun peserta tidak otomatis mengaktifkan peran mitra.</p><Link className="public-cta" href="/akun/login?next=%2Fbelajar%3Ftab%3Dsupport">Masuk & ajukan bantuan →</Link><Link href="/affiliate">Pelajari cara kerja affiliate</Link></article><article><span>BANTUAN PESERTA</span><h2>Pembelian, kelas, atau ebook</h2><p>Sertakan nomor pesanan atau judul produk pada permintaan bantuan. Anda dapat membaca jawaban admin di akun yang sama.</p><Link className="public-cta" href="/akun/login?next=%2Fbelajar%3Ftab%3Dsupport">Buka bantuan akun →</Link><Link href="/belajar?tab=catalog">Kembali ke katalog produk</Link></article></section>
    <section id="pemulihan-akun" className="section">
        <h2>Pemulihan akun</h2>
        <p>Hubungi admin melalui kontak resmi dan sebutkan email akun yang ingin dipulihkan. Jangan kirim kata sandi, kode keamanan, atau tautan aktivasi Anda.</p>
        <a href="https://wa.me/6281333362649?text=Halo%2C%20saya%20perlu%20bantuan%20memulihkan%20akun%20KonsepSTIFIn." className="public-cta">Hubungi admin untuk pemulihan akun ↗</a>
      </section></main>
    <PublicFooter />
  </div>;
}
