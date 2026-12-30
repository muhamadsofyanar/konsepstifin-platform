import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAdminPrincipal} from '@/lib/admin-auth';
import {readConversions,readMemberConversions} from '@/lib/conversion-store';
import {reportPeriod,reportPeriods} from '@/lib/dashboard-reports';
import styles from '../../../components/growth/growth.module.css';
import Followup from './followup';
export const dynamic='force-dynamic';
export const metadata={title:'Konversi layanan | KonsepSTIFIn',robots:{index:false,follow:false}};
const label=(x:unknown)=>x==='test_service'?'Tes STIFIn':'Calon promotor';
const cash=(v:unknown)=>{try{return 'Rp'+BigInt(String(v??0)).toLocaleString('id-ID')}catch{return 'Tidak tersedia'}};
const ratio=(n:number,d:number)=>d>0?Math.round(n/d*100)+'%':'—';
export default async function ConversionPage({searchParams}:{searchParams:Promise<{hari?:string|string[]}>}){
 const actor=await getAdminPrincipal();if(!actor)redirect('/admin/login');if(!actor.roles.includes('super_admin'))redirect('/admin');
 const days=reportPeriod((await searchParams).hari),[rows,members]=await Promise.all([readConversions(String(days)).catch(()=>null),readMemberConversions(String(days)).catch(()=>null)]);
 return <main className="portal-page"><div className={styles.workspace}><header className={styles.hero}><div><h1>Konversi layanan</h1><p>Tinjau hubungan pengajuan CRM, tindak lanjut, pesanan dan penerimaan tercatat pada satu cohort layanan.</p></div><Link href="/admin/pertumbuhan">Pusat pertumbuhan</Link></header>
 <nav className={styles.filters}>{reportPeriods.map(d=><Link key={d} aria-current={days===d?'page':undefined} href={'/admin/pertumbuhan/konversi?hari='+d}>{d} hari</Link>)}</nav>
 <section className={styles.card}><h2>Member yang mendaftar dalam {days} hari terakhir</h2>
 {members?<>
 <details><summary>Aktivitas belajar · {Number(members.engaged??0)} aktif dalam 7 hari terakhir</summary>
 <p>{Number(members.quiet??0)} tanpa aktivitas belajar tercatat · {Number(members.exploring??0)} aktif tanpa akses berbayar yang juga menyimpan favorit baru · {Number(members.potential??0)} calon promotor berdasarkan fokus atau pengajuan, di luar promotor aktif.</p>
 <p className={styles.caption}>Aktivitas mencakup bacaan, halaman tersimpan, latihan, langkah belajar dan materi selesai. Angka ini tidak memastikan niat beli atau izin menghubungi.</p></details>
 <p><strong>{Number(members.registered)} akun</strong> · {Number(members.invited)} dari tautan undangan baca gratis</p>
 <div className={styles.grid}>{[["verified","Email terverifikasi"],["access","Akses aktif"],["paid","Akses berbayar aktif"],["interested","Mengajukan minat promotor"],["promoted","Promotor aktif"]].map(([key,label])=>
 <article className={styles.card} key={key}><h3>{label}</h3><strong>{Number(members[key])} · {ratio(Number(members[key]),Number(members.registered))}</strong></article>)}</div>
 <p className={styles.caption}>Persentase dari akun member yang terdaftar pada periode WIB ini, di luar admin. Status saat ini dapat tumpang tindih. Undangan berdasarkan penanda kampanye. Minat dihitung dari pengajuan yang terhubung ke akun.</p></>:<p role="alert">Ringkasan member belum tersedia.</p>}
 </section>
 <section className={styles.card}><h2>Performa pengajuan {days} hari WIB</h2><p className={styles.caption}>Cohort menurut tanggal pengajuan, status CRM dan saldo pesanan nyata saat ini. Satu lead dihitung sekali pada setiap milestone; bukan urutan funnel wajib, bukan jumlah pengunjung atau hasil tes resmi. Pembayaran hanya pesanan CRM bertaut lead, bukan semua transaksi LMS.</p>
 {rows?<div className={styles.grid}>{['test_service','promoter_candidate'].map(t=>{const r=rows.find(row=>Number(row.summary)===1&&row.lead_type===t),n=Number(r?.requests??0);
 return <article className={styles.card} key={t}><h3>{label(t)}</h3><strong className={styles.metric}>{n}</strong><p>Pengajuan · {Number(r?.consented??0)} berizin kontak</p><p>{Number(r?.contacted??0)} sudah tercatat dihubungi · {ratio(Number(r?.contacted??0),n)}</p>{t==='test_service'&&<p>{Number(r?.scheduled_or_finished??0)} terjadwal/selesai menurut CRM</p>}<p>{Number(r?.finished??0)} status selesai CRM</p><p>{Number(r?.ordered_leads??0)} memiliki pesanan issued · {Number(r?.paid_leads??0)} memiliki pesanan lunas tanpa refund ({ratio(Number(r?.paid_leads??0),n)})</p><b>{cash(r?.net_receipts)}</b><small className={styles.caption}> · penerimaan bersih ledger tercatat, bukan profit</small></article>})}</div>:<p className={styles.warning} role="alert">Data konversi belum tersedia. Jangan anggap sebagai nol.</p>}</section>
 <section className={styles.card}><h2>Kampanye dari pengajuan CRM</h2><p className={styles.caption}>Maksimal 30 kombinasi jenis, sumber dan kampanye berdasarkan jumlah pengajuan. UTM adalah metadata pengajuan, bukan bukti sumber sebab-akibat. Penerimaan mengikuti pesanan aktif yang terkait lead pada cohort, termasuk koreksi/refund.</p>
 {rows?rows.some(r=>Number(r.summary)===0)?<div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Jenis</th><th>Sumber</th><th>Kampanye</th><th>Pengajuan</th><th>Dihubungi</th><th>Pesanan</th><th>Lunas</th><th>Rasio lunas</th><th>Ledger bersih</th></tr></thead><tbody>{rows.filter(r=>Number(r.summary)===0).map(r=><tr key={String(r.lead_type)+'|'+String(r.source)+'|'+String(r.campaign)}><td>{label(r.lead_type)}</td><td>{String(r.source)}</td><td>{String(r.campaign)}</td><td>{Number(r.requests)}</td><td>{Number(r.contacted)}</td><td>{Number(r.ordered_leads)}</td><td>{Number(r.paid_leads)}</td><td>{ratio(Number(r.paid_leads),Number(r.requests))}</td><td>{cash(r.net_receipts)}</td></tr>)}</tbody></table></div>:<p>Belum ada pengajuan di periode terpilih.</p>:<p className={styles.warning}>Laporan kampanye belum tersedia.</p>}
 <p><Link className={styles.link} href="/admin/pertumbuhan/operasional">Buka antrean prioritas tindak lanjut →</Link></p></section><Followup/></div></main>
}
