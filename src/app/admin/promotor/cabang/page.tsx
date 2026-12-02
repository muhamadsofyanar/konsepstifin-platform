import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { getOfficialBranches } from '@/lib/stifin-official-branches';
import '../../jaringan/network.css';

const path = '/admin/promotor/cabang';
const pageSize = 25;
export const metadata = { title: 'Daftar Cabang STIFIn | Konsep STIFIn' };
export const dynamic = 'force-dynamic';

export default async function OfficialBranchDirectory({ searchParams }: {
  searchParams: Promise<{ halaman?: string }>;
}) {
  if (!await isAdminAuthenticated()) redirect('/admin/login');
  const [params, branches] = await Promise.all([searchParams, getOfficialBranches().catch(() => null)]);
  const totalPages = Math.max(1, Math.ceil((branches?.length ?? 0) / pageSize));
  const requested = Number(params.halaman);
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, totalPages) : 1;
  const offset = (page - 1) * pageSize;

  return <main className="branch-network">
    <header className="network-header"><Link href="/admin/promotor">← Direktori Nasional</Link></header>
    <section className="network-card">
      <h1>Daftar cabang resmi STIFIn</h1>
      {branches === null ? <p role="alert">Daftar cabang belum dapat dimuat dari STIFIn.</p>
        : branches.length ? <>
          <p>{branches.length} cabang dari direktori STIFIn. Profil operasional tersedia untuk cabang yang kodenya sudah cocok.</p>
          <div className="network-table-wrap"><table>
            <thead><tr><th scope="col">No.</th><th scope="col">Nama cabang</th><th scope="col">Provinsi</th><th scope="col">Alamat</th><th scope="col">Kode operasional</th></tr></thead>
            <tbody>{branches.slice(offset, offset + pageSize).map((branch, index) => <tr key={branch.id}>
              <td>{offset + index + 1}</td><td>{branch.name}</td><td>{branch.province || '—'}</td><td>{branch.address || '—'}</td>
              <td>{branch.code ? <Link prefetch={false} href={`${path}/${branch.code}`}>{branch.code} · Buka profil</Link> : 'Belum terverifikasi'}</td>
            </tr>)}</tbody>
          </table></div>
          {totalPages > 1 && <nav className="network-header" aria-label="Halaman daftar cabang">
            {page > 1 && <Link prefetch={false} href={`${path}?halaman=${page - 1}`}>← Sebelumnya</Link>}
            <span>Halaman {page} dari {totalPages}</span>
            {page < totalPages && <Link prefetch={false} href={`${path}?halaman=${page + 1}`}>Berikutnya →</Link>}
          </nav>}
        </> : <p>Belum ada cabang di direktori STIFIn.</p>}
    </section>
  </main>;
}
