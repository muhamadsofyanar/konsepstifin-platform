import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { NETWORK_BRANCH } from '@/lib/network-domain';
import { normalizeBranchCode } from '@/lib/promoter-domain';
import { loadPromoterSnapshot } from '@/lib/promoter-source';
import ProfileTestReport, { type ProfileSearch } from '../../profile-test-report';
import '../../../jaringan/network.css';

export const metadata = { title: 'Profil Cabang | Konsep STIFIn' };
export const dynamic = 'force-dynamic';

export default async function BranchProfile({ params, searchParams }: {
  params: Promise<{ branch: string }>;
  searchParams: Promise<ProfileSearch & { anggota?: string }>;
}) {
  if (!await isAdminAuthenticated()) redirect('/admin/login');
  const branch = normalizeBranchCode((await params).branch);
  if (!branch) notFound();
  const snapshot = await loadPromoterSnapshot().catch(() => null);
  const catalogUnavailable = !snapshot || snapshot.status.source === 'none';
  const members = (snapshot?.promoters ?? []).filter(row => row.branchCode === branch)
    .sort((a, b) => a.name.localeCompare(b.name, 'id') || a.code.localeCompare(b.code));
  if (!catalogUnavailable && !members.length) notFound();

  const branchName = branch === NETWORK_BRANCH.code ? 'Cabang Khusus Kab Pekalongan' : null;
  const filters = await searchParams;
  const path = `/admin/promotor/cabang/${encodeURIComponent(branch)}`;
  const memberPageCount = Math.max(1, Math.ceil(members.length / 30));
  const requested = Number(filters.anggota);
  const memberPage = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, memberPageCount) : 1;
  const memberHref = (page: number) => `${path}?anggota=${page}#promotor-cabang`;

  return <main className="branch-network">
    <header className="network-header"><Link href="/admin/promotor">← Direktori Nasional</Link></header>
    <section className="network-card"><h1>{branchName ?? `Profil cabang ${branch}`}</h1>
      {branchName && <p>Kode cabang: {branch}</p>}
      {!catalogUnavailable && <p>{members.length} promotor · {members.filter(row => row.active).length} aktif</p>}
      {catalogUnavailable && <p role="alert">Katalog promotor sementara tidak tersedia.</p>}
    </section>
    {!catalogUnavailable && <section className="network-card" id="promotor-cabang">
      <h2>Promotor cabang</h2>
      <div className="network-table-wrap"><table>
        <thead><tr><th>Promotor</th><th>Kode</th><th>Area</th><th>Status</th></tr></thead>
        <tbody>{members.slice((memberPage - 1) * 30, memberPage * 30).map(member => <tr key={member.code}>
          <td><Link prefetch={false} href={`/admin/promotor/profil/${encodeURIComponent(member.code)}`}>{member.name}</Link></td>
          <td>{member.code}</td><td>{member.area || '—'}</td><td>{member.active ? 'Aktif' : 'Nonaktif'}</td>
        </tr>)}</tbody>
      </table></div>
      {memberPageCount > 1 && <nav className="network-header" aria-label="Halaman promotor cabang">
        {memberPage > 1 && <Link prefetch={false} href={memberHref(memberPage - 1)}>← Sebelumnya</Link>}
        <span>Halaman {memberPage} dari {memberPageCount}</span>
        {memberPage < memberPageCount && <Link prefetch={false} href={memberHref(memberPage + 1)}>Berikutnya →</Link>}
      </nav>}
    </section>}
    <ProfileTestReport path={path} branch={branch} params={filters} />
  </main>;
}
