import {redirect} from 'next/navigation';
import Link from 'next/link';
import {getDatabaseClient} from '@/lib/article-store';
import {getAccountPrincipal} from '@/lib/identity/server';
import {methods} from '@/lib/identity/alternative';
import Profile from './profile';
export default async function Page(){
 const p=await getAccountPrincipal();
 if(!p?.sessionValid||!p.active)redirect('/akun/login?next=%2Fakun%2Fprofil');
 const row=await Promise.resolve().then(async()=>{const [r]=await getDatabaseClient()`SELECT c.display_name,c.whatsapp_phone,c.avatar,c.bio,c.referral_target,a.phone
 FROM platform_users u LEFT JOIN platform_contact_profiles c ON c.user_id=u.id LEFT JOIN platform_learning_alerts a ON a.user_id=u.id WHERE u.id=${p.userId}`;return r}).catch(()=>null);
 return <main className="ks-connect ks-profile"><Link href="/akun">← Akun saya</Link><h1>Profil dan preferensi</h1>
 {row?<Profile key={String(row.avatar?.length)+String(row.phone)} initial={row} email={p.email??''} enabled={methods().wa&&process.env.LEARNING_WA_ALERTS==='true'} partner={p.roles.some(r=>['affiliate','promoter'].includes(r))}/>:<p>Profil belum tersedia. Periksa konfigurasi akun.</p>}
 <Link href="/akun/metode-masuk">Kelola metode masuk</Link></main>;
}
