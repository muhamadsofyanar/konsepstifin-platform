import { redirect } from 'next/navigation';
import { getAccountPrincipal } from '@/lib/identity/server';
import { loginHome } from '@/lib/role-navigation';

export default async function LoginDestination() {
  const user = await getAccountPrincipal();
  if (!user?.active || !user.sessionValid) redirect('/login');
  redirect(loginHome(user.roles));
}
