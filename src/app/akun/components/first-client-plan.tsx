'use client';
import {useState} from 'react';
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
export default function FirstClientPlan(){
 const [done,setDone]=useState<number[]>([]);
 return <section className="portal-card first-client-plan" id="first-client-plan" aria-labelledby="first-client-title"><span className="portal-eyebrow">PANDUAN PRAKTIS</span><h2 id="first-client-title">Program mendapatkan klien pertama</h2><p>Checklist mandiri untuk sesi ini. Tidak mengubah status pelatihan, transaksi, atau sertifikasi.</p><p role="status">{done.length} dari {tasks.length} langkah ditandai</p><progress value={done.length} max={tasks.length} aria-label="Progres checklist"/><ol>{tasks.map((task,i)=><li key={task.title}><label><input type="checkbox" checked={done.includes(i)} onChange={e=>{const checked=e.target.checked;setDone(old=>checked?[...old,i]:old.filter(n=>n!==i));}}/><span><strong>{task.title}</strong><small>{task.detail}</small></span></label><Link href={task.href}>Buka →</Link></li>)}</ol><button type="button" className="portal-secondary" onClick={()=>setDone([])}>Reset checklist</button></section>;
}
