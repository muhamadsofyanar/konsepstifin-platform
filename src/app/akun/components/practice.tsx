'use client';
import Link from 'next/link';
import {useState} from 'react';

const topics=[
  ['Keluarga','Dengarkan satu cerita tanpa menyela. Ulangi inti cerita dengan kata-kata Anda, lalu tanyakan apakah Anda menangkap maksudnya.','Apa yang baru Anda pahami setelah mendengar jawabannya?'],
  ['Belajar & Anak','Ajak anak memilih dua cara mempelajari topik yang sama. Coba satu hari dengan gambar dan satu hari dengan penjelasan lisan.','Kapan anak lebih nyaman menjelaskan kembali materi?'],
  ['Tim & Organisasi','Sebelum rapat, minta setiap anggota memilih cara menyampaikan ide secara tertulis atau lisan. Beri waktu untuk keduanya.','Ide siapa yang akhirnya terdengar dengan cara ini?'],
  ['Pengembangan Diri','Pilih satu kebiasaan untuk dicoba selama tujuh hari. Catat kapan Anda berhasil melakukannya dan apa yang membantu.','Kondisi apa yang ingin Anda pertahankan minggu depan?']
];
export default function Practice(){
  const [selected,setSelected]=useState(0);
  const [topic,task,question]=topics[selected];
  return <section className="portal-card">
    <span className="portal-eyebrow">PRAKTIK SEHARI-HARI</span>
    <h2>Apa yang ingin Anda coba?</h2>
    <label>Pilih topik <select value={selected} onChange={e=>setSelected(Number(e.target.value))} style={{padding:10,maxWidth:'100%'}}>
      {topics.map(([title],i)=><option key={title} value={i}>{title}</option>)}
    </select></label>
    <div aria-live="polite"><p>{task}</p><p><strong>Refleksi</strong> · {question}</p>
    <Link href={'/edukasi?kategori='+encodeURIComponent(topic)}>Baca artikel tentang {topic} →</Link></div>
  </section>;
}
