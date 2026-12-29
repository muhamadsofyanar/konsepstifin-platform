// @vitest-environment jsdom
import {afterEach,it,expect,vi} from 'vitest';
import {cleanup,render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProductCheckout from './product-checkout';
const action=vi.hoisted(()=>vi.fn());
vi.mock('../belajar/ui',async()=>({...await vi.importActual<typeof import('../belajar/ui')>('../belajar/ui'),action}));
afterEach(()=>{cleanup();action.mockReset()});
const props={product:{id:1,title:'Kelas demo',price:100000,access_days:30},signedIn:true,path:'/produk/demo',owned:false};
it('shows server total and payment step only after creating the order',async()=>{
 action.mockResolvedValue({free:false,number:'ABC',total:75000,paymentSetupStatus:'needs_attention'});
 render(<ProductCheckout {...props}/>);
 expect(screen.getByText('30 hari')).toBeVisible();
 expect(screen.getByText('Data peserta')).toHaveAttribute('aria-current','step');
 await userEvent.type(screen.getByLabelText(/Nama peserta/),'Demo');
 await userEvent.type(screen.getByLabelText(/Nomor WhatsApp/),'081234567890');
 await userEvent.click(screen.getByText('Buat pesanan, bayar nanti'));
 expect(await screen.findByText('Pembayaran')).toHaveAttribute('aria-current','step');
 expect(screen.getByText(/75.000/)).toBeVisible();
 expect(screen.queryByText('Bayar sekarang →')).toBeNull();
});
it('omits payment steps for free enrollment',()=>{
 render(<ProductCheckout {...props} product={{...props.product,price:0}}/>);
 expect(screen.queryByLabelText('Tahap pembelian')).toBeNull();
 expect(screen.getByText('Aktifkan akses gratis')).toBeVisible();
});
it('offers Doit on configured paid checkout with Moota selected first',async()=>{
 action.mockResolvedValue({free:false,total:100000});
 render(<ProductCheckout {...props} doit="sandbox"/>);
 const gateway=screen.getByRole('combobox');
 expect(gateway).toHaveValue('moota');
 await userEvent.selectOptions(gateway,'doit');
 await userEvent.type(screen.getByLabelText(/Nama peserta/),'Demo');
 await userEvent.type(screen.getByLabelText(/Nomor WhatsApp/),'081234567890');
 await userEvent.click(screen.getByText('Buat pesanan, bayar nanti'));
 expect(action).toHaveBeenCalledWith(expect.objectContaining({gateway:'doit'}));
});
it('submits saved contact and only Doit without a selector',async()=>{
 action.mockResolvedValue({free:false,total:100000});
 render(<ProductCheckout {...props} contact={{name:'Amin',phone:'628123456789'}} doit="live" moota={false}/>);
 expect(screen.queryByRole('combobox')).toBeNull();
 await userEvent.click(screen.getByText('Buat pesanan, bayar nanti'));
 expect(action).toHaveBeenCalledWith(expect.objectContaining({gateway:'doit',name:'Amin',phone:'628123456789'}));
});
it('allows changing a rejected coupon but protects uncertain orders',async()=>{
 action.mockRejectedValueOnce(Error('Kupon tidak berlaku.')).mockRejectedValueOnce(Error('Koneksi terputus'));
 render(<ProductCheckout {...props} contact={{name:'Amin',phone:'628123456789'}}/>);
 await userEvent.click(screen.getByText('Punya kupon?'));
 const field=screen.getByLabelText(/Kode kupon/);
 const send=screen.getByText('Buat pesanan, bayar nanti');
 await userEvent.type(field,'A');await userEvent.click(send);
 await userEvent.type(field,'B');await userEvent.click(send);
 expect(action).toHaveBeenCalledTimes(2);
 expect(action.mock.calls[1][0].coupon).toBe('AB');
 await userEvent.type(field,'C');await userEvent.click(send);
 expect(action).toHaveBeenCalledTimes(2);
});
it('creates a manual order with no automatic gateway',async()=>{
 action.mockResolvedValue({free:false,number:'DEMO',total:100000});
 render(<ProductCheckout {...props} moota={false} manual contact={{name:'Demo',phone:'081234567890'}}/>);
 await userEvent.click(screen.getByRole('button',{name:'Buat pesanan transfer'}));
 expect(action.mock.calls[0][0]).toMatchObject({gateway:'manual'});
});
it('requires a coupon when every payment method is paused and offers a safe exit',async()=>{
 render(<ProductCheckout {...props} moota={false} contact={{name:'Amin',phone:'628123456789'}}/>);
 expect(screen.getByLabelText(/Kode kupon gratis/)).toBeRequired();
 expect(screen.getByText('Tanya admin')).toHaveAttribute('href','/akun/pesan');
 await userEvent.click(screen.getByRole('button',{name:'Gunakan kupon gratis'}));
 expect(action).not.toHaveBeenCalled();
});
