import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAccountPrincipal, getIdentityStore } from '@/lib/identity/server';
import { branchReportMonthRange, currentBranchReportMonth, loadTestReportRange } from '@/lib/stifin-branch-report';
import { summarizeBranchTests, validBranchMonth } from '@/lib/identity/branch-metrics';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard Cabang | KonsepSTIFIn' };
export default async function BranchDashboard({ searchParams }: { searchParams: Promise<{ bulan?: string | string[] }> }) {
  const principal = await getAccountPrincipal();
  if (!principal?.active || !principal.sessionValid) redirect('/akun/login?next=%2Fakun%2Fcabang');
  if (!principal.roles.includes('branch_manager')) return <main className="portal-shell"><h1>Akses kepala cabang diperlukan</h1><Link href="/akun">Kembali</Link></main>;
  let branches: Record<string, unknown>[];
  try { branches = await getIdentityStore().branchDashboard(principal.userId); }
  catch { return <main className="portal-shell"><h1>Data cabang belum tersedia</h1><p>Hubungi admin untuk memeriksa konfigurasi penugasan cabang.</p><Link href="/akun">Kembali</Link></main>; }
  const { bulan } = await searchParams;
  const month = validBranchMonth(bulan) ? bulan : currentBranchReportMonth();
  const selected = bulan !== undefined && validBranchMonth(bulan);
  const reports = new Map<string, ReturnType<typeof summarizeBranchTests> | null>();
  if (selected) {
    const { start, end } = branchReportMonthRange(month);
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
    <section className="portal-welcome"><h1>Dashboard Branch Manager</h1><p>Ringkasan akun promotor pada cabang yang ditugaskan kepada Anda. Laporan tes resmi dapat dimuat per bulan. Omzet belum tersedia.</p></section>
    {!branches.length && <section className="portal-card"><p>Belum ada penugasan cabang aktif. Hubungi admin.</p></section>}
    {branches.length > 0 && <section className="portal-card"><h2>Laporan tes bulanan</h2><form action="/akun/cabang"><label>Periode <input type="month" name="bulan" defaultValue={month} required /></label> <button type="submit">Tampilkan laporan</button></form>{bulan !== undefined && !selected && <p role="alert">Periode tidak valid.</p>}</section>}
    {branches.map(branch => <section className="portal-card" key={String(branch.code)}><h2>{String(branch.name)}</h2><p>{String(branch.code)} · {String(branch.regency_name)}</p><dl className="portal-details"><dt>Akun promotor terpetakan</dt><dd>{String(branch.promoter_count)}</dd><dt>Akun aktif</dt><dd>{String(branch.active_count)}</dd></dl>{selected && (reports.get(String(branch.code)) ? <p>Jumlah tes tercatat: <strong>{reports.get(String(branch.code))?.total}</strong>{Boolean(reports.get(String(branch.code))?.skippedRows) && <span> · {reports.get(String(branch.code))?.skippedRows} baris tidak valid, jumlah mungkin belum lengkap.</span>}</p> : <p role="status">Laporan tes belum tersedia. Bukan berarti nol tes.</p>)}</section>)}
    <section className="portal-card"><h2>Pengembangan jaringan</h2><Link href="/jadi-promotor">Informasi rekrutmen promotor</Link>{principal.roles.some(r => r === 'promoter' || r === 'affiliate') && <p><Link href="/akun/mitra">Business Center & aktivitas referral pribadi</Link></p>}</section>
  </main>;
}
