'use client';
import {useState} from 'react';
type Lead={id:string|number;name:string;phone?:string|null;email?:string|null;city?:string|null;status:string};
export function whatsappNumber(raw?:string|null){
 if(!raw||!/^\+?[\d\s().-]+$/.test(raw.trim()))return '';
 const digits=raw.replace(/\D/g,'').replace(/^0/,'62');
 return /^628\d{8,11}$/.test(digits)?digits:'';
}
export default function LeadList({leads}:{leads:Lead[]}){
 const [query,setQuery]=useState(''),[status,setStatus]=useState(''),[city,setCity]=useState('');
 const statuses=[...new Set(leads.map(l=>l.status))].sort();
 const cities=[...new Set(leads.map(l=>l.city?.trim()).filter((c):c is string=>!!c))].sort();
 const needle=query.trim().toLowerCase();
 const phoneQuery=/^[+0-9 ().-]+$/.test(needle)?needle.replace(/\D/g,'').replace(/^0/,'62'):'';
 const filtered=leads.filter(l=>(!status||l.status===status)&&(!city||l.city?.trim()===city)&&
   ([l.name,l.phone,l.email,l.city].some(v=>(v||'').toLowerCase().includes(needle))||
   (!!phoneQuery&&whatsappNumber(l.phone).includes(phoneQuery))));
 return <>
  <div className="v4-filter">
   <label>Cari kontak<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nama, kota, email atau nomor"/></label>
   <label>Status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">Semua status</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
   <label>Kota<select value={city} onChange={e=>setCity(e.target.value)}><option value="">Semua kota</option>{cities.map(c=><option key={c}>{c}</option>)}</select></label>
   <button type="button" onClick={()=>{setQuery('');setStatus('');setCity('')}}>Reset filter</button>
  </div>
  <p role="status">{filtered.length} dari {leads.length} kontak yang dimuat</p>
  <div className="v4-leads">{filtered.map(l=>{
    const wa=whatsappNumber(l.phone);
    return <article key={l.id}>
     <div><strong>{l.name}</strong><span>{l.city||'Kota belum diisi'}</span></div>
     <div>{l.phone||'—'}<span>{l.email}</span></div><b>{l.status}</b>
     {wa?<a href={'https://wa.me/'+wa} target="_blank" rel="noopener noreferrer" aria-label={'Buka WhatsApp '+l.name}>WhatsApp ↗</a>:<span>Periksa nomor</span>}
    </article>;
  })}</div>
  {!filtered.length&&<p className="portal-empty">Tidak ada kontak yang cocok. Ubah atau reset filter.</p>}
 </>;
}
