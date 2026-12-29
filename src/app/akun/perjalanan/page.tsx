import StudyPath from "../study/path";
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAccountPrincipal} from '@/lib/identity/server';
import {getOwnJourney} from '@/lib/growth-store';
import {journeyLinks as links,nextJourneyAction} from '@/lib/growth-journey';
import MemberMenu from '../components/member-menu';
import styles from '../../components/growth/growth.module.css';

export const dynamic='force-dynamic';
export const metadata={title:'Perjalanan Saya | KonsepSTIFIn',robots:{index:false,follow:false}};
export default async function JourneyPage(){
 const principal=await getAccountPrincipal().catch(()=>null);
 if(!principal?.active||!principal.sessionValid)redirect('/akun/login?next=%2Fakun%2Fperjalanan');
 const j=await getOwnJourney(principal.userId).catch(()=>null);
 const next=j?nextJourneyAction(j):null;
 return <main className="portal-shell"><MemberMenu roles={principal.roles} active="/akun/perjalanan"/>
 <div className={styles.workspace}>
 <header className={styles.hero}><div><h1>Perjalanan saya</h1><p>Belajar sesuai kebutuhan Anda. Tes dan kemitraan bersifat pilihan.</p></div><Link href="/akun">Ringkasan akun</Link></header>
 <StudyPath/>
 {!j||!next?<section className={styles.card}><p role="alert">Status perjalanan belum tersedia. Coba muat ulang atau buka layanan langsung.</p><Link className={styles.link} href={links.access}>Buka akses belajar →</Link></section>:<>
 <section className={styles.card}><span className={styles.pill}>Langkah yang disarankan</span><h2>{next.title}</h2><p>{next.description}</p><Link className="portal-primary" href={next.href}>{next.label} →</Link></section>
 <details className={styles.card}><summary>Status akun, tes, dan kemitraan</summary><section className={styles.grid} aria-label="Tahapan perjalanan">
 {[
 {title:'Akun member',state:'Aktif',done:true,body:'Kelola profil dan pilihan komunikasi Anda.',href:links.profile,action:'Periksa profil'},
 {title:'Belajar',state:j.started?'Sudah mulai':j.access?'Akses tersedia':'Belum ada akses',done:j.started,body:'Kelas, e-book, dan latihan sesuai kebutuhan.',href:j.access?links.access:links.catalogue,action:j.access?'Buka materi':'Pilih materi'},
 {title:'Tes STIFIn',state:j.testFinished?'Selesai menurut CRM':j.testOpen?'Dalam proses':j.testRequested?'Pernah mengajukan':'Pilihan terbuka',done:j.testFinished,body:'Status hanya dari pengajuan melalui akun ini, bukan verifikasi hasil tes resmi.',href:j.testOpen?links.requests:links.test,action:j.testOpen?'Lihat permintaan':'Pelajari layanan'},
 {title:'Jalur promotor',state:j.promoter?'Akun promotor aktif':j.candidateOpen?'Dalam proses':j.candidateRequested?'Pernah mengajukan':'Pilihan terbuka',done:j.promoter,body:'Pelajari tahap tes, workshop, dan verifikasi resmi. Tidak wajib mengikuti jalur ini.',href:j.promoter?links.business:j.candidateOpen?links.requests:links.promoter,action:j.promoter?'Pusat bisnis':j.candidateOpen?'Lihat pengajuan':'Pelajari tahapan'}
 ].map(s=><article key={s.title} className={styles.card}><span className={styles.pill+' '+(s.done?'':styles.mutedPill)}>{s.state}</span><h3>{s.title}</h3><p>{s.body}</p><Link className={styles.link} href={s.href}>{s.action} →</Link></article>)}
 </section>
 <section className={styles.card}><h2>Kenali jalur promotor</h2><p>Tinjau tahapan tes, Preview, WSL 1, WSL 2 dan aktivasi sesuai catatan akun Anda, tanpa mengubah role.</p><Link className={styles.link} href="/akun/jalur-promotor">Buka jalur pribadi →</Link></section>
 <section className={styles.card}><h2>Preferensi email edukasi</h2><p>{j.opted?'Persetujuan sinkronisasi email tercatat aktif. Untuk berhenti dari list eksternal, gunakan tautan berhenti berlangganan pada email Mailketing.':'Tidak ada persetujuan email edukasi yang aktif pada akun ini. Email transaksi tetap terpisah.'}</p><Link href={links.profile} className={styles.link}>Kelola preferensi di profil →</Link></section>
 </details></>}
 </div></main>
}
