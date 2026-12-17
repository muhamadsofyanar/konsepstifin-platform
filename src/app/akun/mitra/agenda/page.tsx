import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAccountPrincipal} from '@/lib/identity/server';
import {readOwnWeek} from '@/lib/growth-operations-store';
import {activityTracks,weekDates} from '@/lib/growth-operations';
import {wibDay} from '@/lib/pace';
import styles from '../../../components/growth/growth.module.css';
export const dynamic='force-dynamic';
export const metadata={title:'Agenda promotor | KonsepSTIFIn',robots:{index:false,follow:false}};
export default async function PromoterAgendaPage(){
 const p=await getAccountPrincipal();
 if(!p?.active||!p.sessionValid)redirect('/akun/login?next=%2Fakun%2Fmitra%2Fagenda');
 if(!p.roles.includes('promoter'))return <main className="portal-shell"><h1>Akses promotor diperlukan</h1><Link href="/akun">Kembali ke akun</Link></main>;
 const rows=await readOwnWeek(p.userId).catch(()=>null);
 const dates=weekDates(wibDay());
 return <main className="portal-shell"><div className={styles.workspace}>
 <header className={styles.hero}><div><h1>Agenda promotor</h1><p>Bangun konsistensi pada empat aktivitas yang dapat dikendalikan. Tujuh hari terakhir termasuk hari ini, WIB.</p></div><Link href="/akun/mitra?tab=growth">Catat agenda hari ini</Link></header>
 <section className={styles.card}><h2>Ritme kerja Anda</h2>{rows?<><div className={styles.grid}>{activityTracks.map(([id,label])=>{const n=rows.filter(r=>r.task===id).length;return <article className={styles.card} key={id}><h3>{label}</h3><strong className={styles.metric}>{n+"/7 hari"}</strong><div className={styles.track}><i style={{width:(n/7*100)+'%'}}/></div></article>})}</div>
 <div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Aktivitas</th>{dates.map(day=><th key={day} scope="col">{day.slice(8)}/{day.slice(5,7)}</th>)}</tr></thead><tbody>{activityTracks.map(([id,label])=><tr key={id}><th scope="row">{label}</th>{dates.map(day=><td key={day}>{rows.some(r=>r.task===id&&r.day===day)?'✓':'—'}</td>)}</tr>)}</tbody></table></div>
 <p className={styles.caption}>Centang kegiatan dihitung satu kali per jenis per hari. Tanda kosong berarti belum tercatat, bukan berarti tidak bekerja. Ini bukan jumlah klien, tes, penjualan atau promotor baru.</p></>:<p className={styles.warning} role="alert">Agenda belum tersedia. Data tidak dihitung sebagai nol.</p>}</section>
 <section className={styles.card}><h2>Langkah berikutnya</h2><div className={styles.grid}><article><h3>Get Klien</h3><p>Jawab pertanyaan calon peserta yang bersedia dihubungi.</p><Link href="/akun#my-leads">Buka klien ditugaskan</Link></article><article><h3>Get Promotor</h3><p>Siapkan percakapan tentang tahapan, pelatihan, dan syarat resmi.</p><Link href="/jadi-promotor">Pelajari jalur promotor</Link></article><article><h3>Get Member &amp; Customer</h3><p>Bagikan materi atau tawaran belajar yang relevan, tanpa spam.</p><Link href="/akun/mitra?tab=products">Pilih produk</Link></article></div></section>
 </div></main>
}
