import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAccountPrincipal } from '@/lib/identity/server';
import { safeReturnPath } from '@/lib/product-links';
import PartnerHub from './hub';
import '../../belajar/learning.css';
export const dynamic='force-dynamic';
export const metadata={title:'Pusat Mitra & Akuisisi Klien | KonsepSTIFIn'};
export default async function Page({searchParams}:{searchParams:Promise<{tab?:string}>}){const tab=(await searchParams).tab;const destination=safeReturnPath('/akun/mitra'+(tab?'?tab='+tab:''));const p=await getAccountPrincipal();if(!p?.active||!p.sessionValid)redirect('/akun/login?next='+encodeURIComponent(destination==='/akun'?'/akun/mitra':destination));if(!p.roles.some(r=>['promoter','affiliate'].includes(r)))return <main className="learning-app"><h1>Akses mitra diperlukan</h1><Link href="/akun">Kembali ke akun</Link></main>;return <PartnerHub key={tab} roles={p.roles} initialTab={tab}/>;}
