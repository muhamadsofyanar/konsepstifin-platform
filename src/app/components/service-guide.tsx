'use client';
import {useState} from 'react';
import Link from 'next/link';
import {serviceOptions, type ServiceNeed} from '../../lib/service-guide';
export default function ServiceGuide(){
 const [need,setNeed]=useState<ServiceNeed>('personal');
 const selected=serviceOptions[need];
 return <section className="ks-guide" aria-labelledby="ks-guide-title"><span className="eyebrow">PANDUAN LAYANAN</span><h2 id="ks-guide-title">Mulai dari kebutuhan Anda</h2><fieldset><legend>Untuk siapa layanan ini?</legend><div className="ks-options">{Object.entries(serviceOptions).map(([key,item])=><label key={key}><input type="radio" name="service-need" checked={need===key} onChange={()=>setNeed(key as ServiceNeed)}/>{item.label}</label>)}</div></fieldset><div aria-live="polite"><h3>{selected.title}</h3><p>{selected.description}</p><Link className="public-cta" href={selected.href}>{selected.action} →</Link></div><p><small>Panduan ini bukan penilaian psikologis atau rekomendasi medis.</small></p></section>;
}
