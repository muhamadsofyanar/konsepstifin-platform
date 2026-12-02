import Link from 'next/link';
import {
  branchReportMonthRange, currentBranchReportMonth, loadTestReportRange, validReportRange,
} from '@/lib/stifin-branch-report';
import NationalResultsTable from './national-results-table';

export type ProfileSearch = { mulai?: string | string[]; akhir?: string | string[]; halaman?: string };

export default async function ProfileTestReport({ path, branch, promoter, params }: {
  path: string; branch: string; promoter?: string; params: ProfileSearch;
}) {
  const defaults = branchReportMonthRange(currentBranchReportMonth());
  const start = typeof params.mulai === 'string' ? params.mulai : defaults.start;
  const end = typeof params.akhir === 'string' ? params.akhir : defaults.end;
  let rows: Awaited<ReturnType<typeof loadTestReportRange>>['rows'] | null = null;
  let error = '';
  let skippedRows = 0;

  if (params.mulai !== undefined || params.akhir !== undefined) {
    if (typeof params.mulai !== 'string' || typeof params.akhir !== 'string' || !validReportRange(start, end)) {
      error = 'Pilih tanggal mulai dan akhir yang valid.';
    } else {
      try {
        const report = await loadTestReportRange(start, end, branch);
        skippedRows = report.skippedRows;
        rows = report.rows.filter(row => !promoter || row.certificateId.startsWith(`${promoter}-`))
          .sort((a, b) => b.testedOn.localeCompare(a.testedOn) || a.certificateId.localeCompare(b.certificateId));
      } catch {
        error = 'Laporan STIFIn untuk cabang dan periode ini gagal dimuat.';
      }
    }
  }

  const pageSize = 25;
  const totalPages = Math.max(1, Math.ceil((rows?.length ?? 0) / pageSize));
  const requested = Number(params.halaman);
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, totalPages) : 1;
  const pageHref = (number: number) => `${path}?${new URLSearchParams({
    mulai: start, akhir: end, halaman: String(number),
  })}#hasil-tes`;

  return <section className="network-card" id="hasil-tes">
    <h2>Hasil tes STIFIn</h2>
    <form className="admin-report-filters" action={`${path}#hasil-tes`}>
      <label>Tanggal mulai <input type="date" name="mulai" defaultValue={start} required /></label>{' '}
      <label>Tanggal akhir <input type="date" name="akhir" defaultValue={end} required /></label>{' '}
      <button type="submit">Tampilkan</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {skippedRows > 0 && <p role="status">{skippedRows.toLocaleString('id-ID')} baris laporan cabang dilewati karena datanya tidak valid.</p>}
    {rows && <>
      <p>{rows.length.toLocaleString('id-ID')} hasil tes pada periode ini</p>
      <NationalResultsTable offset={(page - 1) * pageSize} rows={rows.slice((page - 1) * pageSize, page * pageSize)} />
      {totalPages > 1 && <nav className="network-header" aria-label="Halaman hasil tes">
        {page > 1 && <Link prefetch={false} href={pageHref(page - 1)}>← Sebelumnya</Link>}
        <span>Halaman {page} dari {totalPages}</span>
        {page < totalPages && <Link prefetch={false} href={pageHref(page + 1)}>Berikutnya →</Link>}
      </nav>}
    </>}
  </section>;
}
