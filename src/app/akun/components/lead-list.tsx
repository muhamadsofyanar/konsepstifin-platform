'use client';
import {ContactDraft,schedulePreset} from './contact-tools';
import {calendarFile} from '@/lib/reminder24';
import {useEffect,useState} from 'react';
import {outcomes} from '@/lib/followup';
type Lead={proposal?:string|null;contact_result?:string;sales_result?:string;meeting_result?:string;first_contact_at?:string;follow_up_at?:string;updated_at?:string;id:string|number;name:string;phone?:string|null;email?:string|null;city?:string|null;status:string};
export function whatsappNumber(raw?:string|null){
 if(!raw||!/^\+?[\d\s().-]+$/.test(raw.trim()))return '';
 const digits=raw.replace(/\D/g,'').replace(/^0/,'62');
 return /^628\d{8,11}$/.test(digits)?digits:'';
}
export default function LeadList({leads,initial,paged=false}:{leads:Lead[];initial?:string;paged?:boolean}){
 const [clock,tick]=useState(()=>Date.now());
 useEffect(()=>{const timer=setInterval(()=>tick(Date.now()),30000);return()=>clearInterval(timer)},[]);
 const [query,setQuery]=useState(''),[status,setStatus]=useState(''),[city,setCity]=useState('');
 const [group,selectGroup]=useState<string>(initial==='new'||initial==='today'||initial==='upcoming'||initial==='unscheduled'?initial:'');
 const open=(l:Lead)=>!['Jangan hubungi','Nomor tidak aktif'].includes(l.contact_result??'')&&l.sales_result!=='Tidak berminat'&&!['selesai','ditutup'].includes(l.status);
 const pending=(l:Lead)=>open(l)&&!l.first_contact_at;
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'});
 const planned=(l:Lead)=>open(l)&&!!l.follow_up_at&&Number.isFinite(Date.parse(l.follow_up_at))&&today.format(new Date(l.follow_up_at))===today.format(new Date(clock));
 const [dueOnly,setDue]=useState(initial==='due');
 const due=(l:Lead)=>open(l)&&!!l.follow_up_at&&Date.parse(l.follow_up_at)<=clock;
 const upcoming=(l:Lead)=>open(l)&&!!l.follow_up_at&&Date.parse(l.follow_up_at)>clock&&Date.parse(l.follow_up_at)<=clock+168*3600000;
 const unscheduled=(l:Lead)=>open(l)&&!!l.first_contact_at&&!l.follow_up_at&&l.sales_result!=='Closing';
 const match=group==='new'?pending:group==='today'?planned:group==='upcoming'?upcoming:unscheduled;
 const statuses=[...new Set(leads.map(l=>l.status))].sort();
 const cities=[...new Set(leads.map(l=>l.city?.trim()).filter((c):c is string=>!!c))].sort();
 const needle=query.trim().toLowerCase();
 const phoneQuery=/^[+0-9 ().-]+$/.test(needle)?needle.replace(/\D/g,'').replace(/^0/,'62'):'';
 const filtered=leads.filter(l=>(!group||match(l))&&(!dueOnly||due(l))&&(!status||l.status===status)&&(!city||l.city?.trim()===city)&&
   ([l.name,l.phone,l.email,l.city].some(v=>(v||'').toLowerCase().includes(needle))||
   (!!phoneQuery&&whatsappNumber(l.phone).includes(phoneQuery))));
 if(dueOnly||group==='today'||group==='upcoming')filtered.sort((a,b)=>Date.parse(a.follow_up_at!)-Date.parse(b.follow_up_at!));
 return <>
  {!paged && <div className="portal-actions">
  <button type="button" aria-pressed={group==='new'} onClick={()=>{setDue(false);selectGroup(group==='new'?'':'new')}}>Belum dihubungi · {leads.filter(pending).length}</button>
  <button type="button" aria-pressed={group==='today'} onClick={()=>{setDue(false);selectGroup(group==='today'?'':'today')}}>Jadwal hari ini (WIB) · {leads.filter(planned).length}</button>
  <button type="button" aria-pressed={group==='upcoming'} onClick={()=>{setDue(false);selectGroup(group==='upcoming'?'':'upcoming')}}>7 hari ke depan · {leads.filter(upcoming).length}</button>
  <button type="button" aria-pressed={group==='unscheduled'} onClick={()=>{setDue(false);selectGroup(group==='unscheduled'?'':'unscheduled')}}>Belum dijadwalkan · {leads.filter(unscheduled).length}</button>
  <button type="button" aria-pressed={dueOnly} className="portal-primary" onClick={()=>{selectGroup("");setDue(v=>!v)}}>{dueOnly?'Tampilkan semua':'Perlu ditindaklanjuti sekarang · '+leads.filter(due).length}</button>
  </div>}<div className="v4-filter">
   <label>Cari kontak<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nama, kota, email atau nomor"/></label>
   <label>Status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">Semua status</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
   <label>Kota<select value={city} onChange={e=>setCity(e.target.value)}><option value="">Semua kota</option>{cities.map(c=><option key={c}>{c}</option>)}</select></label>
   <button type="button" onClick={()=>{setDue(false);selectGroup('');setQuery('');setStatus('');setCity('')}}>Reset filter</button>
  </div>
  <p role="status">{filtered.length} dari {leads.length} kontak yang dimuat</p>
  <div className="v4-leads">{filtered.map(l=>{
    const wa=open(l)?whatsappNumber(l.phone):'';
    return <article key={l.id}>
     <div><strong>{l.name}</strong><span>{l.city||'Kota belum diisi'}</span></div>
     <div>{l.phone||'—'}<span>{l.email}</span></div>{open(l)&&l.follow_up_at&&Number.isFinite(Date.parse(l.follow_up_at))&&<small>Jadwal · {new Date(l.follow_up_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'medium',timeStyle:'short'})} WIB</small>}<b>{due(l)?"Waktunya menghubungi · ":""}{l.status}</b>
     {wa?<a href={'https://wa.me/'+wa} target="_blank" rel="noopener noreferrer" aria-label={'Buka WhatsApp '+l.name}>WhatsApp ↗</a>:<span>{l.contact_result==='Jangan hubungi'?l.contact_result:open(l)?'Periksa nomor':'Kontak ditutup'}</span>}
    {open(l)&&l.follow_up_at&&Date.parse(l.follow_up_at)>clock&&<div><button type="button" onClick={()=>{
 const url=URL.createObjectURL(new Blob([calendarFile(l.follow_up_at!,crypto.randomUUID())],{type:'text/calendar;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='agenda-stifin.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }}>Unduh pengingat kalender</button><small>Impor satu kali. Tanpa nama atau nomor. Jika jadwal berubah, hapus pengingat lama.</small></div>}
    {open(l)&&l.proposal&&<small>Usulan tes dari klien · {l.proposal} waktu setempat. Konfirmasikan jadwal sebelum tes.</small>}
    {wa&&<ContactDraft name={l.name} phone={wa} proposal={l.proposal}/>}
    {l.updated_at&&<Report lead={l}/>}
    </article>;
  })}</div>
  {!filtered.length&&<p className="portal-empty">Tidak ada kontak yang cocok. Ubah atau reset filter.</p>}
 </>;
}

function Report({lead:l}:{lead:Lead}){ const [now]=useState(Date.now);
 const [busy,setBusy]=useState(false),[msg,setMsg]=useState('');
 const [history,setHistory]=useState<{created_at:string;note:string}[]|null>(null),[problem,fail]=useState(false);
 async function loadHistory(){
  fail(false);setHistory(null);
  try{const r=await fetch('/api/account/leads/'+l.id+'?view=history',{cache:'no-store'});if(!r.ok)throw Error();setHistory((await r.json()).history)}catch{fail(true)}
 }
 const local=(value?:string)=>{if(!value)return '';const d=new Date(value);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
 const editable=!['Jangan hubungi','Nomor tidak aktif'].includes(l.contact_result??'')&&l.sales_result!=='Tidak berminat'&&!['selesai','ditutup'].includes(l.status);
 return <div style={{gridColumn:'1/-1'}}>
  <strong>{[l.contact_result,l.sales_result,l.meeting_result].filter(Boolean).join(' · ')}</strong>
  <details onToggle={e=>{if(e.currentTarget.open)void loadHistory()}}><summary>Riwayat laporan saya</summary>
  {problem?'Riwayat belum tersedia.':!history?'Memuat…':history.length?<ol>{history.map((h,i)=><li key={i}>{new Date(h.created_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})} WIB · {h.note}</li>)}</ol>:'Belum ada laporan pribadi.'}</details>
  {editable&&l.follow_up_at&&Date.parse(l.follow_up_at)<=now&&<strong>Jadwal sudah tiba · periksa laporan terakhir sebelum menghubungi.</strong>}
  {editable&&l.follow_up_at&&<p>Tindak lanjut {new Date(l.follow_up_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})} WIB</p>}
  {editable&&<details><summary>Laporkan tindak lanjut</summary>
   <form style={{display:'grid',gap:10,paddingBlock:12}} onSubmit={async e=>{
    e.preventDefault();if(busy)return;
    const data=new FormData(e.currentTarget);
    const stop=['Jangan hubungi','Nomor tidak aktif'].includes(String(data.get('contactResult')))||data.get('salesResult')==='Tidak berminat';
    const iso=(key:string)=>data.get(key)?new Date(String(data.get(key))).toISOString():null;
    setBusy(true);setMsg('');
    try{
     const r=await fetch('/api/account/leads/'+l.id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(data),revision:l.updated_at,firstContactAt:l.first_contact_at||iso('firstContactAt'),followUpAt:stop?null:iso('followUpAt')})});
     setMsg((await r.json()).message);if(r.ok)window.location.reload();
    }catch{setMsg('Gagal menghubungi server.')}finally{setBusy(false)}
   }}>
   {(['contactResult','salesResult','meetingResult'] as const).map((key,i)=><label key={key}>{['Komunikasi','Penjualan','Pertemuan'][i]} <select name={key} defaultValue={[l.contact_result,l.sales_result,l.meeting_result][i]||''}><option value="">Belum dicatat</option>{outcomes[key].map(v=><option key={v}>{v}</option>)}</select></label>)}
   {!l.first_contact_at&&<label>Kontak pertama (waktu perangkat) <input name="firstContactAt" type="datetime-local"/></label>}
   <label>Tindak lanjut berikutnya (waktu perangkat) <input name="followUpAt" type="datetime-local" defaultValue={local(l.follow_up_at)}/></label>
   <div className="portal-actions">
   {[1,3,7].map(n=><button type="button" key={n} onClick={e=>{const input=e.currentTarget.form?.elements.namedItem('followUpAt');if(input instanceof HTMLInputElement)input.value=local(schedulePreset(n))}}>{n===1?'Besok':n+' hari lagi'} · 09.00 WIB</button>)}
   <button type="button" onClick={e=>{const input=e.currentTarget.form?.elements.namedItem('followUpAt');if(input instanceof HTMLInputElement)input.value=''}}>Kosongkan jadwal</button></div>
   <small>Pilihan cepat mengikuti WIB dan ditampilkan dalam waktu perangkat. Jika memilih Jangan hubungi, Nomor tidak aktif atau Tidak berminat, jadwal akan dihapus saat disimpan.</small>
   <small>Laporan ini tidak mengubah pembayaran atau memindahkan cabang.</small>
   <button disabled={busy}>{busy?'Menyimpan…':'Simpan laporan'}</button><span role="status">{msg}</span>
   </form></details>}
 </div>
}
