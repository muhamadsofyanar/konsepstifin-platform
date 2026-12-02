import type { getTestReportRange } from '@/lib/stifin-branch-report';

export default function NationalResultsTable({ rows, offset = 0 }: { rows: Awaited<ReturnType<typeof getTestReportRange>>; offset?: number }) {
  return rows.length ? <div className="network-table-wrap" role="region" aria-label="Tabel hasil tes, dapat digeser" tabIndex={0}><table>
      <thead><tr><th scope="col">No.</th><th>Peserta</th><th>Nomor telepon</th><th>Email</th><th>Tanggal lahir</th><th>Tanggal tes</th><th>Hasil tes</th><th>Sertifikat</th></tr></thead>
      <tbody>{rows.map((row, index) => <tr key={row.certificateId}>
        <td>{offset + index + 1}</td><td>{row.name}</td><td>{row.phone || '—'}</td><td>{row.email || '—'}</td>
        <td>{row.birthDate || '—'}</td><td>{row.testedOn || '—'}</td><td>{row.result || '—'}</td>
        <td><a href={`/certificate/${row.certificateId}`} target="_blank" rel="noreferrer">{row.certificateId}</a></td>
      </tr>)}</tbody>
    </table></div> : <p>Belum ada hasil tes untuk pilihan ini.</p>;
}
