'use client';
import Youtube from "./youtube";
import { useRef, useState } from 'react';
import { learningVideo } from '@/lib/learning-video';
export default function VideoPlayer({url,title,bookmark,onFinish}:{onFinish?:()=>void;bookmark?:string;url:string;title:string}){
  const video=/^\/api\/learning\/files\/[1-9]\d*\?view=inline$/.test(url)?{type:'file',src:url}:learningVideo(url),[failed,setFailed]=useState(false);
  const player=useRef<HTMLVideoElement>(null);
  const [resume,setResume]=useState(0);
  const last=useRef(-1);
  function restore(el:HTMLVideoElement){
    if(!bookmark || !Number.isFinite(el.duration))return;
    try {
      const seconds=Number(localStorage.getItem(bookmark));
      if(Number.isSafeInteger(seconds) && seconds>=5 && seconds<el.duration-3){
        setResume(seconds);
      } else localStorage.removeItem(bookmark);
    } catch { /* Playback works without browser storage. */ }
  }
  function save(el:HTMLVideoElement,force=false){
    if(!bookmark || !Number.isFinite(el.duration) || !Number.isFinite(el.currentTime))return;
    const seconds=Math.floor(el.currentTime);
    if(!force && Math.abs(seconds-last.current)<5)return;
    last.current=seconds;
    try {
      if(el.ended || seconds>=el.duration-3 || seconds<5){
        localStorage.removeItem(bookmark);
      } else localStorage.setItem(bookmark,String(seconds));
    } catch { /* Storage may be unavailable in private mode. */ }
  }
  function seek(seconds:number){
    const el=player.current;
    if(!el)return;
    el.currentTime=seconds;
    save(el,true);
    setResume(0);
  }
  if(!video)return <div className="lr-inline-notice"><p>Alamat video ini belum mendukung pemutar langsung. Pengelola dapat menggantinya dengan tautan YouTube, Vimeo, MP4, atau WebM.</p><a href={url} target="_blank" rel="noopener noreferrer">Buka sumber video ↗</a></div>;
  if("provider" in video&&video.provider==="YouTube")return <Youtube title={title} id={new URL(video.src).pathname.split("/").pop()!} bookmark={bookmark}/>;
  return <section className="lr-video-block" aria-label={'Video '+title}><div className="lr-video-frame">{video.type==='embed'?<iframe key={video.src} title={title} src={video.src} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<video ref={player}
    onLoadedMetadata={e=>restore(e.currentTarget)}
    onPlay={()=>setResume(0)}
    onTimeUpdate={e=>save(e.currentTarget)}
    onPause={e=>save(e.currentTarget,true)}
    onSeeked={e=>save(e.currentTarget,true)}
    onEnded={e=>{save(e.currentTarget,true);onFinish?.()}}
    key={video.src} src={video.src} controls playsInline preload="metadata" onError={()=>setFailed(true)}>Browser Anda tidak mendukung pemutar video ini.</video>}</div>
    {resume>0 && !failed && <div className="lr-resume">
      <span>Posisi terakhir di perangkat ini</span>
      <button type="button" onClick={()=>seek(resume)}>Lanjut dari {Math.floor(resume/60)}:{String(resume%60).padStart(2,'0')}</button>
      <button type="button" onClick={()=>seek(0)}>Dari awal</button>
    </div>}
    {failed&&<p role="alert">Video belum dapat diputar. Periksa izin file atau hubungi pengelola.</p>}<details className="lr-video-help"><summary>Video tidak tampil?</summary><p>Pastikan koneksi tersedia. Pemilik video harus mengizinkan penyematan pada situs ini.</p><a href={url} target="_blank" rel="noopener noreferrer">Buka sumber video ↗</a></details></section>;
}
