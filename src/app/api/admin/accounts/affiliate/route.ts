import { readAdminJson } from '@/lib/admin-json';
import { requireAdminRequest } from '@/lib/admin-request';
import { getOperationsService } from '@/lib/operations-store';

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const actor = await requireAdminRequest(request);
  if (!actor?.roles.includes('super_admin')) return reply({ message: 'Hanya pemilik platform yang dapat mengaktifkan affiliate.' }, 403);

  try {
    const body = await readAdminJson(request, 1024);
    const { memberId } = body;
    if (Object.keys(body).length !== 1 || typeof memberId !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(memberId)) {
      return reply({ message: 'ID member tidak valid.' }, 400);
    }
    await getOperationsService().grantAffiliate(actor.userId, memberId);
    return reply({ message: 'Akses affiliate aktif. Member dapat mengatur tautan dari akun yang sama.' });
  } catch (error) {
    const message = error instanceof Error && error.message === 'Akun peserta aktif tidak ditemukan.'
      ? error.message : 'Akses affiliate belum dapat diaktifkan.';
    return reply({ message }, 400);
  }
}
