import { expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
vi.mock('@/lib/admin-auth',()=>({getAdminPrincipal:vi.fn()}));
vi.mock('@/lib/network-store',()=>({getNetworkOverview:vi.fn()}));
vi.mock('next/navigation',()=>({redirect:vi.fn((url:string)=>{throw new Error('redirect:'+url);})}));
vi.mock('./invite-button',()=>({default:({userId}:{userId:string})=><button data-user={userId}>Terbitkan tautan aktivasi</button>}));
import {getAdminPrincipal} from '@/lib/admin-auth';
import {getNetworkOverview} from '@/lib/network-store';
import Page from './page';
import { getTestReportRange } from '@/lib/stifin-branch-report';
vi.mock('@/lib/stifin-branch-report', async importOriginal => ({
 ...await importOriginal<typeof import('@/lib/stifin-branch-report')>(),
 getTestReportRange: vi.fn(async () => []),
}));
const loadPage = () => Page({ searchParams: Promise.resolve({ bulan: '2026-11' }) });
it('redirects unauthenticated visitors before loading private branch emails',async()=>{
 vi.mocked(getAdminPrincipal).mockResolvedValue(null);await expect(loadPage()).rejects.toThrow('redirect:/admin/login');expect(getNetworkOverview).not.toHaveBeenCalled();expect(getTestReportRange).not.toHaveBeenCalled();
});
it('shows a setup instruction when branch data is not seeded',async()=>{
 vi.mocked(getAdminPrincipal).mockResolvedValue({userId:'owner',email:'owner@example.test',roles:['admin']});vi.mocked(getNetworkOverview).mockRejectedValue(new Error('unseeded'));
 expect(renderToStaticMarkup(await loadPage())).toContain('scripts/promoter-admin.mjs import');
});
it('counts the head with ten members and only offers activation for pending accounts',async()=>{
 vi.mocked(getAdminPrincipal).mockResolvedValue({userId:'owner',email:'owner@example.test',roles:['admin']});
 vi.mocked(getNetworkOverview).mockResolvedValue({branch:{code:'BRANCH',name:'Cabang Uji',regencyCode:'33.26',regencyName:'Kabupaten Uji',managerCode:'HEAD'},members:Array.from({length:11},(_,index)=>({userId:'member-'+index,promoterCode:'CODE-'+index,name:'Anggota '+index,email:'member'+index+'@example.test',area:'Area Uji',active:index===0,isManager:index===0}))});
 const html=renderToStaticMarkup(await loadPage());expect(html).toContain('<strong>11</strong>');expect(html).toContain('Anggota 0');expect(html).toContain('member10@example.test');expect(html.match(/Terbitkan tautan aktivasi/g)).toHaveLength(10);expect(html).not.toContain('data-user="member-0"');
});

it('shows report results and branch contacts only after admin authentication', async () => {
 vi.stubEnv('STIFIN_BRANCH_ADMIN_DATA', JSON.stringify({
  promoterPhones: { 'CODE-1': '6281234567890' },
 }));
 try {
  vi.mocked(getAdminPrincipal).mockResolvedValue(null);
  await expect(loadPage()).rejects.toThrow('redirect:/admin/login');
  vi.mocked(getAdminPrincipal).mockResolvedValue({ userId: 'owner', email: 'owner@example.test', roles: ['admin'] });
  vi.mocked(getNetworkOverview).mockResolvedValue({
   branch: { code: 'BRANCH', name: 'Cabang Uji', regencyCode: '33.26', regencyName: 'Kabupaten Uji', managerCode: 'HEAD' },
   members: [{ userId: 'member-1', promoterCode: 'CODE-1', name: 'Anggota Uji', email: 'member@example.test', area: '', active: true, isManager: false }],
  });
  vi.mocked(getTestReportRange).mockResolvedValueOnce([{
   certificateId: 'BKS-HRA-40-2611-9999', name: 'Peserta Uji', result: 'Te',
   phone: '081234000001', email: 'peserta@example.test', birthDate: '2000-01-03', testedOn: '2026-11-06',
  }]);
  const html = renderToStaticMarkup(await loadPage());
  expect(getTestReportRange).toHaveBeenCalledWith('2026-11-01', '2026-11-30');
  for (const value of ['081234000001', 'peserta@example.test', '2000-01-03', '2026-11-06']) expect(html).toContain(value);
  expect(html).toContain('member@example.test</span><span>6281234567890');
  expect(html).toContain('>Te</td>');
  const whatsapp = html.match(/href="(https:\/\/wa\.me\/[^"]+)"/)?.[1];
  expect(whatsapp).toBeDefined();
  const link = new URL(whatsapp!);
  expect(link.pathname).toBe('/6281234000001');
  const message = link.searchParams.get('text');
  for (const line of [
   '*Nama lengkap:* Peserta Uji', '*Tanggal lahir:* 3 Januari 2000', '*Email:* peserta@example.test',
   '*Nomor HP:* 081234000001', '*Domisili (kota/kabupaten):* Belum tercatat',
   '*Tanggal tes:* 6 November 2026', '*Sudah benar*',
  ]) expect(message).toContain(line);
  expect(html).toContain('/certificate/BKS-HRA-40-2611-9999');
 } finally {
  vi.unstubAllEnvs();
 }
});
