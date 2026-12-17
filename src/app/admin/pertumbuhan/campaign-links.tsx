'use client';
import {useState} from 'react';
import styles from '../../components/growth/growth.module.css';

const pathways={'tes':'/tes-stifin','promotor':'/jadi-promotor'} as const;
const sources={whatsapp:'social',facebook:'social',instagram:'social',email:'email'} as const;
export default function CampaignLinks(){
 const [path,setPath]=useState<keyof typeof pathways>('tes');
 const [source,setSource]=useState<keyof typeof sources>('whatsapp');
 const [campaign,setCampaign]=useState('edukasi-stifin');
 const [status,setStatus]=useState('');
 const valid=/^[a-z0-9][a-z0-9_-]{0,59}$/.test(campaign);
 const link=valid?'https://konsepstifin.com'+pathways[path]+'?'+new URLSearchParams({utm_source:source,utm_medium:sources[source],utm_campaign:campaign}).toString():'';
 return <div className={styles.campaign}><h3>Siapkan tautan kampanye</h3>
 <div className={styles.grid}>
 <label>Tujuan<select value={path} onChange={e=>{setPath(e.target.value as keyof typeof pathways);setStatus('')}}><option value="tes">Tes STIFIn</option><option value="promotor">Jalur promotor</option></select></label>
 <label>Saluran<select value={source} onChange={e=>{setSource(e.target.value as keyof typeof sources);setStatus('')}}><option value="whatsapp">WhatsApp</option><option value="facebook">Facebook</option><option value="instagram">Instagram</option><option value="email">Email</option></select></label>
 <label>Nama kampanye<input value={campaign} maxLength={60} onChange={e=>{setCampaign(e.target.value.toLowerCase());setStatus('')}} aria-invalid={!valid}/></label>
 </div>
 {!valid?<p role="alert">Gunakan 1–60 huruf kecil, angka, tanda hubung, atau garis bawah; mulai dengan huruf atau angka.</p>:<div className={styles.copyRow}><input aria-label="Tautan kampanye" value={link} readOnly onFocus={e=>e.target.select()}/><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(link);setStatus('Tautan disalin.')}catch{setStatus('Salin manual dari kolom tautan.')}}}>Salin</button></div>}
 <p className={styles.caption} role="status">{status||'Bagikan sendiri kepada audiens yang sesuai. Tidak ada pesan yang dikirim dari sini.'}</p>
 </div>
}
