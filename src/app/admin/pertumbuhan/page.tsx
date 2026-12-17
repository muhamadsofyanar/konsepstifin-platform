import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAdminPrincipal} from '@/lib/admin-auth';
import {getGrowthCohort,getGrowthMailHealth,getGrowthCrm,getGrowthCampaigns} from '@/lib/growth-store';
import {reportPeriod, reportPeriods} from '@/lib/dashboard-reports';
import {shareOfCohort, type Cohort} from '@/lib/growth-journey';
import {titles,delays, type Key} from '@/lib/email-studio';
import CampaignLinks from './campaign-links';
import styles from '../../components/growth/growth.module.css';

export const dynamic='force-dynamic';
export const metadata={title:'Pusat Pertumbuhan | KonsepSTIFIn',robots:{index:false,follow:false}};
const metrics: {key:keyof Cohort;label:string;description:string}[]=[
 {key:'access',label:'Punya akses belajar',description:'Hak akses masih aktif'},
 {key:'free',label:'Akses gratis',description:'Aktivasi Rp0 yang masih aktif'},
 {key:'started',label:'Mulai belajar',description:'Progres atau materi terakhir pada akses aktif'},
 {key:'ordered',label:'Memesan produk',description:'Pesanan LMS berbayar, bukan simulasi'},
 {key:'paid',label:'Pembeli lunas',description:'Saldo terbayar dan akses masih aktif'},
 {key:'testRequested',label:'Mengajukan tes',description:'Pengajuan CRM melalui akun sendiri'},
 {key:'testFinished',label:'Tes selesai di CRM',description:'Status CRM, bukan validasi hasil resmi'},
 {key:'candidateRequested',label:'Mengajukan promotor',description:'Pengajuan CRM melalui akun sendiri'},
 {key:'promoter',label:'Promotor aktif',description:'Role promotor dan pemetaan resmi'},
 {key:'work',label:'Promotor mencatat agenda',description:'Dalam 7 hari kalender WIB'}
];
export default async function GrowthAdmin({searchParams}:{searchParams:Promise<{hari?:string|string[]}>}){
 const actor=await getAdminPrincipal();
 if(!actor)redirect('/admin/login');
 if(!actor.roles.includes('super_admin'))redirect('/admin');
 const days=reportPeriod((await searchParams).hari);
 // Sequential reads also support the single-session PGlite smoke harness.
 const c=await getGrowthCohort(String(days)).catch(()=>null);
 const mail=await getGrowthMailHealth().catch(()=>null);
 const crm=await getGrowthCrm(String(days)).catch(()=>null);
 const campaigns=await getGrowthCampaigns(String(days)).catch(()=>null);
 return <main className="portal-page"><div className={styles.workspace}>
 <header className={styles.hero}><div><h1>Pusat pertumbuhan</h1><p>Pantau perjalanan member, pembelajaran, konversi layanan, dan kesiapan otomatisasi STIFIn Mulia dalam satu dashboard.</p></div><Link href="/admin/leads">Buka CRM →</Link></header>
 <nav className={styles.filters} aria-label="Alat pertumbuhan"><Link href="/admin/pertumbuhan/seri">Seri edukasi 30 hari →</Link><Link href="/admin/pertumbuhan/operasional">Segmentasi &amp; prioritas CRM →</Link><Link href="/admin/pertumbuhan/konversi">Konversi layanan →</Link></nav>
 <nav className={styles.filters} aria-label="Periode cohort">{reportPeriods.map(d=><Link key={d} href={'/admin/pertumbuhan?hari='+d} aria-current={days===d?'page':undefined}>{d} hari</Link>)}</nav>
 <section className={styles.card}><h2>Perjalanan member baru · {days} hari WIB</h2>
 {c?<><p><strong className={styles.metric}>{c.members}</strong> akun member aktif yang dibuat pada periode terpilih. {c.opted} memiliki persetujuan email aktif · {c.referred} terhubung melalui referral pendaftaran yang valid.</p><p className={styles.caption}>Setiap tahap dihitung sebagai jumlah akun unik dari kelompok yang sama berdasarkan status saat ini. Tahap dapat tumpang tindih atau dilewati; bukan funnel berurutan dan bukan jumlah semua pengunjung situs.</p>
 <div className={styles.grid}>{metrics.map(m=>{const share=shareOfCohort(c[m.key],c.members);return <article key={m.key} className={styles.card}><h3>{m.label}</h3><strong className={styles.metric}>{c[m.key]}</strong><span className={styles.caption}>{share===null?'Belum ada cohort':share+'% dari cohort'} · {m.description}</span>{share!==null&&<div className={styles.track} aria-hidden="true"><i style={{width:share+'%'}}/></div>}</article>})}</div></>:<p className={styles.warning} role="alert">Data cohort belum tersedia. Periksa koneksi basis data dan migrasi lama; angka tidak dianggap nol.</p>}
 </section>
 <section className={styles.card}><h2>Akuisisi layanan & tindak lanjut</h2><p className={styles.caption}>Permintaan dari halaman Perjalanan saya selama {days} hari; antrean terlambat dan jatuh tempo dari seluruh CRM saat ini, hanya lead berizin dan yang belum ditutup. Pengiriman tidak dilakukan dari halaman ini.</p>
 {crm?<div className={styles.grid}>{(['test_service','promoter_candidate'] as const).map((t,i)=>{
 const row=crm.find(r=>r.lead_type===t);
 return <article className={styles.card} key={t}><h3>{i?'Calon promotor':'Calon klien tes'}</h3><strong className={styles.metric}>{Number(row?.journey_requests??0)}</strong><p>Pengajuan dari perjalanan member</p><p>{Number(row?.late??0)} respons pertama terlambat · {Number(row?.due??0)} jadwal tindak lanjut jatuh tempo.</p><p><Link className={styles.link} href={'/admin/leads?group='+(i?'candidate':'prospect')+'&overdue=1'}>Respons terlambat →</Link></p><Link className={styles.link} href={'/admin/leads?group='+(i?'candidate':'prospect')+'&overdue=due'}>Tindak lanjut jatuh tempo →</Link></article>
 })}</div>:<p className={styles.warning} role="alert">Data CRM belum tersedia.</p>}</section>
 <section className={styles.card}><h2>Kampanye akuisisi · {days} hari</h2><CampaignLinks/>
 <p className={styles.caption}>Maksimal 20 kelompok sumber dan kampanye berdasarkan parameter UTM yang tercatat pada pengajuan CRM. Angka menghitung pengajuan, bukan klik, pengunjung, atau member baru. Status selesai mengikuti CRM.</p>
 {campaigns?campaigns.length?<div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Sumber</th><th>Kampanye</th><th>Permintaan tes</th><th>Calon promotor</th><th>Selesai CRM</th></tr></thead><tbody>{campaigns.map(r=><tr key={String(r.source)+'|'+String(r.campaign)}><th scope="row">{String(r.source)}</th><td>{String(r.campaign)}</td><td>{Number(r.tests)}</td><td>{Number(r.candidates)}</td><td>{Number(r.finished)}</td></tr>)}</tbody></table></div>:<p>Belum ada pengajuan CRM pada periode ini.</p>:<p className={styles.warning} role="alert">Laporan kampanye belum tersedia.</p>}</section>
 <section className={styles.card}><h2>Otomatisasi email V32</h2><p className={styles.caption}>Snapshot operasional seluruh waktu, bukan cohort. Sinkron berarti API subscriber berhasil, bukan jaminan email masuk inbox; status autoresponder eksternal tetap diperiksa di Mailketing.</p>
 {mail?<div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Aktivitas</th><th>List</th><th>Layanan</th><th>Eligible belum masuk</th><th>Antrean sync</th><th>Sinkron sukses</th><th>Sync gagal</th><th>Layanan API diterima</th><th>Layanan perlu review</th></tr></thead><tbody>{mail.map(r=>{
 const key=String(r.event) as Key;
 return <tr key={key}><th scope="row">{titles[key]??key}<br/><small>Jeda edukasi acuan {delays[key]} jam</small></th><td>{Number(r.list_id)||'Belum diatur'}</td><td>{r.enabled===true?'Aktif':r.enabled===false?'Nonaktif':'Tidak tersedia'}</td><td>{Number(r.eligible)}</td><td>{Number(r.queued)}</td><td>{Number(r.synced)}</td><td>{Number(r.failed)}</td><td>{Number(r.service_sent)}</td><td>{Number(r.service_review)}</td></tr>
 })}</tbody></table></div>:<p className={styles.warning} role="alert">Data email tidak tersedia. Periksa migrasi 057 dan 058 serta pengaturan integrasi.</p>}
 <p><Link className={styles.link} href="/admin/pengaturan#integrasi">Kelola Email Studio dan pemetaan list →</Link></p>
 <p className={styles.caption}>Tidak ada import kontak, pengiriman tambahan, atau perubahan persetujuan dari dashboard ini.</p></section>
 </div></main>
}
