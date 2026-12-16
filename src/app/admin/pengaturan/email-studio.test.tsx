// @vitest-environment jsdom
import {cleanup,render,screen,fireEvent,waitFor} from '@testing-library/react';
import {it,expect,vi,afterEach} from 'vitest';
import {keys,service} from '@/lib/email-studio';
import EmailStudio from './email-studio';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it('V32 keeps educational HTML separate and only enables the chosen service',async()=>{
 const rules=keys.map(event=>({event,enabled:false,delay_minutes:0,list_id:'1',label:event}));
 const api=vi.fn(async(_url:string,params:RequestInit)=>Response.json(params.method?{message:'OK'}:{configured:true,jobs:[],rules}));
 vi.stubGlobal('fetch',api);vi.stubGlobal('confirm',()=>true);
 render(<EmailStudio/>);
 fireEvent.click(screen.getByText('Buka pengaturan email'));
 fireEvent.click(await screen.findByText('Produk gratis'));
 fireEvent.click(screen.getByText('Edukasi untuk Mailketing'));
 expect(screen.queryByText('Uji ke email saya')).toBeNull();
 fireEvent.change(screen.getByLabelText('Subjek'),{target:{value:'Kiat membaca'}});
 fireEvent.click(screen.getByText('Layanan otomatis'));
 fireEvent.click(screen.getByRole('checkbox'));
 fireEvent.click(screen.getByText('Simpan kedua naskah · Produk gratis'));
 await waitFor(()=>expect(api).toHaveBeenCalledTimes(2));
 const body=JSON.parse(String(api.mock.calls[1][1].body));
 expect(body.event).toBe('free');expect(body.enabled).toBe(true);
 expect(body.letter.subject).toBe(service.free.subject);
 expect(body.education.subject).toBe('Kiat membaca');
});
