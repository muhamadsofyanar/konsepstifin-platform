import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAdminPrincipal} from '@/lib/admin-auth';
import {readSegments,readPriorityQueue} from '@/lib/growth-operations-store';
import {segmentLabels} from '@/lib/growth-operations';
import styles from '../../../components/growth/growth.module.css';
export const dynamic='force-dynamic';
export const metadata={title:'Operasional pertumbuhan | KonsepSTIFIn',robots:{index:false,follow:false}};
export default async function GrowthOperationsPage(){
 const actor=await getAdminPrincipal();
 if(!actor)redirect('/admin/login');
 if(!actor.roles.includes('super_admin'))redirect('/admin');
 const segments=await readSegments().catch(()=>null);
 const queue=await readPriorityQueue().catch(()=>null);
 return <main className="portal-page"><div className={styles.workspace}>
 <header className={styles.hero}><div><h1>Ruang kerja pertumbuhan</h1><p>Pahami kebutuhan member saat ini dan prioritaskan percakapan yang telah mendapat izin.</p></div><Link href="/admin/pertumbuhan">Pusat pertumbuhan</Link></header>
 <section className={styles.card}><h2>Segmentasi member saat ini</h2><p className={styles.caption}>Seluruh member aktif, selain admin. Satu akun masuk satu kelompok menurut prioritas status, bukan berdasarkan hasil tes atau karakter pribadi. Izin email tidak berarti sudah masuk list atau boleh diimpor.</p>
 {segments?<><div className={styles.grid}>{segmentLabels.map(([id,label,tip])=>{const row=segments.find(r=>r.segment===id);
 return <article key={id} className={styles.card}><h3>{label}</h3><strong className={styles.metric}>{Number(row?.members??0)}</strong><p>{Number(row?.opted??0)} dengan izin edukasi aktif</p><small className={styles.caption}>{tip}</small></article>})}</div><p className={styles.caption}>Rencana pendampingan saja. Tidak ada ekspor kontak, impor otomatis, atau aktivasi pesan dari segmentasi ini.</p></>:<p role="alert" className={styles.warning}>Data segmentasi belum tersedia. Periksa koneksi dan migrasi existing.</p>}</section>
 <section className={styles.card}><h2>Prioritas tindak lanjut CRM</h2><p>Pengajuan tes dan calon promotor yang telah jatuh tempo. Tinjau ulang kontak, izin dan tugas di CRM sebelum berkomunikasi. Urutan dari tenggat paling awal.</p>
 {queue?queue.length?<><p><b>{Number(queue[0].total)}</b> pengajuan memerlukan perhatian · maksimal 25 ditampilkan.</p><div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Pengajuan</th><th>Jenis</th><th>Prioritas</th><th>Tenggat WIB</th><th>Status</th><th>Tindakan</th></tr></thead><tbody>{queue.map(r=><tr key={String(r.id)}><th scope="row">#{String(r.id)}</th><td>{r.lead_type==='test_service'?'Calon klien tes':'Calon promotor'}</td><td>{r.reason==='response'?'Respons pertama':'Tindak lanjut'}</td><td>{String(r.due_wib)}</td><td>{String(r.status)}</td><td><Link className={styles.link} href={'/admin/leads?group='+(r.lead_type==='test_service'?'prospect':'candidate')+'&leadId='+encodeURIComponent(String(r.id))}>Buka CRM</Link></td></tr>)}</tbody></table></div></>:<p>Belum ada pengajuan berizin yang jatuh tempo.</p>:<p role="alert" className={styles.warning}>Antrean CRM belum tersedia, bukan nol.</p>}
 <p><Link className={styles.link} href="/admin/leads">Kelola seluruh pengajuan →</Link> · <Link className={styles.link} href="/admin/pertumbuhan/konversi">Performa dan draf percakapan →</Link></p></section></div></main>
}
