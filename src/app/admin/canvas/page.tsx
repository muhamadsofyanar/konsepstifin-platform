import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import Editor from './editor';
export default async function Page() {
  if (!await isAdminAuthenticated()) redirect('/admin/login');
  return <main className="portal-page"><h1>Canvas promosi</h1><Editor/></main>;
}
