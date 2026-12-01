import { resolveAccountOrigin } from '@/lib/account-origin';
import { cookies } from 'next/headers';
import { getIdentityStore } from '@/lib/identity/server';
import { handleLogout, ACCOUNT_COOKIE } from '@/lib/identity/http';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  const origin = await resolveAccountOrigin(request);
  if (!origin) return Response.json({ message: 'Permintaan ditolak.' }, { status: 403, headers: { 'Cache-Control': 'no-store' } });
  try { return await handleLogout(request, getIdentityStore(), origin, process.env.NODE_ENV === 'production', (await cookies()).get(ACCOUNT_COOKIE)?.value ?? ''); }
  catch { return Response.json({ message: 'Layanan akun belum tersedia.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
}
