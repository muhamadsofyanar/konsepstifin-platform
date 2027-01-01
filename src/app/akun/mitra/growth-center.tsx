'use client';
import CampaignResults from './campaign-results';

import { useEffectEvent,useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

type PortalData = { promoterCode: string; name: string; alias: string; url: string; aliases: string[] };
type ActivityData = { campaigns?:{campaign:string;channel:string;requests:number;contacted:number;closed:number}[]|null; available?:number|null; target?:number|null; counts: Record<string, number> };
type Channel = 'whatsapp' | 'instagram' | 'facebook' | 'linkedin' | 'offline';

type Campaign = {
  id: string;
  title: string;
  audience: string;
  destination: string;
  message: string;
  tip: string;
};

export function campaignKit(id:string){
 if(id==='calon-promotor')return ['Pernah terpikir mendampingi orang lain memahami hasil STIFIn? Kenali dulu peran promotor, tahapan belajar, dan biaya yang perlu disiapkan.','Tanyakan apakah calon promotor sudah tes. Bahas WSL 1, WSL 2, lalu kebutuhan ID dan alat sesuai tahapnya.'];
 if(id==='member')return ['Ingin mulai belajar STIFIn dari rumah? Buat akun gratis untuk memilih bacaan dan menyimpan akses belajar.','Bantu member membuka perpustakaan dan memilih bacaan pertama.'];
 if(id==='customer')return ['Ingin belajar tentang keluarga, komunikasi, atau karier? Pilih topik dan cek isi kelas serta harganya sebelum mendaftar.','Tanyakan topik yang diminati. Setelah pembelian, arahkan ke Akses saya.'];
 if(id==='ebook-pg')return ['Sudah tes dan ingin membaca lagi penjelasan hasilnya? Pilih ebook sesuai hasil Anda.','Arahkan pembaca ke perpustakaan ebook.'];
 if(id==='edukasi')return ['Kebiasaan belajar apa yang paling membantu keluarga Anda? Mari temukan satu ide untuk dicoba pekan ini.','Tanyakan bagian bacaan yang ingin didiskusikan.'];
 return ['Sedang mempertimbangkan Tes STIFIn? Cek pilihan layanan, lalu sampaikan kota dan jumlah peserta agar jadwal bisa dibahas bersama.','Setelah mendapat izin, tanyakan kota dan jumlah peserta. Catat jadwal tindak lanjut di CRM.'];
}

const campaigns: Campaign[] = [
  {id:'tes-biaya',title:'Cek biaya dan jadwal tes',audience:'Calon peserta tes',destination:'/cek-biaya-tes',message:'Ingin tahu biaya Tes STIFIn untuk sendiri atau bersama keluarga? Pilih jumlah peserta dan usulkan waktu yang nyaman. Tim akan mengonfirmasi jadwal.',tip:'Gunakan tautan ini di iklan atau status WhatsApp.'},
  {id:'ebook-pg',title:'Ebook gratis untuk alumni',audience:'Alumni tes dan keluarga',destination:'/produk/penjelasan-hasil-tes',message:'Sudah tes STIFIn dan ingin membaca kembali hasilnya? Ada ebook gratis 9 Personaliti Genetik. Masuk sebagai member, buka bab sesuai tipe Anda, lalu catat satu pertanyaan untuk didiskusikan bersama promotor.',tip:'Kirim kepada alumni yang meminta materi. Tawarkan diskusi setelah mereka membaca.'},
  {id:'edukasi',title:'Edukasi kehidupan sehari-hari',audience:'Pembaca yang ingin belajar',destination:'/edukasi',message:'Pilih satu bacaan tentang keluarga, belajar, atau kerja sama tim. Apa yang ingin Anda coba minggu ini?',tip:'Ajak pembaca berdiskusi tanpa menyimpulkan kemampuan seseorang dari hasil tes.'},
  {id:'member', title:'Daftar member KonsepSTIFIn', audience:'Calon peserta pembelajaran', destination:'/akun/daftar', message:'Mari bergabung dengan KonsepSTIFIn untuk menjelajahi kelas dan materi pengembangan diri.', tip:'Bagikan kepada orang yang berminat belajar; pendaftaran tidak otomatis menghasilkan komisi.'},
  {id:'customer', title:'Katalog ebook dan e-course', audience:'Calon pembeli produk digital', destination:'/belajar?tab=catalog', message:'Temukan kelas dan produk digital sesuai kebutuhan Anda di katalog KonsepSTIFIn.', tip:'Untuk penawaran produk tertentu, gunakan tautan per produk pada tab Produk promosi.'},
  {
    id: 'tes-personal',
    title: 'Tes STIFIn Personal',
    audience: 'Orang yang ingin memahami dirinya',
    destination: '/produk/layanan/tesPersonal',
    message: 'Kalau kamu ingin mengenali kecenderungan diri dan membahas hasilnya secara langsung, informasi Tes STIFIn Personal bisa dilihat di tautan ini. Silakan baca detail layanan dan ajukan jika memang sesuai kebutuhanmu.',
    tip: 'Cocok untuk percakapan satu lawan satu. Mulai dengan bertanya apa yang sedang ingin dipahami, bukan langsung menawarkan paket.',
  },
  {
    id: 'tes-pasangan',
    title: 'Tes STIFIn Pasangan',
    audience: 'Pasangan yang ingin memperbaiki komunikasi',
    destination: '/produk/layanan/tesPasangan',
    message: 'Setiap orang bisa punya cara berbeda dalam memahami informasi dan merespons situasi. Kalau kalian ingin membahas perbedaan itu bersama, ini informasi Tes STIFIn Pasangan. Silakan pelajari detailnya terlebih dahulu.',
    tip: 'Hindari menyebut tes sebagai solusi semua konflik. Posisikan sebagai bahan percakapan dan refleksi bersama.',
  },
  {
    id: 'tes-keluarga',
    title: 'Tes STIFIn Keluarga',
    audience: 'Orang tua dan keluarga',
    destination: '/produk/layanan/paketKeluarga',
    message: 'Kalau keluarga ingin lebih memahami perbedaan cara belajar dan berkomunikasi di rumah, paket Tes STIFIn Keluarga bisa dipelajari di sini. Informasi ini membantu membandingkan layanan sebelum mengajukan jadwal.',
    tip: 'Mulai dari kebutuhan keluarga. Jangan memberi label kepada anak atau menjadikan hasil tes sebagai diagnosis.',
  },
  {
    id: 'sekolah-komunitas',
    title: 'Sekolah & Komunitas',
    audience: 'Sekolah, komunitas, dan institusi',
    destination: '/produk/layanan/sekolahKomunitas',
    message: 'Saya ingin berbagi informasi layanan STIFIn untuk sekolah, komunitas, atau tim yang ingin mengadakan kegiatan terjadwal. Detail awal dan formulir permintaan penawaran tersedia di tautan ini.',
    tip: 'Untuk institusi, siapkan jumlah peserta perkiraan, kota, tujuan kegiatan, dan rentang waktu yang diinginkan.',
  },
  {
    id: 'calon-promotor',
    title: 'Informasi Calon Promotor',
    audience: 'Orang yang bertanya tentang jalur promotor',
    destination: '/jadi-promotor',
    message: 'Kalau kamu ingin memahami peran, proses belajar, tahapan, biaya, dan tanggung jawab promotor STIFIn sebelum memutuskan, halaman ini merangkum informasi awalnya.',
    tip: 'Jelaskan tanggung jawab dan biaya secara terbuka. Jangan menjanjikan pendapatan atau hasil usaha.',
  },
];

export function buildPromoterCampaignLink(portalUrl: string, campaign: Campaign, channel: Channel, source = 'promotor', label = '') {
  const url = new URL(portalUrl);
  url.searchParams.set('to', campaign.destination);
  url.searchParams.set('utm_source', source);
  url.searchParams.set('utm_medium', channel);
  url.searchParams.set('utm_campaign', [campaign.id,label.trim().toLowerCase().replace(/[^a-z0-9_-]+/g,'-').slice(0,60)].filter(Boolean).join('-'));
  url.searchParams.set('utm_content', 'pusat-mitra');
  return url.toString();
}

function campaignMessage(campaign: Campaign, link: string) {
  return `${campaign.message}\n\nInformasi lengkap: ${link}\n\nTautan ini mencatat referral saya.${campaign.id.startsWith('tes-') ? ' Tes STIFIn bukan diagnosis medis atau psikologis.' : ''}`;
}

export default function GrowthCenter({ roles,kit }: { kit?:string;roles: readonly string[] }) {
  const [portal, setPortal] = useState<PortalData | null>(null);
  const [activity, setActivity] = useState<ActivityData | null>(null);
  const [tone,setTone]=useState('info');
  const [drafts,edit]=useState<Record<string,string>>({});
  const [selected,setSelected] = useState(kit??'tes-personal');
  const [label,setLabel]=useState('');
  const [channel, setChannel] = useState<Channel>('whatsapp');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [followUp,setFollowUp] = useState('first');
  const source = roles.includes('promoter') ? 'promotor' : 'affiliate';

  useEffect(() => {
    let active = true;
    fetch('/api/account/referral', {cache:'no-store'}).then(async response=>{
      if (!response.ok) throw new Error('Tautan belum tersedia. Muat ulang halaman untuk mencoba lagi.');
      const data=await response.json();
      if(typeof data?.url!=="string"||!/^https?:\/\//.test(data.url)||!URL.canParse(data.url))throw Error("Tautan promosi belum tersedia.");
      if(active) setPortal(data);
    }).catch(reason=>{if(active)setError(String(reason.message || 'Tautan belum dapat dimuat.'));})
      .finally(()=>{if(active)setLoading(false);});
    fetch('/api/account/referral/activity',{cache:'no-store'}).then(async response=>{
      if(response.ok){const data=await response.json();if(active&&data?.counts&&typeof data.counts==="object")setActivity(data);}
    }).catch(()=>{ /* Sharing remains available when reporting is offline. */ });
    return () => { active = false; };
  }, []);

  useEffect(()=>{
    if(!portal)return;
    const id=window.location.hash.slice(1);
    if(id==='kit18'||id==='agenda-hari')document.getElementById(id)?.scrollIntoView({block:'start'});
  },[portal]);
  const links = useMemo(() => portal ? Object.fromEntries(campaigns.map(campaign => [campaign.id, buildPromoterCampaignLink(portal.url, campaign, channel, source,label)])) as Record<string, string> : {}, [portal, channel, source,label]);

  function prepareCampaign(id:string) {
    setSelected(id);
    setNotice("");
    requestAnimationFrame(()=>{
      const select = document.getElementById("pilihan-kampanye");
      select?.focus({preventScroll:true});
      document.getElementById("kit18")?.scrollIntoView?.({block:"start"});
    });
  }
  async function share(message:string){
    if(!navigator.share)return copy(message,'Pesan disalin. Tempel di aplikasi pilihan Anda.');
    try{await navigator.share({text:message})}
    catch(e){if((e as Error).name!=='AbortError')setNotice('Menu berbagi belum tersedia. Gunakan Salin pesan.')}
  }
  async function copy(value: string, success: string) {
    setNotice('');
    try {
      await navigator.clipboard.writeText(value);
      setNotice(success);
    } catch {
      setNotice('Penyalinan otomatis gagal. Coba izinkan akses clipboard pada browser, lalu ulangi.');
    }
  }

  return <section className="lr-growth-center">
    {error && <div className="lr-notice lr-error" role="alert">{error}</div>}
    {notice && <div className="lr-notice" role="status">{notice}</div>}
    {loading && <p role="status">Menyiapkan tautan promosi dan ringkasan aktivitas…</p>}
    {portal && <>
      <details className="ks-dashboard-more"><summary>Pintasan bisnis</summary><nav className="lr-actions" aria-label="Pintasan bisnis"><a href="#agenda-hari">Agenda hari ini</a>{roles.includes('promoter')&&<Link href="/akun/mitra/agenda">Bandingkan dua pekan</Link>}<a href="#kit18">Marketing Kit</a><a href="#hasil-kampanye">Hasil kampanye</a></nav></details>
      <div id="pilih-promosi" style={{scrollMarginTop:100}} className="lr-grid" aria-label="Empat peluang bisnis">
        {[['tes-personal','Dapatkan klien','Promosikan layanan tes'],['calon-promotor','Rekrut promotor','Bagikan peluang kemitraan'],['member','Undang member','Undang peserta baru'],['customer','Jual produk digital','Promosikan produk digital']].map(([id,title,description])=><article className="lr-card" key={id}><small>{({'tes-personal':'GET KLIEN','calon-promotor':'GET PROMOTOR',member:'GET MEMBER',customer:'GET CUSTOMER'} as Record<string,string>)[id]}</small><h3>{title}</h3><p>{description} · {activity?.counts[({'tes-personal':'test_requests','calon-promotor':'promoter_requests',member:'registrations',customer:'digital_orders'} as Record<string,string>)[id]]??'—'} {id==='customer'?'pesanan kelas/ebook':id==='member'?'pendaftaran':'pengajuan'}</p><button type="button" aria-pressed={selected===id} aria-label={"Siapkan promosi · "+title} onClick={()=>prepareCampaign(id)}>Siapkan promosi</button>{id==='member'&&<button type="button" className="lr-secondary" onClick={()=>prepareCampaign("ebook-pg")}>Bagikan ebook alumni</button>}{id==='customer'&&<p><Link href="/akun/mitra?tab=products">Pilih produk dan bundel →</Link></p>}</article>)}
      </div>
      <DailyWork key={portal.promoterCode} code={portal.promoterCode} choose={prepareCampaign}/>
      <details className="ks-dashboard-more"><summary>Statistik dan target referral</summary><div className="lr-stats" aria-label="Hasil referral tercatat">
        {[["test_requests","Pengajuan tes"],["promoter_requests","Pengajuan calon promotor"],["registrations","Akun baru"],["bundle_orders","Pesanan bundel"],["digital_orders","Pesanan ebook / kelas"]].map(([key,label])=><div className="lr-stat" key={key}><span>{label}</span><strong>{activity?.counts[key] ?? '—'}</strong></div>)}
      </div>
      <p className="lr-muted">Pesanan termasuk yang belum dibayar dan kelas gratis. Akun baru bukan membership berbayar. Angka adalah aktivitas referral sendiri, bukan jumlah pelanggan unik.</p>
      {activity&&<section className="lr-card ks-partner-target"><h2>Pendaftaran referral</h2>
       <p>{activity.counts.visits>0?((activity.counts.registrations??0)*100/activity.counts.visits).toLocaleString('id-ID',{maximumFractionDigits:1})+' pendaftaran per 100 kunjungan':'Belum ada kunjungan tercatat'}</p>
       {activity.target&&<><progress aria-label="Target pendaftaran" max={activity.target} value={Math.min(activity.target,activity.counts.registrations??0)}/><p>{activity.counts.registrations??0} dari {activity.target} pendaftaran kumulatif</p></>}
       {activity.available!=null&&<p>Komisi tersedia <strong>{activity.available.toLocaleString('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0})}</strong></p>}
       <Link href="/akun/profil">Atur target</Link> · <Link href="/akun/mitra?tab=commissions">Periksa komisi</Link>
      </section>}</details>
      <details id="hasil-kampanye" className="lr-card"><summary>Hasil kampanye layanan · 30 hari terakhir</summary>
      <p>Maksimal 30 kombinasi kampanye dan kanal dengan pengajuan terbanyak. Persentase dihitung dari pengajuan berstatus Closing dibagi seluruh pengajuan di baris yang sama. Status diisi tim dan tidak membuktikan pembayaran.</p>
      {activity?.campaigns?activity.campaigns.length?<CampaignResults rows={activity.campaigns}/>:<p>Belum ada pengajuan dari tautan Anda pada periode ini.</p>:<p>Laporan belum tersedia.</p>}
      </details>
      <h2>Marketing Kit</h2><a href="#pilih-promosi">↑ Pilih tujuan lain</a><p><Link href="/akun/mitra?tab=activity">Lihat hasil kampanye →</Link>{roles.includes('promoter')&&<> · <Link href="/akun?kontak=semua#my-leads">Tindak lanjuti kontak →</Link></>}</p><p className="lr-muted">Pilih kampanye dan kanal untuk menyiapkan tautan referral, pesan promosi, dan follow-up.</p><div className="lr-card lr-growth-controls">
        <label id="kit18" style={{scrollMarginTop:115}}>Jenis pesan<select value={tone} onChange={e=>setTone(e.target.value)}><option value="status">Status WhatsApp atau Facebook</option><option value="info">Perkenalan</option><option value="ask">Ajak berdiskusi</option><option value="follow">Tindak lanjut</option></select></label>
        <label>Layanan yang ingin dibagikan<select id="pilihan-kampanye" value={selected} onChange={e=>setSelected(e.target.value)}>{campaigns.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
        <label>Nama kegiatan (opsional)<input maxLength={60} value={label} placeholder="kelas-desember" onChange={e=>{setLabel(e.target.value);setNotice('')}}/><small>Terlihat pada tautan. Hindari data pribadi.</small></label>
        <label>Kanal pembagian<select value={channel} onChange={event => setChannel(event.target.value as Channel)}><option value="whatsapp">WhatsApp</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option><option value="linkedin">LinkedIn</option><option value="offline">Pertemuan langsung / materi cetak</option></select></label>
      </div>
      <div>
        {campaigns.filter(item=>item.id===selected).map(campaign => {
          const link = links[campaign.id];
          const draftKey=campaign.id+'-'+tone;
          const base=tone==='status'?campaignKit(campaign.id)[0]:tone==='info'?campaign.message:tone==='ask'?'Apa yang ingin Anda ketahui tentang '+campaign.title+'? Saya siap menjawab pertanyaan Anda.':'Halo, apakah informasi tentang '+campaign.title+' sudah cukup jelas? Jika masih ada pertanyaan, silakan balas pesan ini.';
          const custom=drafts[draftKey]??base;
          const message=campaignMessage({...campaign,message:custom.trim()||base},link);
          const followUpText = followUp === 'first' ? `Halo, apakah sudah sempat melihat informasi ${campaign.title}? Jika ada pertanyaan, saya siap membantu. ${link}` : followUp === 'decision' ? `Halo, apakah ada informasi tentang ${campaign.title} yang masih diperlukan sebelum mengambil keputusan? Tidak perlu terburu-buru. ${link}` : `Terima kasih sudah tertarik dengan ${campaign.title}. Jika saat ini belum sesuai kebutuhan, tidak apa-apa. Silakan hubungi saya bila membutuhkan bantuan.`;
          const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
          return <article className="lr-card lr-growth-card" key={campaign.id}>
            <span className="lr-tag">{campaign.id==='edukasi'?'EDUKASI':campaign.id === 'calon-promotor' ? 'GET PROMOTOR' : ['member','ebook-pg'].includes(campaign.id) ? 'GET MEMBER' : campaign.id === 'customer' ? 'GET CUSTOMER' : 'GET KLIEN'}</span>
            <h3>{campaign.title}</h3><p className="lr-growth-audience">{campaign.audience}</p><p>{campaign.tip}</p>
            <p><strong>Setelah mendapat respons</strong> · {campaignKit(campaign.id)[1]}</p>
            <label>Pesan untuk calon peserta<textarea style={{width:'100%',minHeight:120,fontSize:16}} value={custom} maxLength={1200} onChange={e=>edit({...drafts,[draftKey]:e.target.value})}/></label>
            <small>{custom.length} / 1.200 karakter · {message.length} karakter termasuk tautan</small>
            <p>Tautan referral ditambahkan otomatis. Edit hanya berlaku selama halaman ini terbuka.</p>
            <button type="button" className="lr-secondary" disabled={custom===base} onClick={()=>edit({...drafts,[draftKey]:base})}>Pulihkan contoh pesan</button>
            <details><summary>Lihat pesan dan tautan</summary><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{message}</p><label className="lr-growth-link-label">Tautan kampanye<input readOnly value={link} onFocus={event => event.currentTarget.select()} aria-label={`Tautan kampanye ${campaign.title}`} /></label></details>
            <div className="lr-actions lr-growth-actions">
              <button type="button" onClick={()=>void share(message)}>Bagikan lewat aplikasi</button>
              <button type="button" onClick={() => void copy(link, `Tautan ${campaign.title} disalin.`)}>Salin tautan</button>
              <button type="button" className="lr-secondary" onClick={() => void copy(message, `Pesan ${campaign.title} disalin.`)}>Salin pesan</button>
              {channel === 'whatsapp' && <a className="lr-button" href={whatsappUrl} target="_blank" rel="noreferrer">Bagikan via WhatsApp ↗</a>}
            </div>
            <div className="lr-card">
              <h4>Template follow-up</h4>
              <p>Gunakan hanya untuk kontak yang bersedia dihubungi.</p>
              <label>Tahap percakapan<select value={followUp} onChange={e=>setFollowUp(e.target.value)}><option value="first">Setelah berbagi informasi</option><option value="decision">Menjawab keraguan</option><option value="close">Akhiri dengan sopan</option></select></label>
              <p>{followUpText}</p>
              <div className="lr-actions"><button type="button" onClick={()=>void copy(followUpText,'Pesan follow-up disalin.')}>Salin follow-up</button><a className="lr-button" href={`https://wa.me/?text=${encodeURIComponent(followUpText)}`} target="_blank" rel="noreferrer">Buka WhatsApp ↗</a></div>
            </div>
          </article>;
        })}
      </div>
      <p>{activity ? `${activity.counts.visits ?? 0} kunjungan · ${activity.counts.requests ?? 0} permintaan layanan` : 'Ringkasan kunjungan belum tersedia.'} · <Link href="/akun/mitra?tab=activity">Lihat hasil referral</Link></p>
      {roles.includes('promoter') && <p><Link href="/akun/mitra/agenda">Lihat agenda dan ritme kerja 7 hari →</Link> · <Link href="/akun?kontak=semua#my-leads">Tindak lanjuti kontak yang ditugaskan →</Link></p>}
    </>}
  </section>;
}

import {wibDay} from '@/lib/pace';
const work=[
 ['tes-personal','Tindak lanjuti pertanyaan calon peserta tes'],
 ['calon-promotor','Ajak alumni berdiskusi tentang jalur promotor'],
 ['ebook-pg','Bagikan bacaan gratis kepada alumni'],
 ['customer','Rekomendasikan kelas sesuai kebutuhan']
];
function DailyWork({choose}:{code:string;choose:(id:string)=>void}){
 const [day,setDay]=useState(''),[items,setItems]=useState<string[]>([]),[busy,lock]=useState(false),[error,setError]=useState(false);
 async function sync(task?:string,done?:boolean){
 if(busy)return;
 lock(true);setError(false);
 try{
 const res=await fetch('/api/account/work',task?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({day,task,done})}:{cache:'no-store'});
 if(!res.ok)throw Error();
 const data=await res.json();
 if(typeof data?.day!=="string"||!Array.isArray(data.items))throw Error();
 setDay(data.day);setItems(data.items);
 }catch{setError(true)}finally{lock(false)}
 }
 const backgroundSync=useEffectEvent(()=>{void sync()});useEffect(()=>{queueMicrotask(()=>backgroundSync())},[]);
 useEffect(()=>{const refresh=()=>{if(!busy)backgroundSync()};window.addEventListener('focus',refresh);const timer=setInterval(()=>{if(day&&day!==wibDay())refresh()},30000);return()=>{window.removeEventListener('focus',refresh);clearInterval(timer)}},[day,busy]);
 return <section className="lr-card" style={{scrollMarginTop:100}} id="agenda-hari"><h2>Agenda hari ini{day&&!error?' · '+items.length+'/'+work.length:''}</h2>
 {day&&!error&&<progress aria-label="Kegiatan hari ini" max={work.length} value={items.length}/>}
 <small>{day} WIB · Centang kegiatan yang sudah dilakukan. Ringkasan aktivitas promotor terlihat oleh pengelola cabang. Hubungi hanya orang yang bersedia.</small>
 <button type="button" disabled={busy} onClick={()=>sync()}>Muat ulang agenda</button>
 {error&&<p role="alert">Sinkronisasi belum terkonfirmasi. Muat ulang agenda atau minta admin memeriksa skema 056.</p>}
 {work.map(([id,label])=><div key={id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:8,marginTop:12}}>
 <label><input type="checkbox" style={{width:'auto'}} disabled={!day||busy||error} checked={items.includes(id)} onChange={e=>sync(id,e.target.checked)}/> {label}</label>
 <button type="button" className="lr-secondary" onClick={()=>choose(id)}>Siapkan pesan</button></div>)}
 </section>
}
