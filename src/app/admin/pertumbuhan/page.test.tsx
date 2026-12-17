import {renderToStaticMarkup} from 'react-dom/server';
import {beforeEach,expect,it,vi} from 'vitest';
import GrowthAdmin from './page';
import {toCohort} from '@/lib/growth-journey';
const mocks=vi.hoisted(()=>({actor:vi.fn(),cohort:vi.fn(),mail:vi.fn(),crm:vi.fn(),campaigns:vi.fn()}));
vi.mock('@/lib/admin-auth',()=>({getAdminPrincipal:mocks.actor}));
vi.mock('@/lib/growth-store',()=>({getGrowthCohort:mocks.cohort,getGrowthMailHealth:mocks.mail,getGrowthCrm:mocks.crm,getGrowthCampaigns:mocks.campaigns}));
vi.mock('next/navigation',()=>({redirect:(s:string)=>{throw new Error('redirect:'+s)}}));
beforeEach(()=>{vi.clearAllMocks();mocks.actor.mockResolvedValue({roles:['super_admin']});mocks.cohort.mockResolvedValue(toCohort({members:3,free:1}));mocks.mail.mockResolvedValue([]);mocks.crm.mockResolvedValue([]);mocks.campaigns.mockResolvedValue([])});
const page=async(hari?:string)=>renderToStaticMarkup(await GrowthAdmin({searchParams:Promise.resolve({hari})}));
it('requires a super admin before accessing any aggregate',async()=>{
 mocks.actor.mockResolvedValue(null);await expect(page()).rejects.toThrow('redirect:/admin/login');mocks.actor.mockResolvedValue({roles:['admin']});await expect(page()).rejects.toThrow('redirect:/admin');
 expect(mocks.cohort).not.toHaveBeenCalled();expect(mocks.mail).not.toHaveBeenCalled();expect(mocks.crm).not.toHaveBeenCalled();
});
it('shows cohort steps and separate email metrics, validates period',async()=>{
 const html=await page('junk');expect(html).toContain('30 hari');expect(html).toContain('Otomatisasi email V32');expect(html).toContain('33%');expect(mocks.cohort).toHaveBeenCalledWith('30');expect(mocks.crm).toHaveBeenCalledWith('30');
});
it('isolates unavailable data instead of claiming zero',async()=>{
 mocks.cohort.mockRejectedValue(Error('missing'));const html=await page('7');expect(html).toContain('Data cohort belum tersedia');expect(html).toContain('Otomatisasi email V32');
});
