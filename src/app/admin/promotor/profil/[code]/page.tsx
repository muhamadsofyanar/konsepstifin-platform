import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { loadPromoterSnapshot } from '@/lib/promoter-source';
import ProfileTestReport, { type ProfileSearch } from '../../profile-test-report';
import '../../../jaringan/network.css';

export const metadata = { title: 'Profil Promotor | Konsep STIFIn' };
export const dynamic = 'force-dynamic';

export default async function PromoterProfile({ params, searchParams }: {
  params: Promise<{ code: string }>; searchParams: Promise<ProfileSearch>;
}) {
  if (!await isAdminAuthenticated()) redirect('/admin/login');
  const code = (await params).code.trim().toUpperCase();
  if (!code || code.length > 80) notFound();
  const reportParams = await searchParams;
  const snapshot = await loadPromoterSnapshot().catch(() => null);
  if (!snapshot || snapshot.status.source === 'none') return <main className="branch-network">
    <Link href="/admin/promotor">← Direktori Nasional</Link>
    <p role="alert">Katalog promotor sementara tidak tersedia.</p>
  </main>;

  const promoter = snapshot.promoters.find(row => row.code === code);
  if (!promoter) notFound();
  const path = `/admin/promotor/profil/${encodeURIComponent(code)}`;
  return <main className="branch-network">
    <header className="network-header">
      <Link href="/admin/promotor">← Direktori Nasional</Link>
      {promoter.branchCode && <Link href={`/admin/promotor/cabang/${encodeURIComponent(promoter.branchCode)}`}>Profil cabang {promoter.branchCode} →</Link>}
    </header>
    <section className="network-card">
      <h1>{promoter.name}</h1>
      <p>Kode promotor {promoter.code} · {promoter.active ? 'Aktif' : 'Nonaktif'}</p>
      <p>{[promoter.area, promoter.province].filter(Boolean).join(' · ') || 'Wilayah belum tercatat'}</p>
    </section>
    {promoter.branchCode ? <ProfileTestReport path={path} branch={promoter.branchCode} promoter={promoter.code} params={reportParams} />
      : <p>Cabang promotor belum tercatat di katalog STIFIn.</p>}
  </main>;
}
