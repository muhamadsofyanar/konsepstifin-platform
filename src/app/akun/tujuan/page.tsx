import { redirect } from 'next/navigation';
import { getAccountPrincipal } from '@/lib/identity/server';
<<<<<<< HEAD
import { cookies } from 'next/headers';
import { createHash } from 'node:crypto';
import { preferredHome, roleDestinations } from '@/lib/role-navigation';
=======
import { loginHome } from '@/lib/role-navigation';
>>>>>>> 908009f3a2a6f7b89de5ee8bf8da2a8b09587145

export default async function LoginDestination() {
  const user = await getAccountPrincipal();
  if (!user?.active || !user.sessionValid) redirect('/login');
<<<<<<< HEAD
  const key = createHash('sha256').update(user.userId).digest('hex').slice(0, 24);
  const value = (await cookies()).get('ks_space_' + key)?.value;
  const saved = roleDestinations(user.roles).find(item => encodeURIComponent(item.href) === value);
  redirect(preferredHome(user.roles, saved?.href));
=======
  redirect(loginHome(user.roles));
>>>>>>> 908009f3a2a6f7b89de5ee8bf8da2a8b09587145
}
