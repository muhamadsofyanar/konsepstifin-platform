import {renderToStaticMarkup} from 'react-dom/server';
import {beforeEach,expect,it,vi} from 'vitest';
import Overview from './page';
const {identity,network,report,crm}=vi.hoisted(()=>({
 identity:vi.fn(),network:vi.fn(async()=>({members:[]})),report:vi.fn(({days}:{days:number})=><div>{days} hari</div>),crm:vi.fn(async()=>null)
}));
vi.mock('@/lib/identity/server',()=>({getAccountPrincipal:identity}));
vi.mock('@/lib/network-store',()=>({getNetworkOverview:network}));
vi.mock('@/lib/commerce-store',()=>({getCommerceSummary:async()=>null}));
vi.mock('@/lib/interest-store',()=>({getCrmLeads:crm}));
vi.mock('./performance-report',()=>({default:report}));
function as(role:string){
 identity.mockResolvedValue({roles:[role],email:'demo@example.test',userId:'demo',active:true,sessionValid:true});
}
beforeEach(()=>{vi.clearAllMocks();as('admin')});
async function page(params:{hari?:string;panel?:string}={}){
 return renderToStaticMarkup(await Overview({searchParams:Promise.resolve(params)}));
}
it.each(['member','affiliate','promoter','branch_manager'])('blocks %s before admin data loads',async role=>{
 as(role);
 await expect(page({panel:'jaringan'})).rejects.toThrow('NEXT_REDIRECT');
 expect(network).not.toHaveBeenCalled();
 expect(crm).not.toHaveBeenCalled();
});
it('does not load unopened sections',async()=>{
 await page();
 expect(network).not.toHaveBeenCalled();
 expect(report).not.toHaveBeenCalled();
});
it('preserves deep links for reporting',async()=>{
 expect(await page({hari:'7'})).toContain('7 hari');
 expect(network).not.toHaveBeenCalled();
});
it('limits sync link to super admin and loads only network',async()=>{
 expect(await page({panel:'jaringan'})).not.toContain('/admin/stifin-sync');
 expect(network).toHaveBeenCalledTimes(1);
 as('super_admin');
 expect(await page({panel:'jaringan'})).toContain('/admin/stifin-sync');
 expect(report).not.toHaveBeenCalled();
});
it('keeps daily work visible and opens the most urgent queue first', async()=>{
 crm.mockResolvedValueOnce({
  groups:{prospect:2,candidate:1},metrics:{baru:2},candidateMetrics:{terlambat:1},items:[]
 } as never);
 const html=await page();
 expect(html).toContain("Respons pertama terlambat · 1 calon promotor");
 expect(html).toContain('href="/admin/leads?group=candidate&amp;overdue=1">Tindak lanjuti');
 expect(html).toContain('aria-label="Kelola platform"');
 expect(html).not.toContain('segment=mail');
});
