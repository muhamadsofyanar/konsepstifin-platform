'use client';
import {useEffect,useState} from 'react';
import {targetProgress} from '@/lib/business-assistant';
export default function TargetProgress({actual,days}:{actual:number;days:number}){
 const [target,setTarget]=useState(''),[status,setStatus]=useState('Memuat…'),[ready,setReady]=useState(false),[busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;queueMicrotask(()=>{if(active){setReady(false);setTarget('');setStatus('Memuat…')}});fetch(`/api/admin/report-target?days=${days}`,{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{if(active){setTarget(d.amount===null?'':String(d.amount));setReady(true);setStatus('');}}).catch(()=>{if(active)setStatus('Target belum dapat dimuat. Muat ulang halaman.');});return()=>{active=false;};},[days]);
 const progress=targetProgress(actual,Number(target));
 async function save(){setBusy(true);try{const r=await fetch('/api/admin/report-target',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({days,amount:Number(target)})});setStatus(r.ok?'Target tersimpan.':'Gagal menyimpan target.');}catch{setStatus('Koneksi gagal.');}finally{setBusy(false);}}
 return <section><h3>Target pribadi admin — {days} hari berjalan</h3><label>Target pembayaran bersih (Rp) <input type="number" min="1" max="1000000000000" value={target} disabled={!ready||busy} onChange={e=>setTarget(e.target.value)}/></label>{progress!==null&&<p>Realisasi {progress.toFixed(1)}% <progress max={100} value={Math.max(0,Math.min(100,progress))}/></p>}<button type="button" disabled={!ready||busy||!Number.isSafeInteger(Number(target))||Number(target)<1||Number(target)>1000000000000} onClick={save}>Simpan target</button><p role="status">{status}</p><p>Target tersimpan per akun admin dan panjang periode, bukan per bulan kalender atau cabang.</p></section>;
}
