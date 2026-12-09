import { requireAdminRequest } from '@/lib/admin-request';
import { readAdminJson } from '@/lib/admin-json';
import { saveArticleAi, getArticleAiConfig } from '@/lib/integration-settings';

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

export async function POST(request: Request) {
  const actor = await requireAdminRequest(request);
  if (!actor?.roles.includes('super_admin')) return Response.json({ message: 'Akses ditolak.' }, { status: 403 });
  try {
    const input = await readAdminJson(request);
    const key = String(input.apiKey || '').trim() || (await getArticleAiConfig()).premiumportal.apiKey;
    if (!/^ppe-sk-[^\s]+$/.test(key) || key.length > 1024) return Response.json({ message: 'Masukkan API key Premium Portal yang valid.' }, { status: 400 });
    const response = await fetch('https://coding-portal.premiumportal.id/api/v1/models', { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(30_000) });
    if (!response.ok) return Response.json({ message: `Koneksi gagal (HTTP ${response.status}).` }, { status: 400 });
    const data = await response.json() as { data?: Array<{ id?: string }> };
    const models = Array.isArray(data.data) ? [...new Set(data.data.map(item => item?.id).filter((id): id is string => typeof id === 'string' && Boolean(id.trim())))] : [];
    if (!models.length) return Response.json({ message: 'API tidak mengembalikan daftar model.' }, { status: 502 });
    return Response.json({ models }, { headers: { 'Cache-Control': 'no-store' } });
  } catch { return Response.json({ message: 'Koneksi Premium Portal gagal.' }, { status: 502 }); }
}
