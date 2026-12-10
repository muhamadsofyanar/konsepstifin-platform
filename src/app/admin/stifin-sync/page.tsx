import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminPrincipal } from '@/lib/admin-auth';
import { getDatabaseClient } from '@/lib/article-store';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Monitoring sinkronisasi STIFIn' };
const date = (value: Date) => new Date(value).toLocaleString('id-ID', {timeZone:'Asia/Jakarta'});
const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
export default async function SyncPage({searchParams}:{searchParams:Promise<{year?:string;branch?:string}>}) {
 const actor = await getAdminPrincipal();
 if (!actor) redirect('/admin/login');
 if (!actor.roles.includes('super_admin')) redirect('/admin');
 const params=await searchParams;
 const year=typeof params.year==='string' && /^[1-9]\d{3}$/.test(params.year)?params.year:new Intl.DateTimeFormat('en',{year:'numeric',timeZone:'Asia/Jakarta'}).format(new Date());
 const branch=typeof params.branch==='string' && /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(params.branch) && params.branch.length<=80?params.branch:'';
 let counts: {branch:string;name:string;month:string;total:number;updated_at:Date}[] = [];
 let branches: {branch:string;name:string}[]=[];
 let runs: {id:string;branch:string;month:string;ok:boolean;created_at:Date}[] = [];
 let unavailable = false;
 try {
  const sql = getDatabaseClient();
  [counts,branches,runs] = await sql.begin('read only', async tx => [
   await tx<typeof counts>`SELECT c.branch,coalesce(b.name,c.branch) AS name,c.month,c.total,c.updated_at FROM platform_stifin_monthly_counts c LEFT JOIN platform_branches b ON b.code=c.branch WHERE left(c.month,4)=${year} AND (${branch}='' OR c.branch=${branch}) ORDER BY c.month,c.branch`,
   await tx<typeof branches>`SELECT DISTINCT c.branch,coalesce(b.name,c.branch) AS name FROM platform_stifin_monthly_counts c LEFT JOIN platform_branches b ON b.code=c.branch ORDER BY name,c.branch`,
   await tx<typeof runs>`SELECT id::text,branch,month,ok,created_at FROM platform_stifin_sync_runs WHERE left(month,4)=${year} AND (${branch}='' OR branch=${branch}) ORDER BY created_at DESC,id DESC LIMIT 50`
  ] as const);
 } catch { unavailable = true; }
 const totals=months.map((name,i)=>{const rows=counts.filter(r=>r.month===`${year}-${String(i+1).padStart(2,'0')}`);return {name,total:rows.reduce((s,r)=>s+Number(r.total),0),coverage:rows.length};});
 const max=Math.max(1,...totals.map(m=>m.total));
 return <main className="portal-page"><header className="portal-heading"><div><h1>Monitoring sinkronisasi STIFIn</h1><p>Data agregat tersimpan, bukan laporan langsung dari API.</p></div><Link href="/admin">Kembali ke ringkasan</Link></header>
 {unavailable ? <section className="portal-card" role="alert">Data belum dapat dibaca. Periksa database dan migrasi 031.</section> : <>
 <section className="portal-card"><form method="get"><label>Tahun <input name="year" type="number" min="1000" max="9999" defaultValue={year} required/></label>{' '}<label>Cabang <select name="branch" defaultValue={branch}><option value="">Semua cabang tersimpan</option>{branches.map(b=><option key={b.branch} value={b.branch}>{b.name} ({b.branch})</option>)}</select></label>{' '}<button type="submit">Terapkan</button></form></section>
 <section className="portal-card"><h2>Realisasi tes {year}</h2><p><strong>{counts.length?totals.reduce((s,m)=>s+m.total,0):'—'}</strong> tes tersimpan · {totals.filter(m=>m.coverage).length}/12 bulan memiliki data. Total bukan jumlah individu unik lintas bulan atau cabang.</p><p>Bulan tanpa data tidak dianggap nol. Cakupan semua cabang dapat berbeda setiap bulan.</p><div style={{display:'grid',gap:8}}>{totals.map(m=><div key={m.name} style={{display:'grid',gridTemplateColumns:'90px 1fr 50px',alignItems:'center',gap:8}}><span>{m.name}</span><div style={{height:14,background:'#e5e7eb',borderRadius:4}}><div style={{height:14,width:`${m.total/max*100}%`,background:'#28755a',borderRadius:4}}/></div><strong>{m.coverage?m.total:'—'}</strong></div>)}</div></section>
 <section className="portal-card"><h2>Jumlah tes per cabang dan bulan</h2>{counts.length ? <div style={{overflowX:'auto'}}><table><thead><tr><th>Cabang</th><th>Bulan</th><th>Jumlah tes</th><th>Diperbarui (WIB)</th></tr></thead><tbody>{counts.map(row=><tr key={`${row.branch}:${row.month}`}><td>{row.name} ({row.branch})</td><td>{row.month}</td><td>{row.total}</td><td>{date(row.updated_at)}</td></tr>)}</tbody></table></div>:<p>Belum ada hasil sinkronisasi untuk filter ini.</p>}</section>
 <section className="portal-card"><h2>Riwayat sinkronisasi</h2><p>50 percobaan terakhir sesuai filter.</p>{runs.length ? <ul className="portal-records">{runs.map(row=><li key={row.id}><div><b>{row.branch} · {row.month}</b><span>{date(row.created_at)} WIB</span></div><strong>{row.ok?'Berhasil':'Gagal'}</strong></li>)}</ul>:<p>Belum ada riwayat.</p>}</section></>}
 <section className="portal-card"><h2>Operasional</h2><p>Sinkronisasi dijalankan oleh operator melalui terminal. Halaman ini tidak mengirim permintaan API atau mengubah data.</p></section></main>;
}
