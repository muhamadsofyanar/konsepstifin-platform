import { loadPromoterSnapshot } from '@/lib/promoter-source';
import NationalReportFilters from './national-report-filters';
import { normalizeBranchCode } from '@/lib/promoter-domain';
import {
  branchReportMonthRange, currentBranchReportMonth, getTestReportRange, validReportRange,
} from '@/lib/stifin-branch-report';

type Props = { branch: string; promoter: string; start: string; end: string };

export default async function NationalTestReport(props: Props) {
  const defaults = branchReportMonthRange(currentBranchReportMonth());
  const start = props.start || defaults.start;
  const end = props.end || defaults.end;
  const branch = normalizeBranchCode(props.branch);
  const promoter = props.promoter.trim().toUpperCase();
  const catalog = await loadPromoterSnapshot().catch(() => null);
  const entries = catalog?.promoters ?? [];
  const branches = [...new Set(entries.map(row => row.branchCode).filter(Boolean))].sort();
  const promoters = entries.filter(row => row.branchCode === branch).map(({ code, name }) => ({ code, name }));
  let error = '';
  let rows: Awaited<ReturnType<typeof getTestReportRange>> | null = null;
  if (props.branch || props.promoter) {
    if (!branches.includes(branch) || !validReportRange(start, end) || (promoter && !promoters.some(row => row.code === promoter))) {
      error = 'Periksa kode cabang, kode promotor, dan rentang tanggal.';
    } else {
      try {
        const report = await getTestReportRange(start, end, branch);
        rows = promoter ? report.filter(row => row.certificateId.startsWith(`${promoter}-`)) : report;
      } catch {
        error = 'Laporan cabang belum dapat dimuat dari STIFIn.';
      }
    }
  }

  return <section className="network-card" id="hasil-tes-nasional">
    <h2>Hasil tes jaringan nasional</h2>
    <p>Pilih cabang, lalu pilih promotor jika ingin membatasi hasil.</p>
    {branches.length ? <NationalReportFilters key={JSON.stringify(props)} branches={branches}
      branch={branches.includes(branch) ? branch : ''} promoters={promoters}
      promoter={promoters.some(row => row.code === promoter) ? promoter : ''} start={start} end={end} />
      : <p role="alert">Daftar cabang belum tersedia di katalog promotor.</p>}
    {error && <p role="alert">{error}</p>}
    {rows && (rows.length ? <div className="network-table-wrap"><table>
      <thead><tr><th>Peserta</th><th>Nomor telepon</th><th>Email</th><th>Tanggal lahir</th><th>Tanggal tes</th><th>Hasil tes</th><th>Sertifikat</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.certificateId}>
        <td>{row.name}</td><td>{row.phone || '—'}</td><td>{row.email || '—'}</td>
        <td>{row.birthDate || '—'}</td><td>{row.testedOn || '—'}</td><td>{row.result || '—'}</td>
        <td><a href={`/certificate/${row.certificateId}`} target="_blank" rel="noreferrer">{row.certificateId}</a></td>
      </tr>)}</tbody>
    </table></div> : <p>Belum ada hasil tes untuk pilihan ini.</p>)}
  </section>;
}
