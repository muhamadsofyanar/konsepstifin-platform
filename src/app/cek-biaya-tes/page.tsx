import '../public-refresh.css';
import {getPublicManagedProducts} from '@/lib/product-store';
import {getActivePromotion} from '@/lib/promotion-store';
import {catalogAmount} from '@/lib/catalog-presentation';
import {familyTestPrice} from '@/lib/family-test-price';
import PublicInterestAction from '../public-interest-action';
import {PublicHeader,PublicFooter} from '../public-site-shell';
import Link from 'next/link';
import {testOffers} from '@/lib/conversion-plan';
import Estimate from './estimate';
export const dynamic='force-dynamic';
export const metadata={title:'Cek biaya Tes STIFIn dan ajukan jadwal'};
export default async function Page(){
 const [products,promo]=await Promise.all([getPublicManagedProducts('test'),getActivePromotion()]);
 const options=promo.familyActive?promo.settings.familySchemes:[];
 return <div className="public-site journey-site"><PublicHeader active="test" announcement="Estimasi biaya berdasarkan pilihan paket" ctaHref="#daftar-paket" ctaLabel="Daftar paket"/><main id="main-content" className="cost18">
 <h1>Berapa orang yang akan ikut tes?</h1>
 <p>Pilih paket, lalu ajukan kota dan waktu yang nyaman. Tim akan mengonfirmasi lokasi, biaya dan jadwal sebelum pembayaran.</p>
 <Estimate offers={testOffers(products,options,promo.settings.minimumPaidTestPrice)} promo={options.length?{minimumPaidTestPrice:promo.settings.minimumPaidTestPrice,schemes:options}:undefined}/>
 <h2 id="daftar-paket">Daftar paket katalog</h2>
 {products.filter(p=>['tesPersonal','tesPasangan','paketKeluarga'].includes(p.productKey)&&!(options.length&&p.productKey==='paketKeluarga')).map(p=><article key={p.productKey}><h2>{p.title}</h2><strong>{catalogAmount(p.price)?p.price:'Konfirmasi biaya dengan tim'}</strong>
 <PublicInterestAction trackLead captureLead leadType="test_service" className="public-cta" linkKey={p.productKey} service={p.title} label="Ajukan jadwal"/></article>)}
 {options.map(s=>{
  const n=s.paidTests+s.freeTests,total=familyTestPrice(s,promo.settings.minimumPaidTestPrice);
  return <article key={s.key}><h2>{n} peserta · {s.label}</h2><strong>Rp{total.toLocaleString('id-ID')}</strong><p>Rata-rata Rp{Math.round(total/n).toLocaleString('id-ID')} per peserta termasuk bonus. Harga berlaku untuk paket lengkap.</p>
  <PublicInterestAction trackLead captureLead className="public-cta" linkKey="paketKeluarga" service="Paket Tes Keluarga" label="Ajukan paket keluarga" initialScheme={s.key} familyPromo={{minimumPaidTestPrice:promo.settings.minimumPaidTestPrice,schemes:options}}/></article>
 })}
 <Link href="/tes-stifin">Lihat semua layanan dan cara tes →</Link></main><PublicFooter/></div>
}
