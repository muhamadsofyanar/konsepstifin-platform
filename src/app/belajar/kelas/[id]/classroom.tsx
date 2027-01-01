'use client';
import type {StudyCase} from '@/lib/study-guide';
import {Questions,NextCourse,ReadingSuggestion} from "../../lesson-extras";
import Reader from "../../../akun/study/reader";
import PracticeSteps from '../../practice-steps';
import {practiceFor} from '@/lib/practice20';
import Resource from "../../../evaluasi/video";
import {useReadingOption} from '../../use-reading-option';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { lessonSummary, accessPresentation } from '@/lib/learning-presentation';
import { learningAccess } from '@/lib/portal-ui';
import VideoPlayer from '../../video-player';
import { query, action, date, EmptyState, Notice, type DataRow } from '../../ui';

export default function Classroom({productId,initialLesson,from}: {from?:string;productId:number;initialLesson?:number}) {
 const [study,setStudy]=useState<StudyCase>();
 const [exercise,setExercise]=useState<ReturnType<typeof practiceFor>>(null);
 const [grant,setGrant]=useState<DataRow|null>(null),[lessons,setLessons]=useState<DataRow[]>([]),[progress,setProgress]=useState<DataRow[]>([]);
 const [material,setMaterial]=useState<DataRow|null>(null),[loading,setLoading]=useState(true),[reading,setReading]=useState(false),[busy,setBusy]=useState(false);
 const [error,setError]=useState(''),[message,setMessage]=useState(''),[retry,setRetry]=useState(0),[outline,setOutline]=useState(false);
 const [focus,setFocus]=useState(false), [large,toggleLarge]=useReadingOption('large');
 const [answers,setAnswers]=useState<Record<number,number>>({});
 const [night,toggleNight]=useReadingOption('night');
 const [requiredOnly,setRequiredOnly]=useState(false);
 const [pendingOnly,setPendingOnly]=useState(false);
 const [failedLesson,setFailedLesson]=useState<DataRow|null>(null);
 const [search,setSearch]=useState('');
 const [collapsed,setCollapsed]=useState<string[]>([]);
 const version=useRef(0), heading=useRef<HTMLHeadingElement>(null);
 const invalidate=useCallback(()=>{version.current++;},[]);
 function reload(){invalidate();setFailedLesson(null);setReading(false);setGrant(null);setLessons([]);setProgress([]);setLoading(true);setError('');setMaterial(null);setRetry(v=>v+1);}

 useEffect(()=>{
  let active=true;
  query('view=classroom&id='+productId+(initialLesson?'&lesson='+initialLesson:'')).then(async data=>{
   if(active&&initialLesson&&!data.material&&data.lessons?.length&&data.materialError?.includes('tidak ditemukan')){
    data=await query('view=classroom&id='+productId);
    if(active&&data.material)data={...data,materialError:'Materi pada tautan lama tidak ditemukan. Materi yang tersedia telah dibuka.'};
   }
   if(!active)return;
   if(data.material&&data.lessons?.length>6)setCollapsed(Array.from(new Set<string>(data.lessons.map((l:DataRow)=>String(l.module||'Materi umum')))).filter(m=>m!==data.material.module));
   setStudy(data.study);setExercise(data.exercise??null);setGrant(data.grant??null);setProgress(data.progress??[]);setLessons(data.lessons??[]);setMaterial(data.material??null);
   setError(data.materialError??'');
   if(data.material){const u=new URL(window.location.href);u.searchParams.set('materi',String(data.material.id));window.history.replaceState(null,'',u);}
  }).catch(e=>{if(active)setError(e instanceof Error?e.message:'Kelas belum dapat dimuat.');}).finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;invalidate();};
 },[productId,initialLesson,retry,invalidate]);

 const read=useCallback(async (lesson:DataRow,updateHistory=true) => {
  const request=++version.current;setFailedLesson(null);setReading(true);setError('');setMessage('');setOutline(false);
  try {const data=await query('view=material&id='+lesson.id);if(request!==version.current)return;
   if(!data.material || Number(data.material.id)!==Number(lesson.id))throw Error('Materi belum dapat dibuka.');
   setAnswers({});setMaterial(data.material);setCollapsed(old=>old.filter(m=>m!==String(lesson.module||'Materi umum')));
   if(updateHistory){requestAnimationFrame(()=>heading.current?.scrollIntoView?.({block:'start'}));const u=new URL(window.location.href);u.hash='';u.searchParams.set('materi',String(lesson.id));window.history.pushState(null,'',u);}
   
  }catch(e){if(request===version.current){
    setFailedLesson(lesson);
    setError(e instanceof Error?e.message:'Materi belum dapat dibuka.');
    if(!updateHistory && material){
      const u=new URL(window.location.href);
      u.searchParams.set('materi',String(material.id));
      window.history.replaceState(null,'',u);
    }
  }}
  finally{if(request===version.current)setReading(false);}
 },[material]);
 useEffect(()=>{const restore=()=>{const id=Number(new URL(window.location.href).searchParams.get('materi'));const lesson=lessons.find(l=>Number(l.id)===id);if(lesson)void read(lesson,false);};window.addEventListener('popstate',restore);return()=>window.removeEventListener('popstate',restore);},[lessons,read]);

 useEffect(()=>{if(material&&!reading)heading.current?.focus({preventScroll:true});},[material,reading]);
 const {total,done,percent,finished}=lessonSummary(grant?.required_lessons,progress);
 const presentation=accessPresentation(grant?.source_product_key?'course':grant?.kind);
 const completed=(id:unknown)=>progress.some(p=>Number(p.lesson_id)===Number(id));
 const required=new Set(Array.isArray(grant?.required_lessons)?grant.required_lessons.map(Number):[]);
 const visible=lessons.filter(l=>(!requiredOnly||required.has(Number(l.id)))&&(!pendingOnly||!completed(l.id))&&`${l.title??''} ${l.module??''}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
 const modules=Array.from(new Set(visible.map(l=>String(l.module||'Materi umum'))));
 const index=lessons.findIndex(l=>Number(l.id)===Number(material?.id));
 const isEbook=grant?.kind==='ebook', access=grant?learningAccess(grant):null;
 const unlocked=(l:DataRow)=>!!grant&&(l.preview===true||!learningAccess(grant,Number(l.unlock_days)).locked);
 const pending=[...lessons.slice(index+1),...lessons.slice(0,Math.max(0,index))].filter(l=>!completed(l.id)&&unlocked(l));
 const nextOpen=pending.find(l=>required.has(Number(l.id)))??(requiredOnly?undefined:pending[0]);
 async function complete() {
  if(!material||busy)return;
  const id=Number(material.id);setBusy(true);setError('');setMessage('');
  try{const result=await action({action:'complete',id,...(Array.isArray(material.questions)?{answers:material.questions.map((_,i)=>answers[i])}:{})});setProgress(p=>p.some(row=>Number(row.lesson_id)===id)?p:[...p,{lesson_id:id,product_id:productId}]);setMessage(result?.score!==undefined?'Lulus · '+result.score+'/3 benar. Progres tersimpan.':'Alhamdulillah, satu materi selesai!');}
  catch(e){setError(e instanceof Error?e.message:'Progres belum tersimpan. Coba kembali.');}
  finally{setBusy(false);}
 }
 return <main className={'learning-app lr-classroom'+(!isEbook?' ks-course-room':lessons.length===1?' ks-course-room ks-single-book':' ks-course-room')+(focus?' v3-focus':'')+(large?' v3-large':'')+(night?' ks-night':'')}>
  <header className="lr-topbar"><Link className="lr-brand" href="/akun?ruang=pribadi">KonsepSTIFIn</Link>{from==="pesanan"?<Link href="/belajar?tab=orders">← Pesanan saya</Link>:isEbook&&from!=="koleksi"?<Link href={from==="gratis"||from==="favorit"?"/akun/ebook?filter="+from:"/akun/ebook"}>← Rak buku</Link>:<Link href="/belajar?tab=classes">← Koleksi saya</Link>}</header>
  <div className="lr-classroom-title"><div><span className="lr-eyebrow">{presentation.heading}</span><h1>{grant?String(grant.title):'Ruang belajar'}</h1></div><Link className="lr-secondary lr-button" href="/belajar?tab=support">Bantuan</Link></div>
  {loading?<div className="lr-skeleton" role="status">Menyiapkan ruang belajar…</div>:!grant||!access?.active?<section className="lr-card"><EmptyState title={error&&!grant?'Ruang belajar belum dapat dimuat':grant?'Akses kelas belum aktif':'Kelas belum ada di akun Anda'} description={error&&!grant?'Coba muat ulang kelas. Jika kendala berlanjut, hubungi pengelola melalui Bantuan.':grant?'Akses berakhir atau ditangguhkan. Hubungi pengelola untuk memeriksa akses.':'Gunakan akun yang memiliki akses kelas ini atau pilih produk di katalog.'}><Link className="lr-button" href="/belajar?tab=classes">Koleksi saya</Link></EmptyState><Notice message={error} error/>{error&&<button className="lr-secondary" onClick={reload}>Coba lagi</button>}</section>:<>
   {(!isEbook||grant.expires_at)&&<section className="lr-learning-summary ks-progress14" aria-label="Progres kelas"><span>{isEbook?'File untuk Anda':total?`${done} dari ${total} materi wajib selesai`:'Materi pilihan'}</span>{!isEbook&&total>0&&<progress aria-label="Progres kelas" value={done} max={total}/>}{!isEbook&&total>0&&<span>{percent}%{finished?' · Semua materi wajib selesai':''}</span>}{!!grant.expires_at&&<small>Akses sampai {date(grant.expires_at)}</small>}</section>}
   <div className="study-tabs ks-tools" role="group" aria-label="Alat belajar">
    <button aria-pressed={focus} onClick={()=>setFocus(v=>!v)}>{focus?isEbook?'Keluar mode fokus':'Tampilkan daftar materi':'Mode fokus'}</button>
    <details><summary>{isEbook?"Tampilan":"Opsi kelas"}</summary><div className="ks-tool-options">
    <button aria-pressed={night} onClick={toggleNight}>{night?'Mode terang':'Mode gelap'}</button>
    {!!material?.body&&<button aria-pressed={large} onClick={toggleLarge}>{large?'Ukuran normal':'Perbesar teks'}</button>}

    {!isEbook&&grant?.kind==="course"&&<Link href={"/evaluasi?p="+productId}>Ujian, nilai & sertifikat</Link>}
    <Link href="/akun?ruang=pribadi">Beranda</Link></div></details>
    {!isEbook&&nextOpen&&nextOpen.id!==lessons[index+1]?.id&&!completed(material?.id)&&<button disabled={busy||reading} onClick={()=>read(nextOpen)}>Materi belum selesai berikutnya →</button>}
   </div>
   {Boolean(String(grant.access_instructions??"").trim())&&<details className="ks-plan14"><summary>{String(grant.access_heading||"Panduan kelas")}</summary><p>{String(grant.access_instructions)}</p></details>}
   {study&&material&&<details className="ks-plan14 lr-material-body" key={productId}>
    <summary>{isEbook?'Teman baca':'Studi kasus'} · {study.title}</summary>
    {isEbook&&<p>Pilih satu gagasan dari bacaan. Catat nomor halaman dan pengalaman yang sesuai maupun yang berbeda. Gunakan kasus berikut sebagai bahan diskusi.</p>}
    <h3>1. Pahami situasinya</h3><p>{study.story}</p>
    <h3>2. Coba sendiri</h3><p>{study.task}</p>
    <details><summary>3. Buka pembahasan setelah mencoba</summary><p>{study.feedback}</p></details>
   </details>}
   <div className="lr-classroom-layout">
    <aside className={'lr-class-outline'+(outline?' is-open':'')} aria-label="Daftar materi"><button className="lr-outline-toggle lr-secondary" aria-expanded={outline} onClick={()=>setOutline(v=>!v)}>Daftar {presentation.noun} · {lessons.length}<span>{outline?'−':'+'}</span></button><div className="lr-outline-items"><h2>{isEbook?'Ebook Anda':'Daftar materi'}</h2><label>Cari {presentation.noun}<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Judul atau modul"/></label>{!isEbook&&total>0&&<button type="button" className="ks-required" aria-pressed={requiredOnly} onClick={()=>{setRequiredOnly(v=>!v);setCollapsed([])}}>Materi wajib saja</button>}
    {!isEbook&&<button className="v4-unfinished" aria-pressed={pendingOnly} onClick={()=>{setPendingOnly(v=>!v);setCollapsed([])}}>{pendingOnly?'Tampilkan semua':'Hanya yang belum selesai'}</button>}{search&&<button className="lr-secondary" onClick={()=>setSearch('')}>Hapus pencarian</button>}{!visible.length&&lessons.length>0&&<div role="status"><p>{pendingOnly&&requiredOnly&&finished?'Semua materi wajib sudah selesai.':'Tidak ada materi yang cocok.'}</p><button className="lr-secondary" onClick={()=>{setSearch('');setRequiredOnly(false);setPendingOnly(false);setCollapsed([])}}>Atur ulang filter</button></div>}{modules.map(module=><section key={module}><h3><button type="button" className="lr-module-toggle" aria-expanded={!collapsed.includes(module)||!!search.trim()} onClick={()=>setCollapsed(old=>old.includes(module)?old.filter(m=>m!==module):[...old,module])} disabled={!!search.trim()}>{module} <small>· {lessons.filter(l=>String(l.module||'Materi umum')===module&&completed(l.id)).length}/{lessons.filter(l=>String(l.module||'Materi umum')===module).length}</small><span aria-hidden="true">{collapsed.includes(module)&&!search.trim()?'+':'−'}</span></button></h3>{(!collapsed.includes(module)||!!search.trim())&&visible.filter(l=>String(l.module||'Materi umum')===module).map(l=>{const i=lessons.indexOf(l);const allowed=unlocked(l),unlock=learningAccess(grant,Number(l.unlock_days));return <button className="lr-lesson" key={String(l.id)} aria-current={Number(material?.id)===Number(l.id)?'step':undefined} disabled={!allowed||busy} onClick={()=>read(l)}><span className="lr-lesson-number" aria-hidden="true">{completed(l.id)?'✓':i+1}</span><span>{String(l.title)}<small>{String(l.module)}{!isEbook&&total>0&&(required.has(Number(l.id))?' · Wajib':' · Pilihan')}{!allowed?' · Buka '+date(unlock.unlockAt):completed(l.id)?' · Selesai':''}</small></span></button>;})}</section>)}{!lessons.length&&<p className="lr-muted">Materi belum diterbitkan. Hubungi pengelola jika kelas seharusnya sudah dimulai.</p>}</div></aside>
    <section className="lr-card lr-lesson-content" aria-busy={reading}><Notice message={error} error/>{failedLesson&&<button className="lr-secondary" disabled={reading||busy} onClick={()=>read(failedLesson)}>Coba buka lagi · {String(failedLesson.title)}</button>}{error&&!material&&!failedLesson&&<button className="lr-secondary" onClick={reload}>Muat ulang kelas</button>}<Notice message={message}/>{reading?<div role="status" className="lr-skeleton">Membuka materi…</div>:material?<>
     {!isEbook&&total>0&&<div className="ks-lesson-type">{required.has(Number(material.id))?'Materi wajib':'Materi pilihan'} · {completed(material.id)?'Selesai':'Belum selesai'}</div>}
     {(!isEbook||lessons.length>1)&&<span className="lr-eyebrow">{String(material.module)} · {index+1} dari {lessons.length}</span>}<h2 hidden={isEbook&&lessons.length===1&&material.title===grant.title} ref={heading} tabIndex={-1}>{String(material.title)}</h2>
     {(material.isMp4===true||(material.kind==='video'&&!!material.url))&&<VideoPlayer bookmark={grant?.id && material.id ? `ks:video:${grant.id}:${material.id}` : undefined} key={JSON.stringify([grant?.id,material.id,material.url])} url={material.isMp4?'/api/learning/files/'+material.id+'?view=inline':String(material.url)} onFinish={()=>{if(!isEbook&&!reading&&!completed(material.id)&&!Array.isArray(material.questions))void complete()}} title={String(material.title)}/>}
     {!isEbook&&<Resource key={"media"+material.id} bookmark={grant.id?`ks:video:${grant.id}:${material.id}`:undefined} p={productId} l={Number(material.id)} show={!material.isMp4&&(material.kind!=="video"||!material.url)}/> }
     {!isEbook&&(exercise||practiceFor(grant?.title))&&<details className="lr-card"><summary style={{cursor:'pointer',fontWeight:700}}>Latihan kelas · {(exercise||practiceFor(grant?.title))?.goal}</summary><p>{(exercise||practiceFor(grant?.title))?.work}</p>{!lessons.some(l=>l.module==='Praktik terpandu')&&<PracticeSteps title={String(grant?.title)}/>}<strong>Evaluasi mandiri</strong><p>{(exercise||practiceFor(grant?.title))?.check}</p><small>Catat jawaban secara pribadi. Latihan tambahan ini tidak memengaruhi kelulusan.</small></details>}
     {!!material.body&&<article className="lr-material-body">{String(material.body).split(/\n{2,}/).map((text,i)=>{
      const [first,...lines]=text.split('\n');
      return lines.length&&first.length<75&&!/^[0-9•]/.test(first)?<section key={i}><h3>{first}</h3><p>{lines.join('\n')}</p></section>:<p key={i}>{text}</p>
     })}</article>}
     {!!material.url&&material.kind!=='video'&&<p><a className="lr-button lr-secondary" href={String(material.url)} target="_blank" rel="noopener noreferrer">Buka tautan pendukung ↗</a></p>}
     {!isEbook&&<Questions key={"discussion"+material.id} product={productId} lesson={Number(material.id)} title={String(material.title)}/>}
     <Reader key={String(material.id)} product={productId} lesson={Number(material.id)} ebook={isEbook} pdf={!!material.isPdf} title={String(material.title)}/>
     {!!material.hasFile&&<p><a className="lr-button lr-secondary" href={'/api/learning/files/'+material.id}>Unduh {isEbook?'e-book':'file'} ↓</a></p>}
     {Array.isArray(material.questions)&&<div className="academy-exam">{material.questions.map((q,i)=><fieldset key={i} disabled={busy||completed(material.id)}><legend>{i+1}. {q.question}</legend>{q.options.map((option:string,j:number)=><label key={j}><input type="radio" name={'q'+i} checked={answers[i]===j} onChange={()=>setAnswers(old=>({...old,[i]:j}))}/>{option}</label>)}</fieldset>)}</div>}
     {isEbook&&<ReadingSuggestion key={productId} product={productId} title={String(grant.title)}/>}
     {!isEbook&&completed(material.id)&&((finished&&total>0)||!nextOpen||nextOpen.id!==lessons[index+1]?.id)&&<div role="status" className="ks-after-lesson">
      {finished&&total>0?<><strong>Semua materi wajib selesai</strong><Link href="#lanjutan">Pilih langkah berikutnya ↓</Link></>:nextOpen?<><button type="button" disabled={busy||reading} onClick={()=>read(nextOpen)}>Lanjut ke {String(nextOpen.title)} →</button></>:<Link href="/belajar?tab=classes">Kembali ke koleksi →</Link>}
     </div>}
     {!isEbook&&index>=0&&lessons[index+1]&&!finished&&<p aria-live="polite" style={{overflowWrap:"anywhere"}}>Berikutnya · <strong>{String(lessons[index+1].title)}</strong>{!unlocked(lessons[index+1])&&" · Masih terkunci. Periksa jadwal di daftar materi."}</p>}
     <div className={"lr-lesson-footer"+(!isEbook?" ks-mobile-lesson":"")}>{!isEbook&&<button disabled={busy||reading||completed(material.id)} onClick={complete}>{busy?'Menyimpan…':completed(material.id)?'✓ Materi selesai':Array.isArray(material.questions)?'Kirim jawaban':'Selesai'}</button>}{lessons.length>1&&<div className="lr-actions"><button className="lr-secondary" disabled={reading||busy||index<=0||!unlocked(lessons[index-1])} onClick={()=>read(lessons[index-1])}>← Sebelumnya</button><button className="ks-jump-list" onClick={()=>{setOutline(true);setFocus(false);requestAnimationFrame(()=>document.querySelector<HTMLElement>(".lr-outline-toggle")?.focus())}}>Daftar</button><button className={completed(material.id)&&!finished?"lr-next-ready":"lr-secondary"} disabled={reading||busy||index<0||index>=lessons.length-1||!unlocked(lessons[index+1])} onClick={()=>read(lessons[index+1])}>Berikutnya →</button></div>}</div>
    </>:!error&&<EmptyState title="Pilih materi yang tersedia" description={lessons.length?'Buka daftar materi untuk memilih pelajaran Anda.':'Pengelola sedang menyiapkan materi untuk kelas ini.'}/>}</section>
   </div>
   {!isEbook&&finished&&total>0&&<details open id="lanjutan" className="lr-card lr-next-steps"><summary>Langkah berikutnya</summary><NextCourse product={productId} title={String(grant.title)}/><p>Hebat, Anda sudah menuntaskan materi wajib. Apa satu hal yang ingin dicoba hari ini?</p><Link href="/belajar?tab=classes">Kembali ke koleksi →</Link></details>}
  </>}
 </main>;
}
