import type { Metadata } from 'next';
import Link from 'next/link';
import papers from '../../bibliografi.json';
import './pustaka.css';

export const metadata: Metadata = {
  title: 'Pustaka penelitian STIFIn 2015–2026 | Konsep STIFIn',
  description: 'Telusuri publikasi STIFIn berdasarkan tahun, penulis, dan jurnal. Baca contoh studi dan batas kesimpulannya.',
  alternates: { canonical: '/edukasi/riset/pustaka' },
};

export default function ResearchLibrary() {
  const years = [...new Set(papers.map((paper) => paper.year))].sort((a, b) => b - a);
  return <main className="research-library" id="main-content">
    <Link href="/edukasi">← Pusat edukasi</Link>
    <header><p>Pustaka penelitian · 2015–2026</p>
      <h1>Apa yang sudah diteliti tentang STIFIn?</h1>
      <p>{papers.length} publikasi hingga 2 Desember 2026. Sebagian menjadikan STIFIn sebagai pokok penelitian, sebagian menggunakannya sebagai alat atau menyebutnya di dalam pembahasan.</p>
    </header>
    <section aria-labelledby="membaca"><h2 id="membaca">Membaca temuan sesuai pertanyaannya</h2>
      <p>Dalam studi kelas IV di Jambi, 16 siswa mengikuti tes pecahan. Wawancara membantu peneliti melihat bagaimana anak membandingkan pembilang, penyebut, dan gambar. Ukuran serta konteks kelompok membatasi generalisasi ke sekolah lain. <a href="https://doi.org/10.24127/ajpm.v13i2.6249">Baca studi pecahan (2024).</a></p>
      <p>Studi Zulaiha dan rekan menggali persepsi guru dan siswa mengenai pelajaran berbicara. Laporan rasa percaya diri menjawab pertanyaan tentang pengalaman peserta. Untuk mengukur pengaruh metode terhadap keterampilan, diperlukan pengukuran kinerja yang dapat dibandingkan. <a href="https://doi.org/10.51574/ijrer.v4i3.3192">Baca studi pembelajaran berbicara (2025).</a></p>
      <p>Pertanyaan tentang akurasi sidik jari memerlukan rancangan berbeda. Cari cara peneliti menetapkan pembanding independen, menguji konsistensi hasil, dan mengukur kesalahan pada peserta baru. Banyaknya artikel penerapan saja belum menjawab pertanyaan tersebut.</p>
    </section>
    <section aria-labelledby="daftar"><h2 id="daftar">Publikasi menurut tahun</h2>
      <p>Pilih tahun untuk melihat judul, penulis, jurnal, dan tautan publikasi asli atau rekaman indeks.</p>
      {years.map((year) => {
        const entries = papers.filter((paper) => paper.year === year);
        return <details key={year}><summary>{year} <span>{entries.length} publikasi</span></summary>
          <ol>{entries.map((paper) => <li key={paper.url}><a href={paper.url}>{paper.title}</a>
            <p>{[paper.authors, paper.journal].filter(Boolean).join(' · ')}</p>
            <small>STIFIn tercantum di {paper.mention.toLowerCase()}</small></li>)}</ol>
        </details>;
      })}
    </section>
    <section><h2>Cakupan penelusuran</h2><p>Daftar dihimpun dari Crossref dan OpenAlex dengan pencarian judul serta abstrak, dilengkapi GARUDA, direktori STIFIn dan arsip penerbit. Artikel pengabdian ikut tercakup. Buku, karya akhir, dan prosiding dikeluarkan. Satu baris mewakili satu publikasi jurnal; satu penelitian dapat muncul dalam lebih dari satu publikasi. Pemeriksaan naskah lengkap dilakukan pada sebagian artikel.</p></section>
  </main>;
}
