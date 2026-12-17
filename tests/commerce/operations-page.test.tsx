import {it,expect,vi} from 'vitest';
const m=vi.hoisted(()=>({principal:vi.fn(),query:vi.fn(async()=>({available:true})),get:vi.fn(async()=>({id:1}))}));
vi.mock('@/lib/admin-auth',()=>({getAdminPrincipal:m.principal}));
vi.mock('@/lib/commerce-store',()=>({getOrder:m.get}));
vi.mock('@/lib/order-operations',()=>({readOrderOperations:m.query}));
vi.mock('next/navigation',()=>({redirect:()=>{throw new Error('sign-in')},notFound:()=>{throw new Error('not-found')}}));
import OrderPage from '../../src/app/admin/pesanan/[id]/page';
const args={params:Promise.resolve({id:'1'}),searchParams:Promise.resolve({})};
it('does not read orders or integration status for an unauthenticated visitor',async()=>{
 m.principal.mockResolvedValue(null);
 await expect(OrderPage(args)).rejects.toThrow('sign-in');expect(m.query).not.toHaveBeenCalled();expect(m.get).not.toHaveBeenCalled();
});
it('does not expose integration details to ordinary admin but reads them for superadmin',async()=>{
 m.principal.mockResolvedValue({roles:['admin']});
 await OrderPage(args);expect(m.query).not.toHaveBeenCalled();
 m.principal.mockResolvedValue({roles:['super_admin']});
 await OrderPage(args);expect(m.query).toHaveBeenCalledWith(expect.objectContaining({query:expect.any(Function)}),1);
});
