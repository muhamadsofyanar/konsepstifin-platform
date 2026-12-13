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
