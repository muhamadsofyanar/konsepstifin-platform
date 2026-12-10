import Link from 'next/link';
export default function NextActions({promoter=false,total=0}:{promoter?:boolean;total?:number}) {
 const actions=promoter?[
 {title:total>0?'Tinjau kontak Anda':'Bangun jaringan pertama',description:total>0?`${total} kontak ditugaskan; periksa status sebelum menghubungi.`:'Bagikan tautan layanan kepada orang yang berminat.',href:total>0?'#my-leads':'/akun/tautan'},
 {title:'Siapkan layanan',description:'Periksa voucher sebelum menyepakati jadwal tes.',href:'/akun/voucher'},
 {title:'Program klien pertama',description:'Ikuti checklist aktivitas penjualan.',href:'#first-client-plan'},
 {title:'Rencanakan usaha',description:'Hitung target dan biaya secara realistis.',href:'#business-plan'}
 ]:[{title:'Pilih kebutuhan tes',description:'Bandingkan layanan personal, keluarga dan kelompok.',href:'/tes-stifin'},{title:'Temukan promotor',description:'Konfirmasi lokasi dan ketersediaan jadwal.',href:'/promotor'},{title:'Periksa pesanan',description:'Lihat pembelian dan status pembayaran Anda.',href:'/belajar?tab=orders'}];
 return <section className="portal-card next-actions" aria-labelledby="next-actions-title"><span className="portal-eyebrow">LANGKAH BERIKUTNYA</span><h2 id="next-actions-title">{promoter?'Fokus pekerjaan Anda':'Mulai dari kebutuhan Anda'}</h2><ol>{actions.map((a,i)=><li key={a.href}><span aria-hidden="true">{i+1}</span><div><h3>{a.title}</h3><p>{a.description}</p><Link href={a.href}>Buka {a.title.toLowerCase()} →</Link></div></li>)}</ol></section>;
}
