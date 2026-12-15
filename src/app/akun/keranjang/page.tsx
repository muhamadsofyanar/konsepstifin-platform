import Link from 'next/link';
import {redirect} from 'next/navigation';
import {memberCart} from '@/lib/member-cart';
import {getAccountPrincipal} from '@/lib/identity/server';
import {getDatabaseClient} from '@/lib/article-store';
import {productPath} from '@/lib/product-links';
import MemberMenu from '../components/member-menu';
import CartButton from './cart-button';
const money=(n:number)=>'Rp'+n.toLocaleString('id-ID');
export default async function Cart(){
 const p=await getAccountPrincipal();
 if(!p?.active||!p.sessionValid)redirect('/akun/login?next=%2Fakun%2Fkeranjang');
 const {ids}=await memberCart(p.userId);
 const rows=ids.length?await getDatabaseClient()`SELECT p.id,p.slug,p.title,p.price,
 EXISTS(SELECT 1 FROM learning_grants g WHERE g.user_id=${p.userId} AND g.product_id=p.id AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now())) AS owned
 FROM learning_products p WHERE p.id=ANY(string_to_array(${ids.join(',')},',')::bigint[]) AND p.state='published' AND p.source_product_key IS NULL`: [];
 const total=rows.reduce((n,r)=>n+(r.owned?0:Number(r.price)),0);
 return <main className="portal-shell"><MemberMenu roles={p.roles} active="/akun/keranjang"/>
 <section className="hub17"><small>PRODUK DIGITAL</small><h1>Keranjang saya</h1>
 {!ids.length?<p>Keranjang kosong. Pilih produk dari katalog untuk disimpan di sini.</p>:<>
 <p>Bayar tiap produk secara terpisah. Kupon dan jumlah akhir diperiksa saat checkout.</p>
 {ids.map(id=>{const r=rows.find(x=>Number(x.id)===id);return <article key={id}><strong>{r?.title||'Produk tidak tersedia'}</strong>
 {r&&(r.owned?<Link href="/belajar?tab=classes">Sudah dimiliki · Buka akses</Link>:<><span>{money(Number(r.price))}</span><Link href={productPath({slug:r.slug})+'?checkout=1'}>Checkout →</Link></>)}<CartButton id={id} remove/></article>})}
 <h2>Total sebelum kupon · {money(total)}</h2></>}
 <nav><Link href="/belajar?tab=catalog">Pilih produk</Link><Link href="/belajar?tab=orders">Pembelian saya</Link></nav>
 <p>Keranjang disimpan di browser ini selama 30 hari sejak perubahan terakhir.</p></section></main>
}
