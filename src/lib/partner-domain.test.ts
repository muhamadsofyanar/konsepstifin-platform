import {afterEach, describe, expect, it, vi} from 'vitest';
import {NextRequest} from 'next/server';
import {proxy} from '../proxy';
import {partnerRedirect,partnerShareUrl} from './partner-domain';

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
    expect((await proxy(request('akun'))).status).toBe(404);
  });
});
