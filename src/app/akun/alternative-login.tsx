'use client';
import {useState,useEffect,useRef} from 'react';
import Link from 'next/link';
import type {Intent} from '@/lib/identity/alternative';
export type Options={wa:boolean;google:boolean};
async function submit(body:object){
 const result=await fetch('/api/account/alternative',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const data=await result.json();
 if(!result.ok)throw Error(data.message||'Verifikasi gagal.');
 if(data.url)window.location.assign(data.url);
 if(data.next)window.location.replace(data.next);
 return data;
}
const message=(e:unknown)=>e instanceof Error&&!(e instanceof SyntaxError)?e.message:'Layanan belum tersedia.';
export function GoogleReturn(){
 const once=useRef(false);
 const [error,setError]=useState('');
 useEffect(()=>{
  if(once.current)return;
  once.current=true;
  const url=new URL(location.href);
  history.replaceState(null,'','/akun/google');
  const code=url.searchParams.get('code');
  if(!code){setError('Verifikasi Google dibatalkan.');return;}
  void submit({action:'finish',provider:'google',state:url.searchParams.get('state'),code}).catch(e=>setError(message(e)));
 },[]);
 return <main className="ks-connect"><h1>Verifikasi Google</h1><p role="status">{error||'Memeriksa akun Anda…'}</p>
 {error&&<><Link href="/akun/login">Kembali ke halaman masuk</Link> · <Link href="/akun/daftar">Daftar</Link> · <Link href="/akun/metode-masuk">Metode masuk</Link></>}</main>;
}
export default function AlternativeLogin({options,intent,next}:{options?:Options;intent:Intent;next:string}){
 const [open,setOpen]=useState(false),[sent,setSent]=useState(false),[busy,setBusy]=useState(false);
 const [phone,setPhone]=useState(''),[email,setEmail]=useState(''),[code,setCode]=useState(''),[error,setError]=useState('');
 const [wait,setWait]=useState(0);
 useEffect(()=>{if(!wait)return;const t=setTimeout(()=>setWait(n=>n-1),1000);return()=>clearTimeout(t)},[wait]);
 if(!options?.google&&!options?.wa)return null;
 const label=intent==='login'?'Masuk':intent==='link'?'Hubungkan':'Daftar';
 async function run(provider:'wa'|'google',verify=false){
  if(busy)return;
  setBusy(true);setError('');
  try{
   const data=await submit({action:verify?'finish':'begin',provider,intent,next,...(provider==='wa'?verify?{code}:{phone,email}:{})});
   if(data.sent){setSent(true);setCode('');setWait(60)}
  }catch(e){setError(message(e))}finally{setBusy(false)}
 }
 return <div className="ks-alternative">
 {options.google&&<button className="ks-google" type="button" disabled={busy} onClick={()=>run('google')}>{label} dengan Google</button>}
 {options.wa&&<button className="ks-wa" type="button" aria-expanded={open} disabled={busy} onClick={()=>{setOpen(!open);setError('')}}>{label} dengan WhatsApp</button>}
 {open&&<form onSubmit={e=>{e.preventDefault();void run('wa',sent)}}>
 {!sent?<><label>Nomor WhatsApp<input type="tel" required autoComplete="tel" value={phone} placeholder="0812 3456 7890" maxLength={22} onChange={e=>setPhone(e.target.value)}/></label>
 {intent==='register'&&<label>Email kontak untuk pembelian<input type="email" required autoComplete="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label>}</>
 :<><p role="status">Kode dikirim ke {phone}. Berlaku 5 menit.</p><label>Kode 6 digit<input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e=>setCode(e.target.value)}/></label></>}
 <button type="submit" disabled={busy}>{busy?'Memproses…':sent?'Verifikasi kode':'Kirim kode WhatsApp'}</button>
 {sent&&<><button disabled={busy||wait>0} type="button" onClick={()=>run('wa')}>{wait?'Kirim ulang dalam '+wait+' detik':'Kirim ulang'}</button><button disabled={busy} type="button" onClick={()=>{setSent(false);setCode('');setError('')}}>Ganti nomor</button></>}
 </form>}
 {error&&<p role="alert">{error}</p>}
 {intent!=='link'&&<><small>Untuk menautkan akun lama, masuk seperti biasa lalu buka <Link href="/akun/metode-masuk">Metode masuk</Link> untuk menghubungkan akun.</small><div className="ks-or">atau gunakan email</div></>}
 </div>;
}
