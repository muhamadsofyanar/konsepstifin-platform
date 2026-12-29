// @vitest-environment jsdom
import {afterEach,it,expect,vi} from 'vitest';
import {cleanup,render,screen} from '@testing-library/react';
import {parseOrderFilter} from '@/lib/order-filter';
import CommerceWorkspace from './commerce-workspace';
vi.mock('../voucher/order-voucher-status',()=>({default:()=>null}));
afterEach(cleanup);
it('rejects unknown and repeated statuses',()=>{
  expect(parseOrderFilter('constructor')).toBeNull();
  expect(parseOrderFilter(['paid','expired'])).toBeNull();
  expect(parseOrderFilter(undefined)).toBe('all');
});
it('retains CRM scope on page changes and resets page on status changes',()=>{
  render(<CommerceWorkspace initialLeadId="17" filter="paid" total={60} page={2}/>);
  expect(screen.getByText(/Berikutnya/).getAttribute('href')).toBe('/admin/pesanan?page=3&leadId=17&doit=paid');
  expect(screen.getByText('Kedaluwarsa').getAttribute('href')).toBe('/admin/pesanan?page=1&leadId=17&doit=expired');
});
it('hides Moota instructions on a Doit invoice',()=>{
  render(<CommerceWorkspace initialOrder={{id:5,number:'P5',leadId:null,customerName:'Demo',customerPhone:'',customerEmail:'',state:'issued',lines:[],total:75000,balance:0,paymentStatus:'unpaid',createdAt:'2026-12-13',doitStatus:'pending',ledger:[],audit:[]}}/>);
  expect(screen.getByText('Doit.id')).toBeTruthy();
  expect(screen.queryByText(/Moota|Link pembayaran belum tersedia/)).toBeNull();
});
import {parseOrderList,orderListUrl} from '@/lib/order-filter';
it('restores the filtered page from a detail query and ignores external destinations',()=>{
 const state=parseOrderList({page:'3',leadId:'12',doit:'pending',q:' PAY_1 ',back:'https://example.com'});
 expect(orderListUrl(state.filter,state.leadId,state.page,state.q)).toBe('/admin/pesanan?page=3&leadId=12&doit=pending&q=PAY_1');
});
it('retains the search on pagination and clears only the search on reset',()=>{
 render(<CommerceWorkspace filter="paid" initialLeadId="42" search="KS-7" page={2} total={55}/>);
 expect(screen.getByText(/Berikutnya/).getAttribute('href')).toBe('/admin/pesanan?page=3&leadId=42&doit=paid&q=KS-7');
 expect(screen.getByText('Hapus pencarian').getAttribute('href')).toBe('/admin/pesanan?page=1&leadId=42&doit=paid');
 expect(screen.getByText('Kedaluwarsa').getAttribute('href')).toContain('doit=expired&q=KS-7');
});
it('keeps customer search and lead scope for operational views',()=>{
 render(<CommerceWorkspace initialLeadId="17" search="ABC" page={2}/>);
 for(const [label,key] of [['Tanpa simulasi','operational'],['Hanya simulasi','simulation'],['Belum lunas · tanpa simulasi','outstanding']]){
 expect(screen.getByText(label).getAttribute('href')).toBe('/admin/pesanan?page=1&leadId=17&doit='+key+'&q=ABC');
 }
});
it('shows one failed invoice warning and keeps manual entries closed',()=>{
 render(<CommerceWorkspace initialOrder={{id:5,number:'P5',leadId:null,customerName:'Demo',customerPhone:'',customerEmail:'',state:'issued',lines:[],total:75000,balance:0,paymentStatus:'unpaid',createdAt:'2026-12-13',mootaInvoiceStatus:'failed',mootaInvoiceError:'HTTP 422',ledger:[],audit:[]}}/>);
 expect(screen.getAllByText(/Moota menolak/)).toHaveLength(1);
 expect(screen.getByText('Simpan transaksi').closest('details')?.open).toBe(false);
 expect(screen.getByText('HTTP 422').closest('details')?.open).toBe(false);
});
