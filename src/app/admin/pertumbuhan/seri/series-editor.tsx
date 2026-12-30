'use client';
import {useState} from 'react';
import {journeySteps,seriesListIds,journeyHtml} from '@/lib/education-series';
import {keys,titles,validLetter,type Key,type Letter} from '@/lib/email-studio';
import styles from '../../../components/growth/growth.module.css';
const fields={subject:'Subjek',title:'Judul',body:'Isi email',cta:'Teks tombol'} as const;
export default function SeriesEditor(){
 const [key,selectKey]=useState<Key>('member'),[index,selectIndex]=useState(0),[drafts,setDrafts]=useState<Record<string,Letter>>({}),[message,setMessage]=useState('');
 const steps=journeySteps(key),step=steps[index],id=key+'-'+step.day,letter=drafts[id]??step;
 const valid=validLetter(letter),html=valid?journeyHtml(key,step.day,letter):'';
 function change(field:keyof Letter,value:string){setDrafts(old=>({...old,[id]:{...letter,[field]:value}}));setMessage('Suntingan sementara pada halaman ini.')}
 async function copy(value:string){try{await navigator.clipboard.writeText(value);setMessage('Disalin. Periksa aturan Mailketing sebelum aktivasi.')}catch{setMessage('Salin manual dari kolom di bawah.')}} 
 return <>
 <section className={styles.card}><h2>Tujuan, jadwal, dan pengiriman</h2><p>Pengirim: <b>Abu Thayyibah – STIFIn Mulia</b> · cs@stifinmulia.com</p>
 <div className={styles.warning}><b>Pratinjau · 20 email per kontak.</b> Lima email pertama mengikuti list awal. Mulai hari ke-34, semua jalur memakai naskah yang sama. Jadwal dihitung sejak kontak baru diterima. Suntingan di sini hanya untuk salinan manual. Otomatisasi aplikasi memakai naskah bawaan. Jangan aktifkan seri yang sama di dua tempat.</div>
 <div className={styles.filters} role="group" aria-label="List edukasi">{keys.map(k=><button className={styles.choice} type="button" key={k} aria-pressed={k===key} onClick={()=>{selectKey(k);selectIndex(0);setMessage('')}}>{titles[k]} · {seriesListIds[k]}</button>)}</div>
 <div className={styles.filters} role="group" aria-label="Hari pengiriman">{steps.map((s,i)=><button type="button" key={s.day} className={styles.choice} aria-pressed={i===index} onClick={()=>{selectIndex(i);setMessage('')}}>Hari {s.day}</button>)}</div>
 <p className={styles.caption}>Email {index+1} dari {steps.length} · {step.purpose} · {index===0?step.day:step.day-steps[index-1].day} hari setelah {index===0?"pendaftaran ke list":"email sebelumnya"}.</p></section>
 <section className={styles.card}><h2>Pratinjau dan salin naskah</h2><div className={styles.editorGrid}>
 <div className={styles.editor}>{(Object.keys(fields) as (keyof Letter)[]).map(k=><label key={k}>{fields[k]}<textarea rows={k==='body'?12:2} maxLength={{subject:150,title:110,body:3500,cta:60}[k]} value={letter[k]} onChange={e=>change(k,e.target.value)}/></label>)}
 {!valid&&<p role="alert">Lengkapi semua kolom dan gunakan satu baris untuk subjek, judul dan tombol.</p>}
 <div className={styles.filters}><button className={styles.choice} type="button" onClick={()=>{setDrafts(old=>{const next={...old};delete next[id];return next});setMessage('Draf awal dipulihkan.')}}>Pulihkan draf</button><button className={styles.primary} type="button" disabled={!valid} onClick={()=>copy(letter.subject)}>Salin subjek</button><button className={styles.primary} type="button" disabled={!valid} onClick={()=>copy(html)}>Salin HTML</button></div>
 <p className={styles.caption}>Suntingan hanya sementara di halaman ini, bukan penyimpanan ke server. Setelah menyalin, tambahkan unsubscribe native Mailketing sebelum meninjau dan mengaktifkan. Tautan permintaan berhenti melalui email tersedia sebagai fallback, bukan pengganti unsubscribe native.</p><p aria-live="polite">{message}</p></div>
 <div>{valid?<iframe className={styles.emailPreview} title="Pratinjau email seri edukasi" sandbox="" srcDoc={html}/>:<p className={styles.warning}>Pratinjau menunggu naskah valid.</p>}</div></div>
 <details><summary>Kode HTML (salin manual)</summary><textarea className={styles.rawHtml} aria-label="Kode HTML" readOnly rows={8} value={html}/></details></section>
 </>
}
