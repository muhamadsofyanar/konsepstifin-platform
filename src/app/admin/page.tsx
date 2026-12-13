import {getAiConfiguration} from '@/lib/openai-content';
import PerformanceReport from './performance-report';
import {reportPeriod} from '@/lib/dashboard-reports';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAdminPrincipal} from '@/lib/admin-auth';
import {getCrmLeads} from '@/lib/interest-store';
import {getDatabaseClient} from '@/lib/article-store';
import {getCommerceSummary} from '@/lib/commerce-store';
import {getNetworkOverview} from '@/lib/network-store';
export const dynamic='force-dynamic';
export const metadata={title:'Ringkasan Admin | Konsep STIFIn'};
const money=(n:number)=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
export default async function Overview({searchParams}:{searchParams:Promise<{hari?:string|string[]}>}){
 const actor=await getAdminPrincipal();if(!actor)redirect('/admin/login');
 const days=reportPeriod((await searchParams)?.hari);
 const [crmResult,commerceResult,networkResult,candidateResult,aiResult]=await Promise.allSettled([getCrmLeads({pageSize:5}),getCommerceSummary(),getNetworkOverview(),getCrmLeads({group:'candidate',pageSize:1}),getAiConfiguration()]);
 const crm=crmResult.status==='fulfilled'?crmResult.value:null,commerce=commerceResult.status==='fulfilled'?commerceResult.value:null;
 const network=networkResult.status==='fulfilled'?networkResult.value:null;
 const candidates=candidateResult.status==='fulfilled'?candidateResult.value:null;
 let schedules:Record<string,unknown>[]=[],scheduleError=false;
 if(crm)try{schedules=[...await getDatabaseClient()`SELECT id,name,service,scheduled_at FROM public_interest_leads WHERE status='dijadwalkan' AND scheduled_at >= (date_trunc('day', now() AT TIME ZONE 'Asia/Jakarta') AT TIME ZONE 'Asia/Jakarta') ORDER BY scheduled_at ASC,id LIMIT 6`];}catch{scheduleError=true;}
 return <main className="portal-page"><header className="portal-heading overview-banner"><div><span className="portal-eyebrow">RUANG KERJA KONSEP STIFIn</span><h1>Ringkasan hari ini</h1><p>Pantau permintaan, jadwal layanan, dan pembayaran dalam satu tempat.</p></div><Link className="portal-primary" href="/admin/leads">Buka CRM →</Link></header>
 {(!crm||!commerce)&&<div className="portal-error" role="alert">{!crm?'Data CRM belum tersedia. ':''}{!commerce?'Data pesanan belum tersedia. ':''}Periksa koneksi database dan jalankan migrasi sebelum mulai bekerja. <Link href="/admin/pengaturan">Periksa pengaturan</Link></div>}
 <nav className="admin-section-links" aria-label="Tugas admin"><Link href="/admin/pesanan">Periksa pesanan</Link><Link href="/admin/artikel">Kelola artikel</Link><Link href="/admin/pengaturan#ai-artikel">Pengaturan AI artikel</Link></nav>
 <h2>Operasional</h2>
 {actor.roles.includes('super_admin') && <nav className="admin-section-links"><Link href="/admin/stifin-sync">Monitoring sinkronisasi STIFIn →</Link></nav>}
 <section className="portal-stats" aria-label="Angka ringkasan">{[
  ['Calon klien',crm?.groups.prospect,'/admin/leads'],['Klien',crm?.groups.client,'/admin/leads?group=client'],['Calon promotor',crm?.groups.candidate,'/admin/leads?group=candidate'],['Jaringan cabang, termasuk kepala',network?.members.length,'/admin/jaringan'],['Pesanan belum lunas',commerce?.awaitingPayment,'/admin/pesanan'],['Pembayaran bersih tercatat',commerce?money(commerce.received):undefined,'/admin/pesanan'],
 ].map(([label,value,href])=><Link className="portal-stat" key={label} href={String(href)}><small>{label}</small><strong>{value??'Belum tersedia'}</strong><span>Lihat detail ↗</span></Link>)}</section>
 <section className="portal-card" aria-labelledby="action-title"><div className="portal-card-heading"><h2 id="action-title">Prioritas tindak lanjut</h2><Link href="/admin/leads">Buka CRM →</Link></div><div className="portal-stats">{[
 ['Klien hari ini (WIB)',crm?.metrics.today,'/admin/leads?group=prospect&overdue=today'],['Calon promotor hari ini (WIB)',candidates?.metrics.today,'/admin/leads?group=candidate&overdue=today'],['Klien jatuh tempo',crm?.metrics.due,'/admin/leads?group=prospect&overdue=due'],['Calon promotor jatuh tempo',candidates?.metrics.due,'/admin/leads?group=candidate&overdue=due'],
 ['Calon klien baru',crm?.metrics.baru,'/admin/leads?group=prospect&status=baru'],['Calon klien melewati tenggat',crm?.metrics.terlambat,'/admin/leads?group=prospect&overdue=1'],['Calon promotor baru',candidates?.metrics.baru,'/admin/leads?group=candidate&status=baru'],['Calon promotor melewati tenggat',candidates?.metrics.terlambat,'/admin/leads?group=candidate&overdue=1'],['Pesanan menunggu pembayaran',commerce?.awaitingPayment,'/admin/pesanan'],
 ].map(([label,value,href])=><Link className="portal-stat" key={label} href={String(href)}><small>{label}</small><strong>{value??'Belum tersedia'}</strong></Link>)}</div><p>Angka mengikuti status dan tenggat CRM yang tercatat, bukan estimasi AI.</p></section>
 <section className="portal-card" aria-labelledby="ai-workspace-title"><div className="portal-card-heading"><h2 id="ai-workspace-title">Ruang kerja AI & konten</h2><Link href="/admin/pengaturan#ai-artikel">Pengaturan AI →</Link></div><p>{aiResult.status==='fulfilled' ? `${aiResult.value.providerLabel} · ${aiResult.value.model || 'Model belum dipilih'} · ${aiResult.value.ready ? 'API key tersedia (koneksi belum diuji)' : 'API key belum tersedia'}` : 'Konfigurasi AI belum dapat dibaca.'}</p><div className="portal-shortcuts"><Link href="/admin/asisten">Asisten AI bisnis</Link><Link href="/admin/artikel">Buat atau revisi artikel</Link><Link href="/admin/intelligence">Audit SEO</Link><Link href="/admin/pustaka">Pustaka sumber</Link><Link href="/admin/marketing">Materi kampanye</Link></div></section>
 <PerformanceReport days={days}/>
 <div className="portal-columns"><section className="portal-card"><div className="portal-card-heading"><h2>Calon klien terbaru</h2><Link href="/admin/leads">Semua lead →</Link></div>{crm?.items.length?<ul className="portal-records">{crm.items.map(lead=><li key={lead.id}><div><b>{lead.name}</b><span>{lead.service} · {lead.city}</span></div><Link href={`/admin/leads?leadId=${lead.id}`}>Tindak lanjuti →</Link></li>)}</ul>:<p className="portal-empty">{crm?'Belum ada calon klien. Formulir website akan masuk ke CRM.':'Data belum dapat dimuat.'}</p>}</section>
 <section className="portal-card"><div className="portal-card-heading"><h2>Jadwal layanan mendatang</h2><Link href="/admin/leads">Kelola →</Link></div>{schedules.length?<ul className="portal-records">{schedules.map(row=><li key={String(row.id)}><div><b>{String(row.name)}</b><span>{String(row.service)}</span><time>{new Date(row.scheduled_at as string).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'medium',timeStyle:'short'})} WIB</time></div></li>)}</ul>:<p className="portal-empty">{scheduleError||!crm?'Jadwal belum dapat dimuat.':'Belum ada jadwal untuk hari ini atau setelahnya.'}</p>}</section></div>
 <div className="portal-columns"><section className="portal-card"><div className="portal-card-heading"><h2>Aktivasi promotor cabang</h2><Link href="/admin/jaringan#hasil-tes">Hasil tes STIFIn →</Link><Link href="/admin/jaringan">Kelola anggota →</Link></div>{network?<dl className="ko-members"><div><dt>Akun aktif</dt><dd>{network.members.filter(member=>member.active).length}</dd></div><div><dt>Menunggu aktivasi</dt><dd>{network.members.filter(member=>!member.active).length}</dd></div></dl>:<p>Data jaringan belum dapat dimuat.</p>}</section>
 <section className="portal-card"><h2>Pemasaran dan komunikasi</h2><div className="portal-shortcuts"><Link href="/admin/marketing">Kelola pemasaran</Link><Link href="/admin/whatsapp">WhatsApp</Link><Link href="/admin/pesan">Pesan masuk</Link><Link href="/admin/produk">Katalog produk</Link></div></section></div>
 <section className="portal-card portal-start"><div><h2>Mulai dari kebutuhan hari ini</h2><p>Catat kontak di CRM, buat pesanan setelah harga disepakati, lalu verifikasi transfer sebelum mencatat pembayaran.</p>{commerce&&<p>Sisa tagihan pesanan terbit: <b>{money(commerce.outstanding)}</b></p>}</div><div className="portal-shortcuts"><Link href="/admin/leads">Tambah kontak</Link><Link href="/admin/pesanan">Buat pesanan</Link><Link href="/admin/artikel">Tulis artikel</Link><Link href="/admin/pengaturan">Atur rekening</Link></div></section></main>;
}
