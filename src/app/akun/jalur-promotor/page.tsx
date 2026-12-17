import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAccountPrincipal} from '@/lib/identity/server';
import {readCandidateRequests,readCandidateAccess,readCandidateActivation} from '@/lib/conversion-store';
import {promoterStepsPlan} from '@/lib/conversion-plan';
import MemberMenu from '../components/member-menu';
import styles from '../../components/growth/growth.module.css';
export const dynamic='force-dynamic';
export const metadata={title:'Jalur calon promotor | KonsepSTIFIn',robots:{index:false,follow:false}};
export default async function CandidatePage(){
 const p=await getAccountPrincipal();if(!p?.active||!p.sessionValid)redirect('/akun/login?next=%2Fakun%2Fjalur-promotor');
 const requests=await readCandidateRequests(p.userId).catch(()=>null);
 const access=await readCandidateAccess(p.userId).catch(()=>null);
 const activated=await readCandidateActivation(p.userId).catch(()=>null);
 return <main className="portal-shell"><MemberMenu roles={p.roles} active="/akun/jalur-promotor"/><div className={styles.workspace}>
 <header className={styles.hero}><div><h1>Jalur calon promotor</h1><p>Kenali tahapan sesuai kesiapan Anda, tinjau pengajuan dari akun ini, dan lanjutkan pelatihan tanpa membuat akun baru.</p></div><Link href="/jadi-promotor">Informasi resmi program</Link></header>
 <section className={styles.card}><h2>Status akun</h2>{activated===null?<p className={styles.warning} role="alert">Status aktivasi belum dapat diverifikasi.</p>:activated&&p.roles.includes('promoter')?<><p className={styles.pill}>Role dan pemetaan promotor tercatat aktif</p><p>Mulai orientasi dan persiapan pelayanan klien pertama.</p><div className={styles.filters}><Link href="/akun#first-client-plan">Panduan klien pertama</Link><Link href="/akun/mitra?tab=growth">Business Center</Link><Link href="/akun/mitra/agenda">Agenda promotor</Link></div></>:<p>Aktivasi role promotor belum tercatat pada akun ini. Pengajuan, pembelian, atau akses materi tidak otomatis berarti telah lulus pelatihan atau teraktivasi.</p>}</section>
 <section className={styles.card}><h2>Tahapan menuju promotor</h2><p className={styles.caption}>Bukti yang ditampilkan adalah catatan CRM dan akses belajar, bukan kelulusan tes, Preview, WSL atau keputusan aktivasi. Jika kegiatan dilakukan di luar platform, konfirmasikan kepada tim. Pengajuan maksimal 50 terakhir; kosong bukan berarti belum pernah mengikuti.</p>
 <div className={styles.grid}>{promoterStepsPlan.map((s,i)=>{const latest=requests?.find(r=>s.id==='test'?r.lead_type==='test_service':r.lead_type==='promoter_candidate'&&r.product_key===s.id),hasAccess=access?.some(a=>a.product===s.id);
 return <article className={styles.card} key={s.id}><span className={styles.pill}>Tahap {i+1}</span><h3>{s.title}</h3><p>{s.detail}</p>{requests===null?<p className={styles.warning}>Catatan pengajuan belum dapat dibaca.</p>:latest?<p>CRM: KSF-{String(latest.id)} · {String(latest.status).replaceAll('_',' ')} · {String(latest.date_wib)}</p>:<p className={styles.caption}>Belum ada catatan tahap ini dalam daftar pengajuan terbaru.</p>}
 {s.id!=='test'&&(access===null?<p className={styles.caption}>Data akses belum tersedia.</p>:hasAccess?<p className={styles.pill}>Akses belajar aktif</p>:null)}
 <Link className={styles.link} href={s.href}>Lihat informasi tahap →</Link></article>})}</div>
 <p><Link href="/akun/aktivitas#permintaan">Buka semua aktivitas dan pengajuan sendiri →</Link> · <Link href="/belajar?tab=classes">Lanjutkan belajar →</Link></p></section>
 <section className={styles.card}><h2>Persiapan dengan trainer</h2><ul><li>Tanyakan syarat tes, pelatihan, dan aktivasi terbaru sebelum membayar.</li><li>Siapkan satu pertanyaan mengenai cara menjelaskan konsep kepada peserta secara bertanggung jawab.</li><li>Setelah aktivasi resmi, kenali alur voucher, jadwal, privasi peserta dan pembinaan klien pertama.</li></ul><Link href="/akun/pesan">Hubungi admin melalui akun</Link></section>
 </div></main>
}
