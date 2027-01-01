import WorkspaceActions from "../components/workspace-actions";
import ui from '../components/growth.module.css';
import {conversion} from '@/lib/growth-insights';

import {LaunchSummary,launchSummary} from './launch-summary';
import MenuIcon from './menu-icon';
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
export default async function Overview({searchParams}:{searchParams:Promise<{hari?:string|string[];panel?:string}>}){
 const actor=await getAdminPrincipal();if(!actor)redirect('/admin/login');
 const {hari:period,panel}=await searchParams;
 const showNetwork=panel==='jaringan';
 const showReport=!showNetwork&&Boolean(period);
 const days=reportPeriod(period);
 const [crmResult,commerceResult,networkResult,summaryResult]=await Promise.allSettled([getCrmLeads({pageSize:5}, true),getCommerceSummary(),showNetwork?getNetworkOverview():Promise.resolve(null),actor.roles.includes("super_admin")?launchSummary():Promise.resolve(null)]);
 const crm=crmResult.status==='fulfilled'?crmResult.value:null,commerce=commerceResult.status==='fulfilled'?commerceResult.value:null;
 const network=networkResult.status==='fulfilled'?networkResult.value:null;
 let schedules:Record<string,unknown>[]=[],scheduleError=false;
 if(crm)try{schedules=[...await getDatabaseClient()`SELECT id,name,service,scheduled_at FROM public_interest_leads WHERE status='dijadwalkan' AND scheduled_at >= (date_trunc('day', now() AT TIME ZONE 'Asia/Jakarta') AT TIME ZONE 'Asia/Jakarta') ORDER BY scheduled_at ASC,id LIMIT 6`];}catch{scheduleError=true;}
 const queues = [
   ['Respons pertama terlambat', 'overdue=1', 'terlambat'],
   ['Tindak lanjut jatuh tempo', 'overdue=due', 'due'],
   ['Tindak lanjut hari ini (WIB)', 'overdue=today', 'today'],
   ['Kontak baru', 'status=baru', 'baru'],
 ] as const;
 const overview=actor.roles.includes('super_admin')?await Promise.resolve().then(()=>getDatabaseClient()`
 select count(*)::int accounts,count(*) filter(where verified_at is not null)::int verified,
 count(*) filter(where marketing='allowed')::int optin,
 (select count(*) from public_interest_leads where created_at>=now()-interval '30 days')::int leads,
 (select count(*) from public_interest_leads where created_at>=now()-interval '30 days' and sales_result='Closing')::int won,
 (select count(*) from email_notification_outbox where status in ('failed','unknown'))::int attention
 from ks_member_index where not roles && array['admin','super_admin','branch_manager','instructor']`).then(r=>r[0]).catch(()=>null):null;
 const pending = queues.flatMap(([label, filter, key]) =>
   (['prospect','candidate'] as const).map(group => ({
     label, group, count: (group==='prospect'?crm?.metrics:crm?.candidateMetrics)?.[key],
     url: '/admin/leads?group='+group+'&'+filter,
   }))
 ).find(item=>Number(item.count)>0);
 return <main className="portal-page ks-overview">
 <header className="portal-heading" data-dashboard-title=""><div><span className="portal-eyebrow">KONSEP STIFIn</span><h1>Ringkasan operasional</h1><p>{pending ? pending.label+" · "+pending.count+(pending.group==="prospect"?" calon klien":" calon promotor") : "Periksa antrean, jadwal, dan hasil layanan cabang."}</p></div>
 <Link className="portal-primary" href={pending?.url??"/admin/leads"}>{pending?"Tindak lanjuti":"Buka CRM"} →</Link></header>
 {overview && Number(overview.attention)>0 && <Link className="ks-conversion-link" href="/admin/member?segment=mail">{overview.attention} email gagal atau belum pasti · Periksa →</Link>}
 <WorkspaceActions label="Kelola platform" items={[
   ["/admin/member","Member"],
   ["/admin/pesanan","Pesanan"],
   ["/admin/kelas?section=products","Produk","/admin/kelas"],
   ["/admin/kelas?section=lessons","Materi","/admin/konten"],
 ]}/>
 {(!crm||!commerce)&&<div className="portal-error" role="alert">{!crm?'Data CRM belum tersedia. ':''}{!commerce?'Data pesanan belum tersedia. ':''}Periksa koneksi database dan jalankan migrasi sebelum mulai bekerja. <Link href="/admin/pengaturan">Periksa pengaturan</Link></div>}
 <section className="ks-totals" aria-label="Total tercatat">{[
 ['Calon klien',crm?.groups.prospect,'/admin/leads'],['Calon promotor',crm?.groups.candidate,'/admin/leads?group=candidate'],
 ['Menunggu pembayaran',commerce?.awaitingPayment,'/admin/pesanan'],['Pembayaran bersih',commerce?money(commerce.received):undefined,'/admin/pesanan']
 ].map(([label,value,href])=><Link key={label} href={String(href)}><span><MenuIcon href={String(href).split("?")[0]}/> {label} →</span><strong>{value??'Tidak tersedia'}</strong></Link>)}</section>
 <section className="portal-card ks-queue"><h2>Prioritas tindak lanjut</h2>
 <table><thead><tr><th scope="col">Antrean</th><th scope="col">Calon klien</th><th scope="col">Calon promotor</th></tr></thead>
 <tbody>{queues.map(([name,filter,key])=><tr key={key}><th scope="row">{name}</th>
 {(['prospect','candidate'] as const).map(group=>{
 const n=(group==='prospect'?crm?.metrics:crm?.candidateMetrics)?.[key];
 return <td key={group}>{n?<Link href={`/admin/leads?group=${group}&${filter}`}>{n} →</Link>:n??'—'}</td>
 })}</tr>)}</tbody></table><small>Satu kontak bisa muncul di beberapa antrean. Tanda — berarti data belum tersedia.</small></section>
 <div className="portal-columns"><section className="portal-card"><div className="portal-card-heading"><h2>Calon klien terbaru</h2><Link href="/admin/leads">Semua lead →</Link></div>{crm?.items.length?<ul className="portal-records">{crm.items.map(lead=><li key={lead.id}><div><b>{lead.name}</b><span>{lead.service} · {lead.city}</span></div><Link href={`/admin/leads?leadId=${lead.id}`}>Tindak lanjuti →</Link></li>)}</ul>:<p className="portal-empty">{crm?'Belum ada calon klien. Formulir website akan masuk ke CRM.':'Data belum dapat dimuat.'}</p>}</section>
 <section className="portal-card"><div className="portal-card-heading"><h2>Jadwal layanan mendatang</h2><Link href="/admin/leads">Kelola →</Link></div>{schedules.length?<ul className="portal-records">{schedules.map(row=><li key={String(row.id)}><div><b>{String(row.name)}</b><span>{String(row.service)}</span><time>{new Date(row.scheduled_at as string).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'medium',timeStyle:'short'})} WIB</time></div></li>)}</ul>:<p className="portal-empty">{scheduleError||!crm?'Jadwal belum dapat dimuat.':'Belum ada jadwal untuk hari ini atau setelahnya.'}</p>}</section></div>
 {actor.roles.includes('super_admin')&&<details className={ui.board}>
 <summary>Kualitas layanan dan akses member{overview?.attention?" · "+overview.attention+" email perlu diperiksa":""}</summary>
 {overview?<><div className={ui.grid}>
 <Link className={ui.tile} href="/admin/member"><strong>{overview.verified} / {overview.accounts}</strong>Member terverifikasi</Link>
 <Link className={ui.tile} href="/admin/member"><strong>{overview.optin}</strong>Member dengan izin email</Link>
 <Link className={ui.tile} href="/admin/leads"><strong>{conversion(overview.won,overview.leads)}</strong>{overview.won} closing dari {overview.leads} pengajuan 30 hari terakhir</Link>
 <Link className={ui.tile} href="/admin/member?segment=mail"><strong>{overview.attention}</strong>Email gagal atau belum pasti</Link>
 </div><small>Closing mengikuti status CRM. Pembayaran tercatat terpisah. Data member mencakup seluruh periode.</small></>:<p>Ringkasan layanan belum tersedia. Buka daftar member untuk memeriksa data.</p>}
 <div className={ui.actions}><Link className={ui.cta} href="/admin/member?segment=access">Periksa lunas tanpa akses</Link><Link href="/admin/member?segment=review">Belum verifikasi</Link><Link href="/admin/member?segment=promoter">Potensi promotor</Link></div>
 </details>}
 {actor.roles.includes("super_admin")&&<Link className="ks-conversion-link" href="/admin/pertumbuhan/konversi">Konversi member dan promotor →</Link>}
 <details className="ks-dashboard-more"><summary>Tugas harian</summary><nav aria-label="Tugas harian"  className="portal-card" style={{display:'flex',gap:18,flexWrap:'wrap',marginBottom:16}}>
 {actor.roles.includes("super_admin")&&<Link href="/admin/pertumbuhan">Pusat pertumbuhan</Link>}<Link href="/admin/kelas?section=students">Akses member</Link><Link href="/admin/pengaturan#payment-gateway">Gateway</Link><Link href="/admin/kelas?section=system">Status sistem</Link></nav></details>
 {actor.roles.includes("super_admin")&&<LaunchSummary row={summaryResult.status==='fulfilled'?summaryResult.value:null}/>}
 <nav className="ks-panels" id="panel-admin" aria-label="Tampilan operasional">
 {([['Ringkasan','/admin',!showNetwork&&!showReport],['Kinerja dan transaksi','/admin?hari=30',showReport],['Klien, jaringan dan tagihan','/admin?panel=jaringan',showNetwork]] as const).map(([label,url,current])=>
 <Link key={url} prefetch={false} href={url+'#panel-admin'} aria-current={current?'page':undefined}>{label}</Link>)}
 </nav>
 {showReport&&<PerformanceReport days={days}/>}
 {showNetwork&&<section className="portal-card"><h2>Klien, jaringan dan tagihan</h2>
 <div className="portal-shortcuts"><Link href="/admin/leads?group=client">Klien selesai tes · {crm?.groups.client??'—'}</Link>
 <Link href="/admin/jaringan">Jaringan termasuk kepala · {network?.members.length??'—'}</Link>
 <Link href="/admin/jaringan#hasil-tes">Hasil tes STIFIn</Link>
 <Link href="/admin/pesanan">Sisa tagihan · {commerce?money(commerce.outstanding):'—'}</Link>
 {actor.roles.includes('super_admin')&&<Link href="/admin/stifin-sync">Sinkronisasi STIFIn</Link>}</div>
 {network?<p>Akun aktif {network.members.filter(m=>m.active).length} · Menunggu aktivasi {network.members.filter(m=>!m.active).length}</p>:<p>Data jaringan belum tersedia.</p>}
 </section>}</main>;
}
