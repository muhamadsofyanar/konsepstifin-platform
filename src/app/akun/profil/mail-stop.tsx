'use client';
import {useState} from 'react';
export default function MailStop(){
 const [done,set]=useState(false),[msg,say]=useState('');
 return <section className="portal-card"><h2>Email edukasi dan promosi</h2>
 <p>Untuk berhenti dari list yang sudah menerima email Anda, gunakan tautan berhenti berlangganan pada email Mailketing. Tombol ini menghentikan sinkronisasi berikutnya dari aplikasi.</p>
 {!done&&<button type="button" onClick={async()=>{
 try{const r=await fetch('/api/account/mail-opt',{method:'DELETE'});if(!r.ok)throw Error();set(true);say('Sinkronisasi berikutnya dihentikan.')}catch{say('Gagal menyimpan. Coba lagi.')}
 }}>Hentikan sinkronisasi email</button>}<p role="status">{msg}</p></section>
}
