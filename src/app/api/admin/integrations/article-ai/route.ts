import { requireAdminRequest } from '@/lib/admin-request';
import { readAdminJson } from '@/lib/admin-json';
import { saveArticleAi } from '@/lib/integration-settings';

export async function PUT(request: Request) {
  const actor = await requireAdminRequest(request);
  if (!actor?.roles.includes('super_admin')) return Response.json({ message: 'Hanya pemilik platform yang dapat menyimpan pengaturan AI.' }, { status: 403 });
  try {
    const settings = await saveArticleAi(actor.userId, await readAdminJson(request));
    return Response.json({ settings });
  } catch (error) {
    return Response.json({ message: error instanceof Error && /^(Masukkan|Pilih penyedia|Nama model|API key)/.test(error.message) ? error.message : 'Pengaturan AI gagal disimpan. Periksa koneksi database.' }, { status: 400 });
  }
}
