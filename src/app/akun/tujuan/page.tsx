import { redirect } from 'next/navigation';
import { getAccountPrincipal } from '@/lib/identity/server';
import { cookies } from 'next/headers';
import { createHash } from 'node:crypto';
import { preferredHome, roleDestinations } from '@/lib/role-navigation';

export default async function LoginDestination() {
  const user = await getAccountPrincipal();
  if (!user?.active || !user.sessionValid) redirect('/login');
  const key = createHash('sha256').update(user.userId).digest('hex').slice(0, 24);
  const value = (await cookies()).get('ks_space_' + key)?.value;
  const saved = roleDestinations(user.roles).find(item => encodeURIComponent(item.href) === value);
  redirect(preferredHome(user.roles, saved?.href));
}
