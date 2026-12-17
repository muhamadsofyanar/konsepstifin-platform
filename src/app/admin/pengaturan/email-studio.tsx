'use client';
import {useState} from 'react';
import Link from 'next/link';
import {keys,service,education,titles,delays,renderLetter,type Letter,type Key} from '@/lib/email-studio';
import css from './email-studio.module.css';

type Rule={event:Key;enabled:boolean;delay_minutes:number;letter:Letter;education:Letter;list_id:string;label:string};
type History={id:string;event_type:string;status:string;updated_at:string;attempts:number};
const labels={subject:'Subjek',title:'Judul',body:'Isi email',cta:'Teks tombol'};
const states:Record<string,string>={sent:'Diterima API',pending:'Menunggu',sending:'Diproses',unknown:'Cek di Mailketing',failed:'Gagal',expired:'Dibatalkan / kedaluwarsa'};
const api='/api/admin/email-studio';
export default function EmailStudio(){
 const [rules,set]=useState<Rule[]>([]),[key,choose]=useState<Key>('member'),[promo,mode]=useState(false);
 const [busy,lock]=useState(false),[msg,say]=useState(''),[jobs,history]=useState<History[]>([]);
 const [dirty,change]=useState(false),[configured,ready]=useState(false);
 const row=rules.find(r=>r.event===key);
 const field=promo?'education':'letter';
 const x=row?.[field];
 const html=x?renderLetter(key,x,promo):'';
 function edit(p:Partial<Rule>){set(rules.map(r=>r.event===key?{...r,...p}:r));change(true);say('Belum disimpan.')}
 async function run(action='load'){
 if(action==='load'&&dirty&&!confirm('Buang suntingan dan muat ulang?'))return;
 if(action==='test'&&!confirm('Kirim satu email contoh ke alamat akun Super Admin yang sedang masuk?'))return;
 if(action==='save'&&row?.enabled&&!confirm('Aktifkan email layanan ini untuk aktivitas yang memenuhi syarat? Pastikan tidak ada pesan serupa di autoresponder.'))return;
 lock(true);say('');
 try{
 const res=await fetch(api,action==='load'?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,event:key,letter:row?.letter,education:row?.education,enabled:row?.enabled,delay:row?.delay_minutes})});
 const data=await res.json();if(!res.ok)throw Error(data.message);
 if(action==='load'){
<<<<<<< HEAD
 set(data.rules.map((r:Rule)=>({...r,letter:service[r.event],education:r.education??education[r.event]})));
=======
 set(data.rules.map((r:Rule)=>({...r,letter:r.letter??service[r.event],education:r.education??education[r.event]})));
>>>>>>> 148fa8c22877880666e1c9203d6b390a77f50a6b
 history(data.jobs);ready(data.configured);change(false);
 }else{say(data.message);if(action==='save')change(false)}
 }catch(e){say(e instanceof Error?e.message:'Koneksi gagal.')}finally{lock(false)}
 }
 async function copy(s:string){try{await navigator.clipboard.writeText(s);say('Disalin.')}catch{say('Salin manual dari kolom kode HTML.')}} 
 return <section className={css.studio}>
 <small>STIFIn Mulia · V32</small><h3>Email otomatis &amp; edukasi</h3>
 <p>Atur email layanan berdasarkan aktivitas akun. Naskah edukasi hanya untuk pelanggan yang memberi izin.</p><p><Link href="/admin/pertumbuhan/seri">Buka seri edukasi 30 hari →</Link> (draf terpisah, tidak mengubah layanan otomatis.)</p>
 <button type="button" disabled={busy} onClick={()=>run()}>{busy?'Memproses…':row?'Muat ulang dan cek riwayat':'Buka pengaturan email'}</button>
 {row&&x&&<fieldset disabled={busy}>
 {!configured&&<p>Lengkapi pengirim dan token di konfigurasi Mailketing.</p>}
 <div>{keys.map(k=><button key={k} type="button" aria-pressed={k===key} onClick={()=>{if(k===key)return;if(dirty){say('Simpan sebelum berpindah, atau muat ulang untuk membatalkan.');return}choose(k);say('')}}>{titles[k]}</button>)}</div>
 <p>List V31 · {Number(row.list_id)>0?row.label+' #'+row.list_id:'Belum dipilih'}</p>
 <button type="button" aria-pressed={!promo} onClick={()=>mode(false)}>Layanan otomatis</button>
 <button type="button" aria-pressed={promo} onClick={()=>mode(true)}>Edukasi untuk Mailketing</button>
<<<<<<< HEAD
 {promo?<p>Draf edukasi. Jangan aktifkan pengiriman sebelum penghentian eksternal teruji. Saran jeda {delays[key]} jam sejak bergabung. Kecualikan kontak lama dan pastikan tautan berhenti berlangganan tersedia. Aplikasi tidak mengirim naskah ini.</p>:<>
 <p>{({member:'Saat akun member baru dibuat.',free:'Saat akses Rp0 diberikan, termasuk kupon penuh.',order:'Saat pesanan LMS belum dibayar. Dilewati bila instruksi Moota sudah masuk antrean.',paid:'Saat pelunasan dan akses LMS telah dikonfirmasi. Bukti pembayaran tetap terpisah.'})[key]} Naskah layanan dikunci agar tidak digunakan untuk promosi. Jeda tetap dapat diubah.</p>
 <label><input type="checkbox" checked={row.enabled} onChange={e=>edit({enabled:e.target.checked})}/> Aktifkan layanan untuk {titles[key]}</label>
 <label>Jeda pengiriman layanan (menit, 0–1440)<input type="number" min="0" max="1440" value={row.delay_minutes} onChange={e=>edit({delay_minutes:Number(e.target.value)})}/></label></>}
 <div className={css.grid}><div>
 {(Object.keys(labels) as (keyof Letter)[]).map(k=><label key={k}>{labels[k]}<textarea readOnly={!promo} rows={k==='body'?12:2} maxLength={{subject:150,title:110,body:3500,cta:60}[k]} value={x[k]} onChange={e=>edit({[field]:{...x,[k]:k==='body'?e.target.value:e.target.value.replace(/[\n\r]/g,' ')}})}/></label>)}
=======
 {promo?<p>Salin subjek dan HTML ke Autoresponder. Saran jeda {delays[key]} jam sejak bergabung. Kecualikan kontak lama dan pastikan tautan berhenti berlangganan tersedia. Aplikasi tidak mengirim naskah ini.</p>:<>
 <p>{({member:'Saat akun member baru dibuat.',free:'Saat akses Rp0 diberikan, termasuk kupon penuh.',order:'Saat pesanan LMS belum dibayar. Dilewati bila instruksi Moota sudah masuk antrean.',paid:'Saat pelunasan dan akses LMS telah dikonfirmasi. Bukti pembayaran tetap terpisah.'})[key]} Email layanan tidak bergantung pada izin promosi.</p>
 <label><input type="checkbox" checked={row.enabled} onChange={e=>edit({enabled:e.target.checked})}/> Aktifkan layanan untuk {titles[key]}</label>
 <label>Jeda pengiriman layanan (menit, 0–1440)<input type="number" min="0" max="1440" value={row.delay_minutes} onChange={e=>edit({delay_minutes:Number(e.target.value)})}/></label></>}
 <div className={css.grid}><div>
 {(Object.keys(labels) as (keyof Letter)[]).map(k=><label key={k}>{labels[k]}<textarea rows={k==='body'?12:2} maxLength={{subject:150,title:110,body:3500,cta:60}[k]} value={x[k]} onChange={e=>edit({[field]:{...x,[k]:k==='body'?e.target.value:e.target.value.replace(/[\n\r]/g,' ')}})}/></label>)}
>>>>>>> 148fa8c22877880666e1c9203d6b390a77f50a6b
 <button type="button" onClick={()=>{if(confirm('Ganti naskah ini dengan contoh awal?'))edit({[field]:(promo?education:service)[key]})}}>Pulihkan contoh</button>
 </div><iframe title="Pratinjau email" sandbox="" srcDoc={html}/></div>
 <button type="button" className={css.save} onClick={()=>run('save')}>Simpan kedua naskah · {titles[key]}</button>
 {!promo&&<button type="button" disabled={!configured} onClick={()=>run('test')}>Uji ke email saya</button>}
 <button type="button" onClick={()=>copy(x.subject)}>Salin subjek</button>
 <button type="button" onClick={()=>copy(html)}>Salin HTML</button>
 <details><summary>Kode HTML</summary><textarea readOnly rows={6} aria-label="Kode HTML" value={html}/></details>
 </fieldset>}
 <p role="status">{msg}</p>
 {row&&<details><summary>Riwayat layanan · 30 aktivitas terakhir</summary>
 {!jobs.length&&<p>Belum ada riwayat layanan V32.</p>}
 {jobs.map(j=><p key={j.id}>#{j.id} · {titles[j.event_type.slice(4) as Key]} · {states[j.status]??j.status} · {j.attempts} percobaan · {new Date(j.updated_at).toLocaleString('id-ID')}</p>)}
 </details>}</section>;
}
