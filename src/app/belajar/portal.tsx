'use client';
import Explore from '../explore';
import FreeAccess from '../produk/free-access';
import { accessPresentation, lessonSummary, servicePurchaseGuidance } from '@/lib/learning-presentation';
import Compare from './compare';
import CourseCover from './course-cover';
import { catalogKind, catalogTopic, catalogPrice, catalogSearch, sortCatalogProducts } from '@/lib/public-catalog';
import Link from 'next/link';
import CartButton from '../akun/keranjang/cart-button';
import { productPath } from '@/lib/product-links';
import { useEffect, useState } from 'react';
import MemberMenu from '../akun/components/member-menu';
import { learningAccess, purchaseState, groupLearningGrants } from '@/lib/portal-ui';
import { query, rupiah, date, Notice, Form, Input, EmptyState, StatusBadge, type DataRow } from './ui';
import { readyPaymentUrl } from '@/lib/checkout-payment';
import { purchaseAccess, accessStateLabel } from '@/lib/purchase-access';
const tracks = [
 {name:'Calon promotor',desc:'Persiapan, workshop dan aktivasi alat', keys:['previewPromotor','edukasi-v012-promotor-36','wsl1','wsl2','idDanAlat','edukasi-v012-promotor-37']},
 {name:'Setelah tes',desc:'Baca hasil, kenali pola dan coba kebiasaan baru',keys:['edukasi-v012-fundamental-04','edukasi-v012-fundamental-01','edukasi-v012-fundamental-02','edukasi-v012-fundamental-03',...Array.from({length:14},(_,i)=>'edukasi-v012-personal-'+String(i+5).padStart(2,'0')),'wst']},
 {name:'Bisnis promotor',desc:'Dari prospek pertama hingga arus kas',keys:['edukasi-v012-promotor-37','edukasi-v012-promotor-38','edukasi-v012-promotor-39','edukasi-v012-promotor-40','edukasi-v012-career-31',...['32','33','34','35'].map(id=>'edukasi-v012-business-'+id)]}
];
const tabs = [['classes', 'Akses saya'], ['catalog', 'Katalog'], ['orders', 'Pembelian'], ['certificates', 'Sertifikat'], ['support', 'Bantuan']];
export default function LearningPortal({ contact, ownedIds=[], signedIn, roles = [], initialTab, initialProduct, initialKind }: {
    signedIn: boolean;
    contact?:{name:string;phone:string};
    ownedIds?:number[];
    roles?: readonly string[];
    initialTab?: string;
    initialProduct?: string;
    initialKind?: string;
}) {
    const [tab, setTab] = useState(initialTab && tabs.some(([id]) => id === initialTab) ? initialTab : signedIn ? 'classes' : 'catalog');
    const [now]=useState(Date.now);const [products, setProducts] = useState<DataRow[]>([]), [data, setData] = useState<Record<string, DataRow[]>>({}), [loading, setLoading] = useState(true), [catalogError, setCatalogError] = useState(''), [accountError, setAccountError] = useState(''), [error, setError] = useState(''), [message, setMessage] = useState('');
    const [compared,setCompared]=useState<string[]>([]);
    const comparison=compared.map(key=>products.find(p=>productPath(p)===key)).filter((p):p is DataRow=>!!p);
    const toggleCompare=(key:string)=>setCompared(old=>old.includes(key)?old.filter(k=>k!==key):old.length<3?[...old,key]:old);
    const [orderSearch,setOrderSearch]=useState('');
    const [orderFilter,setOrderFilter]=useState('all');
    const [accessFilter,setAccessFilter]=useState('all');
    const [ownedSearch,setOwnedSearch]=useState(''), [ownedKind,setOwnedKind]=useState('all');
    const [priceFilter,setPriceFilter]=useState('all');
    const [track,setTrack]=useState(-1);
    const [topic,setTopic]=useState('all');
    const [sort,setSort]=useState('default');
    const [search, setSearch] = useState(''), [kindFilter, setKindFilter] = useState(catalogKind(initialKind)), [productFocus, setProductFocus] = useState(initialProduct ?? ''), [whatsappContact,setWhatsappContact]=useState(''), [refresh,setRefresh]=useState(0), [catalogPage,setCatalogPage]=useState(1), [paymentBusy,setPaymentBusy]=useState<number|null>(null);
    function navigate(id: string) { if(id===tab)return;setLoading(true);setTab(id); setError(''); const u = new URL(window.location.href); u.searchParams.set('tab', id); window.history.pushState(null, '', u); }
    useEffect(() => { const sync = () => { const id = new URL(window.location.href).searchParams.get('tab'); const next = signedIn && tabs.some(([t]) => t === id) ? id : signedIn ? 'classes' : 'catalog'; setTab(next || (signedIn ? "classes" : "catalog")); }; window.addEventListener('popstate', sync); return () => window.removeEventListener('popstate', sync); }, [signedIn]);
    function load() {setLoading(true);setRefresh(v=>v+1);}
    async function retryPayment(orderId: number) {
      if (!Number.isSafeInteger(orderId) || orderId < 1 || paymentBusy !== null) return;
      setPaymentBusy(orderId); setError(''); setMessage('');
      try {
        const response = await fetch('/api/learning/payment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId }) });
        const body = await response.json(); if (!response.ok) throw new Error(body.message || 'Link pembayaran belum dapat dibuat.');
        setMessage('Link pembayaran sudah siap. Gunakan tombol Bayar Sekarang pada pesanan.'); load();
      } catch (e) { setError(e instanceof Error ? e.message : 'Link pembayaran belum dapat dibuat.'); }
      finally { setPaymentBusy(null); }
    }
    useEffect(()=>{let active=true;
        const catalog=tab==='catalog'||!signedIn;
        query(catalog?'view=catalog':'view=dashboard&section='+(tab==='classes'?'overview':tab)).then(d=>{if(!active)return;if(catalog){setProducts(d.products);setCompared(old=>old.filter(k=>d.products.some((p:DataRow)=>productPath(p)===k)));setCatalogError('');}else{setData(d);setWhatsappContact(String(d.whatsappContact||''));setAccountError('');}})
          .catch(()=>{if(!active)return;if(catalog)setCatalogError('Katalog belum dapat dimuat. Silakan coba kembali.');else setAccountError('Data akun belum dapat dimuat. Coba kembali atau masuk ulang.');})
          .finally(()=>{if(active)setLoading(false);});
        return()=>{active=false;};
    },[signedIn,tab,refresh]);

    const needsPayment=(data.purchases??[]).some(p=>{
      const state=purchaseState(p);
      return ['unpaid','partial'].includes(state)||(['paid','active'].includes(state)&&['waiting','incomplete'].includes(purchaseAccess(p).state));
    });
    useEffect(() => {
      if (!signedIn || tab !== 'orders'||!needsPayment||loading||accountError) return;
      const timer = window.setInterval(() => { if (document.visibilityState === 'visible') setRefresh(value => value + 1); }, 12000);
      return () => window.clearInterval(timer);
    }, [signedIn, tab,needsPayment,loading,accountError]);
    const grants = groupLearningGrants(data.grants ?? []), activeGrants = grants.filter(g => learningAccess(g).active), purchases = data.purchases ?? [], unpaid = purchases.filter(p => ['unpaid', 'partial'].includes(purchaseState(p)));
    const visibleOrders = purchases.filter(p=>{
        const name = (p.snapshot as DataRow|null)?.title ?? '';
        if (!String([p.number,name].join(' ')).toLowerCase().includes(orderSearch.trim().toLowerCase())) return false;
        const state = purchaseState(p);
        if (orderFilter==='due') return ['unpaid','partial'].includes(state);
        if (orderFilter==='complete') return ['paid','active'].includes(state);
        if (orderFilter==='closed') return ['cancelled','refunded','partial_refund'].includes(state);
        return true;
    });

    const summary = data.summary?.[0];
    const visibleGrants = grants.filter(g => (accessFilter === 'all' || learningAccess(g).active === (accessFilter === 'active')) && (ownedKind==='all'||g.kind===ownedKind) && String(g.title??'').toLocaleLowerCase().includes(ownedSearch.trim().toLocaleLowerCase()));
    const continueItem=activeGrants.find(g=>{
      const stats=lessonSummary(g.required_lessons,(data.progress??[]).filter(p=>String(p.product_id)===String(g.product_id)));
      return g.kind!=='ebook'&&stats.total>0&&!stats.finished&&(stats.done>0||Number(g.last_lesson_id)>0)
    });
    const visibleError = loading?'':tab === 'catalog' ? catalogError : accountError;
    const topics = [['all','Semua kebutuhan'],['service','Layanan STIFIn'],['personal','Pengembangan diri'],['parenting','Parenting'],['couple','Keluarga'],['business','Bisnis & karier'],['partner','Kemitraan']];
    const rank=(p:DataRow)=>tracks[track]?.keys.indexOf(String(p.source_product_key||p.slug))??-1;
    const candidates = Array.from(new Map(products.map(p=>[p.slug||p.source_product_key?productPath(p):String(p.id),p])).values()).filter(p => (track<0||rank(p)>=0) && (topic==='all'||catalogTopic(p)===topic) && (priceFilter==='all'||(catalogPrice(p)!==null&&(priceFilter==='free'?catalogPrice(p)===0:catalogPrice(p)!>0))) && catalogSearch(p,search));
    const kindOf=(p:DataRow)=>p.source_product_key?'service':String(p.kind);
    const counts=new Map<string,number>();
    for(const p of candidates) counts.set(kindOf(p),(counts.get(kindOf(p))??0)+1);
    const matchingProducts=candidates.filter(p=>(!productFocus || p.slug===productFocus || p.source_product_key===productFocus) && (kindFilter==='all'||kindOf(p)===kindFilter));
    const orderedProducts = track>=0&&sort==='default'?[...matchingProducts].sort((a,b)=>rank(a)-rank(b)):sortCatalogProducts(matchingProducts, sort);
    const catalogPages=Math.max(1,Math.ceil(matchingProducts.length/12)),page=Math.min(catalogPage,catalogPages),visibleProducts=orderedProducts.slice((page-1)*12,page*12);
    return <main className="learning-app lr-commerce-portal"><header className="lr-topbar"><Link href="/" className="lr-brand">KonsepSTIFIn</Link><div className="lr-actions">{!signedIn&&<Explore/>}{signedIn ? <Link href="/akun">Akun saya ↗</Link> : <><Link href="/akun/login?next=%2Fbelajar%3Ftab%3Dclasses">Masuk</Link><Link className="lr-button" href="/akun/daftar">Daftar peserta</Link></>}</div></header>
 {signedIn && <MemberMenu roles={roles} active={'/belajar?tab='+tab}/>}
 <header className="lr-heading v3-study-title">
 <div><span className="lr-eyebrow">KONSEP STIFIn · {signedIn?'RUANG BELAJAR':'KATALOG'}</span>
 <h1>{tab==='catalog'?'Mau belajar apa hari ini?':tab==='classes'?'Kelas dan e-book saya':tabs.find(t=>t[0]===tab)?.[1]}</h1>
 {tab==='catalog'&&<p>{{service:'Pilih jenis tes atau workshop lalu konfirmasikan jadwal dengan tim.',course:'Buka silabus kelas sebelum mendaftar. Setelah terdaftar, lanjutkan di Akses saya.',ebook:'Pilih bacaan, periksa masa akses, lalu buka di Akses saya.',bundle:'Periksa kelas yang termasuk dalam paket sebelum mendaftar.'}[kindFilter]??'Pilih jalur belajar atau telusuri layanan, kelas, dan e-book.'}</p>}</div>
  {tab==='catalog'?<a className="lr-button" href="#hasil-katalog">Lihat pilihan ↓</a>:<button onClick={()=>navigate('catalog')}>Jelajahi katalog →</button>}
 </header>
 {signedIn&&<nav className="nav17" aria-label="Jalan pintas"><Link href="/akun/ebook">Ebook</Link><Link href="/akun/aktivitas">Aktivitas saya</Link><Link href="/akun/keranjang">Keranjang</Link></nav>}
 {signedIn&&<nav className="study-tabs" aria-label="Ruang belajar">{tabs.map(([id,label])=><button key={id} aria-current={id===tab?'page':undefined} onClick={()=>navigate(id)}>{label}</button>)}</nav>}
 {tab==='catalog'&&kindFilter==='all'&&<section aria-label="Jalur belajar" className="academy-paths">{tracks.map((t,i)=><button key={t.name} aria-pressed={track===i} onClick={()=>{setTrack(track===i?-1:i);setSearch('');setProductFocus('');setTopic('all');setKindFilter('all');setPriceFilter('all');setSort('default');setCatalogPage(1)}}><small>JALUR 0{i+1}</small><strong>{t.name}</strong><span>{t.desc}</span></button>)}</section>}
 {tab==='catalog'&&<div className="study-tabs" role="group" aria-label="Jenis produk">
 {Object.entries({all:'Semua',course:'E-course',ebook:'E-book',webinar:'Webinar',bundle:'Paket kelas',service:'Layanan',consultation:'Konsultasi'}).map(([id,label])=>
 <button key={id} aria-pressed={kindFilter===id} onClick={()=>{setTrack(-1);setKindFilter(id);setProductFocus('');setCatalogPage(1)}}>{label}{!loading&&!catalogError&&<span className="ks-kind-count"> {id==='all'?candidates.length:counts.get(id)??0}</span>}</button>)}

 <button onClick={()=>{setKindFilter('all');setTopic('all');setPriceFilter('all');setCatalogPage(1);setProductFocus('');setSearch('');setSort('default');setTrack(-1)}}>Hapus filter</button>
 </div>}
 <Notice message={error} error/><Notice message={message}/>


 {loading && <div className="lr-skeleton" role="status">Memuat kelas dan data akun…</div>}
 {visibleError && <div className="lr-card"><Notice message={visibleError} error/><div className="lr-actions"><button className="lr-secondary" disabled={loading} onClick={load}>Coba lagi</button>{signedIn && <Link href="/akun/login?next=%2Fbelajar%3Ftab%3Dclasses">Masuk ulang</Link>}</div></div>}
 {signedIn&&tab==='classes'&&<details className="lr-card"><summary>Akses belum muncul setelah membayar?</summary><p>Periksa akun pembelian dan status pesanan. Jika sudah lunas, siapkan nomor pesanan untuk tim bantuan. Hindari pembayaran ulang.</p><button type="button" onClick={()=>navigate('orders')}>Cek pembelian</button> <button type="button" onClick={()=>navigate('support')}>Minta bantuan</button></details>}
 {signedIn&&tab==='classes'&&!loading&&!accountError&&continueItem&&<section className="ks-resume14"><div><small>LANJUTKAN KELAS</small><h2>{String(continueItem.title)}</h2></div><Link href={'/belajar/kelas/'+continueItem.product_id}>Buka kembali →</Link></section>}
 {signedIn&&tab==='classes'&&!loading&&!accountError&&<section className="lr-member-summary" aria-label="Ringkasan akses"><article><small>Total pembelian</small><strong>{Number(summary?.purchases ?? purchases.length)}</strong><button className="lr-secondary" onClick={()=>navigate('orders')}>Lihat transaksi</button></article><article><small>Produk dimiliki</small><strong>{Number(summary?.products ?? grants.length)}</strong></article><article><small>Akses aktif</small><strong>{Number(summary?.active ?? activeGrants.length)}</strong></article><article><small>Menunggu pembayaran</small><strong>{Number(summary?.unpaid ?? unpaid.length)}</strong><button className="lr-secondary" onClick={()=>navigate('orders')}>Lihat pembelian</button></article></section>}
 {signedIn&&tab==='classes'&&<section><div className="lr-section-title"><div><h2>Area member · Produk saya</h2><Link href="/akun/ebook">Perpustakaan ebook →</Link><p className="lr-muted">{loading||accountError?'—':activeGrants.length} produk dengan akses aktif{!loading&&!accountError&&unpaid.length ? ` · ${unpaid.length} pembelian menunggu pelunasan` : ''}</p></div><button className="lr-refresh" onClick={load} disabled={loading}>Perbarui data ↻</button></div>
 {!loading && !accountError && !grants.length && <EmptyState title="Mulai perjalanan belajar Anda" description="Kelas yang Anda daftarkan akan muncul di sini. Pilih kelas di katalog untuk mulai belajar."><button onClick={() => navigate('catalog')}>Lihat katalog kelas →</button></EmptyState>}
 {!loading&&!accountError&&grants.length>0&&<div className="lr-catalog-topics" aria-label="Filter akses">{[['all','Semua akses'],['active','Aktif'],['inactive','Tidak aktif']].map(([id,label])=><button key={id} aria-pressed={accessFilter===id} className={accessFilter===id?'':'lr-secondary'} onClick={()=>setAccessFilter(id)}>{label}</button>)}</div>}
 {!loading&&!accountError&&grants.length>0&&<div className="lr-owned-filters"><label>Cari produk saya<input type="search" value={ownedSearch} onChange={e=>setOwnedSearch(e.target.value)} placeholder="Judul produk"/></label><label>Jenis produk<select value={ownedKind} onChange={e=>setOwnedKind(e.target.value)}><option value="all">Semua</option><option value="course">E-course</option><option value="ebook">Ebook</option><option value="webinar">Webinar</option><option value="consultation">Konsultasi</option><option value="bundle">Bundel</option></select></label><button className="lr-secondary" onClick={()=>{setOwnedSearch('');setOwnedKind('all');setAccessFilter('all');}}>Reset filter</button></div>}
 {!loading&&!accountError&&grants.length>0&&!visibleGrants.length&&<EmptyState title="Tidak ada akses pada filter ini" description="Pilih filter lain untuk melihat produk Anda."/>}
 <div className="lr-grid lr-owned-grid">{!loading&&!accountError&&visibleGrants.map(g => { const {total,done,percent}=lessonSummary(g.required_lessons,(data.progress ?? []).filter(p=>Number(p.product_id)===Number(g.product_id))); const access = learningAccess(g); return <article className="lr-card" key={String(g.product_id)}><CourseCover showTitle={false} coverUrl={g.cover_url} title={g.title} kind={g.kind}/><StatusBadge value={access.active ? 'active' : g.status === 'active' ? 'expired' : g.status}/><h3 style={{ marginTop: 12 }}>{String(g.title)}</h3><span className="lr-eyebrow">{g.kind==='ebook'?'E-book':g.source_product_key?'Workshop':g.kind==='course'?'E-course':g.kind==='bundle'?'Paket kelas':'Produk'}</span><p className="lr-muted">{g.expires_at ? 'Akses sampai ' + date(g.expires_at) : 'Tanpa batas waktu'}</p>{g.kind !== 'ebook' && <><div className="lr-progress-label"><span>{total ? `${done} dari ${total} materi wajib` : 'Belum ada materi wajib'}</span>{total > 0 && <b>{percent}%</b>}</div>{total > 0 && <progress aria-label={'Progres ' + g.title} value={done} max={total}/>}</>}<div className="lr-course-actions">{access.active ? <Link className="lr-button" href={'/belajar/kelas/'+g.product_id+(Number(g.last_lesson_id)>0?'?materi='+Number(g.last_lesson_id):'')}>{g.kind === 'course' && done ? 'Lanjutkan belajar' : accessPresentation(g.source_product_key?'course':g.kind).action} →</Link> : <Link className="lr-button lr-secondary" href="/belajar?tab=support">Minta bantuan akses</Link>}</div>{!access.active && <p className="lr-budget-note">Akses belum aktif. Hubungi pengelola melalui menu Bantuan.</p>}</article>; })}</div>

 </section>}
 {signedIn&&tab==='classes'&&<section className="lr-card"><h2>Langkah berikutnya</h2><div className="lr-actions"><Link className="lr-button" href="/tes-stifin">Daftar tes STIFIn</Link><Link className="lr-button lr-secondary" href="/jadi-promotor">Pelajari jalur promotor</Link>{roles.some(r=>r==='promoter'||r==='affiliate')?<Link className="lr-button lr-secondary" href="/akun/mitra">Area mitra</Link>:<Link className="lr-button lr-secondary" href="/affiliate">Pelajari afiliasi</Link>}</div></section>}
 {(!signedIn||tab==='catalog')&&<section><div className="lr-section-title"><div><h2>Temukan produk</h2><p role="status" className="lr-muted">{loading?'Memuat katalog…':catalogError?'Katalog belum tersedia':matchingProducts.length+' produk ditemukan'}</p></div></div><div className="lr-catalog-topics" aria-label="Kebutuhan Anda">{topics.map(([id,label])=><button key={id} aria-pressed={topic===id} className={topic===id?'':'lr-secondary'} onClick={()=>{setTopic(id);setCatalogPage(1);}}>{label}</button>)}</div><div className="lr-search"><label><span className="lr-eyebrow">CARI PRODUK</span><input type="search" placeholder="Personal, keluarga, ebook, atau kelas…" value={search} onChange={e => {setSearch(e.target.value);setCatalogPage(1);}}/></label><label>Harga<select value={priceFilter} onChange={e=>{setPriceFilter(e.target.value);setCatalogPage(1);}}><option value="all">Semua harga</option><option value="free">Gratis</option><option value="paid">Berbayar</option></select></label><label>Urutkan<select value={sort} onChange={e=>{setSort(e.target.value);setCatalogPage(1);}}><option value="default">Urutan katalog</option><option value="title">Nama A–Z</option><option value="price">Harga terendah</option><option value="price-desc">Harga tertinggi</option></select></label></div>{productFocus && <p className="lr-inline-notice">Menampilkan produk pilihan. <button className="lr-secondary" onClick={() => {setProductFocus('');setCatalogPage(1);}}>Lihat semua produk</button></p>}
 {!loading && !catalogError && !visibleProducts.length && <EmptyState title={products.length ? 'Produk tidak ditemukan' : 'Kelas sedang disiapkan'} description={products.length ? 'Coba gunakan kata kunci yang berbeda atau reset filter.' : 'Pengelola akan menerbitkan kelas setelah materi dan pendaftaran siap.'}/>}
 {!loading&&!catalogError&&<Compare items={comparison} remove={toggleCompare} reset={()=>setCompared([])}/>}
 <div id="hasil-katalog" className="lr-grid lr-catalog-grid">{!loading&&!catalogError&&visibleProducts.map(p => <article className="lr-card" key={productPath(p)}><CourseCover showTitle={false} coverUrl={p.cover_url} title={p.title} kind={p.kind} service={Boolean(p.source_product_key)}/><span className="lr-eyebrow">{p.source_product_key?'Layanan':p.kind==='course'?'E-course':p.kind==='ebook'?'Ebook':p.kind==='webinar'?'Webinar':p.kind==='bundle'?'Paket kelas':p.kind==='consultation'?'Konsultasi':'Produk digital'}</span><h3>{String(p.title)}</h3>{catalogPrice(p)!==null&&Number(p.compare_at_price)>Number(p.price)&&<span className="ks-saving">Hemat {rupiah(Number(p.compare_at_price)-Number(p.price))}</span>}<p className="lr-catalog-description">{String(p.description??'')}</p>{Number(p.compare_at_price) > Number(p.price) && <p className="lr-muted">Total satuan <s>{rupiah(p.compare_at_price)}</s></p>}<div className="lr-price">{catalogPrice(p)===null ? 'Konfirmasi harga' : catalogPrice(p)===0 ? 'Gratis' : rupiah(p.price)}</div><p className="lr-muted">{p.source_product_key ? String(p.price_note || 'Jadwal dikonfirmasi pengelola') : p.access_days ? `${p.access_days} hari akses` : 'Durasi sesuai ketentuan produk'}</p><label className="v4-check"><input type="checkbox" checked={compared.includes(productPath(p))} disabled={compared.length>=3&&!compared.includes(productPath(p))} onChange={()=>toggleCompare(productPath(p))} aria-label={'Bandingkan '+p.title}/>Bandingkan</label><div className="lr-catalog-actions">{signedIn&&!p.source_product_key&&ownedIds.includes(Number(p.id))?<Link className="lr-button" href={['course','ebook'].includes(String(p.kind))?'/belajar/kelas/'+p.id:'/belajar?tab=classes'}>Buka akses saya →</Link>:signedIn&&contact?.name&&contact.phone&&!p.source_product_key&&catalogPrice(p)===0&&['course','ebook'].includes(String(p.kind))?<FreeAccess id={Number(p.id)} contact={contact} path={productPath(p)}/>:<>{signedIn&&!p.source_product_key&&Number(p.price)>0&&<CartButton id={p.id}/>}{!p.source_product_key&&catalogPrice(p)!==null&&<Link className="lr-button" href={productPath(p)+'?checkout=1'}>{catalogPrice(p)===0?'Dapatkan gratis':'Beli sekarang'}</Link>}</>}<Link className="lr-button lr-secondary" href={productPath(p)}>{p.source_product_key?'Lihat layanan':p.kind==='course'?'Lihat materi':p.kind==='ebook'?'Detail e-book':'Lihat rincian'} →</Link></div></article>)}</div>
 {catalogPages>1&&<nav className="lr-pagination" aria-label="Halaman katalog"><button className="lr-secondary" disabled={page<=1} onClick={()=>{setCatalogPage(page-1);document.getElementById("hasil-katalog")?.scrollIntoView?.()}}>← Sebelumnya</button><span>Halaman {page} dari {catalogPages} · {matchingProducts.length} produk</span><button className="lr-secondary" disabled={page>=catalogPages} onClick={()=>{setCatalogPage(page+1);document.getElementById("hasil-katalog")?.scrollIntoView?.()}}>Berikutnya →</button></nav>}


 </section>}
 {signedIn&&tab==='orders'&&<section><div className="lr-section-title"><div><h2>Pembelian saya</h2><p className="lr-muted">Gunakan tautan resmi pada pesanan. Status diperbarui setelah pembayaran terverifikasi.</p></div><button className="lr-secondary" onClick={load} disabled={loading}>Perbarui status ↻</button></div>{!loading && !accountError && !purchases.length && <EmptyState title="Belum ada pembelian" description="Pesanan dan pendaftaran gratis Anda akan tercatat di sini."><button onClick={() => navigate('catalog')}>Lihat katalog</button></EmptyState>}
 {!loading&&!accountError&&purchases.length>0&&<>
   <div className="lr-fields">
     <label>Cari pesanan<input type="search" placeholder="Nomor atau nama produk" value={orderSearch} onChange={e=>setOrderSearch(e.target.value)}/></label>
     <label>Status pesanan<select value={orderFilter} onChange={e=>setOrderFilter(e.target.value)}>
       <option value="all">Semua status</option><option value="due">Belum lunas ({unpaid.length})</option>
       <option value="complete">Lunas atau gratis</option><option value="closed">Dibatalkan atau dikembalikan</option>
     </select></label>
   </div>
   <p className="lr-muted" role="status">{visibleOrders.length} dari {purchases.length} pembelian terbaru
    {(orderSearch||orderFilter!=='all')&&<button className="lr-secondary" onClick={()=>{setOrderFilter('all');setOrderSearch('')}}>Hapus filter</button>}</p>
 </>}
 {!loading&&!accountError&&visibleOrders.map(p => { const doit=p.doit as DataRow | null, expires=doit?.expires ?? p.moota_expires_at, expired=doit && (doit.status==='expired'||(expires&&Date.parse(String(expires))<=now)), total = Number(p.total), balance = Number(p.balance), remaining = Math.max(0, total - balance), state = purchaseState(p), payable = ['unpaid', 'partial'].includes(state), paymentUrl = readyPaymentUrl({paymentSetupStatus:'ready',paymentStatus:state,paymentUrl:doit ? (doit.status==='pending' ? doit.url : null) : p.moota_payment_url,paymentExpiresAt:expires}), invoiceStatus = String(p.moota_invoice_status ?? 'not_created'), access=purchaseAccess(p), guidance = servicePurchaseGuidance(p.snapshot,state); return <article className="lr-card" key={String(p.id)}><div className="lr-section-title"><div><span className="lr-eyebrow">{String(p.number ?? 'PENDAFTARAN GRATIS')}</span><h3>{String((p.snapshot as DataRow | null)?.title ?? 'Produk')}</h3></div>{Boolean(doit)&&<small>Doit.id</small>}<StatusBadge value={state}/></div><div className="lr-payment"><p>Total <strong>{rupiah(p.total)}</strong></p><p>Terverifikasi <strong>{rupiah(p.balance)}</strong></p>{payable && remaining > 0 && <p>Sisa tagihan <strong>{rupiah(remaining)}</strong></p>}</div>{(state==='paid'||state==='active')&&!guidance&&<div className="lr-inline-notice"><strong>{accessStateLabel[access.state]}</strong>{access.expected>1&&<p>{access.active} dari {access.expected} akses aktif.</p>}{access.state==='active'?<p><Link className="lr-button" href={access.productId?'/belajar/kelas/'+access.productId:'/belajar?tab=classes'}>{access.productId?'Buka produk':'Lihat akses paket'} →</Link></p>:<p>{access.state==='waiting'||access.state==='incomplete'?'Pembayaran tercatat; tunggu penerbitan akses. Jangan membayar lagi.':'Periksa akses atau hubungi bantuan jika materi belum tersedia.'} <Link href="/belajar?tab=classes">Akses saya</Link> · <Link href="/belajar?tab=support">Bantuan</Link></p>}</div>}{guidance&&<section className="lr-inline-notice"><h4>{guidance.heading}</h4><p>{guidance.message}</p><Link className="lr-button lr-secondary" href={guidance.href}>{guidance.action}</Link></section>}{payable && remaining > 0 && (paymentUrl ? <div className="lr-inline-notice"><p>Link pembayaran resmi sudah tersedia. Bayar melalui {doit ? "Doit.id" : "Moota"} agar status pesanan diperbarui otomatis.</p><p>{expires ? `Batas pembayaran: ${date(expires)}.` : ''}</p><a className="lr-button" href={paymentUrl} target="_blank" rel="noopener noreferrer">Bayar Sekarang ↗</a>{whatsappContact&&<p><a href={`https://wa.me/${whatsappContact}?text=${encodeURIComponent(`Assalamu'alaikum, saya ingin menerima instruksi untuk pesanan ${String(p.number)} di KonsepSTIFIn.`)}`} target="_blank" rel="noopener noreferrer">Mulai chat WhatsApp untuk instruksi ↗</a></p>}</div> : expired ? <p>Tagihan Doit.id kedaluwarsa. Hubungi admin dengan nomor pesanan sebelum membayar kembali.</p> : p.retry_disabled===true ? <p>Penerbitan tautan baru sedang dijeda. Simpan nomor pesanan dan <Link href="/belajar?tab=support">hubungi pengelola</Link>.</p> : invoiceStatus === 'unknown' ? <div className="lr-inline-notice"><strong>Tagihan perlu diperiksa.</strong><p>Konfirmasi status di Moota sebelum membuat tagihan baru agar tidak terjadi tagihan ganda. Hubungi admin dengan nomor pesanan {String(p.number)}.</p></div> : <div className="lr-inline-notice"><p>Link pembayaran belum tersedia. Jangan transfer manual dulu. Anda dapat mencoba membuat link kembali.</p>{Boolean(p.moota_invoice_error) && <p className="lr-budget-note">Status terakhir: {String(p.moota_invoice_error)}</p>}<button className="lr-button" disabled={paymentBusy!==null} onClick={()=>void retryPayment(Number(p.order_id))}>{paymentBusy===Number(p.order_id)?'Menyiapkan link…':'Coba buat link pembayaran lagi'}</button>{whatsappContact&&<p><a href={`https://wa.me/${whatsappContact}?text=${encodeURIComponent(`Assalamu'alaikum, link pembayaran untuk pesanan ${String(p.number)} belum muncul. Mohon bantuan.`)}`} target="_blank" rel="noopener noreferrer">Hubungi admin melalui WhatsApp ↗</a></p>}</div>)}</article>; })}
 </section>}
 {signedIn&&tab==='certificates'&&<section><h2>Sertifikat saya</h2>{!loading && !accountError && !data.certificates?.length && <EmptyState title="Belum ada sertifikat" description="Selesaikan materi wajib kelas. Sertifikat akan muncul setelah syarat penerbitan terpenuhi."/>}{!loading&&!accountError&&(data.certificates ?? []).map(c => <article className="lr-card" key={String(c.code)}><span className="lr-eyebrow">{String(c.code).startsWith('KS-RPL-')?'PENGAKUAN PROMOTOR':'SERTIFIKAT PENYELESAIAN'}</span><h3>{String(c.program_name)}</h3><p>{String(c.participant_name)}</p><p className="lr-muted">{date(c.issued_at)}</p><Link className="lr-button lr-secondary" href={'/sertifikat/' + c.code}>{c.revoked_at ? 'Lihat status pencabutan' : 'Lihat & cetak sertifikat'} ↗</Link>{!!c.ks_template&&!c.revoked_at&&<a className="lr-button" href={'/api/v15?cert='+c.code}>Unduh PDF</a>}</article>)}</section>}
 {signedIn&&tab==='support'&&<section><h2>Bantuan dan pemberitahuan</h2><Form title="Ajukan bantuan" actionName="ticket" onDone={load}><Input name="subject" label="Subjek (sertakan nomor pesanan atau kelas)"/><label>Ceritakan kendala Anda<textarea name="message" required maxLength={5000}/></label></Form>{!loading && !accountError && !data.tickets?.length && <EmptyState title="Belum ada permintaan bantuan" description="Gunakan formulir di atas jika Anda membutuhkan bantuan terkait kelas atau pembayaran."/>}{!loading&&!accountError&&(data.tickets ?? []).map(t => <article className="lr-card" key={String(t.id)}><StatusBadge value={t.state}/><h3 style={{ marginTop: 12 }}>#{String(t.id)} · {String(t.subject)}</h3><p>{String(t.message)}</p><div className="lr-inline-notice"><b>Jawaban pengelola</b><p>{String(t.reply || 'Permintaan Anda menunggu jawaban pengelola.')}</p></div></article>)}<h3 style={{ marginTop: 24 }}>Pemberitahuan terbaru</h3>{!loading&&!accountError&&(data.notifications ?? []).map((n, i) => <div className="lr-card" key={i}><p>{String(n.message)}</p><small className="lr-muted">{date(n.created_at)}</small></div>)}</section>}
 </main>;
}
