import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminPrincipal } from '@/lib/admin-auth';
import { getDatabaseClient } from '@/lib/article-store';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Monitoring sinkronisasi STIFIn' };
const date = (value: Date) => new Date(value).toLocaleString('id-ID', {timeZone:'Asia/Jakarta'});
export default async function SyncPage() {
 const actor = await getAdminPrincipal();
 if (!actor) redirect('/admin/login');
 if (!actor.roles.includes('super_admin')) redirect('/admin');
 let counts: {branch:string;month:string;total:number;updated_at:Date}[] = [];
 let runs: {id:string;branch:string;month:string;ok:boolean;created_at:Date}[] = [];
 let unavailable = false;
 try {
  const sql = getDatabaseClient();
  [counts,runs] = await sql.begin('read only', async tx => [
   await tx<typeof counts>`SELECT branch,month,total,updated_at FROM platform_stifin_monthly_counts ORDER BY month DESC,branch LIMIT 100`,
   await tx<typeof runs>`SELECT id::text,branch,month,ok,created_at FROM platform_stifin_sync_runs ORDER BY created_at DESC,id DESC LIMIT 50`
  ] as const);
 } catch { unavailable = true; }
 return <main className="portal-page"><header className="portal-heading"><div><h1>Monitoring sinkronisasi STIFIn</h1><p>Data agregat tersimpan, bukan laporan langsung dari API.</p></div><Link href="/admin">Kembali ke ringkasan</Link></header>
 {unavailable ? <section className="portal-card" role="alert">Data belum dapat dibaca. Periksa database dan migrasi 031.</section> : <>
 <section className="portal-card"><h2>Jumlah tes per cabang dan bulan</h2><p>Maksimal 100 baris terbaru. Jumlah terakhir yang berhasil disimpan.</p>{counts.length ? <div style={{overflowX:'auto'}}><table><thead><tr><th>Cabang</th><th>Bulan</th><th>Jumlah tes</th><th>Diperbarui (WIB)</th></tr></thead><tbody>{counts.map(row=><tr key={`${row.branch}:${row.month}`}><td>{row.branch}</td><td>{row.month}</td><td>{row.total}</td><td>{date(row.updated_at)}</td></tr>)}</tbody></table></div>:<p>Belum ada hasil sinkronisasi.</p>}</section>
 <section className="portal-card"><h2>Riwayat sinkronisasi</h2><p>50 percobaan terakhir.</p>{runs.length ? <ul className="portal-records">{runs.map(row=><li key={row.id}><div><b>{row.branch} · {row.month}</b><span>{date(row.created_at)} WIB</span></div><strong>{row.ok?'Berhasil':'Gagal'}</strong></li>)}</ul>:<p>Belum ada riwayat.</p>}</section></>}
 <section className="portal-card"><h2>Operasional</h2><p>Sinkronisasi dijalankan oleh operator melalui terminal. Halaman ini tidak mengirim permintaan API atau mengubah data.</p></section></main>;
}
