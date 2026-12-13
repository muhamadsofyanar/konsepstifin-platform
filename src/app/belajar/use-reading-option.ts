'use client';
import {useEffect,useState} from 'react';

// Only presentation preferences, never lesson or account data.
export function useReadingOption(name:'night'|'large'){
 const key='ks.reading.'+name;
 const [enabled,setEnabled]=useState(false);
 useEffect(()=>{
   try {
     const value=localStorage.getItem(key);
     if(value==='on') setEnabled(true);
   } catch { /* Storage can be disabled. */ }
 },[key]);
 function toggle(){
   setEnabled(!enabled);
   try { localStorage.setItem(key,enabled?'off':'on'); } catch { /* Session only. */ }
 }
 return [enabled,toggle] as const;
}
