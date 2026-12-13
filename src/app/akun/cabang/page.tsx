import StudyHub from '../components/study-hub';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAccountPrincipal, getIdentityStore } from '@/lib/identity/server';
import { branchReportMonthRange, currentBranchReportMonth, loadTestReportRange } from '@/lib/stifin-branch-report';
import { summarizeBranchTests, validBranchMonth, parsePlanningTarget, targetProgress } from '@/lib/identity/branch-metrics';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard Cabang | KonsepSTIFIn' };
export default async function BranchDashboard({ searchParams }: { searchParams: Promise<{ bulan?: string | string[]; target?: string | string[] }> }) {
  const principal = await getAccountPrincipal();
  if (!principal?.active || !principal.sessionValid) redirect('/akun/login?next=%2Fakun%2Fcabang');
  if (!principal.roles.includes('branch_manager')) return <main className="portal-shell"><h1>Akses kepala cabang diperlukan</h1><Link href="/akun">Kembali</Link></main>;
  let branches: Record<string, unknown>[];
  try { branches = await getIdentityStore().branchDashboard(principal.userId); }
  catch { return <main className="portal-shell"><h1>Data cabang belum tersedia</h1><p>Hubungi admin untuk memeriksa konfigurasi penugasan cabang.</p><Link href="/akun">Kembali</Link></main>; }
  const { bulan, target } = await searchParams;
  const month = validBranchMonth(bulan) ? bulan : currentBranchReportMonth();
  const selected = bulan !== undefined && validBranchMonth(bulan);
  const reports = new Map<string, ReturnType<typeof summarizeBranchTests> | null>();
  const planningTarget = parsePlanningTarget(target);
  let activity: Record<string, unknown>[] | null = null;
  if (selected) {
    const { start, end } = branchReportMonthRange(month);
    try { activity = await getIdentityStore().branchPartnerActivity(principal.userId, start, end); } catch { /* unavailable, not zero */ }
    // Only codes returned by the authorized assignment query are used.
    for (const branch of branches) {
      const code = String(branch.code);
      try {
        const report = await loadTestReportRange(start, end, code);
        reports.set(code, summarizeBranchTests(report.rows, report.skippedRows));
      } catch { reports.set(code, null); }
    }
  }
  return <main className="portal-shell"><header className="portal-header"><Link href="/akun">Akun saya</Link></header>
    <StudyHub branch/><section className="portal-welcome"><h1>Dashboard Branch Manager</h1><p>Ringkasan akun promotor pada cabang yang ditugaskan kepada Anda. Laporan tes resmi dapat dimuat per bulan. Penerimaan digital dipisahkan dari laporan tes resmi.</p></section>
    {!branches.length && <section className="portal-card"><p>Belum ada penugasan cabang aktif. Hubungi admin.</p></section>}
    {branches.length > 0 && <section className="portal-card"><h2>Laporan tes bulanan</h2><form action="/akun/cabang"><label>Periode <input type="month" name="bulan" defaultValue={month} required /></label> <label>Target tes per cabang (opsional, simulasi) <input type="number" name="target" min={1} max={999999} defaultValue={planningTarget ?? undefined}/></label> <button type="submit">Tampilkan laporan</button></form>{bulan !== undefined && !selected && <p role="alert">Periode tidak valid.</p>}</section>}
    {branches.map(branch => <section className="portal-card" key={String(branch.code)}><h2>{String(branch.name)}</h2><p>{String(branch.code)} · {String(branch.regency_name)}</p><dl className="portal-details"><dt>Akun promotor terpetakan</dt><dd>{String(branch.promoter_count)}</dd><dt>Akun aktif</dt><dd>{String(branch.active_count)}</dd></dl>{selected && (reports.get(String(branch.code)) ? <p>Jumlah tes tercatat: <strong>{reports.get(String(branch.code))?.total}</strong>{Boolean(reports.get(String(branch.code))?.skippedRows) && <span> · {reports.get(String(branch.code))?.skippedRows} baris tidak valid, jumlah mungkin belum lengkap.</span>}</p> : <p role="status">Laporan tes belum tersedia. Bukan berarti nol tes.</p>)}</section>)}
    {selected && planningTarget !== null && branches.map(branch => { const report=reports.get(String(branch.code)); const percent=report && !report.skippedRows ? targetProgress(report.total,planningTarget) : null; return <section className="portal-card" key={'target-'+String(branch.code)}><h2>Simulasi target — {String(branch.name)}</h2><p>Target {planningTarget} tes · {percent === null ? 'Pencapaian belum dapat dihitung' : `${percent}% tercapai`}</p><small>Target masukan pribadi, bukan kuota resmi dan tidak disimpan.</small></section>; })}
    {selected && <section className="portal-card"><h2>Aktivitas mitra dan penerimaan digital</h2><p>Menurut pemetaan cabang saat ini. Penerimaan bersih ledger mencakup koreksi dan refund, bukan laba atau omzet seluruh cabang. Pesanan dengan penerimaan tidak selalu lunas.</p>{activity === null ? <p>Laporan belum tersedia.</p> : activity.length === 0 ? <p>Belum ada mitra terpetakan.</p> : <div style={{overflowX:'auto'}}><table><thead><tr><th>Cabang</th><th>Promotor</th><th>Registrasi referral</th><th>Pesanan dengan penerimaan</th><th>Penerimaan bersih digital (Rp)</th></tr></thead><tbody>{activity.map(row=><tr key={String(row.promoter_code)}><td>{String(row.branch_code)}</td><td>{String(row.name)} · {String(row.promoter_code)}</td><td>{String(row.registrations)}</td><td>{String(row.receipt_orders)}</td><td>{String(row.net_receipts)}</td></tr>)}</tbody></table></div>}</section>}
    <section className="portal-card"><h2>Pengembangan jaringan</h2><Link href="/jadi-promotor">Informasi rekrutmen promotor</Link>{principal.roles.some(r => r === 'promoter' || r === 'affiliate') && <p><Link href="/akun/mitra">Business Center & aktivitas referral pribadi</Link></p>}</section>
  </main>;
}
