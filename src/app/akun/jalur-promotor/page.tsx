import PublicInterestAction from "../../public-interest-action";
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAccountPrincipal} from '@/lib/identity/server';
import {readCandidateRequests,readCandidateAccess,readCandidateActivation} from '@/lib/conversion-store';
import {promoterStepsPlan} from '@/lib/conversion-plan';
import MemberMenu from '../components/member-menu';
import styles from '../../components/growth/growth.module.css';
export const dynamic='force-dynamic';
export const metadata={title:'Kenali peluang promotor | KonsepSTIFIn',robots:{index:false,follow:false}};
export default async function CandidatePage(){
 const p=await getAccountPrincipal();if(!p?.active||!p.sessionValid)redirect('/akun/login?next=%2Fakun%2Fjalur-promotor');
 const requests=await readCandidateRequests(p.userId).catch(()=>null);
 const access=await readCandidateAccess(p.userId).catch(()=>null);
 const activated=await readCandidateActivation(p.userId).catch(()=>null);
 return <main className="portal-shell"><MemberMenu roles={p.roles} active="/akun/jalur-promotor"/><div className={styles.workspace}>
 <header className={styles.hero}><div><h1>Kenali peluang promotor</h1><p>Lihat tahapan, pengajuan, dan akses pelatihan Anda.</p></div><Link href="/jadi-promotor">Informasi resmi program</Link></header>
 <section className={styles.card}><h2>Status akun</h2>{activated===null?<p className={styles.warning} role="alert">Status aktivasi belum dapat diverifikasi.</p>:activated&&p.roles.includes('promoter')?<><p className={styles.pill}>Role dan pemetaan promotor tercatat aktif</p><p>Mulai orientasi dan persiapan pelayanan klien pertama.</p><div className={styles.filters}><Link href="/akun#first-client-plan">Panduan klien pertama</Link><Link href="/akun/mitra?tab=growth">Business Center</Link><Link href="/akun/mitra/agenda">Agenda promotor</Link></div></>:<p>Aktivasi role promotor belum tercatat. Setelah pelatihan, konfirmasikan aktivasi dengan tim.</p>}</section>
 {!activated&&<section className={styles.card}>
 <h2>Apakah peran ini cocok untuk saya?</h2>
 <p>Belajar memandu sesi tes dan membahas hasil bersama peserta. Anda juga perlu mencari peserta, menyusun jadwal, menjaga privasi dan mendampingi mereka setelah tes.</p>
 <details><summary>Biaya dan persiapan</summary>
 <p>Periksa harga dan isi tiap tahap sebelum memilih paket. Tanyakan biaya yang sudah termasuk, jadwal, dan syarat aktivasi kepada trainer.</p>
 <div className={styles.filters}>{[["previewPromotor","Preview"],["wsl1","WSL 1"],["wsl2","WSL 2"],["idDanAlat","ID dan alat"],["paketPromotor","Paket lengkap"]].map(([key,label])=><Link key={key} href={"/produk/layanan/"+key}>{label}</Link>)}</div></details>
 <div className={styles.filters}><PublicInterestAction leadType="promoter_candidate" captureLead className="public-cta" linkKey="previewPromotor" label="Minta konsultasi promotor" service="Bantuan memahami tahapan promotor"/><Link href="/promotor">Cari promotor di kota saya</Link></div>
 </section>}
 <section className={styles.card}><h2>Tahapan menuju promotor</h2><p className={styles.caption}>Daftar ini menampilkan hingga 50 pengajuan terakhir dan akses belajar. Konfirmasikan kelulusan, aktivasi, atau kegiatan di luar platform dengan tim.</p>
 <div>{promoterStepsPlan.map((s,i)=>{const latest=requests?.find(r=>s.id==='test'?r.lead_type==='test_service':r.lead_type==='promoter_candidate'&&r.product_key===s.id),hasAccess=access?.some(a=>a.product===s.id);
 return <details key={s.id} className="ks-journey-step"><summary><span className={styles.pill}>{i+1}</span> {s.title}{hasAccess?" · Akses aktif":latest?" · Ada pengajuan":""}</summary><p>{s.detail}</p>{requests===null?<p className={styles.warning}>Catatan pengajuan belum dapat dibaca.</p>:latest?<p>Pengajuan KSF-{String(latest.id)} · {String(latest.status).replaceAll('_',' ')} · {String(latest.date_wib)}</p>:<p className={styles.caption}>Belum tercatat di sini.</p>}
 {s.id!=='test'&&(access===null?<p className={styles.caption}>Data akses belum tersedia.</p>:hasAccess?<p className={styles.pill}>Akses belajar aktif</p>:null)}
 <Link className={styles.link} href={s.href}>Lihat informasi tahap →</Link>{latest&&<> · <Link href="/akun/aktivitas#permintaan">Periksa pengajuan</Link></>}{hasAccess&&<> · <Link href="/belajar?tab=classes">Buka koleksi</Link></>}</details>})}</div>
 <p><Link href="/akun/aktivitas#permintaan">Lihat pengajuan →</Link> · <Link href="/belajar?tab=classes">Lanjutkan belajar →</Link></p></section>
 <section className={styles.card}><h2>Persiapan dengan trainer</h2><ul><li>Tanyakan syarat tes, pelatihan, dan aktivasi terbaru sebelum membayar.</li><li>Siapkan satu pertanyaan mengenai cara menjelaskan konsep kepada peserta secara bertanggung jawab.</li><li>Setelah aktivasi resmi, kenali alur voucher, jadwal, privasi peserta dan pembinaan klien pertama.</li></ul><Link href="/akun/pesan">Hubungi admin melalui akun</Link></section>
 </div></main>
}
