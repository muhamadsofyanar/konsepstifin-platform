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
  let error = '';
  let rows: Awaited<ReturnType<typeof getTestReportRange>> | null = null;
  if (props.branch || props.promoter) {
    if (!branch || !validReportRange(start, end) || (promoter && !/^[A-Z]{3}-[A-Z]{3}-\d{2}$/.test(promoter))) {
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
    <p>Pilih kode cabang untuk melihat hasilnya. Isi kode promotor untuk memfilter hasil dalam cabang tersebut.</p>
    <form action="/admin/promotor#hasil-tes-nasional">
      <label>Kode cabang <input name="laporanCabang" defaultValue={props.branch} placeholder="JML-CAB-62" maxLength={40} required /></label>{' '}
      <label>Kode promotor (opsional) <input name="laporanPromotor" defaultValue={promoter} maxLength={10} /></label>{' '}
      <label>Tanggal mulai <input type="date" name="mulai" defaultValue={start} required /></label>{' '}
      <label>Tanggal akhir <input type="date" name="akhir" defaultValue={end} required /></label>{' '}
      <button type="submit">Tampilkan</button>
    </form>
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
