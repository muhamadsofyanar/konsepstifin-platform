'use client'
import {useState,useSyncExternalStore} from 'react'
function subscribe(notify:()=>void){
 window.addEventListener('storage',notify)
 return ()=>window.removeEventListener('storage',notify)
}
export function useReadingOption(name:'night'|'large'){
 const key='ks.reading.'+name
 const [temporary,setTemporary]=useState<boolean>()
 const stored=useSyncExternalStore(subscribe,()=>{try{return localStorage.getItem(key)==='on'}catch{return false}},()=>false)
 const enabled=temporary??stored
 function toggle(){
 try{localStorage.setItem(key,enabled?'off':'on');window.dispatchEvent(new Event('storage'))}catch{setTemporary(!enabled)}
 }
 return [enabled,toggle] as const
}
