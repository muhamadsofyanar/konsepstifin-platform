// @vitest-environment jsdom
import {it,expect,vi,afterEach} from 'vitest';
import {render,screen,cleanup} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Picker from '@/app/components/package-picker';
import Leads,{whatsappNumber} from '@/app/akun/components/lead-list';
import Portal from '@/app/belajar/portal';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it('filters exact participant counts and keeps original links',async()=>{
 render(<Picker items={[1,4].map(count=>({count,title:'Paket '+count,price:'Rp1',detail:'',href:'/produk/'+count,participants:String(count)}))}/>);
 await userEvent.click(screen.getByText('4 orang'));
 expect(screen.queryByText('Paket 1')).toBeNull();
 expect(screen.getByText('Pilih Paket 4 →')).toHaveAttribute('href','/produk/4');
 await userEvent.click(screen.getByText('Semua'));
 expect(screen.getByText('Paket 1')).toBeVisible();
});
it('handles formatted Indonesian mobiles and rejects masked or malformed numbers',()=>{
 expect(whatsappNumber('0812-3456-7890')).toEqual('6281234567890');
 expect(whatsappNumber('+62 812 3456 7890')).toEqual('6281234567890');
 for(const n of ['0812***123','123','02112345678','081234567890?text=1'])expect(whatsappNumber(n)).toBe('');
});
it('combines city and phone filters',async()=>{
 render(<Leads leads={[{id:1,name:'Ayu',status:'Baru',city:'Bandung',phone:'0812-3456-7890'},{id:2,name:'Dian',city:'Solo',status:'Baru'}]}/>);
 await userEvent.selectOptions(screen.getByLabelText('Kota'),'Bandung');
 await userEvent.type(screen.getByRole('searchbox'),'62812');
 expect(screen.queryByText('Dian')).toBeNull();
 expect(screen.getByText('WhatsApp ↗')).toHaveAttribute('href','https://wa.me/6281234567890');
 await userEvent.click(screen.getByText('Reset filter'));
 expect(screen.getByText('Dian')).toBeVisible();
});
it('compares only three products and allows replacement',async()=>{
 const products=[1,2,3,4].map(id=>({id,title:'Kelas '+id,slug:'kelas-'+id,kind:'course',price:id*10000}));
 vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,status:200,json:async()=>({products})})));
 render(<Portal signedIn={false}/>);
 const boxes=await screen.findAllByRole('checkbox',{name:/Bandingkan/});
 for(const box of boxes.slice(0,3))await userEvent.click(box);
 expect(boxes[3]).toBeDisabled();
 expect(screen.getByText('Bandingkan pilihan (3/3)')).toBeVisible();
 await userEvent.click(boxes[0]);expect(boxes[3]).toBeEnabled();
 await userEvent.click(screen.getByText('Hapus semua'));
 expect(screen.queryByText('Bandingkan pilihan (2/3)')).toBeNull();
});
import Classroom from '@/app/belajar/kelas/[id]/classroom';
it('jumps past completed and locked lessons',async()=>{
 const lessons=[1,2,3,4].map(id=>({id,title:'Pelajaran '+id,module:'Bab 1',kind:'text',unlock_days:id===3?60:0}));
 const fetcher=vi.fn(async(url:string)=>({status:200,ok:true,json:async()=>url.startsWith('/api/v15?')?{books:[],temporary:true,video:'M7lc1UVf-VE'}:url.includes('view=classroom')?{
  grant:{status:'active',kind:'course',title:'Komunikasi',started_at:new Date().toISOString(),required_lessons:[1,2,3,4]},
  lessons,progress:[{lesson_id:2}],material:lessons[0]
 }:{material:lessons[3]}}));
 vi.stubGlobal('fetch',fetcher);
 render(<Classroom productId={9}/>);
 await userEvent.click(await screen.findByText('Materi belum selesai berikutnya →'));
 expect(await screen.findByRole('heading',{name:'Pelajaran 4'})).toBeVisible();
 expect(fetcher.mock.calls.map(([url])=>url)).toEqual(expect.arrayContaining([expect.stringContaining('view=material&id=4')]));
});

it('counts each kind without classifying a service as a course',async()=>{
 const products=[{id:1,kind:'course',slug:'satu',title:'Kelas satu',price:1000},{id:2,kind:'course',source_product_key:'tes',slug:'dua',title:'Tes dua',price:2000}];
 vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,status:200,json:async()=>({products})})));
 render(<Portal signedIn={false}/>);
 await screen.findByRole('button',{name:/^Semua *2$/});
 await userEvent.click(screen.getByRole('button',{name:/^E-course *1$/}));
 expect(screen.getByRole('button',{name:/^Layanan *1$/})).toBeVisible();
 expect(screen.queryByText('Tes dua')).toBeNull();
});
