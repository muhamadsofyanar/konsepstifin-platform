'use client';
import {useState} from 'react';
import Link from 'next/link';
import styles from './action-guide.module.css';

export function ActionGuide({mode,family=false}:{mode:'test'|'partner'|'kit',family?:boolean}){
 const [index,setIndex]=useState(0);
 const [copied,copy]=useState('');
 const kit=mode==='kit';
 const options = mode==='test' ? [
 ['Sendiri','Pilih paket personal. Siapkan satu pertanyaan yang ingin dibahas saat menerima hasil.','#layanan','Lihat paket'],
 ['Keluarga','Catat jumlah peserta dan rentang usia. Konfirmasikan jumlah tes, total biaya serta lokasi bersama promotor.',family?'#promo-family':'#layanan','Bandingkan paket'],
 ['Sekolah atau tim','Siapkan kota, perkiraan peserta dan dua alternatif tanggal. Sepakati cara menjaga kerahasiaan hasil tiap peserta.','/promotor','Cari promotor']
 ]:mode==='partner'?[
 ['Belum tes','Mulai dari tes dan pembahasan hasil. Bawa satu contoh situasi saat Anda mendampingi orang lain.','/tes-stifin','Pilih tes'],
 ['Sudah tes','Tanyakan jadwal WSL 1 dan siapkan pertanyaan dari pengalaman membaca hasil Anda.','#tahapan','Lihat pelatihan'],
 ['Sudah WSL 1','Periksa persyaratan WSL 2, biaya lisensi dan scanner bersama cabang sebelum mendaftar.','#tahapan','Cek tahapan dan biaya']
 ]:[
 ['Klien tes','Apa yang paling ingin Anda pahami dari cara belajar anak di rumah? Jika berkenan, saya bisa menjelaskan alur Tes STIFIn, biaya dan pilihan jadwal.'],
 ['Calon promotor','Pernah tertarik mendampingi orang lain membahas hasil STIFIn? Saya bisa berbagi gambaran tugas promotor, tahapan pelatihan dan biaya yang perlu disiapkan. Boleh saya kirim rinciannya?'],
 ['Alumni','Setelah pembahasan hasil tes, kebiasaan apa yang sempat Anda coba? Kalau ada bagian yang belum jelas, boleh ceritakan satu contohnya.'],
 ['Produk belajar','Sedang mencari bahan belajar untuk diri sendiri atau keluarga? Ceritakan satu topik yang ingin dipelajari agar saya bisa mengirim silabus dan informasi akses yang sesuai.']
 ];
 const [,body,url,label]=options[index];
 return <section className={styles.box} aria-label={kit?'Materi promosi':'Panduan pilihan'}>
 <strong>{kit?'Pesan pembuka untuk WhatsApp':mode==='test'?'Siapa yang akan ikut tes?':'Sudah sampai tahap mana?'}</strong>
 <div>{options.map(([name],i)=><button type="button" key={name} aria-pressed={index===i} onClick={()=>{setIndex(i);copy('')}}>{name}</button>)}</div>
 <p aria-live="polite">{body}</p>
 {kit?<><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(body);copy('Pesan disalin.')}catch{copy('Pilih teks di atas lalu salin secara manual.')}}}>Salin pesan</button> <span role="status">{copied}</span><p>Kirim hanya kepada kontak yang bersedia. Tambahkan tautan referral dari <Link href="/akun/mitra?tab=products">produk promosi</Link> bila sesuai.</p></>:<Link href={url}>{label} →</Link>}
 </section>
}
