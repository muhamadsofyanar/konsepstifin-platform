'use client';
import Link from 'next/link';
import { Children, createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { promoterPriority, type Action } from '@/lib/priority';
import css from './priority.module.css';

const Analytics = createContext(false);
export function PrioritySettings({enabled,children}:{enabled:boolean;children:ReactNode}) {
  return <Analytics.Provider value={enabled}>{children}</Analytics.Provider>;
}

type Props={label:string;title:string;detail:string;href:string;cta:string;action:Action;children?:ReactNode};
export function Priority({label,title,detail,href,cta,action,children}:Props){
  const enabled=useContext(Analytics);
  const [allow,setAllow]=useState(false);
  const sent=useRef(false);
  function report(){
    if(!enabled || !allow || sent.current || navigator.doNotTrack==='1'
      || (navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl) return;
    sent.current=true;
    void fetch('/api/account/priority',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action,consent:true}),keepalive:true}).catch(()=>{});
  }
  return <section className={css.panel} aria-label={label}>
    <div className={css.main}>
      <div><span className={css.label}>{label}</span><h3>{title}</h3><p>{detail}</p></div>
      <Link className={css.cta} href={href} onClick={report}>{cta}<span aria-hidden>→</span></Link>
    </div>
    {Children.toArray(children).length>0 && <div className={css.links}>{children}</div>}
    {enabled && <label className={css.opt}><input type="checkbox" checked={allow} onChange={e=>setAllow(e.target.checked)}/>
      Izinkan PostHog menghitung klik tombol utama ini tanpa identitas akun.</label>}
  </section>;
}

import {contactUrl} from './contact-pages';
export function PromoterFocus({pipeline}:{pipeline?:{due:number;fresh:number;today?:number;upcoming?:number;unscheduled?:number}|null}){
  const action=promoterPriority(pipeline);
  const due=contactUrl('due'), fresh=contactUrl('new'), agenda='/akun/mitra/agenda';
  const [title,href,cta]={
    promoter_due:[pipeline?.due+' tindak lanjut jatuh tempo',due,'Tindak lanjuti'],
    promoter_new:[pipeline?.fresh+' kontak belum dihubungi',fresh,'Hubungi kontak'],
    promoter_agenda:['Susun agenda berikutnya',agenda,'Buka agenda'],
    promoter_contacts:['Periksa daftar kontak',contactUrl(),'Buka kontak'],
  }[action];
  return <Priority label="Prioritas hari ini" {...{title,href,cta,action}}
    detail={!pipeline?'Ringkasan belum tersedia. Buka daftar kontak untuk memeriksa penugasan.':action==='promoter_agenda'?'Tidak ada tindak lanjut jatuh tempo atau kontak baru. Periksa kontak tanpa jadwal dan evaluasi tujuh hari terakhir.':'Hanya kontak yang diizinkan untuk dibagikan. Satu kontak dapat masuk kedua kelompok.'}>
    {pipeline && pipeline.due>0 && action!=='promoter_due' && <Link href={due}>Jatuh tempo · {pipeline.due}</Link>}
    {pipeline && pipeline.fresh>0 && action!=='promoter_new' && <Link href={fresh}>Belum dihubungi · {pipeline.fresh}</Link>}
    {pipeline?.today!=null&&pipeline.today>0&&<Link href={contactUrl('today')}>Hari ini · {pipeline.today}</Link>}
    {pipeline?.upcoming!=null&&pipeline.upcoming>0&&<Link href={contactUrl('upcoming')}>7 hari ke depan · {pipeline.upcoming}</Link>}
    {pipeline?.unscheduled!=null&&pipeline.unscheduled>0&&<Link href={contactUrl('unscheduled')}>Belum dijadwalkan · {pipeline.unscheduled}</Link>}
    {action!=='promoter_agenda' && <Link href={agenda}>Evaluasi tujuh hari</Link>}
  </Priority>;
}
