// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import StudyHub from './study-hub';
vi.mock('../../belajar/ui',()=>({query:async()=>({
 grants:[1,2,3,4,5,6].map(id=>({id,product_id:id,status:id===5?'revoked':'active',required_lessons:[id],title:'Produk '+id,last_lesson_id:id===1?9:null,expires_at:id===6?'2020-01-01':id===1?'2099-01-01T00:00:00Z':null})),
 progress:[{lesson_id:2,product_id:2}]
})}));
afterEach(()=>{cleanup();vi.useRealTimers()});
it('filters accessible products and keeps the last lesson link',async()=>{
 render(<StudyHub/>);
 fireEvent.click(await screen.findByText('Lihat 1 lainnya'));
 expect(screen.queryByText(/Produk [56]/)).toBeNull();
 expect(screen.getByText(/Produk 2/)).toBeTruthy();
 fireEvent.click(screen.getByText('Sedang dipelajari (1)'));
 expect(screen.getByText(/Produk 1/).closest('a')?.getAttribute('href')).toBe('/belajar/kelas/1?materi=9');
 expect(screen.getByText(/WIB/)).toBeTruthy();
 fireEvent.click(screen.getByText('Selesai (1)'));
 expect(screen.queryByText(/Produk 1/)).toBeNull();
 expect(screen.getByText(/Produk 2/)).toBeTruthy();
 fireEvent.click(screen.getByText('Belum mulai (2)'));
 expect(screen.getAllByText('Tanpa batas waktu')).toHaveLength(2);
});
it('searches active access and clears a search with no matching results',async()=>{
 render(<StudyHub/>);
 const box=await screen.findByPlaceholderText('Judul buku atau kelas');
 fireEvent.change(box,{target:{value:'produk 5'}});
 expect(screen.queryByText(/Produk 5/)).toBeNull();
 expect(screen.queryByRole('link',{name:'Kembali ke materi'})).toBeNull();
 fireEvent.click(screen.getByText('Tampilkan semua'));
 expect(screen.getByRole('link',{name:/Produk 1/})).toHaveAttribute('href','/belajar/kelas/1?materi=9');
 expect(screen.getByRole('link',{name:'Kembali ke materi'})).toHaveAttribute('href','/belajar/kelas/1?materi=9');
 fireEvent.change(box,{target:{value:'produk 2'}});
 expect(screen.getByText(/Produk 2/)).toBeTruthy();
 expect(screen.queryByText(/Produk 1/)).toBeNull()
});
it('filters only active expiring access and refreshes after expiry',async()=>{
 vi.useFakeTimers({toFake:['Date']});
 vi.setSystemTime(new Date('2098-12-25T00:00:00Z'));
 render(<StudyHub/>);
 fireEvent.click(await screen.findByText('Berakhir dalam 7 hari · 1'));
 expect(screen.getByText('Segera berakhir')).toBeTruthy();
 expect(screen.queryByText(/Produk 2/)).toBeNull();
 vi.setSystemTime(new Date('2099-01-01T00:00:00Z'));
 fireEvent.focus(window);
 expect(screen.queryByText('Segera berakhir')).toBeNull();
 fireEvent.click(screen.getByText('Kembali ke semua akses'));
 expect(screen.getByText(/Produk 2/)).toBeTruthy();
});
