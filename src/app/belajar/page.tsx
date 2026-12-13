import { redirect } from 'next/navigation';
import { oldProductPath } from '@/lib/product-links';
import { getAccountPrincipal } from '@/lib/identity/server';
import LearningPortal from './portal';
import './learning.css';
export const dynamic = 'force-dynamic';
export const metadata = { robots:{index:false,follow:true},alternates:{canonical:'/belajar'}, title: 'Kelas dan Produk Digital | KonsepSTIFIn', description: 'Temukan kelas dan materi KonsepSTIFIn. Belajar melalui satu akun dan lanjutkan progres Anda.' };
export default async function Page({ searchParams }: {
    searchParams: Promise<Record<string, string | undefined>>;
}) { let signedIn = false; let roles: readonly string[] = []; try {
    const p = await getAccountPrincipal();
    signedIn = !!p?.active && !!p?.sessionValid;
    roles = p?.roles ?? [];
}
catch { } const params = await searchParams; if(params.product && /^[a-zA-Z0-9-]{1,100}$/.test(params.product)) redirect(oldProductPath(params.product,params.kind)); const tab = params.tab;if(!signedIn&&['classes','support','orders','certificates'].includes(tab??''))redirect('/akun/login?next='+encodeURIComponent('/belajar?tab='+tab)); return <LearningPortal key={(tab ?? 'classes')+'-'+(params.jenis??'all')} signedIn={signedIn} roles={roles} initialTab={tab} initialProduct={params.product} initialKind={params.jenis}/>; }
