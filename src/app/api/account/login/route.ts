import { resolveAccountOrigin } from '@/lib/account-origin';
import { getIdentityStore } from '@/lib/identity/server';
import { handleLogin } from '@/lib/identity/http';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  const origin = await resolveAccountOrigin(request);
  if (!origin) return Response.json({ message: 'Permintaan ditolak.' }, { status: 403, headers: { 'Cache-Control': 'no-store' } });
  try { return await handleLogin(request, getIdentityStore(), origin, process.env.NODE_ENV === 'production'); }
  catch { return Response.json({ message: 'Layanan akun belum tersedia.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
}
