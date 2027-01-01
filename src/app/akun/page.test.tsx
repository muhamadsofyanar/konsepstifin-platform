import { beforeEach, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
vi.mock('@/lib/identity/server',()=>({getAccountPrincipal:vi.fn()}));
vi.mock('@/lib/network-store',()=>({getPromoterPortal:vi.fn()}));
vi.mock('next/navigation',()=>({usePathname:()=>'/akun',useSearchParams:()=>new URLSearchParams(),useRouter:()=>({}),redirect:vi.fn((url:string)=>{throw new Error('redirect:'+url);})}));
vi.mock('./logout-button',()=>({default:()=> <button>Keluar</button>}));
import {getAccountPrincipal} from '@/lib/identity/server';
import {getPromoterPortal} from '@/lib/network-store';
import Page from './page';
const principal={userId:'member',active:true as const,sessionValid:true as const,roles:['promoter'],promoterCode:'CODE'};
beforeEach(()=>{vi.clearAllMocks();vi.mocked(getAccountPrincipal).mockResolvedValue(principal);});
it('redirects an anonymous account to login without loading leads',async()=>{vi.mocked(getAccountPrincipal).mockResolvedValue(null);await expect(Page({})).rejects.toThrow('redirect:/akun/login');expect(getPromoterPortal).not.toHaveBeenCalled();});
it('shows an explicit non-member access state instead of redirecting again',async()=>{vi.mocked(getPromoterPortal).mockResolvedValue(null);expect(renderToStaticMarkup(await Page({}))).toContain('Keanggotaan cabang belum tersedia');});
it('requests only the session owner portal and describes empty leads and links to voucher and referral portals',async()=>{
 vi.mocked(getPromoterPortal).mockResolvedValue({upcoming:0,unscheduled:0,today:0,fresh:0,due:0,profile:{userId:'member',promoterCode:'CODE',name:'Anggota Uji',email:'member@example.test',area:'Area Uji',branchCode:'BRANCH',branchName:'Cabang Uji',isManager:false},leads:[],total:0});
 const html=renderToStaticMarkup(await Page({}));expect(getPromoterPortal).toHaveBeenCalledWith('member');expect(html).toContain('Belum ada lead yang ditugaskan');expect(html).toContain('/akun/voucher');expect(html).toContain('/akun/tautan');expect(html).toContain('RUANG PROMOTOR');expect(html).toContain('Pekerjaan promotor');
});
it('never loads promoter data for unrelated roles',async()=>{vi.mocked(getAccountPrincipal).mockResolvedValue({...principal,roles:['member']});const html=renderToStaticMarkup(await Page({}));expect(html).toContain('Koleksi saya');expect(html).not.toContain('Pekerjaan promotor');expect(html).toContain('/belajar');expect(getPromoterPortal).not.toHaveBeenCalled();});
it('explains when the scoped preview is smaller than the total',async()=>{
 vi.mocked(getPromoterPortal).mockResolvedValue({upcoming:0,unscheduled:0,today:0,fresh:0,due:0,profile:{userId:'member',promoterCode:'CODE',name:'Anggota Uji',email:'member@example.test',area:'Area Uji',branchCode:'BRANCH',branchName:'Cabang Uji',isManager:false},leads:[{id:1,name:'Lead Uji',phone:'',email:'',city:'',status:'new'}],total:101});
 const first=renderToStaticMarkup(await Page({}));
 expect(first).toContain('/akun?halaman=2#my-leads');
 expect(first).toContain('/akun?kontak=due#my-leads');
 await Page({searchParams:Promise.resolve({kontak:'due',halaman:'2'})});
 expect(getPromoterPortal).toHaveBeenLastCalledWith('member','due',2);
 expect(first).toContain('Menampilkan 1 lead berdasarkan prioritas tindak lanjut dari 101 lead.');
});
it('redirects administrators to the dedicated admin workspace', async () => {
  vi.mocked(getAccountPrincipal).mockResolvedValue({ ...principal, roles: ['admin'] });
  await expect(Page({})).rejects.toThrow('redirect:/admin');
  expect(getPromoterPortal).not.toHaveBeenCalled();
});
it('shows an affiliate workspace without confusing it with the promoter dashboard', async () => {
  vi.mocked(getAccountPrincipal).mockResolvedValue({ ...principal, roles: ['affiliate'] });
  const html = renderToStaticMarkup(await Page({}));
  expect(html).toContain('RUANG AFFILIATE');
  expect(html).toContain('/akun/mitra');
  expect(html).not.toContain('RUANG MITRA');
  expect(getPromoterPortal).not.toHaveBeenCalled();
});
it('opens personal learning for a promoter without loading the work dashboard',async()=>{
 const html=renderToStaticMarkup(await Page({searchParams:Promise.resolve({ruang:'pribadi'})}));
 expect(html).toContain('ruang-belajar');
 expect(html).toContain('Dashboard kerja');
 expect(getPromoterPortal).not.toHaveBeenCalled();
});
it('opens assigned contacts for an admin with the promoter role only when requested',async()=>{
 vi.mocked(getAccountPrincipal).mockResolvedValue({...principal,roles:['admin','promoter']});
 await expect(Page({})).rejects.toThrow('redirect:/admin');
 vi.mocked(getPromoterPortal).mockResolvedValue(null);
 await Page({searchParams:Promise.resolve({kontak:'semua'})});
 expect(getPromoterPortal).toHaveBeenCalledWith(principal.userId);
 vi.mocked(getAccountPrincipal).mockResolvedValue({...principal,roles:['admin']});
 await expect(Page({searchParams:Promise.resolve({kontak:'semua'})})).rejects.toThrow('redirect:/admin');
 expect(getPromoterPortal).toHaveBeenCalledTimes(1);
});
