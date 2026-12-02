import type { getTestReportRange } from '@/lib/stifin-branch-report';

export default function NationalResultsTable({ rows }: { rows: Awaited<ReturnType<typeof getTestReportRange>> }) {
  return rows.length ? <div className="network-table-wrap"><table>
      <thead><tr><th>Peserta</th><th>Nomor telepon</th><th>Email</th><th>Tanggal lahir</th><th>Tanggal tes</th><th>Hasil tes</th><th>Sertifikat</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.certificateId}>
        <td>{row.name}</td><td>{row.phone || '—'}</td><td>{row.email || '—'}</td>
        <td>{row.birthDate || '—'}</td><td>{row.testedOn || '—'}</td><td>{row.result || '—'}</td>
        <td><a href={`/certificate/${row.certificateId}`} target="_blank" rel="noreferrer">{row.certificateId}</a></td>
      </tr>)}</tbody>
    </table></div> : <p>Belum ada hasil tes untuk pilihan ini.</p>;
}
