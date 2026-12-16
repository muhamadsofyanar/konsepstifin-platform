'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { RegisteredMember } from '@/lib/operations-service';

const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' });

export default function MemberDirectory({ members, isOwner, offers=[] }: { offers?:{id:string;title:string}[];
  members: RegisteredMember[] | null; isOwner: boolean;
}) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState('');
  const [resetId, setResetId] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null);
  const [segment,choose]=useState('all');
  const query = search.trim().toLowerCase();
  const matches = members?.filter(member => (segment==='all'||(segment==='inactive'&&!member.active)||(segment==='basic'?!member.roles.some(r=>r==='affiliate'||r==='promoter'):member.roles.includes(segment)))&&(member.email.toLowerCase().includes(query)
    || member.alias?.toLowerCase().includes(query)
    || member.name?.toLowerCase().includes(query)
    || member.promoterCode?.toLowerCase().includes(query)));
  const resetTarget = members?.find(member => member.id === resetId);

  async function resetPassword(event: FormEvent) {
    event.preventDefault();
    if (!resetTarget || busy) return;
    if(!confirm('Reset kata sandi '+resetTarget.email+' dan akhiri semua sesinya?'))return;
    setBusy(resetId);
    setNotice(null);
    try {
      const response = await fetch('/api/admin/accounts', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: resetId, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Kata sandi belum diperbarui.');
      setPassword('');
      setResetId('');
      setNotice({ message: 'Kata sandi diperbarui. Sesi sebelumnya sudah dicabut.', error: false });
    } catch (error) {
      setNotice({ message: error instanceof Error ? error.message : 'Reset kata sandi gagal.', error: true });
    } finally {
      setBusy('');
    }
  }

  const [recipient,pick]=useState<RegisteredMember|null>(null);
  async function change(member:RegisteredMember, grant?:FormData){
   const product=offers.find(o=>o.id===grant?.get('product'));
   if(busy||!isOwner||(grant&&!product)||!confirm(grant?'Berikan akses '+product?.title+' tanpa tagihan kepada '+member.email+'?':'Aktifkan kembali '+member.email+'?'))return;
   setBusy(member.id);setNotice(null);
   try{
    const res=await fetch(grant?'/api/learning':'/api/admin/accounts',{method:grant?'POST':'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(grant?{action:'grant',productId:Number(product?.id),userId:member.id,reason:grant.get('reason')}:{id:member.id,active:true})});
    const data=await res.json();if(!res.ok)throw Error(data.message||'Perubahan gagal.');
    setNotice({message:member.email+' · '+(grant?'Akses diberikan untuk '+product?.title:'Akun diaktifkan.'),error:false});pick(null);router.refresh();
   }catch(e){setNotice({message:e instanceof Error?e.message:'Muat ulang untuk memeriksa hasil.',error:true})}finally{setBusy('')}
  }
  async function activate(member: RegisteredMember) {
    setBusy(member.id);
    setNotice(null);
    try {
      const response = await fetch('/api/admin/accounts/affiliate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId: member.id }),
      });
      const { message } = await response.json();
      setNotice({ message, error: !response.ok });
      if (response.ok) router.refresh();
    } catch {
      setNotice({ message: 'Status aktivasi belum dapat dipastikan. Muat ulang daftar member.', error: true });
    } finally {
      setBusy('');
    }
  }

  return <section className="portal-card" id="member-terdaftar">
    <h2>Member terdaftar</h2>
    {members === null ? <p role="alert">Daftar member belum dapat dimuat.</p> : <>
      <p>{members.length} akun peserta, affiliate, dan promotor.</p>
      <label>Kelompok akun<select value={segment} onChange={e=>choose(e.target.value)}><option value="all">Semua peran</option><option value="inactive">Belum aktif</option><option value="basic">Tanpa peran promotor atau affiliate</option><option value="promoter">Promotor</option><option value="affiliate">Affiliate</option></select></label>
      <small>{matches?.length} akun sesuai filter</small>
      <label>Cari email, nama promotor, kode, atau alias <input type="search" value={search} onChange={event => setSearch(event.target.value)} /></label>
      {notice && <p role={notice.error ? 'alert' : 'status'}>{notice.message}</p>}
      {isOwner&&recipient&&<form className="portal-form" onSubmit={e=>{e.preventDefault();void change(recipient,new FormData(e.currentTarget))}}>
       <h3>Akses tanpa tagihan · {recipient.email}</h3>
       <label>Produk terbit<select required name="product" defaultValue=""><option value="">Pilih kelas atau ebook</option>{offers.map(o=><option key={o.id} value={o.id}>{o.title}</option>)}</select></label>
       <label>Alasan untuk catatan admin<input required maxLength={500} name="reason"/></label>
       <button disabled={!!busy}>Berikan akses</button><button type="button" disabled={!!busy} onClick={()=>pick(null)}>Batal</button></form>}
      {resetTarget && <form className="portal-form" onSubmit={event => void resetPassword(event)}>
        <h3>Reset kata sandi {resetTarget.email}</h3>
        <p>Pastikan identitas pemilik akun. Semua sesi sebelumnya akan berakhir.</p>
        <label>Kata sandi baru · minimal 12 karakter<input type="password" autoComplete="new-password" minLength={12} maxLength={1024}
          required value={password} onChange={event => setPassword(event.target.value)} /></label>
        <div className="portal-actions">
          <button type="submit" disabled={Boolean(busy)}>Simpan kata sandi</button>
          <button type="button" disabled={Boolean(busy)} onClick={() => { setResetId(''); setPassword(''); }}>Batal</button>
        </div>
      </form>}
      {matches?.length ? <ul className="portal-accounts">
        {matches.map(member => {
          const affiliate = member.roles.includes('affiliate');
          const promoter = member.roles.includes('promoter');
          const staff = member.roles.some(role => role === 'super_admin' || role === 'admin');
          return <li key={member.id}>
            <div><b>{member.name || member.email}</b>
              {member.name && <span>{member.email}</span>}
              {member.promoterCode && <span>Kode promotor {member.promoterCode}</span>}
              <span>{[promoter && 'Promotor', affiliate && 'Affiliate', member.roles.includes('member') && 'Peserta'].filter(Boolean).join(' / ')} · {member.active ? 'Aktif' : 'Nonaktif'} · Daftar {date.format(new Date(member.createdAt))}</span>
              {affiliate && <span>Alias {member.alias ?? 'belum diatur'}</span>}
            </div>
            <div className="portal-actions">
              {isOwner&&!staff&&member.active&&offers.length>0&&<button disabled={!!busy} onClick={()=>{pick(member);setPassword('');setResetId('');setNotice(null);document.getElementById('member-terdaftar')?.scrollIntoView()}}>Beri akses produk</button>}
              {isOwner&&!member.active&&member.roles.includes('member')&&member.roles.every(r=>['member','affiliate'].includes(r))&&<button disabled={!!busy} onClick={()=>change(member)}>Aktifkan kembali</button>}
              {!member.active&&promoter&&<a href="/admin/jaringan">Periksa aktivasi promotor</a>}
              {!staff && <button type="button" disabled={Boolean(busy)} onClick={() => {
                pick(null);document.getElementById('member-terdaftar')?.scrollIntoView();setResetId(member.id); setPassword(''); setNotice(null);
              }}>Reset kata sandi</button>}
              {isOwner && member.active && member.roles.includes('member') && !affiliate &&
                <button type="button" disabled={Boolean(busy)} onClick={() => void activate(member)}>Aktifkan affiliate</button>}
            </div>
          </li>;
        })}
      </ul> : <p>{query ? 'Tidak ada member yang cocok.' : 'Belum ada member terdaftar.'}</p>}
    </>}
  </section>;
}
