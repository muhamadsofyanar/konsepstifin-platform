import {catalogAmount} from './catalog-presentation.ts';
import {familyTestPrice} from './family-test-price.ts';
type Product={productKey:string;title:string;price:string;priceNote:string};
type Scheme={key:string;paidTests:number;freeTests:number;label:string};
export type TestOffer={key:'tesPersonal'|'tesPasangan'|'paketKeluarga'|'paketKeluargaPlus';title:string;count:number;price:number;scheme?:string};
export function testOffers(products:readonly Product[],schemes:readonly Scheme[],minimum:number):TestOffer[]{
 const offers:TestOffer[]=[];
 // Price notes are the authoritative catalog display for capacity; no inferred or multiplied prices.
 for(const p of products){
  if(!['tesPersonal','tesPasangan','paketKeluarga','paketKeluargaPlus'].includes(p.productKey))continue;
  if(schemes.length&&['paketKeluarga','paketKeluargaPlus'].includes(p.productKey))continue;
  const match=/^(\d+)\s+peserta\b/i.exec(p.priceNote.trim()),price=catalogAmount(p.price);
  if(!match||price===null||price<=0)continue;
  const count=Number(match[1]);if(!Number.isSafeInteger(count)||count<1||count>2000)continue;
  offers.push({key:p.productKey as TestOffer['key'],title:p.title,count,price});
 }
 if(products.some(p=>p.productKey==='paketKeluarga')){
  for(const s of schemes){
   const count=s.paidTests+s.freeTests,price=familyTestPrice(s,minimum);
   if(Number.isSafeInteger(count)&&count>0&&count<=2000&&Number.isSafeInteger(price)&&price>0)offers.push({key:'paketKeluarga',title:s.label,count,price,scheme:s.key});
  }
 }
 return offers.sort((a,b)=>a.count-b.count||a.price-b.price);
}
export function matchingOffers(offers:readonly TestOffer[],count:number,group:boolean){
 if(group||!Number.isSafeInteger(count)||count<1||count>2000)return [];
 return offers.filter(o=>o.count===count);
}
const utmKeys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'] as const;
/** Retain only short, known campaign metadata going to the calculator. Never propagate arbitrary target or auth parameters. */
export function calculatorLink(search:string){
 const source=new URLSearchParams(search),target=new URLSearchParams();
 for(const k of utmKeys){const v=source.get(k)?.trim().slice(0,120);if(v)target.set(k,v);}
 const q=target.toString();return '/cek-biaya-tes'+(q?'?'+q:'');
}
const followups={
 test_service:{
 opening:'Assalamu’alaikum. Terima kasih telah menyampaikan minat pada Tes STIFIn. Apakah Anda berkenan jika saya jelaskan proses tes, biaya yang berlaku, dan pilihan jadwal? Saya juga ingin memahami kebutuhan Anda terlebih dahulu.',
 scheduling:'Assalamu’alaikum. Apakah ada kota dan waktu yang lebih nyaman untuk pelaksanaan tes? Saya dapat membantu mengonfirmasi ketersediaan promotor, jumlah peserta, dan rincian harga sebelum Anda memutuskan.',
 closing:'Assalamu’alaikum. Izin menanyakan apakah informasi tes sebelumnya masih diperlukan. Jika sekarang belum sesuai, tidak apa-apa. Beri tahu saya bila Anda tidak ingin menerima tindak lanjut lagi.'
 },
 promoter_candidate:{
 opening:'Assalamu’alaikum. Terima kasih telah tertarik mengenal jalur promotor STIFIn. Apakah Anda berkenan berdiskusi tentang tugas promotor, pengalaman tes, tahapan pelatihan dan ketentuan aktivasi?',
 scheduling:'Assalamu’alaikum. Setelah meninjau jalur promotor, tahap mana yang ingin Anda pahami dahulu: tes dan pembahasan, Preview, WSL 1, WSL 2, atau persyaratan ID dan scanner? Saya akan membantu mengonfirmasi sesuai ketentuan yang berlaku.',
 closing:'Assalamu’alaikum. Izin memastikan apakah Anda masih ingin mencari informasi jalur promotor. Tidak perlu terburu-buru mengambil keputusan. Bila belum berkenan dihubungi lagi, silakan sampaikan.'
 }
} as const;
export function followupDraft(type:keyof typeof followups,stage:keyof typeof followups.test_service){return followups[type][stage]}
export const promoterStepsPlan=[
 {id:'test',title:'Tes dan pembahasan hasil',detail:'Jika belum tes, pelajari proses dan jadwal tatap muka. Catatan CRM bukan hasil tes resmi.',href:'/tes-stifin'},
 {id:'previewPromotor',title:'Preview profesi',detail:'Pahami tugas, biaya, privasi peserta dan ketentuan sebelum berkomitmen.',href:'/produk/layanan/previewPromotor'},
 {id:'wsl1',title:'WSL 1',detail:'Pelajari fondasi dengan trainer dan konfirmasi persyaratan mengikuti pelatihan.',href:'/produk/layanan/wsl1'},
 {id:'wsl2',title:'WSL 2',detail:'Konfirmasi tahapan, kelulusan, jadwal dan biaya resmi dengan trainer.',href:'/produk/layanan/wsl2'},
 {id:'idDanAlat',title:'ID, scanner dan aktivasi',detail:'Aktivasi mengikuti verifikasi resmi. Pembelian atau catatan CRM tidak memberikan role promotor.',href:'/produk/layanan/idDanAlat'}
] as const;
