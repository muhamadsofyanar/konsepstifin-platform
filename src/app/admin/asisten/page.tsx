import {redirect} from 'next/navigation';
import {getAdminPrincipal} from '@/lib/admin-auth';
import Assistant from './assistant';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{mode?:string}>}){if(!await getAdminPrincipal())redirect('/admin/login');return <main className="portal-page"><h1>Asisten AI bisnis</h1><Assistant initialMode={(await searchParams).mode === 'sales' ? 'sales' : 'marketing'}/></main>}
