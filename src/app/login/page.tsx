import '../akun/portal.css';
import Link from 'next/link';
import { safeReturnPath } from '@/lib/product-links';
import AlternativeLogin from '../akun/alternative-login';
import { methods } from '@/lib/identity/alternative';
import LoginForm from '../akun/login/login-form';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Masuk | Konsep STIFIn',
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
};

export default async function LoginPage({searchParams}: {
  searchParams: Promise<{next?: string; reset?: string}>
}) {
  const params = await searchParams;
  const target = safeReturnPath(params.next);
  const next = target === '/akun' ? '/akun/tujuan' : target;
  return <div className="promoter-portal">
    <main className="portal-auth portal-auth-refresh">
      <Link className="portal-brand" href="/">Konsep STIFIn</Link>
      <section className="portal-card">
        <h1>Masuk ke akun Anda</h1>
        {params.reset === '1' && <p role="status">Kata sandi sudah diganti. Silakan masuk kembali.</p>}
        <AlternativeLogin options={methods()} intent="login" next={next}/>
        <LoginForm next={next}/>
        <p className="portal-muted"><Link href="/akun/pulihkan">Lupa kata sandi?</Link></p>
        <p className="portal-muted">Belum punya akun peserta? <Link href={'/akun/daftar?next='+encodeURIComponent(target)}>Daftar di sini</Link>.</p>
        <details><summary>Aktivasi akun promotor</summary><p>Minta tautan aktivasi pribadi kepada kepala cabang Anda.</p></details>
      </section>
    </main>
  </div>;
}
