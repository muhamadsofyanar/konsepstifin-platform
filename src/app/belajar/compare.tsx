import Link from 'next/link';
import {productPath} from '@/lib/product-links';
import {catalogPrice,type CatalogRow} from '@/lib/public-catalog';
import {digitalOffer} from '@/lib/offer-summary';
import {rupiah} from './ui';
export default function Compare({items,remove,reset}:{items:CatalogRow[];remove:(key:string)=>void;reset:()=>void}) {
 if(!items.length)return null;
 return <section className="v4-compare" aria-label="Perbandingan pilihan">
  <header><h2>Bandingkan pilihan ({items.length}/3)</h2><button onClick={reset}>Hapus semua</button></header>
  <p role="status">{items.length===3?'Hapus satu pilihan untuk menggantinya.':'Pilih hingga tiga produk, termasuk dari halaman lain.'}</p>
  <div>{items.map(item=>{
   const key=productPath(item),price=catalogPrice(item);
   const [kind,method,access]=digitalOffer(item.kind,item.access_days,0);
   return <article key={key}>
    <small>{item.source_product_key?'Layanan':kind}</small>
    <h3>{String(item.title)}</h3>
    <strong>{price===null?'Konfirmasi harga':price===0?'Gratis':rupiah(price)}</strong>
    <p>{item.source_product_key?String(item.price_note||'Jadwal dikonfirmasi tim'):method+' · '+access}</p>
    <footer><Link href={key}>Lihat detail →</Link><button aria-label={'Hapus '+item.title} onClick={()=>remove(key)}>Hapus</button></footer>
   </article>;
  })}</div>
 </section>;
}
