// @vitest-environment jsdom
import {render,screen,cleanup} from '@testing-library/react';
import {expect,it,vi} from 'vitest';
import OrdersPage from '../../src/app/admin/pesanan/page';
import OrderPage from '../../src/app/admin/pesanan/[id]/page';
vi.mock('@/lib/admin-auth',()=>({getAdminPrincipal:async()=>({userId:'admin'})}));
vi.mock('../../src/app/admin/voucher/order-voucher-status',()=>({default:()=>null}));
vi.mock('@/lib/commerce-store',()=>{
 const order={id:8,number:'KS-8',customerName:'Demo',leadId:7,createdAt:'2026-12-13',doitStatus:'paid',state:'issued',paymentStatus:'paid',balance:10,total:10,lines:[],audit:[],ledger:[]};
 return {getOrder:async()=>order,listOrders:async()=>({orders:[order],page:2,total:30})};
});
it('returns to the exact filtered list via the rendered order link',async()=>{
 render(await OrdersPage({searchParams:Promise.resolve({page:'2',leadId:'7',doit:'paid',q:'KS'})}));
 const url=new URL(screen.getByText('KS-8').closest('a')!.href);
 expect(url.pathname).toBe('/admin/pesanan/8');
 cleanup();
 render(await OrderPage({params:Promise.resolve({id:'8'}),searchParams:Promise.resolve(Object.fromEntries(url.searchParams))}));
 expect(screen.getByText('Kembali ke daftar').getAttribute('href')).toBe('/admin/pesanan?page=2&leadId=7&doit=paid&q=KS');
 cleanup();
});
