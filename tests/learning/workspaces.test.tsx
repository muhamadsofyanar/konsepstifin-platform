// @vitest-environment jsdom
vi.mock('next/navigation',()=>({useRouter:()=>({replace:vi.fn(),refresh:vi.fn(),push:vi.fn()}),usePathname:()=>'/belajar',useSearchParams:()=>new URLSearchParams()}));
import { it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
const api = vi.hoisted(() => ({ query: vi.fn(), action: vi.fn() }));
vi.mock('@/app/belajar/ui', async () => ({ ...await vi.importActual<typeof import('@/app/belajar/ui')>('@/app/belajar/ui'), query: api.query, action: api.action }));
import Admin from '../../src/app/admin/kelas/learning-admin';
import Portal from '../../src/app/belajar/portal';
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
beforeEach(() => { api.query.mockImplementation(async (v: string) => v === 'view=admin' ? { products: [], lessons: [], grants: [], users: [{ id: 'u', email: 'client@example.test', active: true }], commissions: [], payouts: [], tickets: [], jobs: [], coupons: [] } : v === 'view=catalog' ? { products: [] } : { grants: [], progress: [], purchases: [], certificates: [], notifications: [], tickets: [] }); vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ settings: {} }) }))); });
it('admin starts with compact overview and switches to one workspace at a time', async () => { render(<Admin />); await screen.findByRole('button', { name: 'Semua produk' }); expect(screen.queryByRole('heading', { name: 'Kupon' })).not.toBeInTheDocument(); await userEvent.click(screen.getByRole('button', { name: 'Semua produk' })); expect(screen.getByText('Tambah produk',{selector:'summary'})).toBeVisible(); expect(screen.queryByRole('heading', { name: 'Pencairan manual' })).not.toBeInTheDocument(); });
it('keeps a single navigation and scopes the member library to classes', async () => {
 const {rerender}=render(<Portal signedIn roles={['member']}/>);
 const purchases=await screen.findByRole('link',{name:'Pembelian'});
 expect(purchases).toHaveAttribute('href','/belajar?tab=orders');
 expect(screen.queryByRole('link',{name:'Komisi'})).not.toBeInTheDocument();
 expect(screen.queryByRole('link',{name:'Voucher'})).not.toBeInTheDocument();
 expect(api.query).toHaveBeenCalledWith('view=dashboard&section=classes');
 expect(screen.queryByText('Total pembelian')).not.toBeInTheDocument();
 rerender(<Portal key="orders" initialTab="orders" signedIn roles={['member']}/>);
 expect(screen.getByRole('heading',{name:'Pembelian saya'})).toBeVisible();
 expect(screen.queryByRole('heading',{name:'Sertifikat saya'})).not.toBeInTheDocument();
});
it('keeps each course once, including for accounts with several roles',async()=>{
 api.query.mockResolvedValueOnce({grants:[{product_id:9,title:'Contoh kelas',kind:'course',last_lesson_id:11,required_lessons:[11],status:'active'}],progress:[]});
 render(<Portal signedIn roles={['member','admin','promoter']}/>);
 expect(await screen.findByRole('heading',{name:'Contoh kelas'})).toBeVisible();
 expect(screen.getByRole('link',{name:/Lanjutkan belajar/})).toHaveAttribute('href','/belajar/kelas/9?materi=11');
 expect(screen.getByRole('link',{name:'Koleksi saya'})).toHaveAttribute('aria-current','page');
 expect(screen.queryByRole('navigation',{name:'Jalan pintas'})).toBeNull();
 expect(screen.queryByText('Area member · Produk saya')).toBeNull();
});
it('keeps admin setup guidance out of member failure screens', async () => { api.query.mockRejectedValue(new Error('Periksa database dan migrasi')); render(<Portal signedIn roles={['member']}/>); expect(await screen.findByText('Data akun belum dapat dimuat. Coba kembali atau masuk ulang.')).toBeVisible(); expect(screen.queryByText(/IDENTITY_ADMIN_CONFIRM/)).not.toBeInTheDocument(); expect(screen.queryByText('Mulai perjalanan belajar Anda')).not.toBeInTheDocument(); });
it('finds older accounts outside the initial admin account list', async () => { const { AccountSelect } = await import('../../src/app/belajar/ui'); vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ users: [{ id: 'old-user', email: 'older@example.test' }] }) }))); render(<AccountSelect name="userId" rows={[]}/>); await userEvent.type(screen.getByLabelText('Cari email peserta'), 'older'); expect(await screen.findByRole('option', { name: 'older@example.test' })).toBeInTheDocument(); });
it('reports a failed form save as an alert instead of a success message', async () => { const { Form } = await import('../../src/app/belajar/ui'); vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => ({ message: 'Tidak dapat menyimpan' }) }))); render(<Form title="Form uji" actionName="ticket" onDone={() => { }}><input name="subject" defaultValue="Uji"/></Form>); await userEvent.click(screen.getByText('Form uji')); await userEvent.click(screen.getByRole('button', { name: 'Simpan' })); expect(await screen.findByRole('alert')).toHaveTextContent('Tidak dapat menyimpan'); });
it('isolates compact learning headings from the public hero grid', async () => { const { readFileSync } = await import('node:fs'); const style = document.createElement('style'); style.textContent = '.hero{min-height:650px;display:grid;grid-template-columns:1fr 1fr}' + readFileSync('src/app/belajar/learning.css', 'utf8'); document.head.append(style); try {
    const { container } = render(<Admin />);
    const heading = container.querySelector('.lr-heading')!;
    expect(getComputedStyle(heading).display).toBe('flex');
    expect(getComputedStyle(heading).minHeight).toBe('0px');
    expect(container.querySelector('.hero')).toBeNull();
}
finally {
    style.remove();
} });
it('ebook editor exposes file delivery and generates the slug as the title is typed',async()=>{
 const {default:Editor}=await import('../../src/app/admin/kelas/product-editor');render(<Editor product={null} products={[]} bundleItems={[]} onRefresh={()=>{}} lessons={[]} onDone={()=>{}} onCancel={()=>{}}/>);
 await userEvent.click(screen.getByText('Tambah produk',{selector:'summary'}));await userEvent.type(screen.getByLabelText('Nama produk'),'Panduan Keluarga STIFIn');expect(screen.getByLabelText(/Slug otomatis/)).toHaveValue('panduan-keluarga-stifin');
 await userEvent.selectOptions(screen.getByLabelText('Jenis'),'ebook');expect(screen.getByLabelText('File ebook')).toBeVisible();expect(screen.queryByText(/susun modul, video/)).not.toBeInTheDocument();
});
it('does not fetch the catalog while loading owned classes, and isolates a later catalog failure',async()=>{
 api.query.mockImplementation(async(v:string)=>{if(v==='view=catalog')throw new Error('Katalog offline');return {grants:[],progress:[],purchases:[],certificates:[],notifications:[],tickets:[]};});const {rerender}=render(<Portal signedIn roles={['member']}/>);await screen.findByText('Mulai perjalanan belajar Anda');expect(api.query).not.toHaveBeenCalledWith('view=catalog');expect(screen.queryByText('Katalog belum dapat dimuat. Silakan coba kembali.')).not.toBeInTheDocument();expect(screen.getByRole('link',{name:'Jelajahi'})).toHaveAttribute('href','/belajar?tab=catalog');rerender(<Portal key='catalog' signedIn roles={['member']} initialTab='catalog'/>);expect(await screen.findByText('Katalog belum dapat dimuat. Silakan coba kembali.')).toBeVisible();
});
it('reports an unavailable payment link and lets the buyer retry', async () => {
  api.query.mockResolvedValue({ purchases: [{
    id: 7, order_id: 12, snapshot: { title: 'Kelas Uji' }, total: 100000, balance: 0,
    order_state: 'issued', payment_status: 'unpaid', moota_invoice_status: 'failed',
  }] });
  let paymentCalls = 0;
  const request = vi.fn(async (url: string) => {
    if (url !== '/api/learning/payment') return { status: 200, ok: true, json: async () => ({}) };
    paymentCalls += 1;
    return paymentCalls === 1
      ? { status: 503, ok: false, json: async () => ({ message: 'Link pembayaran gagal' }) }
      : { status: 200, ok: true, json: async () => ({}) };
  });
  vi.stubGlobal('fetch', request);
  render(<Portal signedIn roles={['member']} initialTab="orders"/>);
  await userEvent.click(await screen.findByRole('button', { name: 'Coba buat link pembayaran lagi' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Link pembayaran gagal');
  await userEvent.click(screen.getByRole('button', { name: 'Coba buat link pembayaran lagi' }));
  expect(await screen.findByText(/Link pembayaran sudah siap/)).toBeVisible();
  expect(paymentCalls).toBe(2);
});

it('opens the draft course editor from the course list and keeps the title across steps', async () => {
  render(<Admin initialSection="courses"/>);
  await userEvent.click(await screen.findByRole('button',{name:'Buat e-course'}));
  const input=await screen.findByRole('textbox',{name:'Nama produk'});
  await userEvent.type(input,'Kelas A');
  expect(screen.getByRole('combobox',{name:'Jenis'})).toHaveValue('course');
  expect(screen.getByRole('spinbutton',{name:'Harga Rupiah'})).toBeVisible();
  await userEvent.click(screen.getByRole('button',{name:'Lanjut ke Deskripsi & sampul'}));
  expect(screen.getByLabelText('Deskripsi salespage')).toBeVisible();
  await userEvent.click(screen.getByRole('button',{name:'Sebelumnya'}));
  expect(input).toHaveValue('Kelas A');
});
it('limits the course list to classes and opens the matching lesson filter', async () => {
  api.query.mockResolvedValueOnce({products:[{id:13,title:'Kelas A',kind:'course',state:'draft',price:0},{id:17,title:'Buku B',kind:'ebook',state:'draft',price:0}],lessons:[]});
  render(<Admin initialSection="courses"/>);
  await userEvent.click(await screen.findByRole('button',{name:'Kelola materi'}));
  expect(screen.getByLabelText('Filter daftar materi')).toHaveValue('13');
});
it("links notes to accessible lessons only",async()=>{
 api.query.mockResolvedValueOnce({grants:[{product_id:9,title:"Karier",kind:"course",required_lessons:[],status:"active"}],progress:[]});
 render(<Portal signedIn notes={[{product:"9",lesson:"11",title:"Praktik pertama"},{product:"8",lesson:"12",title:"Kelas lama"}]}/>);
 await userEvent.click(await screen.findByText("Catatan saya"));
 expect(await screen.findByText(/Praktik pertama/)).toHaveAttribute("href","/belajar/kelas/9?materi=11&dari=koleksi#catatan");
 expect(screen.queryByText(/Kelas lama/)).toBeNull();
});
it("filters paid orders awaiting access without including unpaid orders", async()=>{
  const order={product_id:8,snapshot:{kind:"course",title:"Kelas dasar"},total:100,balance:100,order_grants:[]};
  api.query.mockResolvedValueOnce({purchases:[
    {...order,id:1,number:"WAIT-1"},
    {...order,id:2,number:"UNPAID-2",balance:0},
    {...order,id:3,number:"READY-3",order_grants:[{product_id:8,status:"active"}]},
  ]});
  render(<Portal signedIn roles={["member"]} initialTab="orders"/>);
  expect(await screen.findByText("1 pesanan menunggu akses")).toBeVisible();
  expect(screen.getByRole("link",{name:/Buka produk/})).toHaveAttribute("href","/belajar/kelas/8?dari=pesanan");
  await userEvent.click(screen.getByRole("button",{name:"Lihat yang menunggu akses"}));
  expect(screen.getByText(/1 dari 3 pembelian/)).toBeVisible();
  expect(screen.queryByRole("link",{name:/Buka produk/})).toBeNull();
});
it("protects lesson edits when switching products and returns to courses",async()=>{
  const products=[13,14].map(id=>({id,title:"Kelas "+id,kind:"course",state:"draft",price:0}));
  api.query.mockResolvedValueOnce({products,lessons:[]});
  render(<Admin initialSection="courses"/>);
  await userEvent.click((await screen.findAllByRole("button",{name:"Kelola materi"}))[0]);
  await userEvent.click(screen.getByText("Tambah materi",{selector:"summary"}));
  const title=screen.getByLabelText("Judul materi");
  await userEvent.type(title,"Materi awal");
  const product=screen.getByLabelText("Filter daftar materi") as HTMLSelectElement;
  const original=product.value;
  vi.stubGlobal("confirm",vi.fn(()=>false));
  await userEvent.selectOptions(product,original==="13"?"14":"13");
  expect(product).toHaveValue(original);
  expect(title).toHaveValue("Materi awal");
  await userEvent.click(screen.getByRole("button",{name:"Kembali ke e-course"}));
  expect(screen.getByRole("button",{name:"Buat e-course"})).toBeVisible();
});
