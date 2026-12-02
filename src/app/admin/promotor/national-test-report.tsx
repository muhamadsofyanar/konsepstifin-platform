import Link from 'next/link';
import NationalResultsTable from './national-results-table';
import { loadPromoterSnapshot } from '@/lib/promoter-source';
import NationalReportFilters from './national-report-filters';
import { normalizeBranchCode } from '@/lib/promoter-domain';
import {
  branchReportMonthRange, currentBranchReportMonth, loadTestReportRange, validReportRange,
} from '@/lib/stifin-branch-report';

type Props = { branch: string; promoter: string; start: string; end: string; page?: string };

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
  let skippedRows = 0;
  let rows: Awaited<ReturnType<typeof loadTestReportRange>>['rows'] | null = null;
  if (props.branch || props.promoter) {
    if (!branches.includes(branch) || !validReportRange(start, end) || (promoter && !promoters.some(row => row.code === promoter))) {
      error = 'Periksa kode cabang, kode promotor, dan rentang tanggal.';
    } else {
      try {
        const report = await loadTestReportRange(start, end, branch);
        skippedRows = report.skippedRows;
        rows = promoter ? report.rows.filter(row => row.certificateId.startsWith(`${promoter}-`)) : report.rows;
      } catch {
        error = 'Laporan cabang belum dapat dimuat dari STIFIn.';
      }
    }
  }

  const pageSize = 25;
  const totalPages = Math.max(1, Math.ceil((rows?.length ?? 0) / pageSize));
  const requestedPage = Number(props.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, totalPages) : 1;
  const offset = (page - 1) * pageSize;
  const pageHref = (number: number) => `/admin/promotor?${new URLSearchParams({
    laporanCabang: branch, laporanPromotor: promoter, mulai: start, akhir: end, halamanLaporan: String(number),
  })}#hasil-tes-nasional`;

  return <section className="network-card" id="hasil-tes-nasional">
    <h2>Hasil tes jaringan nasional</h2>
    <p>Pilih cabang, lalu pilih promotor jika ingin membatasi hasil.</p>
    {branches.length ? <NationalReportFilters key={JSON.stringify(props)} branches={branches}
      branch={branches.includes(branch) ? branch : ''} promoters={promoters}
      promoter={promoters.some(row => row.code === promoter) ? promoter : ''} start={start} end={end} />
      : <p role="alert">Daftar cabang belum tersedia di katalog promotor.</p>}
    {error && <p role="alert">{error}</p>}
    {skippedRows > 0 && <p role="status">{skippedRows.toLocaleString('id-ID')} baris laporan cabang dilewati karena datanya tidak valid.</p>}
    {rows && <>
      <p>{rows.length.toLocaleString('id-ID')} hasil tes pada periode ini</p>
      <NationalResultsTable rows={rows.slice(offset, offset + pageSize)} offset={offset} />
      {totalPages > 1 && <nav className="network-header" aria-label="Halaman hasil tes jaringan nasional">
        {page > 1 && <Link prefetch={false} href={pageHref(page - 1)}>← Sebelumnya</Link>}
        <span>Halaman {page} dari {totalPages}</span>
        {page < totalPages && <Link prefetch={false} href={pageHref(page + 1)}>Berikutnya →</Link>}
      </nav>}
    </>}
  </section>;
}
