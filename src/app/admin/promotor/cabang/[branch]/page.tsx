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

  const officialBranch = branch === NETWORK_BRANCH.code ? NETWORK_BRANCH : null;
  const branchName = officialBranch ? 'Cabang Khusus Kab Pekalongan' : null;
  const serviceAreas = new Map<string, string>();
  for (const member of members) {
    const area = [member.area, member.province].filter(Boolean).join(' · ');
    if (area) serviceAreas.set(area.toLocaleLowerCase('id-ID'), area);
  }
  const areas = [...serviceAreas.values()].sort((a, b) => a.localeCompare(b, 'id'));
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
      <p><strong>Wilayah resmi cabang:</strong> {officialBranch?.regencyName ?? 'Belum terverifikasi'}</p>
      {!catalogUnavailable && <p><strong>Area layanan promotor:</strong> {areas.length ? areas.join(', ') : 'Belum tercatat'}</p>}
      {!catalogUnavailable && <p>{members.length} promotor · {members.filter(row => row.active).length} aktif</p>}
      {catalogUnavailable && <p role="alert">Katalog promotor sementara tidak tersedia.</p>}
    </section>
    {!catalogUnavailable && <section className="network-card" id="promotor-cabang">
      <h2>Promotor cabang</h2>
      <div className="network-table-wrap"><table>
        <thead><tr><th scope="col">No.</th><th>Promotor</th><th>Kode</th><th>Area layanan</th><th>Provinsi</th><th>Status</th></tr></thead>
        <tbody>{members.slice((memberPage - 1) * 30, memberPage * 30).map((member, index) => <tr key={member.code}>
          <td>{(memberPage - 1) * 30 + index + 1}</td>
          <td><Link prefetch={false} href={`/admin/promotor/profil/${encodeURIComponent(member.code)}`}>{member.name}</Link></td>
          <td>{member.code}</td><td>{member.area || '—'}</td><td>{member.province || '—'}</td><td>{member.active ? 'Aktif' : 'Nonaktif'}</td>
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
