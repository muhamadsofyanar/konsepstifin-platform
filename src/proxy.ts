import {acquisition} from './lib/acquisition';
import {partnerDomain, partnerRedirect, storefrontAlias, usePartnerStorefront as partnerPage} from './lib/partner-domain';
import { NextResponse, type NextRequest } from 'next/server';
import { recordPromotionVisit } from './lib/canvas-visit';
import { resolveAccountOrigin } from '@/lib/account-origin';

export async function proxy(request: NextRequest) {
  const origin = process.env.PLATFORM_ORIGIN;
  if (origin && (request.method === 'GET' || request.method === 'HEAD')) {
    const host = (request.headers.get('host') || '').toLowerCase().split(':')[0];
    const alias = storefrontAlias(host, origin);
    if (partnerPage(request.nextUrl.pathname, request.nextUrl.searchParams) && alias) {
      const target = request.nextUrl.clone();
      target.pathname = '/etalase-mitra';
      return recordPromotionVisit(request,NextResponse.rewrite(target),alias,partnerDomain(origin)!);
    }
    const target = partnerRedirect(host, request.nextUrl.pathname, request.nextUrl.search, origin);
    if (target !== undefined) {
      if (!target) return new NextResponse(null,{status:404});
      return NextResponse.redirect(target,{status:302,headers:{'Cache-Control':'no-store'}});
    }
  }
  const outgoing=NextResponse.next();
  if(request.method==='GET'&&!request.cookies.has('ks_first')&&!/^\/(?:admin|api|_next)\//.test(request.nextUrl.pathname)){
    const fields=acquisition(Object.fromEntries(request.nextUrl.searchParams));
    if(Object.keys(fields).length)outgoing.cookies.set('ks_first',JSON.stringify(fields),{httpOnly:true,sameSite:'lax',maxAge:2592000,secure:request.nextUrl.protocol==='https:',path:'/'})
  }
  if (!/^\/(?:login|admin|akun|api\/(?:admin|account))(?:\/|$)/.test(request.nextUrl.pathname)) return outgoing;
  const headers:Record<string,string> = { 'Cache-Control': 'no-store', 'Referrer-Policy':'no-referrer' };
  if(['/akun/aktivasi','/akun/konfirmasi'].includes(request.nextUrl.pathname))headers['Content-Security-Policy']="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; font-src 'self' data:; frame-src 'none'; form-action 'self'; base-uri 'self'; frame-ancestors 'none'";
  if (request.nextUrl.pathname.startsWith('/api/') && !['GET','HEAD','OPTIONS'].includes(request.method)) {
    const origin=process.env.PLATFORM_ORIGIN;
    let valid=false;
    try { valid=Boolean(origin && new URL(origin).origin===origin && request.headers.get('origin')===origin); } catch {}
    if (request.nextUrl.pathname.startsWith('/api/account/')) {
      valid = Boolean(await resolveAccountOrigin(request));
    }
    if(!valid) return NextResponse.json({message:'Permintaan ditolak. Muat ulang halaman dari alamat resmi.'},{status:403,headers});
  }
  const response=outgoing;for(const [key,value] of Object.entries(headers))response.headers.set(key,value);return response;
}
export const config = { matcher: '/:path*' };
