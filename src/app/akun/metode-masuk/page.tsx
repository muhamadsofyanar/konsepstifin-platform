import {MemberTabs} from "../components/member-tabs";
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAccountPrincipal} from '@/lib/identity/server';
import {methods} from '@/lib/identity/alternative';
import {getDatabaseClient} from '@/lib/article-store';
import AlternativeLogin,{Disconnect} from '../alternative-login';
export default async function Page(){
 const user=await getAccountPrincipal();
 if(!user?.active||!user.sessionValid)redirect('/akun/login?next=%2Fakun%2Fmetode-masuk');
 const config=methods();
 const allowed=!user.roles.some(r=>['admin','super_admin'].includes(r));
 const rows=allowed?await getDatabaseClient()`SELECT provider FROM platform_login_providers WHERE user_id=${user.userId}`.catch(()=>null):[];
 const available={google:config.google&&!rows?.some(r=>r.provider==='google'),wa:config.wa&&!rows?.some(r=>r.provider==='wa')};
 return <main className="ks-connect"><MemberTabs roles={user.roles} active="/akun/metode-masuk"/><Link href="/akun">← Akun saya</Link><h1>Metode masuk</h1>
 {!allowed?<p>Akun admin tetap menggunakan email dan kata sandi.</p>:!rows?<p>Pengaturan belum tersedia.</p>:<>
 <p>Hubungkan hanya nomor dan akun Google milik Anda. Email Google harus sama dengan email akun ini.</p>
 {rows.map(r=><Disconnect key={r.provider} provider={r.provider}/>)}
 {!config.wa&&!config.google&&<p>Metode tambahan belum diaktifkan.</p>}
 <AlternativeLogin intent="link" next="/akun" options={available}/></>}
 </main>;
}
