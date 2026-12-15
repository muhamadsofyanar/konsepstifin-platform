// @vitest-environment jsdom
import {it,expect,vi} from 'vitest';
import {render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProductCheckout from '@/app/produk/product-checkout';
const send=vi.hoisted(()=>vi.fn());
vi.mock('@/app/belajar/ui',async()=>({...await vi.importActual('@/app/belajar/ui'),action:send}));
it('uses saved contact without requiring additional data',async()=>{
 send.mockResolvedValue({free:true});
 render(<ProductCheckout product={{id:2,title:'Kelas',price:0}} signedIn path="/produk/kelas" owned={false} contact={{name:'Amin',phone:'628123456789'}}/>);
 await userEvent.click(screen.getByRole('button',{name:'Aktifkan akses gratis'}));
 expect(send).toHaveBeenCalledWith(expect.objectContaining({name:'Amin',phone:'628123456789',productId:2}));
 expect(await screen.findByText(/Buka akses saya/)).toHaveAttribute('href','/belajar?tab=classes');
});
