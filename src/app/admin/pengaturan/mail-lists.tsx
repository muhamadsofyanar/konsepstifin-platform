'use client';
import {useState} from 'react';
const labels={member:'Member baru',free:'Akses gratis',order:'Semua pemesan berbayar',paid:'Pembeli lunas'};
type Key=keyof typeof labels;
type State={contacts:string;warning:string;options:{id:number;name:string}[];rules:{event:Key;list_id:string;label:string;changed:boolean}[];counts:{status:string;n:string}[];jobs:{id:string;event:Key;status:string;note:string;list_id:string;updated:string}[]};
const status:Record<string,string>={pending:'Menunggu',sending:'Diproses',failed:'Gagal',done:'Diterima API',unknown:'Perlu dicek di Mailketing',cancelled:'Dibatalkan'};
const path='/api/admin/mail-lists';
const targets={member:96087,free:96088,order:95072,paid:95073};
export default function MailLists({onSaved}:{onSaved?:()=>void}={}){
 const [state,set]=useState<State>(),[busy,lock]=useState(false),[msg,say]=useState('');
 async function load(body?:object){
 lock(true);say('');
 try{
 let message='';
 if(body){
 const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const result=await r.json();if(!r.ok)throw Error(result.message);message=result.message;onSaved?.();
 }
 const res=await fetch(path,{cache:'no-store'});const data=await res.json();
 if(!res.ok)throw Error(data.message);
 set(data);say(message);
 }catch(e){say(e instanceof Error?e.message:'Gagal memuat daftar.')}finally{lock(false)}
 }
 return <section id="tujuan-mailketing" className="portal-card" style={{background:'#f3faf7',padding:20,marginBlock:16}}>
 <h3>Mailketing · List subscriber</h3>
 <p>Pilih tujuan email member yang menyetujui edukasi dan promosi. Data lama tidak diimpor. Satu email cukup sekali per list.</p>
 <button type="button" disabled={busy} onClick={()=>load()}>{busy?'Memproses…':state?'Muat ulang list dan riwayat':'Ambil list dari Mailketing'}</button>
 <p role="status">{msg}</p>
 {state&&<><p>{state.warning||state.options.length+' list terbaca. Buat list baru di Mailketing lalu muat ulang.'}</p>
 <form key={JSON.stringify(state.rules)+state.options.length} className="portal-form" onSubmit={e=>{
 e.preventDefault();const f=new FormData(e.currentTarget);
 const body=Object.fromEntries(state.rules.map(r=>[r.event,Number(f.get(r.event))]));
 if(confirm('Simpan tujuan sinkronisasi? Perubahan berlaku ke depan. Autoresponder pada list tujuan dapat mengirim email.'))void load(body);
 }}>
 {state.rules.length===4&&state.rules.every(r=>state.options.some(o=>o.id===targets[r.event]))&&
 <button type="button" disabled={busy} onClick={e=>{
   const form=e.currentTarget.form;
   for(const rule of state.rules){
     const field=form?.elements.namedItem(rule.event);
     if(field instanceof HTMLSelectElement)field.value=String(targets[rule.event]);
   }
   say("Empat list dipilih. Periksa nama dan ID sebelum menyimpan. Belum ada perubahan di server.");
 }}>Pilih 4 list STIFIn Mulia</button>}
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,240px),1fr))',gap:16}}>
 {state.rules.map(r=><label key={r.event}>{labels[r.event]}
 <select style={{width:'100%',minHeight:44}} name={r.event} defaultValue={r.list_id}>
 <option value="0">Nonaktif</option>
 {Number(r.list_id)>0&&!state.options.some(o=>o.id===Number(r.list_id))&&<option value={r.list_id}>{r.label} · {r.list_id} (periksa)</option>}
 {state.options.map(o=><option key={o.id} value={o.id}>{o.name} · {o.id}</option>)}</select>
 {r.changed&&<small>Token berubah. Periksa dan simpan ulang.</small>}</label>)}</div>
 <p>Untuk pembelian LMS, pesanan dan pelunasan memakai list terpisah bila dipilih. Akses Rp0 termasuk kupon penuh. Transaksi simulasi dikecualikan.</p>
 <button disabled={busy}>Simpan pengaturan list</button></form>
 <h4>Riwayat sinkronisasi</h4><p>{state.contacts} persetujuan aktif • {state.counts.map(x=>status[x.status]+' '+x.n).join(' · ')||'Belum ada antrean'}</p>
 {state.jobs.map(j=><p key={j.id}>#{j.id} · {new Date(j.updated).toLocaleString('id-ID')} · {labels[j.event]} → {j.list_id} · {status[j.status]} {j.status==='unknown'?'· Cek kontak di list sebelum mencoba lagi':j.note==='added'?'(baru)':j.note==='already_exists'?'(sudah terdaftar)':j.note} {j.status==='failed'&&<button type="button" disabled={busy} onClick={()=>load({retry:j.id})}>Coba lagi</button>}</p>)}
 </>}</section>
}
