import { isAdminAuthenticated } from '@/lib/admin-auth';
import { normalizeBranchCode } from '@/lib/promoter-domain';
import { loadPromoterSnapshot } from '@/lib/promoter-source';

export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'no-store' };
  if (!await isAdminAuthenticated()) return Response.json({ message: 'Sesi tidak valid.' }, { status: 401, headers });
  const branch = normalizeBranchCode(new URL(request.url).searchParams.get('branch'));
  if (!branch) return Response.json({ message: 'Kode cabang tidak valid.' }, { status: 400, headers });

  try {
    const snapshot = await loadPromoterSnapshot();
    if (snapshot.status.source === 'none') throw new Error('Sumber tidak tersedia');
    const promoters = snapshot.promoters.filter(row => row.branchCode === branch)
      .map(({ code, name }) => ({ code, name }));
    return Response.json({ promoters }, { headers });
  } catch {
    return Response.json({ message: 'Daftar promotor cabang belum dapat dimuat.' }, { status: 503, headers });
  }
}
