import {redirect} from 'next/navigation';
import Link from 'next/link';
import {getDatabaseClient} from '@/lib/article-store';
import {getAccountPrincipal} from '@/lib/identity/server';
import {methods} from '@/lib/identity/alternative';
import Profile from './profile';
export default async function Page(){
 const p=await getAccountPrincipal();
 if(!p?.sessionValid||!p.active)redirect('/akun/login?next=%2Fakun%2Fprofil');
 const row=await Promise.resolve().then(async()=>{const [r]=await getDatabaseClient()`SELECT to_jsonb(c)->>'district' AS district,to_jsonb(c)->>'reading_type' AS reading_type,
 (SELECT count(*)=2 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='platform_contact_profiles' AND column_name IN ('district','reading_type')) AS preferences_ready,to_jsonb(c)->>'province' AS province,to_jsonb(c)->>'city' AS city,
 (SELECT count(*)=2 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='platform_contact_profiles' AND column_name IN ('province','city')) AS region_ready,c.display_name,c.whatsapp_phone,c.avatar,c.bio,c.referral_target,a.phone
 FROM platform_users u LEFT JOIN platform_contact_profiles c ON c.user_id=u.id LEFT JOIN platform_learning_alerts a ON a.user_id=u.id WHERE u.id=${p.userId}`;if(r){const [check]=await getDatabaseClient()`SELECT to_regclass('public.member_service_alerts') IS NOT NULL AS ready`;
 if(check.ready){const [alert]=await getDatabaseClient()`SELECT phone FROM member_service_alerts WHERE user_id=${p.userId}`;return {...r,serviceReady:true,servicePhone:alert?.phone||''}}}
 return r}).catch(()=>null);
 return <main className="ks-connect ks-profile"><Link href="/akun">← Akun saya</Link><h1>Profil dan preferensi</h1>
 {row?<Profile key={String(row.avatar?.length)+String(row.phone)} initial={row} email={p.email??''} enabled={methods().wa&&process.env.LEARNING_WA_ALERTS==='true'} partner={p.roles.some(r=>['affiliate','promoter'].includes(r))}/>:<p>Profil belum tersedia. Periksa konfigurasi akun.</p>}
 <Link href="/akun/metode-masuk">Kelola metode masuk</Link></main>;
}
