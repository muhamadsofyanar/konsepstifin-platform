'use server';

import { createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { getAccountPrincipal } from '@/lib/identity/server';
import { allowedWorkspace } from '@/lib/role-navigation';

export async function rememberWorkspace(href: string) {
  const user = await getAccountPrincipal();
  if (!user?.active || !user.sessionValid) return '/login';
  const allowed = allowedWorkspace(user.roles, href);
  if (!allowed) return '/akun/tujuan';
  const jar = await cookies();
  const key = createHash('sha256').update(user.userId).digest('hex').slice(0, 24);
  jar.set('ks_space_' + key, encodeURIComponent(allowed), {
    httpOnly: true, secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', path: '/akun/tujuan', maxAge: 60 * 60 * 24 * 30,
  });
  return allowed;
}
