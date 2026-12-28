'use client';
import { Priority } from './priority';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { purchaseState,statusLabel,groupLearningGrants, learningAccess } from '@/lib/portal-ui';
import { lessonSummary } from '@/lib/learning-presentation';
import { query, type DataRow } from '../../belajar/ui';

export default function StudyHub({promoter=false, branch=false,guidance}:{guidance?:string[];promoter?:boolean;branch?:boolean}) {
 const [data,setData]=useState<{grants?:DataRow[],progress?:DataRow[],purchases?:DataRow[],summary?:DataRow[]}|null>(null);
 const [search,setSearch]=useState(''),[format,setFormat]=useState('all');
 const [filter,setFilter]=useState(-1);
 const [ending,setEnding]=useState(false);
 const [now,setNow]=useState(Date.now);
 useEffect(()=>{
   const refresh=()=>setNow(Date.now());
   const timer=setInterval(refresh,60000);
   window.addEventListener('focus',refresh);
   return ()=>{clearInterval(timer);window.removeEventListener('focus',refresh)};
 },[]);
 const [expanded,setExpanded]=useState(false);
 const [failed,setFailed]=useState(false);
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
   let alive=true;
   query('view=dashboard&section=overview').then(result=>{
     if(alive)setData(result);
   }).catch(()=>{if(alive)setFailed(true)});
   return ()=>{alive=false};
 },[attempt]);
 const active=groupLearningGrants(data?.grants??[],now).filter(g=>learningAccess(g,0,now).active && Number(g.product_id)>0);
 const rows=active.map(g=>{
   const stats=lessonSummary(g.required_lessons,(data?.progress??[]).filter(p=>Number(p.product_id)===Number(g.product_id)));
   const started=Number(g.last_lesson_id)>0||stats.done>0;
   const finished=stats.total>0&&stats.done>=stats.total;
   const expiry=Date.parse(String(g.expires_at));
   const soon=expiry>now && expiry<=now+7*86400000;
   return {g,stats,started,finished,expiry,soon,rank:finished?2:started?0:1};
 }).sort((a,b)=>a.rank-b.rank);
 const urgent=rows.filter(row=>row.soon).sort((a,b)=>a.expiry-b.expiry);
 const visible=(ending?urgent:rows).filter(row=>(filter===-1||row.rank===filter)&&(format==='all'||row.g.kind===format)&&String(row.g.title).toLowerCase().includes(search.trim().toLowerCase()));
 function reset(){setEnding(false);setFilter(-1);setSearch('');setFormat('all');setExpanded(false)}
 return <section id="ruang-belajar" className="study-hub" aria-label="Belajar di dashboard">
   <div><small>{branch?'CABANG':promoter?'PROMOTOR':'MEMBER'} · RUANG BELAJAR</small>
   <h2>{rows[0]?.started&&!rows[0]?.finished?'Lanjutkan belajar':'Kelas dan e-book saya'}</h2>
   {data && !branch && !promoter && !ending && filter===-1 && format==='all' && !search.trim() && (rows[0]?.started && !rows[0].finished ?
     <Priority label="Sedang dipelajari" title={String(rows[0].g.title)}
       detail={rows[0].stats.total ? rows[0].stats.done+' dari '+rows[0].stats.total+' materi wajib selesai.' : 'Teruskan dari materi yang terakhir dibuka.'}
       action="study_resume" cta="Kembali ke materi" href={'/belajar/kelas/'+Number(rows[0].g.product_id)+(Number(rows[0].g.last_lesson_id)>0?'?materi='+Number(rows[0].g.last_lesson_id):'')}/>
     : rows[0] && !rows[0].finished ?
     <Priority label="Siap dipelajari" title={String(rows[0].g.title)} detail="Akses sudah aktif. Buka materi pertama saat Anda siap." action="study_start" cta="Mulai belajar" href={'/belajar/kelas/'+Number(rows[0].g.product_id)}/>
     : guidance && <Priority label="Langkah berikutnya" title={guidance[0]} detail={guidance[1]} action="study_guide" cta="Buka sekarang" href={guidance[2]}/>)}
   {(urgent.length>0||ending) && <div className="ks-filters">
    <button type="button" aria-pressed={ending} onClick={()=>{reset();setEnding(!ending)}}>
      {ending?'Kembali ke semua akses':'Berakhir dalam 7 hari · '+urgent.length}
    </button>
   </div>}
   {data && rows.length>0 && <p className="ks-count">{rows.length} akses aktif · {rows.filter(row=>row.started&&!row.finished).length} sedang dipelajari</p>}
   {data&&!rows.length&&!guidance&&<p><Link className="portal-primary" href="/akun/ebook">Mulai dari bacaan gratis</Link></p>}
   <nav aria-label="Pintasan belajar">
     <Link href="/belajar?tab=classes">Akses saya</Link><Link href="/akun/ebook">Perpustakaan ebook</Link>
     <Link href="/belajar?tab=catalog">Katalog</Link>
     <Link href="/belajar?tab=orders">Pembelian</Link><Link href="/belajar?tab=support">Bantuan akses</Link>


   </nav>
   {!!data?.purchases?.length&&<div className="ks-recent"><strong>Pembelian terbaru</strong>
    {data.purchases.slice(0,3).map(p=><Link href="/belajar?tab=orders" key={String(p.id)}>{String((p.snapshot as DataRow)?.title||p.number||'Produk')} · {statusLabel(purchaseState(p))}</Link>)}
    {Number(data.summary?.[0]?.unpaid)>0&&<Link href="/belajar?tab=orders">{String(data.summary?.[0]?.unpaid)} pesanan belum lunas →</Link>}
   </div>}
   {data&&<Link className="ks-suggest" href={active.some(g=>g.kind==='course')?'/belajar?tab=catalog&jenis=ebook':'/belajar?tab=catalog&jenis=course'}>{active.some(g=>g.kind==='course')?'Cari e-book pendamping kelas':'Temukan kelas untuk dipelajari'} →</Link>}
   {(branch||promoter)&&rows.some(r=>r.started&&!r.finished)&&<p><Link className="portal-primary" href={'/belajar/kelas/'+rows[0].g.product_id+(Number(rows[0].g.last_lesson_id)>0?'?materi='+Number(rows[0].g.last_lesson_id):'')}>Lanjutkan belajar →</Link></p>}
   {rows.length>1&&<div style={{display:'grid',gap:8,marginBlock:12}}><label>Cari akses saya<input type="search" placeholder="Judul buku atau kelas" style={{width:'100%',padding:10}} value={search} onChange={e=>{setSearch(e.target.value);setExpanded(false)}}/></label>
   <label>Jenis materi<select value={format} onChange={e=>{setFormat(e.target.value);setExpanded(false)}}><option value="all">Semua jenis</option><option value="course">Kelas</option><option value="ebook">Ebook</option></select></label>
   <small role="status">{visible.length} akses cocok</small></div>}
   {rows.length>1 && <div className="ks-filters" role="group" aria-label="Filter progres belajar">
    {['Semua','Sedang dipelajari','Belum mulai','Selesai'].map((label,i)=>
      <button type="button" key={label} aria-pressed={filter===i-1}
       onClick={()=>{setFilter(i-1);setExpanded(false)}}>{label} ({i===0?rows.length:rows.filter(row=>row.rank===i-1).length})</button>)}
   </div>}
   </div>
   <div className="study-list">
   {failed?<p role="alert">Akses belajar belum termuat. <button onClick={()=>{setFailed(false);setAttempt(v=>v+1)}}>Coba lagi</button></p>
   : !data?<p role="status">Memuat akses belajar…</p>
   : !rows.length?<><h3>Mulai dari sini</h3><ol><li><Link href="/akun/profil">Periksa profil dan WhatsApp</Link></li><li><Link href="/akun/ebook">Pilih ebook gratis</Link></li><li>Setelah aktivasi, kembali ke sini untuk melanjutkan bacaan.</li></ol><p>Belum ada kelas atau buku aktif. Pilih materi untuk mulai belajar.</p>
   <Link href="/belajar?tab=catalog&jenis=course">Jelajahi kelas →</Link>
   <Link href="/belajar?tab=catalog&jenis=ebook">Cari e-book →</Link></>
   : !visible.length?<p role="status">Belum ada materi dalam kategori ini. <button type="button" onClick={reset}>Tampilkan semua</button></p>
   : visible.slice(0,expanded?visible.length:3).map(({g,stats,started,finished,soon})=>
    <Link key={String(g.product_id)} href={'/belajar/kelas/'+Number(g.product_id)+(Number(g.last_lesson_id)>0?'?materi='+Number(g.last_lesson_id):'')}>
     <b><small className="ks-format">{g.kind==='ebook'?'E-book':g.kind==='course'?'Kelas':'Program'}</small>{String(g.title)}</b>
     <span>{g.kind==='ebook'?'Baca buku':finished?'Pelajari ulang':started?'Lanjutkan':'Buka'} →</span>
     {soon&&<strong>Segera berakhir</strong>}
     <div>{g.expires_at?'Akses hingga '+new Date(String(g.expires_at)).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jakarta'})+' WIB':'Tanpa batas waktu'}</div>
     {g.kind!=='ebook'&&stats.total>0&&<div><strong>{Math.round(100*stats.done/stats.total)}%</strong> <progress max={stats.total} value={stats.done} aria-label={'Progres '+g.title}/> {stats.done}/{stats.total} materi wajib</div>}
    </Link>)}
   {visible.length>3 && <button type="button" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
     {expanded?'Ringkas daftar':'Lihat '+(visible.length-3)+' lainnya'}
   </button>}

   </div>
   {promoter&&<nav className="study-work" aria-label="Pekerjaan promotor">
     <strong>Ruang promotor</strong>
     <Link href="#my-leads">Kontak saya</Link><Link href="/akun/mitra?tab=products">Produk promosi</Link>
     <Link href="/akun/mitra?tab=activity">Hasil referral</Link><Link href="/akun/voucher">Voucher</Link>
     <Link href="/akun/mitra?tab=commissions">Komisi</Link>
   </nav>}
 </section>
}
