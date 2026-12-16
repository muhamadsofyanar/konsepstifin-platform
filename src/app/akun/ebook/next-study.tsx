'use client'
import {useState} from 'react'
import Link from 'next/link'
import {courseCover} from '@/lib/course-cover'
import {rupiah} from '../../belajar/ui'
type Offer={id:number;title:string;slug:string;price:number;owned:boolean}
const choices=[['parenting','Mendampingi anak'],['couple','Komunikasi keluarga'],['business','Bisnis dan karier'],['personal','Pengembangan diri'],['partner','Belajar menjadi promotor']]
export default function NextStudy({offers}:{offers:Offer[]}){
 const [goal,choose]=useState('');
 const matches=offers.filter(p=>courseCover(p.title,'course').theme===goal).sort((a,b)=>Number(b.owned)-Number(a.owned)||a.price-b.price).slice(0,3)
 return <section id="lanjut" className="portal-card" style={{scrollMarginTop:100}}>
 <h2>Setelah membaca, apa yang ingin Anda praktikkan?</h2>
 <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{choices.map(([id,label])=><button type="button" key={id} aria-pressed={goal===id} style={{padding:'10px 14px',border:'1px solid #177666',borderRadius:14,color:goal===id?'white':'#125246',background:goal===id?'#125246':'white'}} onClick={()=>choose(id)}>{label}</button>)}</div>
 <div aria-live="polite">{goal&&(matches.length?<><p>Pilihan sesuai topik. Akses Anda ditampilkan lebih dulu.</p>{matches.map(p=><p key={p.id}><Link href={p.owned?'/belajar/kelas/'+p.id:'/produk/'+encodeURIComponent(p.slug)}>{p.title} · {p.owned?'Buka kelas':p.price===0?'Gratis':rupiah(p.price)} →</Link></p>)}</>:<p><Link href="/belajar?tab=catalog&jenis=course">Lihat semua kelas yang tersedia →</Link></p>)}</div>
 <p><Link href="/cek-biaya-tes">Cek biaya tes</Link> · <Link href="/jadi-promotor">Pelajari jalur promotor</Link></p>
 </section>
}
