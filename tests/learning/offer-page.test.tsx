import { it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
const product=vi.hoisted(()=>vi.fn());
vi.mock('@/lib/learning-store',()=>({getLearningService:()=>({
 publicProduct:product,publicCurriculum:async()=>[{module:'Awal',title:'Dasar'}],catalog:async()=>[]
})}));
vi.mock('@/lib/product-store',()=>({getPublicProductByKey:async()=>null}));
vi.mock('@/lib/identity/server',()=>({getAccountPrincipal:async()=>null}));
vi.mock('@/lib/promotion-store',()=>({workshopOffer:()=>null,getActivePromotion:async()=>({
 familyActive:true,settings:{startDate:'2026-10-28',endDate:'2026-12-31',minimumPaidTestPrice:500000,
 familySchemes:[{key:'family-3-1',label:'Family 3+1',paidTests:3,freeTests:1}]}
})}));
vi.mock('@/app/public-site-shell',()=>({PublicHeader:()=>null,PublicFooter:()=>null}));
vi.mock('@/app/public-interest-action',()=>({default:()=>null}));
vi.mock('@/app/produk/product-checkout',()=>({default:()=>null}));
import Page from '@/app/produk/[...identifier]/page';
async function render(kind:string,price:number|null,service=false){
 product.mockResolvedValue({kind,title:'Produk uji',description:'Isi awal\nManfaat:\nContoh materi',price,access_days:14,slug:'contoh',id:1});
 return renderToStaticMarkup(await Page({params:Promise.resolve({identifier:service?['layanan','paketKeluarga']:['contoh']}),searchParams:Promise.resolve({})}));
}
it.each(['ebook','course','bundle','webinar','consultation'])('shows %s price and action before details',async kind=>{
 const html=await render(kind,150000);
 expect(html).toContain('Rp150.000');
 expect(html).toContain('Contoh materi');
 expect(html).toContain('/produk/contoh?checkout=1');
 expect(html.indexOf('Rp150.000')).toBeLessThan(html.indexOf('Contoh materi'));
 expect(html.match(/<h1/g)).toHaveLength(1);
});
it('distinguishes zero from missing prices',async()=>{
 expect(await render('ebook',0)).toContain('Dapatkan akses gratis');
 expect(await render('ebook',null)).toContain('Konfirmasi harga');
});
it('uses the configured family package',async()=>{
 const html=await render('consultation',0,true);
 expect(html).toContain('Rp1.650.000');
 expect(html).toContain('4 peserta');
 expect(html).toContain('31 Desember 2026');
});
