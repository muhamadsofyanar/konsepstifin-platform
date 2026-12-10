'use client';
import {useState} from 'react';
type Lead={id:string|number;name:string;phone?:string|null;email?:string|null;city?:string|null;status:string};
export default function LeadList({leads}:{leads:Lead[]}){
 const [query,setQuery]=useState(''),[status,setStatus]=useState('');
 const statuses=[...new Set(leads.map(l=>l.status))].sort();
 const filtered=leads.filter(l=>(!status||l.status===status)&&[l.name,l.phone,l.email,l.city].some(v=>(v||'').toLowerCase().includes(query.trim().toLowerCase())));
 return <><div className="portal-form lead-filters"><label>Cari kontak<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nama, kota, email atau nomor"/></label><label>Status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">Semua status</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></label><button type="button" className="portal-secondary" onClick={()=>{setQuery('');setStatus('');}}>Reset filter</button></div><p role="status">{filtered.length} dari {leads.length} kontak yang dimuat</p>{filtered.length?<div className="portal-table-wrap" tabIndex={0} role="region" aria-label="Daftar kontak yang ditugaskan"><table><thead><tr><th>Nama</th><th>Kontak</th><th>Kota</th><th>Status</th></tr></thead><tbody>{filtered.map(l=><tr key={l.id}><td>{l.name}</td><td>{l.phone||'—'}<br/>{l.email||'—'}</td><td>{l.city||'—'}</td><td>{l.status}</td></tr>)}</tbody></table></div>:<p className="portal-empty">Tidak ada kontak yang cocok. Ubah atau reset filter.</p>}</>;
}
