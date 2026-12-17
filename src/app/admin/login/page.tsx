import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';

export default async function AdminLoginPage() {
  redirect(await isAdminAuthenticated() ? '/admin' : '/login');
}
