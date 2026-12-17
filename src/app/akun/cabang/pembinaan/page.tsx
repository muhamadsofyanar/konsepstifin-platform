import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAccountPrincipal} from '@/lib/identity/server';
import {readBranchWeek} from '@/lib/growth-operations-store';
import styles from '../../../components/growth/growth.module.css';
export const dynamic='force-dynamic';
export const metadata={title:'Pembinaan cabang | KonsepSTIFIn',robots:{index:false,follow:false}};
export default async function BranchCoachingPage(){
 const p=await getAccountPrincipal();
 if(!p?.active||!p.sessionValid)redirect('/akun/login?next=%2Fakun%2Fcabang%2Fpembinaan');
 if(!p.roles.includes('branch_manager'))return <main className="portal-shell"><h1>Akses kepala cabang diperlukan</h1><Link href="/akun">Kembali ke akun</Link></main>;
 const rows=await readBranchWeek(p.userId).catch(()=>null);
 return <main className="portal-shell"><div className={styles.workspace}>
 <header className={styles.hero}><div><h1>Ruang pembinaan cabang</h1><p>Tinjau ritme kerja tujuh hari terakhir, identifikasi kebutuhan bantuan dan siapkan diskusi dengan promotor.</p></div><Link href="/akun/cabang">Dashboard cabang</Link></header>
 {rows?<>{rows.length?<section className={styles.card}><h2>Aktivitas dalam penugasan aktif</h2><div className={styles.grid}><article className={styles.card}><h3>Akun promotor aktif</h3><strong className={styles.metric}>{rows.length}</strong></article><article className={styles.card}><h3>Mencatat minimal satu kegiatan</h3><strong className={styles.metric}>{rows.filter(r=>Number(r.tasks)>0).length}</strong></article><article className={styles.card}><h3>Belum mencatat kegiatan</h3><strong className={styles.metric}>{rows.filter(r=>Number(r.tasks)===0).length}</strong></article></div>
 <p><b>{rows.filter(r=>Number(r.days30)===0).length}</b> promotor belum mencatat kegiatan dalam 30 hari terakhir; tawarkan bantuan, bukan label tidak aktif.</p>
 <p className={styles.caption}>Hanya promotor aktif yang dipetakan ke cabang dengan penugasan BM aktif saat ini. Nol bukan bukti promotor tidak bekerja dan bukan basis otomatis untuk sanksi. Tidak ada data klien, hasil tes atau kontak pribadi.</p>
 <div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Cabang</th><th>Promotor</th><th>Hari aktif 7 hari</th><th>Hari tercatat 30 hari</th><th>Catatan terakhir dalam 30 hari</th><th>Get Klien</th><th>Get Promotor</th><th>Get Member</th><th>Get Customer</th><th>Kebutuhan diskusi</th></tr></thead><tbody>{rows.map(r=><tr key={String(r.branch_code)+':'+String(r.promoter_code)}><td>{String(r.branch)}</td><th scope="row">{String(r.name)} · {String(r.promoter_code)}</th><td>{Number(r.days)}/7</td><td>{Number(r.days30)}/30</td><td>{r.latest?String(r.latest):'Belum tercatat'}</td><td>{Number(r.clients)}</td><td>{Number(r.recruits)}</td><td>{Number(r.members)}</td><td>{Number(r.customers)}</td><td>{Number(r.days30)===0?'Ajak diskusi reaktivasi secara pribadi':Number(r.tasks)===0?'Tanyakan hambatan pekan ini':Number(r.days)<3?'Diskusikan ritme yang realistis':'Tinjau konsistensi dan kebutuhan dukungan'}</td></tr>)}</tbody></table></div></section>:<section className={styles.card}>Belum ada promotor aktif dalam penugasan cabang Anda.</section>}</>:<p role="alert" className={styles.warning}>Data cabang belum tersedia. Periksa penugasan dan koneksi.</p>}
 <section className={styles.card}><h2>Agenda evaluasi pekanan</h2><ol><li>Tanyakan kesediaan, pengalaman dan kendala masing-masing promotor.</li><li>Sepakati satu kegiatan yang dapat dikendalikan untuk setiap jalur yang relevan.</li><li>Siapkan materi promosi serta pendampingan yang dibutuhkan.</li><li>Evaluasi berdasarkan aktivitas dan hasil nyata; bedakan catatan agenda dari laporan tes resmi.</li></ol><Link className={styles.link} href="/akun/cabang#laporan-tes">Bandingkan dengan laporan dan target cabang →</Link></section>
 </div></main>
}
