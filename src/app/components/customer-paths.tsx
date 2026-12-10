import Link from 'next/link';
export default function CustomerPaths(){return <section className="journey-grid home-primary-journeys" aria-label="Pilih perjalanan Anda">
<article className="journey-card forest"><header><span>01 · BELUM TES</span></header><h2>Kenali STIFIn</h2><p>Pelajari proses, pilih paket dan ajukan jadwal tes.</p><Link href="/tes-stifin">Mulai di sini →</Link></article>
<article className="journey-card sand"><header><span>02 · SUDAH TES</span></header><h2>Kembangkan potensi</h2><p>Temukan kelas sesuai tujuan belajar, keluarga atau pekerjaan.</p><Link href="/sudah-tes">Pilih langkah berikutnya →</Link></article>
<article className="journey-card mint"><header><span>03 · BELAJAR</span></header><h2>Jelajahi e-course</h2><p>Bandingkan kelas dan ebook yang tersedia.</p><Link href="/belajar?tab=catalog">Buka katalog →</Link></article>
<article className="journey-card forest"><header><span>04 · MITRA</span></header><h2>Affiliate atau promotor</h2><p>Pelajari jalur kemitraan sebelum mendaftar.</p><Link href="/jadi-promotor">Kenali jalur promotor →</Link><Link href="/affiliate">Kenali affiliate →</Link></article>
</section>}
