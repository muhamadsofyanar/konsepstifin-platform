import {afterEach, describe, expect, it, vi} from 'vitest';
import {NextRequest} from 'next/server';
import {proxy} from '../proxy';
import {partnerRedirect,partnerShareUrl} from './partner-domain';

vi.mock('./canvas-visit',()=>({recordPromotionVisit:async (_request:unknown,response:Response)=>response}));
const origin='https://konsepstifin.com';
const base='konsepstifin.com';
afterEach(()=>vi.unstubAllEnvs());
describe('alamat pribadi mitra',()=>{
  it('memakai alamat biasa selama domain belum aktif atau alias terlalu panjang',()=>{
    vi.stubEnv('PARTNER_SUBDOMAIN_BASE','');
    expect(partnerShareUrl(origin,'rina')).toBe(origin+'/r/rina');
    vi.stubEnv('PARTNER_SUBDOMAIN_BASE',base);
    const alias='a'.repeat(64);
    expect(partnerShareUrl(origin,alias)).toBe(origin+'/r/'+alias);
  });
  it('tracks subdomain visits when only the account-domain setting is configured', async () => {
    vi.stubEnv('PARTNER_SUBDOMAIN_BASE', '');
    vi.stubEnv('PLATFORM_PARTNER_DOMAIN', base);
    vi.stubEnv('PLATFORM_ORIGIN', origin);
    expect(partnerShareUrl(origin, 'wahdini')).toBe('https://wahdini.' + base + '/');
    const response = await proxy(new NextRequest('https://wahdini.' + base + '/', {
      headers: { host: 'wahdini.' + base },
    }));
    expect(response.headers.get('location')).toBeNull();
    expect(new URL(response.headers.get('x-middleware-rewrite')!).pathname).toBe('/etalase-mitra');
  });
  it('mempertahankan rute domain utama dan layanan',()=>{
    vi.stubEnv('PARTNER_SUBDOMAIN_BASE',base);
    for(const host of [base,'www.'+base,'api.'+base,'app.'+base]) {
      expect(partnerRedirect(host,'/','',origin)).toBeUndefined();
    }
    expect(partnerShareUrl(origin,'www')).toBe(origin+'/r/www');
  });
  it('meneruskan tujuan dan kanal melalui referral pusat',async()=>{
    vi.stubEnv('PARTNER_SUBDOMAIN_BASE',base);
    vi.stubEnv('PLATFORM_ORIGIN',origin);
    const root=partnerShareUrl(origin,'rina');
    expect(root).toBe('https://rina.'+base+'/');
    const request=(path:string)=>new NextRequest(root+path,{headers:{host:'rina.'+base}});
    const result=await proxy(request('?to=/jadi-promotor&utm_medium=whatsapp'));
    expect(result.status).toBe(302);
    expect(result.headers.get('location')).toBe(origin+'/r/rina?to=/jadi-promotor&utm_medium=whatsapp');
    expect((await proxy(request('akun/mitra?tab=activity'))).headers.get('x-middleware-next')).toBe('1');
    const product = await proxy(request('produk/layanan/idDanAlat?utm_source=whatsapp'));
    const location = new URL(product.headers.get('location')!);
    expect(location.pathname).toBe('/r/rina');
    expect(location.searchParams.get('to')).toBe('/produk/layanan/idDanAlat?utm_source=whatsapp');
    expect(location.searchParams.get('utm_source')).toBe('whatsapp');
  });
});
