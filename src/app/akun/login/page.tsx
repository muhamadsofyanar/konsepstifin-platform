import { redirect } from 'next/navigation';
import { safeReturnPath } from '@/lib/product-links';

export default async function AccountLoginPage({searchParams}: {
  searchParams: Promise<{next?:string; reset?:string}>
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  const target = safeReturnPath(params.next);
  if (target !== '/akun') query.set('next', target);
  if (params.reset === '1') query.set('reset','1');
  redirect(query.size ? '/login?' + query.toString() : '/login');
}
