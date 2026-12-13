'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { groupLearningGrants, learningAccess } from '@/lib/portal-ui';
import { lessonSummary } from '@/lib/learning-presentation';
import { query, type DataRow } from '../../belajar/ui';

export default function StudyHub({promoter=false, branch=false}:{promoter?:boolean;branch?:boolean}) {
 const [data,setData]=useState<{grants?:DataRow[],progress?:DataRow[]}|null>(null);
 const [failed,setFailed]=useState(false);
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
   let alive=true;
   query('view=dashboard&section=overview').then(result=>{
     if(alive)setData(result);
   }).catch(()=>{if(alive)setFailed(true)});
   return ()=>{alive=false};
 },[attempt]);
 const active=groupLearningGrants(data?.grants??[]).filter(g=>learningAccess(g).active && Number(g.product_id)>0);
 const rows=active.map(g=>{
   const stats=lessonSummary(g.required_lessons,(data?.progress??[]).filter(p=>Number(p.product_id)===Number(g.product_id)));
   const started=Number(g.last_lesson_id)>0||stats.done>0;
   const finished=stats.total>0&&stats.done>=stats.total;
   return {g,stats,started,finished,rank:finished?2:started?0:1};
 }).sort((a,b)=>a.rank-b.rank);
 return <section className="study-hub" aria-label="Belajar di dashboard">
   <div><small>{branch?'CABANG':promoter?'PROMOTOR':'MEMBER'} · RUANG BELAJAR</small>
   <h2>{rows[0]?.started&&!rows[0]?.finished?'Lanjutkan belajar':'Kelas dan e-book saya'}</h2>
   {data && rows.length>0 && <p className="ks-count">{rows.length} akses aktif · {rows.filter(row=>row.started&&!row.finished).length} sedang dipelajari</p>}
   <nav aria-label="Pintasan belajar">
     <Link href="/belajar?tab=classes">Akses saya</Link>
     <Link href="/belajar?tab=catalog">Katalog</Link>
     <Link href="/belajar?tab=orders">Pembelian</Link>


   </nav></div>
   <div className="study-list">
   {failed?<p role="alert">Akses belajar belum termuat. <button onClick={()=>{setFailed(false);setAttempt(v=>v+1)}}>Coba lagi</button></p>
   : !data?<p role="status">Memuat akses belajar…</p>
   : !rows.length?<><p>Belum ada kelas atau buku aktif. Pilih materi untuk mulai belajar.</p>
   <Link href="/belajar?tab=catalog&jenis=course">Jelajahi kelas →</Link>
   <Link href="/belajar?tab=catalog&jenis=ebook">Cari e-book →</Link></>
   : rows.slice(0,3).map(({g,stats,started,finished})=>
    <Link key={String(g.product_id)} href={'/belajar/kelas/'+Number(g.product_id)+(Number(g.last_lesson_id)>0?'?materi='+Number(g.last_lesson_id):'')}>
     <b><small className="ks-format">{g.kind==='ebook'?'E-book':g.kind==='course'?'Kelas':'Program'}</small>{String(g.title)}</b>
     <span>{g.kind==='ebook'?'Baca buku':finished?'Pelajari ulang':started?'Lanjutkan':'Buka'} →</span>
     {g.kind!=='ebook'&&stats.total>0&&<div><strong>{Math.round(100*stats.done/stats.total)}%</strong> <progress max={stats.total} value={stats.done} aria-label={'Progres '+g.title}/> {stats.done}/{stats.total} materi wajib</div>}
    </Link>)}

   </div>
   {promoter&&<nav className="study-work" aria-label="Pekerjaan promotor">
     <strong>Ruang promotor</strong>
     <Link href="#my-leads">Kontak saya</Link><Link href="/akun/mitra?tab=products">Produk promosi</Link>
     <Link href="/akun/mitra?tab=activity">Hasil referral</Link><Link href="/akun/voucher">Voucher</Link>
     <Link href="/akun/mitra?tab=commissions">Komisi</Link>
   </nav>}
 </section>
}
