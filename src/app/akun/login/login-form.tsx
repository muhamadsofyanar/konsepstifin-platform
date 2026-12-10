'use client';
import { safeReturnPath } from '@/lib/product-links';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
export default function LoginForm({next}:{next?:string}) {
  const router = useRouter();
  const [showPassword,setShowPassword]=useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/account/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify({ email: form.get('email'), password: form.get('password') }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Masuk belum berhasil.');
      router.replace(safeReturnPath(next)); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Layanan akun belum tersedia.'); }
    finally { setBusy(false); }
  }
  return <form className="portal-form" onSubmit={submit} aria-busy={busy}>
    <label>Email<input type="email" name="email" placeholder="nama@email.com" autoComplete="username" required maxLength={254}/></label>
    <label>Kata sandi<input type={showPassword?"text":"password"} name="password" placeholder="Kata sandi Anda" autoComplete="current-password" required maxLength={1024}/></label>
    <button type="button" className="portal-secondary" aria-pressed={showPassword} onClick={()=>setShowPassword(v=>!v)}>{showPassword?"Sembunyikan kata sandi":"Tampilkan kata sandi"}</button>
    {message && <p role="alert" className="portal-error">{message}</p>}
    <button disabled={busy} type="submit">{busy ? 'Memeriksa…' : 'Masuk'}</button>
  </form>;
}
