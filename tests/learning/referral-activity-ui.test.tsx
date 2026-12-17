// @vitest-environment jsdom
import {it,expect,vi,afterEach} from 'vitest';
import {screen,render,cleanup,fireEvent} from '@testing-library/react';
import ReferralActivity from '../../src/app/akun/mitra/activity';
vi.mock('../../src/app/belajar/ui',async orig=>({...await orig<typeof import('../../src/app/belajar/ui')>(),readLearningJson:async()=>({
 counts:{purchases:2},registrations:[],requests:[],purchases:[
 {id:1,number:'KS-PAID',product_title:'Kelas Member',total:100,balance:100,order_state:'issued',created_at:'2026-12-17'},
 {id:2,number:'KS-DUE',product_title:'Kelas Promotor',total:100,balance:0,order_state:'issued',created_at:'2026-12-17'}]
})}));
afterEach(cleanup);
it('filters only the returned referral purchases and links to existing commissions',async()=>{
 render(<ReferralActivity/>);
 expect(await screen.findByText('Kelas Member')).toBeTruthy();
 fireEvent.change(screen.getByLabelText('Status pembayaran'),{target:{value:'due'}});
 expect(screen.queryByText('Kelas Member')).toBeNull();
 expect(screen.getByText('Kelas Promotor')).toBeTruthy();
 fireEvent.change(screen.getByLabelText('Cari transaksi'),{target:{value:'missing'}});
 expect(screen.queryByText('Kelas Promotor')).toBeNull();
 expect(screen.getByText('Tidak ada transaksi yang cocok')).toBeTruthy();
 expect(screen.getByText('Buka komisi dan pencairan').getAttribute('href')).toBe('/akun/mitra?tab=commissions');
});
