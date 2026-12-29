'use client';
import Link from 'next/link';
import CartButton from '../akun/keranjang/cart-button';
import { useRef, useState } from 'react';
import { action, Input, Notice, rupiah, type DataRow } from '../belajar/ui';
import { readyPaymentUrl } from '@/lib/checkout-payment';
import { catalogPrice } from '@/lib/public-catalog';

function OrderSteps({ordered=false}:{ordered?:boolean}){
  return <ol className="ks-order-steps" aria-label="Tahap pembelian">
    {['Data peserta','Pembayaran','Akses belajar'].map((label,i)=>
      <li key={label} aria-current={i===Number(ordered)?'step':undefined}><span>{i+1}</span>{label}</li>)}
  </ol>;
}

export default function ProductCheckout({product:p,signedIn,path,owned,doit,manual=false,moota=true,primary='moota',contact}:{contact?:{name:string;phone:string};manual?:boolean;moota?:boolean;primary?:'moota'|'doit';doit?:'sandbox'|'live'|null;product:DataRow;signedIn:boolean;path:string;owned:boolean}){
  const [participant,setParticipant]=useState(contact);
  const request=useRef<{key:string;payload:string}|null>(null), locked=useRef(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[result,setResult]=useState<DataRow|null>(null);
  const [review,setReview]=useState(!contact?.name?.trim()||!contact?.phone?.trim());
  const price=catalogPrice(p);
  const paused=price!==null&&price>0&&!manual&&!moota&&!doit;
  const mode=String(p.checkout_mode ?? "choice");
  const paymentUrl = readyPaymentUrl(result);
  if(owned)return <div id="checkout" className="lr-purchase-box"><h2>Produk sudah Anda miliki</h2><p>Lanjutkan materi atau unduh ebook melalui Akses saya.</p><Link className="lr-button" href={p.kind==="course"||p.kind==="ebook"?"/belajar/kelas/"+p.id:"/belajar?tab=classes"}>Buka akses saya →</Link></div>;
  if(result)return <div id="checkout" className="lr-purchase-box" role="status">{result.free!==true&&<OrderSteps ordered/>}<h2>{result.free===true?'Pendaftaran berhasil':result.reused?'Lanjutkan pesanan sebelumnya':'Pesanan berhasil dibuat'}</h2>{result.free===true?<><p>Silakan buka Akses saya untuk melihat produk dan mulai belajar.</p><Link className="lr-button" href={p.kind==="course"||p.kind==="ebook"?"/belajar/kelas/"+p.id:"/belajar?tab=classes"}>Buka akses saya →</Link></>:<><p>{String(p.title)}</p><p>Nomor pesanan: <strong>{String(result.number??'—')}</strong></p><p>Total pesanan: <strong>{rupiah(result.total)}</strong></p><p>{result.paymentSetupStatus==='manual'?'Buka Pembelian saya untuk melihat rekening resmi dan mengirim konfirmasi.':result.paymentSetupStatus==='needs_attention'?'Link pembayaran belum tersedia. Buka Pembelian saya untuk mencoba kembali. Jangan transfer manual.':'Jika tautan pembayaran tersedia, Anda dapat membayar sekarang atau kembali melalui Pembelian saya.'}</p>{paymentUrl && <a className="lr-button" href={paymentUrl} rel="noopener noreferrer">Bayar sekarang →</a>}<Link className={paymentUrl?"lr-button lr-secondary":"lr-button"} href="/belajar?tab=orders">{paymentUrl?"Bayar nanti / lihat pesanan":"Lihat status dan pembayaran"}</Link></>}<p><Link href="/belajar?tab=catalog">Jelajahi produk lainnya</Link></p></div>;
  if(price===null)return <div id="checkout" className="lr-purchase-box"><h2>Konfirmasi harga</h2><p>Harga produk belum tersedia. Hubungi pengelola sebelum membuat pesanan.</p><Link className="lr-button" href="/kontak">Hubungi pengelola</Link></div>;
  if(!signedIn)return <div id="checkout" className="lr-purchase-box"><h2>Mulai dengan satu akun</h2><p>Sudah punya akun member, affiliate atau promotor? Gunakan akun tersebut. Setelah masuk, Anda kembali ke produk ini.</p><div className="lr-actions"><Link className="lr-button" href={'/akun/login?next='+encodeURIComponent(path)}>Masuk untuk melanjutkan</Link><Link className="lr-button lr-secondary" href={'/akun/daftar?next='+encodeURIComponent(path)}>Daftar jika belum punya akun</Link></div></div>;
  return <form className="lr-purchase-box ks25-checkout" onInvalidCapture={e=>{if(e.target instanceof HTMLInputElement){const details=e.target.closest('details');if(details){details.open=true;if(details.querySelector('[name="phone"]'))setReview(true)}}}} id="checkout" onSubmit={async e=>{
    e.preventDefault();if(locked.current)return;
    const submitter=(e.nativeEvent as SubmitEvent).submitter;
    const payNow=mode==='direct' || (mode!=='later' && submitter instanceof HTMLButtonElement && submitter.value==='pay-now');
    const input=Object.fromEntries(new FormData(e.currentTarget));
    for(const field of ['name','phone','coupon']) if(typeof input[field]==='string') input[field]=input[field].trim();
    if(!input.name || !input.phone || String(input.name).length > 200 || String(input.phone).length > 40){setReview(true);setError('Nama peserta dan nomor WhatsApp wajib diisi.');return;}
    if(price>0&&!manual&&!moota&&!doit&&!input.coupon){setError('Pembayaran sedang dijeda. Masukkan kupon gratis atau coba lagi nanti.');return;}
    const payload=JSON.stringify(input);
    if(request.current&&request.current.payload!==payload){setError('Data berbeda dari percobaan sebelumnya. Untuk mencegah pesanan ganda, periksa Pembelian saya sebelum memulai pesanan baru.');return;}
    locked.current=true;setBusy(true);setError('');
    try{if(!request.current)request.current={key:crypto.randomUUID(),payload};const r=await action({action:'checkout',productId:p.id,key:request.current.key,...input,expectedPrice:price,preventDuplicate:true});setResult(r);const url=readyPaymentUrl(r);if(payNow&&url)window.location.assign(url);}catch(e){if(e instanceof Error&&['Kupon tidak berlaku.','Batas penggunaan kupon tercapai.'].includes(e.message))request.current=null;setError(e instanceof Error?e.message:'Pesanan belum berhasil dikonfirmasi.');}finally{locked.current=false;setBusy(false);}
  }}>{price>0&&<OrderSteps/>}<h2>{String(p.title)}</h2>
  {Number(p.access_days)>0&&<p>Masa akses <strong>{Number(p.access_days)} hari</strong> sejak aktivasi.</p>}{price>0&&<p>{Number(p.compare_at_price)>price&&<span className="ks-saving">Hemat {rupiah(Number(p.compare_at_price)-price)} dari harga satuan</span>} Harga katalog <strong>{rupiah(price)}</strong>. Total akhir mengikuti kupon yang berlaku.</p>}{price>0&&<p>Sudah memesan? <Link href="/belajar?tab=orders">Periksa riwayat pembelian</Link> sebelum membayar lagi.</p>}<fieldset disabled={busy} style={{border:0,padding:0,margin:0,minWidth:0}}><details open={review} onToggle={e=>setReview(e.currentTarget.open)}><summary>{participant?.name&&participant.phone?participant.name+' · '+participant.phone+' · Ubah peserta':'Lengkapi data peserta'}</summary><div className="lr-fields" onChange={e=>{const field=e.target;if(field instanceof HTMLInputElement&&field.form){const d=new FormData(field.form);setParticipant({name:String(d.get('name')??''),phone:String(d.get('phone')??'')});}}}><Input name="name" defaultValue={contact?.name} label="Nama peserta"/><Input defaultValue={contact?.phone} name="phone" label="Nomor WhatsApp" type="tel" maxLength={40}/></div></details>{price>0&&<details open={paused||undefined}><summary>{paused?"Gunakan kupon":"Punya kupon?"}</summary><Input name="coupon" label={paused?"Kode kupon gratis":"Kode kupon (opsional)"} required={paused} maxLength={40}/></details>}{price>0&&!manual&&!moota&&!doit&&<p role="alert">Pembayaran sedang dijeda. Produk tetap dapat diakses dengan kupon gratis yang valid. <Link href="/akun/pesan">Tanya admin</Link> · <Link href="/akun/ebook?filter=gratis">Baca gratis</Link></p>}{price>0&&manual&&<><input type="hidden" name="gateway" value="manual"/><p>Transfer bank · Admin memeriksa mutasi sebelum membuka akses.</p></>}{price>0&&doit&&!moota&&<><input type="hidden" name="gateway" value="doit"/><p>Pembayaran melalui Doit.id</p></>}{price>0&&moota&&!doit&&<p>Pembayaran melalui Moota</p>}{price>0&&doit&&moota&&<label>Penyedia pembayaran
    <select name="gateway" defaultValue={primary} style={{width:'100%',padding:12,borderRadius:10,border:'1px solid #abc9bc'}}>
      <option value="moota">Moota</option>
      <option value="doit">Doit.id{doit==='sandbox'?' (simulasi)':''}</option>
    </select>
    <small>Metode yang tersedia dapat dipilih di halaman pembayaran penyedia.</small>
  </label>}<div className="lr-actions"><button type="submit" value="pay-now" disabled={busy}>{busy?'Membuat pesanan…':price>0?(!manual&&!moota&&!doit?'Gunakan kupon gratis':manual?'Buat pesanan transfer':mode==='later'?'Buat pesanan':'Pesan dan bayar sekarang'):'Aktifkan akses gratis'}</button>{price>0&&(moota||doit)&&mode==='choice'&&<button type="submit" value="pay-later" className="lr-secondary" disabled={busy}>Buat pesanan, bayar nanti</button>}{price>0&&<CartButton id={p.id}/>}</div></fieldset><Notice message={error} error/>{error&&<p><Link href="/belajar?tab=orders">Periksa Pembelian saya</Link> sebelum mencoba kembali.</p>}</form>;
}
