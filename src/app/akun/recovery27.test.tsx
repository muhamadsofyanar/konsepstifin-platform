// @vitest-environment jsdom
import {it,vi,expect,afterEach} from 'vitest';
import {cleanup,render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AlternativeLogin from './alternative-login';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it('checks confirmation before submitting the WhatsApp recovery form',async()=>{
 const send=vi.fn(async()=>({ok:true,json:async()=>({sent:true})}));
 vi.stubGlobal('fetch',send);
 render(<AlternativeLogin options={{wa:true,google:false}} intent="reset" next="/akun/login"/>);
 await userEvent.type(screen.getByLabelText(/Nomor WhatsApp/),'081234567891');
 await userEvent.click(screen.getByText('Kirim kode WhatsApp'));
 await userEvent.type(await screen.findByLabelText(/Kode 6 digit/),'123456');
 await userEvent.type(screen.getByLabelText(/^Kata sandi baru/),'contoh-sandi-01');
 await userEvent.type(screen.getByLabelText(/Ulangi kata sandi/),'contoh-sandi-02');
 await userEvent.click(screen.getByText('Ganti kata sandi'));
 expect(screen.getByRole('alert').textContent).toContain('belum cocok');
 expect(send).toHaveBeenCalledTimes(1)
});
