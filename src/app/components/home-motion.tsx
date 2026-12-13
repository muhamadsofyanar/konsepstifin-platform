'use client';
import {useEffect} from 'react';
export default function HomeMotion(){
 useEffect(()=>{
  if(!window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches || !window.IntersectionObserver) return;
  const motions:Animation[]=[];
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      observer.unobserve(entry.target);
      if(entry.target.animate) motions.push(entry.target.animate(
        [{opacity:.75,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:300,easing:'ease-out'}
      ));
    }
  });
  document.querySelectorAll('#main-content .km-intro figure,#main-content .ks-paths a,#main-content .home-catalog article').forEach(el=>observer.observe(el));
  return ()=>{observer.disconnect();motions.forEach(m=>m.cancel())};
 },[]);
 return null;
}
