import Link from 'next/link';
import { safeReturnPath } from '@/lib/product-links';
import AlternativeLogin from '../alternative-login';
import {methods} from '@/lib/identity/alternative';
import LoginForm from './login-form';
export default async function AccountLoginPage({searchParams}:{searchParams:Promise<{next?:string}>}) {
  const next=safeReturnPath((await searchParams).next);
  return <main className="portal-auth portal-auth-refresh"><Link className="portal-brand" href="/">Konsep STIFIn</Link><section className="portal-card"><div className="ks-welcome" aria-hidden="true"/><span className="portal-eyebrow">SATU AKUN KONSEPSTIFIn</span><h1>Masuk ke akun Anda</h1><p>Masuk untuk membuka kelas, memeriksa pembelian, atau mengelola aktivitas promotor.</p><AlternativeLogin options={methods()} intent="login" next={next}/><LoginForm next={next}/><p className="portal-muted"><Link href="/kontak#pemulihan-akun">Lupa kata sandi?</Link> Tim admin akan membantu setelah memverifikasi kepemilikan akun.</p><p className="portal-muted">Akun promotor baru? Minta tautan aktivasi pribadi kepada kepala cabang.</p><p className="portal-muted">Belum punya akun peserta? <Link href={'/akun/daftar?next='+encodeURIComponent(next)}>Daftar di sini</Link>.</p><Link href="/">← Kembali ke website</Link></section></main>;
}
