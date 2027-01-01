'use client';
import Youtube from "./youtube";
import { useCallback, useEffect, useRef, useState } from 'react';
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
  const save=useCallback((el:HTMLVideoElement,force=false)=>{
    if(!bookmark || !Number.isFinite(el.duration) || !Number.isFinite(el.currentTime))return;
    const seconds=Math.floor(el.currentTime);
    if(!force && Math.abs(seconds-last.current)<5)return;
    last.current=seconds;
    try {
      if(el.ended || seconds>=el.duration-3 || seconds<5){
        localStorage.removeItem(bookmark);
      } else localStorage.setItem(bookmark,String(seconds));
    } catch { /* Storage may be unavailable in private mode. */ }
  },[bookmark]);
  useEffect(()=>{
    const el=player.current;
    if(!el)return;
    // Do not erase an offered bookmark if playback never started.
    const flush=()=>{if(el.currentTime>0)save(el,true)};
    window.addEventListener("pagehide",flush);
    return ()=>{window.removeEventListener("pagehide",flush);flush()};
  },[save,url]);
  function seek(seconds:number){
    const el=player.current;
    if(!el || !Number.isFinite(el.duration))return;
    el.currentTime=Math.max(0, Math.min(el.duration,seconds));
    save(el,true);
    setResume(0);
  }
  if(!video)return <div className="lr-inline-notice">Video belum bisa diputar. Beri tahu kami lewat diskusi materi.</div>;
  if("provider" in video&&video.provider==="YouTube")return <Youtube title={title} id={new URL(video.src).pathname.split("/").pop()!} bookmark={bookmark}/>;
  return <section className="lr-video-block" aria-label={'Video '+title}><div className="lr-video-frame">{video.type==='embed'?<iframe key={video.src} title={title} src={video.src} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<video ref={player}
    onLoadedMetadata={e=>restore(e.currentTarget)}
    onPlay={()=>setResume(0)}
    onTimeUpdate={e=>save(e.currentTarget)}
    onPause={e=>save(e.currentTarget,true)}
    onSeeked={e=>save(e.currentTarget,true)}
    onEnded={e=>{save(e.currentTarget,true);onFinish?.()}}
    key={video.src} src={video.src} controls playsInline preload="metadata" onError={()=>setFailed(true)}>Browser Anda tidak mendukung pemutar video ini.</video>}</div>
    {video.type!=="embed" && !failed && <div className="lr-skip" role="group" aria-label="Geser posisi video">
      <button type="button" onClick={()=>seek((player.current?.currentTime??0)-10)}>← 10 detik</button>
      <button type="button" onClick={()=>seek((player.current?.currentTime??0)+10)}>10 detik →</button>
    </div>}
    {resume>0 && !failed && <div className="lr-resume">
      <span>Posisi terakhir di perangkat ini</span>
      <button type="button" onClick={()=>seek(resume)}>Lanjut dari {Math.floor(resume/60)}:{String(resume%60).padStart(2,'0')}</button>
      <button type="button" onClick={()=>seek(0)}>Dari awal</button>
    </div>}
    {failed&&<div role="alert">Video belum bisa diputar. <button type="button" onClick={()=>{setFailed(false);player.current?.load()}}>Coba lagi</button></div>}</section>;
}
