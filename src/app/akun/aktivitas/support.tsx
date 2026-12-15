'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {action} from '../../belajar/ui';
export default function Support(){
 const [busy,setBusy]=useState(false),[note,setNote]=useState('');
 const router=useRouter();
 return <form onSubmit={async e=>{
   e.preventDefault();if(busy)return;
   const form=e.currentTarget, data=new FormData(form);
   setBusy(true);setNote('');
   try{
    const r=await action({action:'ticket',subject:'Promotor · '+data.get('topic'),message:String(data.get('message')).trim()});
    setNote('Tiket #'+r.id+' diterima. Balasan akan muncul di halaman ini.');
    form.reset();router.refresh();
   }catch(e){setNote(e instanceof Error?e.message:'Belum terkirim. Coba lagi.')}finally{setBusy(false)}
 }}>
 <label>Topik<select name="topic"><option>ID promotor</option><option>Scanner</option><option>Aktivasi</option><option>Voucher</option></select></label>
 <label>Kendala<textarea name="message" required minLength={5} maxLength={2000} rows={3} placeholder="Tuliskan kendala tanpa kata sandi, OTP, atau data sidik jari."/></label>
 <button disabled={busy}>{busy?'Mengirim…':'Kirim tiket ke admin'}</button><p role="status">{note}</p>
 </form>
}
