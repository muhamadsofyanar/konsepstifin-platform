'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
const tasks = [
 {title:'Tentukan sasaran layanan',detail:'Pilih kebutuhan personal atau keluarga, tanpa menjanjikan hasil tes.',href:'/tes-stifin'},
 {title:'Pelajari materi resmi',detail:'Tinjau materi dan batasan layanan sebelum menawarkan tes.',href:'/belajar?tab=classes'},
 {title:'Siapkan tautan pribadi',detail:'Gunakan tautan referral yang tersedia.',href:'/akun/tautan'},
 {title:'Bagikan materi promosi',detail:'Hubungi hanya orang yang bersedia menerima informasi.',href:'/akun/mitra'},
 {title:'Tinjau calon klien',detail:'Periksa kontak yang ditugaskan dan statusnya.',href:'#my-leads'},
 {title:'Periksa kesiapan voucher',detail:'Pastikan saldo dan jadwal sebelum membuat komitmen.',href:'/akun/voucher'},
 {title:'Evaluasi target usaha',detail:'Hitung biaya dan target yang realistis.',href:'#business-plan'},
];
export default function FirstClientPlan({userId}:{userId:string}){
 const [done,setDone]=useState<number[]>([]);
 const [ready,setReady]=useState(false);
 const [storageError,setStorageError]=useState(false);
 const storageKey=`konsepstifin:first-client:v1:${userId}`;
 useEffect(()=>{let live=true;queueMicrotask(()=>{if(!live)return;
   try {const raw:unknown=JSON.parse(localStorage.getItem(storageKey) ?? '[]'); setDone(Array.isArray(raw)?Array.from(new Set(raw.filter((n):n is number=>typeof n==='number' && Number.isInteger(n) && n>=0 && n<tasks.length))):[]);}
   catch {setStorageError(true);}
   setReady(true);
 });return()=>{live=false}},[storageKey]);
 function update(next:number[]){setDone(next);try{localStorage.setItem(storageKey,JSON.stringify(next));setStorageError(false);}catch{setStorageError(true);}}
 return <section className="portal-card first-client-plan" id="first-client-plan" aria-labelledby="first-client-title"><span className="portal-eyebrow">PANDUAN PRAKTIS</span><h2 id="first-client-title">Program mendapatkan klien pertama</h2><p>Checklist mandiri tersimpan pada browser perangkat ini. Tidak mengubah status pelatihan, transaksi, atau sertifikasi.</p>{storageError && <p role="alert">Penyimpanan browser tidak tersedia. Progres mungkin hilang setelah halaman ditutup.</p>}<p role="status">{done.length} dari {tasks.length} langkah ditandai</p><progress value={done.length} max={tasks.length} aria-label="Progres checklist"/><ol>{tasks.map((task,i)=><li key={task.title}><label><input type="checkbox" disabled={!ready} checked={done.includes(i)} onChange={e=>{const checked=e.target.checked;update(checked?[...done,i]:done.filter(n=>n!==i));}}/><span><strong>{task.title}</strong><small>{task.detail}</small></span></label><Link href={task.href}>Buka →</Link></li>)}</ol><button type="button" className="portal-secondary" disabled={!ready} onClick={()=>update([])}>Reset checklist</button></section>;
}
