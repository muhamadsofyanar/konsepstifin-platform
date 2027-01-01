'use client';
import {useReturnPosition} from "../akun/components/return-position";
import StudyLinks from './study-links';
import Explore from '../explore';
import ManualTransfer from './manual-transfer';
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
export default function LearningPortal({ owner="",notes=[],contact, ownedIds=[], signedIn, roles = [], initialTab, initialProduct, initialKind }: {
    owner?:string;
    notes?:{product:string;lesson:string;title:string}[]|null;
    signedIn: boolean;
    contact?:{name:string;phone:string};
    ownedIds?:number[];
    roles?: readonly string[];
    initialTab?: string;
    initialProduct?: string;
    initialKind?: string;
}) {
    const tab = signedIn && initialTab && tabs.some(([id])=>id===initialTab) ? initialTab : signedIn ? 'classes' : 'catalog';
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


    const [notesOpen,setNotesOpen]=useState(false);
    const remember=useReturnPosition(tab==='classes'||tab==='catalog'||tab==='orders'?owner:"",!loading&&!accountError&&!catalogError,
      {orderFilter,orderSearch,notesOpen:Number(notesOpen),ownedSearch,ownedKind,accessFilter,search,priceFilter,track,topic,sort,kindFilter,catalogPage},
      s=>{setOrderFilter(s.orderFilter);setOrderSearch(s.orderSearch);setNotesOpen(!!s.notesOpen);setOwnedSearch(s.ownedSearch);setOwnedKind(s.ownedKind);setAccessFilter(s.accessFilter);setSearch(s.search);setPriceFilter(s.priceFilter);setTrack(s.track);setTopic(s.topic);setSort(s.sort);setKindFilter(s.kindFilter);setCatalogPage(s.catalogPage)});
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
        query(catalog?'view=catalog':'view=dashboard&section='+tab).then(d=>{if(!active)return;if(catalog){setProducts(d.products);setCompared(old=>old.filter(k=>d.products.some((p:DataRow)=>productPath(p)===k)));setCatalogError('');}else{setData(d);setWhatsappContact(String(d.whatsappContact||''));setAccountError('');}})
          .catch(()=>{if(!active)return;if(catalog)setCatalogError('Katalog belum dapat dimuat. Silakan coba kembali.');else setAccountError('Data akun belum dapat dimuat. Coba kembali atau masuk ulang.');})
          .finally(()=>{if(active)setLoading(false);});
        return()=>{active=false;};
    },[signedIn,tab,refresh]);

    const preparing = (p: DataRow) =>
      ['paid','active'].includes(purchaseState(p)) &&
      ['waiting','incomplete'].includes(purchaseAccess(p).state);
    const needsPayment=(data.purchases??[]).some(p=>{
      const state=purchaseState(p);
      return ['unpaid','partial'].includes(state)||preparing(p);
    });
    useEffect(() => {
      if (!signedIn || tab !== 'orders'||!needsPayment||loading||accountError) return;
      const timer = window.setInterval(() => { if (document.visibilityState === 'visible') setRefresh(value => value + 1); }, 12000);
      return () => window.clearInterval(timer);
    }, [signedIn, tab,needsPayment,loading,accountError]);
    const grants = groupLearningGrants(data.grants ?? []), activeGrants = grants.filter(g => learningAccess(g).active), purchases = data.purchases ?? [], unpaid = purchases.filter(p => ['unpaid', 'partial'].includes(purchaseState(p)));
    const waiting = purchases.filter(preparing).length;
    const visibleOrders = purchases.filter(p=>{
        const name = (p.snapshot as DataRow|null)?.title ?? '';
        if (!String([p.number,name].join(' ')).toLowerCase().includes(orderSearch.trim().toLowerCase())) return false;
        const state = purchaseState(p);
        if (orderFilter==='due') return ['unpaid','partial'].includes(state);
        if (orderFilter==='waiting') return preparing(p);
        if (orderFilter==='complete') return ['paid','active'].includes(state);
        if (orderFilter==='closed') return ['cancelled','refunded','partial_refund'].includes(state);
        return true;
    });


    const visibleGrants = grants.filter(g => (accessFilter === 'all' || learningAccess(g).active === (accessFilter === 'active')) && (ownedKind==='all'||g.kind===ownedKind) && String(g.title??'').toLocaleLowerCase().includes(ownedSearch.trim().toLocaleLowerCase()));
    const continueItem=activeGrants.find(g=>{
      const stats=lessonSummary(g.required_lessons,(data.progress??[]).filter(p=>String(p.product_id)===String(g.product_id)));
      return g.kind!=='ebook'&&stats.total>0&&!stats.finished&&(stats.done>0||Number(g.last_lesson_id)>0)
    });
    const orderedGrants=continueItem&&visibleGrants.includes(continueItem)?[continueItem,...visibleGrants.filter(g=>g!==continueItem)]:visibleGrants;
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
    const advanced = topic!=='all'||priceFilter!=='all'||sort!=='default'||track>=0;
    const filtered = advanced||!!search||kindFilter!=='all'||!!productFocus;
    return <main onClickCapture={remember} className="learning-app lr-commerce-portal">{!signedIn&&<header className="lr-topbar"><Link href="/" className="lr-brand">KonsepSTIFIn</Link><div className="lr-actions"><Explore/><Link href="/akun/login?next=%2Fbelajar%3Ftab%3Dclasses">Masuk</Link><Link className="lr-button" href="/akun/daftar">Daftar peserta</Link></div></header>}
 {signedIn && <MemberMenu roles={roles} active={'/belajar?tab='+tab}/>}
 <header className={signedIn?"ks-learning-title":"lr-heading v3-study-title"}>
 <div>{!signedIn&&<span className="lr-eyebrow">KONSEP STIFIn · KATALOG</span>}
 <h1>{tab==='catalog'?(signedIn?'Jelajahi':'Katalog'):tab==='classes'?'Koleksi saya':tab==='orders'?'Pembelian saya':tab==='certificates'?'Sertifikat saya':'Bantuan kelas dan pembelian'}</h1>
 {tab==='classes'&&!loading&&!accountError&&!!grants.length&&<p role="status">{activeGrants.length} akses aktif{grants.length>activeGrants.length&&' · '+(grants.length-activeGrants.length)+' tidak aktif'}</p>}
 {tab==='catalog'&&<p>{signedIn?'Pilih kelas, bacaan, atau layanan STIFIn.':'Jelajahi pilihan tanpa akun. Masuk atau daftar untuk mulai belajar.'}</p>}</div>
  {tab==='classes'?<button className="lr-refresh" onClick={load} disabled={loading}>Perbarui data ↻</button>:null}
 </header>


 {signedIn && tab!=='catalog' && <StudyLinks active={tab}/>}
 {tab==='catalog'&&<div className="study-tabs" role="group" aria-label="Jenis produk">
 {Object.entries({all:'Semua',course:'E-course',ebook:'E-book',webinar:'Webinar',bundle:'Paket kelas',service:'Layanan',consultation:'Konsultasi'}).filter(([id])=>id==='all'||kindFilter===id||counts.has(id)).map(([id,label])=>
 <button key={id} aria-pressed={kindFilter===id} onClick={()=>{setTrack(-1);setKindFilter(id);setProductFocus('');setCatalogPage(1)}}>{label}{!loading&&!catalogError&&<span className="ks-kind-count"> {id==='all'?candidates.length:counts.get(id)??0}</span>}</button>)}

 {filtered&&<button onClick={()=>{setKindFilter('all');setTopic('all');setPriceFilter('all');setCatalogPage(1);setProductFocus('');setSearch('');setSort('default');setTrack(-1)}}>Hapus filter</button>}
 </div>}
 <Notice message={error} error/><Notice message={message}/>


 {loading && <div className="lr-skeleton" role="status">{tab==='classes'?'Menyiapkan koleksi Anda…':tab==='orders'?'Mencari pesanan Anda…':'Sebentar, ya…'}</div>}
 {visibleError && <div className="lr-card"><Notice message={visibleError} error/><div className="lr-actions"><button className="lr-secondary" disabled={loading} onClick={load}>Coba lagi</button>{signedIn && <Link href="/akun/login?next=%2Fbelajar%3Ftab%3Dclasses">Masuk ulang</Link>}</div></div>}

 {signedIn&&tab==='classes'&&<section aria-label="Koleksi belajar">
 {!loading&&!accountError&&<div className="ks-saved-links"><Link href="/akun/ebook?filter=favorit">★ Buku favorit</Link>
 {notes===null?<span>Catatan belum bisa dimuat.</span>:notes.some(n=>activeGrants.some(g=>String(g.product_id)===n.product))&&<details open={notesOpen} onToggle={e=>setNotesOpen(e.currentTarget.open)}><summary>Catatan saya</summary>
 {notes.length===100&&<small>100 catatan terbaru</small>}
 {notes.map(n=>{const row=activeGrants.find(g=>String(g.product_id)===n.product);return row?<Link key={n.lesson} href={'/belajar/kelas/'+n.product+'?materi='+n.lesson+'&dari=koleksi#catatan'}>{String(row.title)} · {n.title} →</Link>:null})}
 </details>}</div>}
 {!loading && !accountError && !grants.length && <EmptyState title="Mulai perjalanan belajar Anda" description="Yuk, buka satu bacaan gratis. Buku yang Anda pilih akan tersimpan di sini."><Link className="lr-button" href="/akun/ebook?filter=gratis">Pilih bacaan gratis →</Link></EmptyState>}

 {!loading&&!accountError&&(grants.length>1||!!ownedSearch||ownedKind!=="all"||accessFilter!=="all")&&<div className="ks-library-tools">
 <label>Cari di koleksi<input type="search" value={ownedSearch} onChange={e=>setOwnedSearch(e.target.value)} placeholder="Judul kelas atau buku"/></label>
 <label>Jenis materi<select value={ownedKind} onChange={e=>setOwnedKind(e.target.value)}><option value="all">Semua jenis</option><option value="course">Kelas</option><option value="ebook">E-book</option><option value="webinar">Webinar</option><option value="consultation">Konsultasi</option><option value="bundle">Bundel</option></select></label>
 <label>Status akses<select value={accessFilter} onChange={e=>setAccessFilter(e.target.value)}><option value="all">Semua akses</option><option value="active">Aktif</option><option value="inactive">Tidak aktif</option></select></label>
 <button className="lr-secondary" disabled={!ownedSearch&&ownedKind==='all'&&accessFilter==='all'} onClick={()=>{setOwnedSearch('');setOwnedKind('all');setAccessFilter('all')}}>Reset filter</button>
 </div>}
 {!loading&&!accountError&&grants.length>0&&!visibleGrants.length&&<EmptyState title="Tidak ada akses pada filter ini" description="Pilih filter lain untuk melihat produk Anda."/>}
 <div className="lr-grid lr-owned-grid">{!loading&&!accountError&&orderedGrants.map(g => { const {total,done,percent}=lessonSummary(g.required_lessons,(data.progress ?? []).filter(p=>Number(p.product_id)===Number(g.product_id))); const access = learningAccess(g); return <article className="lr-card" key={String(g.product_id)}><CourseCover showTitle={false} artKey={g.source_product_key||g.slug} coverUrl={g.cover_url} title={g.title} kind={g.kind}/>{g===continueItem?<strong className="ks-current-course">Sedang dipelajari</strong>:<StatusBadge value={access.active ? 'active' : g.status === 'active' ? 'expired' : g.status}/>}<h3 style={{ marginTop: 12 }}>{String(g.title)}</h3><span className="lr-eyebrow">{g.kind==='ebook'?'E-book':g.source_product_key?'Workshop':g.kind==='course'?'E-course':g.kind==='bundle'?'Paket kelas':'Produk'}</span><p className="lr-muted">{g.expires_at ? 'Akses sampai ' + date(g.expires_at) : 'Tanpa batas waktu'}</p>{g.kind !== 'ebook' && <><div className="lr-progress-label"><span>{total ? `${done} dari ${total} materi wajib` : 'Belum ada materi wajib'}</span>{total > 0 && <b>{percent}%</b>}</div>{total > 0 && <progress aria-label={'Progres ' + g.title} value={done} max={total}/>}</>}<div className="lr-course-actions">{access.active ? <Link className="lr-button" href={'/belajar/kelas/'+g.product_id+(Number(g.last_lesson_id)>0?'?materi='+Number(g.last_lesson_id):'')+(g.kind==='ebook'?(Number(g.last_lesson_id)>0?'&':'?')+'dari=koleksi':'')}>{g===continueItem || (g.kind === 'course' && done) ? 'Lanjutkan belajar' : accessPresentation(g.source_product_key?'course':g.kind).action} →</Link> : <Link className="lr-button lr-secondary" href="/belajar?tab=support">Minta bantuan akses</Link>}</div>{!access.active && <p className="lr-budget-note">Akses belum aktif. Hubungi pengelola melalui menu Bantuan.</p>}</article>; })}</div>

 <details className="ks-access-help"><summary>Akses belum muncul setelah membayar?</summary><p>Periksa akun dan status pesanan. Jika sudah lunas, siapkan nomor pesanan untuk tim bantuan. Hindari pembayaran ulang.</p><Link href="/belajar?tab=orders">Cek pembelian</Link> · <Link href="/belajar?tab=support">Minta bantuan</Link></details>
 </section>}

 {(!signedIn||tab==='catalog')&&<section><div className="ks-catalog-tools">
 <label><input type="search" aria-label="Cari produk" placeholder="Cari kelas, e-book, atau layanan…" value={search} onChange={e => {setSearch(e.target.value);setCatalogPage(1);}}/></label>
 <details><summary>Filter dan urutan{advanced?' · aktif':''}</summary>
 <div className="ks-filter-options"><label>Harga<select value={priceFilter} onChange={e=>{setPriceFilter(e.target.value);setCatalogPage(1);}}><option value="all">Semua harga</option><option value="free">Gratis</option><option value="paid">Berbayar</option></select></label><label>Urutkan<select value={sort} onChange={e=>{setSort(e.target.value);setCatalogPage(1);}}><option value="default">Urutan katalog</option><option value="title">Nama A–Z</option><option value="price">Harga terendah</option><option value="price-desc">Harga tertinggi</option></select></label></div><div className="lr-catalog-topics" aria-label="Kebutuhan Anda">{topics.map(([id,label])=><button key={id} aria-pressed={topic===id} className={topic===id?'':'lr-secondary'} onClick={()=>{setTopic(id);setCatalogPage(1);}}>{label}</button>)}</div>{kindFilter==='all'&&<section aria-label="Jalur belajar" className="academy-paths">{tracks.map((t,i)=><button key={t.name} aria-pressed={track===i} onClick={()=>{setTrack(track===i?-1:i);setSearch('');setProductFocus('');setTopic('all');setKindFilter('all');setPriceFilter('all');setSort('default');setCatalogPage(1)}}><small>JALUR 0{i+1}</small><strong>{t.name}</strong><span>{t.desc}</span></button>)}</section>}</details>
 </div><p role="status" className="lr-muted">{loading?'Memuat katalog…':catalogError?'Katalog belum tersedia':matchingProducts.length+' produk ditemukan'}</p>{track>=0&&<p>Jalur pilihan · {tracks[track]?.name}</p>}{productFocus && <p className="lr-inline-notice">Menampilkan produk pilihan. <button className="lr-secondary" onClick={() => {setProductFocus('');setCatalogPage(1);}}>Lihat semua produk</button></p>}
 {!loading && !catalogError && !visibleProducts.length && <EmptyState title={products.length ? 'Produk tidak ditemukan' : 'Kelas sedang disiapkan'} description={products.length ? 'Coba gunakan kata kunci yang berbeda atau reset filter.' : 'Pengelola akan menerbitkan kelas setelah materi dan pendaftaran siap.'}/>}
 {!loading&&!catalogError&&<Compare items={comparison} remove={toggleCompare} reset={()=>setCompared([])}/>}
 <div id="hasil-katalog" className="lr-grid lr-catalog-grid">{!loading&&!catalogError&&visibleProducts.map(p => <article className="lr-card" key={productPath(p)}><CourseCover showTitle={false} artKey={p.source_product_key||p.slug} coverUrl={p.cover_url} title={p.title} kind={p.kind} service={Boolean(p.source_product_key)}/><span className="lr-eyebrow">{p.source_product_key?'Layanan':p.kind==='course'?'E-course':p.kind==='ebook'?'Ebook':p.kind==='webinar'?'Webinar':p.kind==='bundle'?'Paket kelas':p.kind==='consultation'?'Konsultasi':'Produk digital'}</span><h3>{String(p.title)}</h3>{catalogPrice(p)!==null&&Number(p.compare_at_price)>Number(p.price)&&<span className="ks-saving">Hemat {rupiah(Number(p.compare_at_price)-Number(p.price))}</span>}<p className="lr-catalog-description">{String(p.description??'').split(/\s+Outline paket\s*•/i)[0]}</p>{Number(p.compare_at_price) > Number(p.price) && <p className="lr-muted">Total satuan <s>{rupiah(p.compare_at_price)}</s></p>}<div className="lr-price">{catalogPrice(p)===null ? 'Konfirmasi harga' : catalogPrice(p)===0 ? 'Gratis' : rupiah(p.price)}</div><p className="lr-muted">{p.source_product_key ? String(p.price_note || 'Jadwal dikonfirmasi pengelola') : p.access_days ? `${p.access_days} hari akses` : 'Durasi sesuai ketentuan produk'}</p><label className="v4-check"><input type="checkbox" checked={compared.includes(productPath(p))} disabled={compared.length>=3&&!compared.includes(productPath(p))} onChange={()=>toggleCompare(productPath(p))} aria-label={'Bandingkan '+p.title}/>Bandingkan</label><div className="lr-catalog-actions">{signedIn&&!p.source_product_key&&ownedIds.includes(Number(p.id))?<Link className="lr-button" href={['course','ebook'].includes(String(p.kind))?'/belajar/kelas/'+p.id:'/belajar?tab=classes'}>Buka akses saya →</Link>:signedIn&&contact?.name&&contact.phone&&!p.source_product_key&&catalogPrice(p)===0&&['course','ebook'].includes(String(p.kind))?<FreeAccess id={Number(p.id)} contact={contact} path={productPath(p)}/>:<>{signedIn&&!p.source_product_key&&Number(p.price)>0&&<CartButton id={p.id}/>}{!p.source_product_key&&catalogPrice(p)!==null&&<Link className="lr-button" href={productPath(p)+'?checkout=1'}>{catalogPrice(p)===0?'Dapatkan gratis':'Beli sekarang'}</Link>}</>}<Link className="lr-button lr-secondary" href={productPath(p)}>{p.source_product_key?'Lihat layanan':p.kind==='course'?'Lihat materi':p.kind==='ebook'?'Detail e-book':'Lihat rincian'} →</Link></div></article>)}</div>
 {catalogPages>1&&<nav className="lr-pagination" aria-label="Halaman katalog"><button className="lr-secondary" disabled={page<=1} onClick={()=>{setCatalogPage(page-1);document.getElementById("hasil-katalog")?.scrollIntoView?.()}}>← Sebelumnya</button><span>Halaman {page} dari {catalogPages} · {matchingProducts.length} produk</span><button className="lr-secondary" disabled={page>=catalogPages} onClick={()=>{setCatalogPage(page+1);document.getElementById("hasil-katalog")?.scrollIntoView?.()}}>Berikutnya →</button></nav>}


 </section>}
 {signedIn&&tab==='orders'&&<section className="ks-orders"><div className="lr-section-title"><div><p className="lr-muted">Status diperbarui setelah pembayaran terverifikasi.</p></div><button className="lr-secondary" onClick={load} disabled={loading}>Perbarui status ↻</button></div>{!loading && !accountError && !purchases.length && <EmptyState title="Belum ada pembelian" description="Pesanan dan pendaftaran gratis Anda akan tercatat di sini."><Link className="lr-button" href="/belajar?tab=catalog">Lihat katalog</Link></EmptyState>}
 {!loading&&!accountError&&purchases.length>0&&<>
   {waiting>0 && purchases.length>1 && <div className="lr-inline-notice">
     <strong>{waiting} pesanan menunggu akses</strong>
     <p>Tidak perlu membayar lagi. Akses akan muncul setelah diproses.</p>
     {orderFilter!=="waiting" && <button type="button" className="lr-secondary" onClick={()=>{setOrderSearch("");setOrderFilter("waiting")}}>Lihat yang menunggu akses</button>}
   </div>}
   {(purchases.length>1 || orderSearch || orderFilter!=="all") && <div className="lr-fields">
     <label>Cari pesanan<input type="search" placeholder="Nomor atau nama produk" value={orderSearch} onChange={e=>setOrderSearch(e.target.value)}/></label>
     <label>Status pesanan<select value={orderFilter} onChange={e=>setOrderFilter(e.target.value)}>
       <option value="all">Semua status</option><option value="due">Belum lunas ({unpaid.length})</option>
       <option value="waiting">Menunggu akses ({waiting})</option>
       <option value="complete">Lunas atau gratis</option><option value="closed">Dibatalkan atau dikembalikan</option>
     </select></label>
   </div>}
   {visibleOrders.length===0 && <p>{orderFilter==="waiting"&&!waiting&&!orderSearch?"Tidak ada pesanan yang sedang menunggu akses. Hapus filter untuk melihat status terbaru.":"Tidak ada pesanan yang cocok. Coba nomor pesanan atau judul lain."}</p>}
   <p className="lr-muted" role="status">{visibleOrders.length} dari {purchases.length} pembelian terbaru
    {(orderSearch||orderFilter!=='all')&&<button className="lr-secondary" onClick={()=>{setOrderFilter('all');setOrderSearch('')}}>Hapus filter</button>}</p>
 </>}
 {!loading&&!accountError&&visibleOrders.map(p => { const doit=p.doit as DataRow | null, expires=doit?.expires ?? p.moota_expires_at, expired=doit && (doit.status==='expired'||(expires&&Date.parse(String(expires))<=now)), total = Number(p.total), balance = Number(p.balance), remaining = Math.max(0, total - balance), state = purchaseState(p), payable = ['unpaid', 'partial'].includes(state), paymentUrl = readyPaymentUrl({paymentSetupStatus:'ready',paymentStatus:state,paymentUrl:doit ? (doit.status==='pending' ? doit.url : null) : p.moota_payment_url,paymentExpiresAt:expires}), invoiceStatus = String(p.moota_invoice_status ?? 'not_created'), access=purchaseAccess(p), guidance = servicePurchaseGuidance(p.snapshot,state); return <article className="lr-card" key={String(p.id)}><div className="lr-section-title"><div><span className="lr-eyebrow">{String(p.number ?? 'PENDAFTARAN GRATIS')}</span><h3>{String((p.snapshot as DataRow | null)?.title ?? 'Produk')}</h3></div>{Boolean(doit)&&<small>Doit.id</small>}<StatusBadge value={state}/></div>{total>0&&<div className="lr-payment">{payable && remaining>0 ? <p>Sisa tagihan <strong>{rupiah(remaining)}</strong></p>:<p>Total <strong>{rupiah(p.total)}</strong></p>}
{balance!==0 && <details><summary>Rincian pembayaran</summary>Total {rupiah(p.total)} · Terverifikasi {rupiah(p.balance)}</details>}</div>}{(state==='paid'||state==='active')&&!guidance&&<div className="lr-inline-notice">{(state!=='active'||access.state!=='active')&&<strong>{accessStateLabel[access.state]}</strong>}{access.expected>1&&<p>{access.active} dari {access.expected} akses aktif.</p>}{access.state==='active'?<p><Link className="lr-button" href={access.productId?'/belajar/kelas/'+access.productId+'?dari=pesanan':'/belajar?tab=classes'}>{access.productId?'Buka produk':'Lihat akses paket'} →</Link></p>:<p>{access.state==='waiting'||access.state==='incomplete'?'Pembayaran tercatat; tunggu penerbitan akses. Jangan membayar lagi.':'Periksa akses atau hubungi bantuan jika materi belum tersedia.'} <Link href="/belajar?tab=classes">Akses saya</Link> · <Link href="/belajar?tab=support">Bantuan</Link></p>}</div>}{guidance&&<section className="lr-inline-notice"><h4>{guidance.heading}</h4><p>{guidance.message}</p><Link className="lr-button lr-secondary" href={guidance.href}>{guidance.action}</Link></section>}{payable && remaining > 0 && ((p.snapshot as DataRow)?.manual===true ? <ManualTransfer order={p} remaining={remaining}/> : paymentUrl ? <div className="lr-inline-notice"><p>Link pembayaran resmi sudah tersedia. Bayar melalui {doit ? "Doit.id" : "Moota"} agar status pesanan diperbarui otomatis.</p><p>{expires ? `Batas pembayaran: ${date(expires)}.` : ''}</p><a className="lr-button" href={paymentUrl} target="_blank" rel="noopener noreferrer">Bayar Sekarang ↗</a>{whatsappContact&&<p><a href={`https://wa.me/${whatsappContact}?text=${encodeURIComponent(`Assalamu'alaikum, saya ingin menerima instruksi untuk pesanan ${String(p.number)} di KonsepSTIFIn.`)}`} target="_blank" rel="noopener noreferrer">Mulai chat WhatsApp untuk instruksi ↗</a></p>}</div> : expired ? <p>Tagihan Doit.id kedaluwarsa. Hubungi admin dengan nomor pesanan sebelum membayar kembali.</p> : p.retry_disabled===true ? <p>Penerbitan tautan baru sedang dijeda. Simpan nomor pesanan dan <Link href="/belajar?tab=support">hubungi pengelola</Link>.</p> : invoiceStatus === 'unknown' ? <div className="lr-inline-notice"><strong>Tagihan perlu diperiksa.</strong><p>Konfirmasi status di Moota sebelum membuat tagihan baru agar tidak terjadi tagihan ganda. Hubungi admin dengan nomor pesanan {String(p.number)}.</p></div> : <div className="lr-inline-notice"><p>Link pembayaran belum tersedia. Jangan transfer manual dulu. Anda dapat mencoba membuat link kembali.</p>{Boolean(p.moota_invoice_error) && <p className="lr-budget-note">Status terakhir: {String(p.moota_invoice_error)}</p>}<button className="lr-button" disabled={paymentBusy!==null} onClick={()=>void retryPayment(Number(p.order_id))}>{paymentBusy===Number(p.order_id)?'Menyiapkan link…':'Coba buat link pembayaran lagi'}</button>{whatsappContact&&<p><a href={`https://wa.me/${whatsappContact}?text=${encodeURIComponent(`Assalamu'alaikum, link pembayaran untuk pesanan ${String(p.number)} belum muncul. Mohon bantuan.`)}`} target="_blank" rel="noopener noreferrer">Hubungi admin melalui WhatsApp ↗</a></p>}</div>)}</article>; })}
 </section>}
 {signedIn&&tab==='certificates'&&<section>{!loading && !accountError && !data.certificates?.length && <EmptyState title="Belum ada sertifikat" description="Selesaikan materi wajib kelas. Sertifikat akan muncul setelah syarat penerbitan terpenuhi."/>}{!loading&&!accountError&&(data.certificates ?? []).map(c => <article className="lr-card" key={String(c.code)}><span className="lr-eyebrow">{String(c.code).startsWith('KS-RPL-')?'PENGAKUAN PROMOTOR':'SERTIFIKAT PENYELESAIAN'}</span><h3>{String(c.program_name)}</h3><p>{String(c.participant_name)}</p><p className="lr-muted">{date(c.issued_at)}</p><Link className="lr-button lr-secondary" href={'/sertifikat/' + c.code}>{c.revoked_at ? 'Lihat status pencabutan' : 'Lihat & cetak sertifikat'} ↗</Link>{!!c.ks_template&&!c.revoked_at&&<a className="lr-button" href={'/api/v15?cert='+c.code}>Unduh PDF</a>}</article>)}</section>}
 {signedIn&&tab==='support'&&<section className="ks-ticket-panel"><p>Ajukan tiket agar kendala Anda bisa ditelusuri. Untuk pertanyaan singkat, <Link href="/akun/pesan">kirim pesan ke admin</Link>.</p><Form title="Ajukan bantuan" actionName="ticket" onDone={load}><Input name="subject" label="Subjek (sertakan nomor pesanan atau kelas)"/><label>Ceritakan kendala Anda<textarea name="message" required maxLength={5000}/></label></Form>{!loading && !accountError && !data.tickets?.length && <p className="lr-muted">Belum ada tiket. Balasan admin akan muncul di sini.</p>}{!loading&&!accountError&&(data.tickets ?? []).map(t => <article className="lr-card" key={String(t.id)}><StatusBadge value={t.state}/><h3 style={{ marginTop: 12 }}>#{String(t.id)} · {String(t.subject)}</h3><p>{String(t.message)}</p><div className="lr-inline-notice"><b>Jawaban pengelola</b><p>{String(t.reply || 'Permintaan Anda menunggu jawaban pengelola.')}</p></div></article>)}<p><Link href="/akun/aktivitas#notifikasi">Lihat notifikasi belajar →</Link></p></section>}
 </main>;
}
