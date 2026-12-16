// @vitest-environment jsdom
import {cleanup,render,screen,fireEvent,waitFor} from '@testing-library/react';
import {it,expect,vi,afterEach} from 'vitest';
import MailLists from './mail-lists';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it('uses only selected lists and keeps the rest disabled',async()=>{
 const get={contacts:0,warning:'',jobs:[],counts:[],rules:['member','free','order','paid'].map(event=>({event,list_id:'0',label:'',changed:false})),options:[{id:555,name:'Daftar uji'}]};
 const api=vi.fn(async(_url:string,params:RequestInit)=>Response.json(params.method?{message:'Tersimpan'}:get));
 vi.stubGlobal('fetch',api);vi.stubGlobal('confirm',()=>true);
 render(<MailLists/>);
 fireEvent.click(screen.getByText('Ambil list dari Mailketing'));
 const fields=await screen.findAllByRole('combobox');
 expect(fields.length).toBe(4);
 fireEvent.change(fields[0],{target:{value:'555'}});
 fireEvent.click(screen.getByText('Simpan pengaturan list'));
 await waitFor(()=>expect(api).toHaveBeenCalledTimes(3));
 expect(JSON.parse(String(api.mock.calls[1][1].body))).toEqual({member:555,free:0,order:0,paid:0});
});
