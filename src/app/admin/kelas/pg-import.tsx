'use client';
import {useState} from 'react';
import manifest from '@/lib/pg19.json';
async function send(part:string,body?:Blob){
 const response=await fetch('/api/learning/pg?part='+part,{method:'POST',body});
 const data=await response.json().catch(()=>null);
 if(!response.ok||!data)throw Error(data?.message||'Koneksi terputus. Pilih ZIP asli untuk melanjutkan.');
 return data;
}
export default function PgImport({refresh}:{refresh:()=>void}){
 const [zip,setZip]=useState<File>(),[message,show]=useState(''),[busy,lock]=useState(false),[percent,progress]=useState(0);
 const [result,finish]=useState<{slug:string;status:string;code:string}[]>([]);
 async function start(){
  if(!zip||busy)return;
  if(zip.size!==manifest.size){show('Gunakan ZIP asli Hasil Penjelasan PG Baru STIFIn Pusat, tanpa mengekstrak atau mengemas ulang.');return}
  lock(true);finish([]);progress(0);
  try{
   show('Menyiapkan penyimpanan privat…');
   const saved=new Set((await send('start')).done);
   let count=0;
   const total=manifest.books.reduce((sum,b)=>sum+b.chunks.length,0);
   for(const b of manifest.books){
    show('Memeriksa '+b.name+' · '+b.pages+' halaman');
    for(const [i,key] of b.chunks.entries()){
     if(!saved.has(key)){
      const from=b.start+i*786432;
      await send(key,zip.slice(from,Math.min(from+786432,b.start+b.packed)));
     }
     progress(Math.floor(++count*95/total));
    }
   }
   show('Memvalidasi sepuluh PDF dan menyiapkan akses member…');
   finish((await send('publish')).books);progress(100);show('Koleksi sudah diperiksa. Lihat status masing-masing buku.');refresh()
  }catch(e){show(e instanceof Error?e.message:'Impor belum selesai. Coba lagi.')}finally{lock(false)}
 }
 return <details className="lr-card" id="koleksi-pg" open={busy||!!message||undefined}>
 <summary style={{cursor:'pointer',fontWeight:700}}>Impor 10 ebook STIFIn · Edisi 2026</summary>
 <p>Pilih ZIP asli dari STIFIn Pusat. Buku lengkap dan sembilan tipe akan diterbitkan gratis untuk member. Produk kosong yang cocok akan dilengkapi. File lama tidak ditimpa.</p>
 <p>Biarkan halaman ini terbuka. Jika terputus, pilih kembali ZIP yang sama.</p>
 <input type="file" accept=".zip" aria-label="ZIP ebook STIFIn Pusat" disabled={busy} onChange={e=>setZip(e.target.files?.[0])}/>
 <button disabled={!zip||busy} onClick={start} type="button">{busy?'Memproses…':'Impor dan terbitkan gratis'}</button>
 {(busy||percent>0)&&<progress max={100} value={percent} aria-label="Kemajuan impor"/>}
 <p role="status">{message}</p>{result.map(b=><p key={b.code}><a href={'/produk/'+b.slug} target="_blank" rel="noreferrer">{b.code} · {b.status} ↗</a></p>)}
 </details>
}
