'use client';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
function Remove({toggle,busy}:{toggle:(done:()=>void)=>Promise<void>;busy:boolean}){
 const router=useRouter();
 return <button className="lr-secondary" type="button" disabled={busy} onClick={()=>void toggle(()=>router.refresh())}>{busy?'Memperbarui…':'Hapus'}</button>
}
import {useState} from 'react';
export default function CartButton({id,remove=false}:{id:unknown;remove?:boolean}){
 const [busy,setBusy]=useState(false),[added,setAdded]=useState(false),[error,setError]=useState('');
 async function toggle(done?:()=>void){
   if(busy)return;
   setBusy(true);setError('');
   try{
    const res=await fetch('/api/account/cart',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,operation:remove?'remove':'add'})});
    const data=await res.json();
    if(!res.ok)throw Error(data.message||'Keranjang belum diperbarui.');
    if(remove)done?.();else setAdded(true);
   }catch(e){setError(e instanceof Error?e.message:'Coba lagi.')}finally{setBusy(false)}
 }
 return added?<Link className="lr-button lr-secondary" href="/akun/keranjang">Lihat keranjang →</Link>:<>{remove?<Remove toggle={toggle} busy={busy}/>:<button className="lr-secondary" type="button" disabled={busy} onClick={()=>void toggle()}>{busy?'Memperbarui…':'+ Keranjang'}</button>}{error&&<small role="alert">{error}</small>}</>;
}
