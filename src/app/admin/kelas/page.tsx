import { redirect } from 'next/navigation';
import { getAdminPrincipal } from '@/lib/admin-auth';
import LearningAdmin from './learning-admin';
import '../../belajar/learning.css';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelas dan Komisi | Admin KonsepSTIFIn' };
export default async function Page({ searchParams }: {
    searchParams: Promise<Record<string, string | undefined>>;
}) { const admin=await getAdminPrincipal();if (!admin)
    redirect('/admin/login'); const section=(await searchParams).section; return <LearningAdmin canImport={admin.roles.includes('super_admin')} owner={admin.userId} key={section??'overview'} initialSection={section}/>; }
