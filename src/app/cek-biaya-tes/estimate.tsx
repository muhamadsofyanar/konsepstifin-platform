'use client';
import {useState} from 'react';
import {matchingOffers,type TestOffer} from '@/lib/conversion-plan';
import {formatRupiah} from '@/lib/catalog-presentation';
import PublicInterestAction from '../public-interest-action';
import styles from '../components/growth/growth.module.css';
type FamilyPromo={minimumPaidTestPrice:number;schemes:{key:string;paidTests:number;freeTests:number;label:string}[]};
export default function Estimate({offers,promo}:{offers:TestOffer[];promo?:FamilyPromo}){
 const [raw,setRaw]=useState('1'),[group,setGroup]=useState(false);
 const count=Number(raw),valid=raw.trim()!==''&&Number.isSafeInteger(count)&&count>=1&&count<=2000;
 const matches=valid?matchingOffers(offers,count,group):[];
 return <section className={styles.card}><h2>Sesuaikan dengan kebutuhan Anda</h2>
 <div className={styles.filters}><button className={styles.choice} type="button" aria-pressed={!group} onClick={()=>setGroup(false)}>Pribadi / keluarga</button><button className={styles.choice} type="button" aria-pressed={group} onClick={()=>setGroup(true)}>Sekolah / komunitas</button></div>
 <div className="visitor-count" role="group" aria-label="Jumlah peserta cepat">{[...new Set([1,2,...offers.filter(o=>o.count>2).map(o=>o.count)])].sort((a,b)=>a-b).slice(0,6).map(n=><button type="button" key={n} aria-pressed={valid&&count===n} onClick={()=>setRaw(String(n))}>{n} orang</button>)}</div>
 <div className={styles.editor}><label>Jumlah calon peserta<input className={styles.countInput} type="number" min={1} max={2000} step={1} inputMode="numeric" value={raw} onChange={e=>setRaw(e.target.value)}/></label></div>
 <p className={styles.caption}>Estimasi mengikuti paket dan promo saat ini. Tim akan mengonfirmasi jumlah peserta, jadwal, dan biaya sebelum pembayaran.</p>
 {!valid?<p role="alert">Isi jumlah peserta dalam bilangan bulat 1–2000.</p>:matches.length?<div className={styles.grid}>{matches.map((o,i)=><article className={styles.card} key={o.scheme??o.key}><span className={styles.pill}>{i===0?'Pilihan sesuai jumlah':'Alternatif sesuai jumlah'}</span><h3>{o.title}</h3><strong className={styles.metric}>{formatRupiah(o.price)}</strong><p>{o.count} peserta · rata-rata {formatRupiah(Math.round(o.price/o.count))} per peserta</p><PublicInterestAction key={o.scheme??o.key} className="public-cta" linkKey={o.key} service={o.scheme?'Paket Tes Keluarga':o.title} leadType="test_service" label="Ajukan jadwal" initialScheme={o.scheme} familyPromo={o.scheme?promo:undefined} initialNotes={'Jumlah peserta yang direncanakan: '+count+'.'}/></article>)}</div>:<div className={styles.card}><h3>{group?'Minta penawaran kelompok':'Belum ada paket dengan jumlah tepat'}</h3><p>Konsultasikan jumlah {count} peserta dengan tim. Tim akan memeriksa pilihan untuk jumlah peserta Anda.</p><PublicInterestAction key={group?'group':'custom'} className="public-cta" leadType="test_service" linkKey={group?'sekolahKomunitas':'tesPersonal'} service={group?'Sekolah & Komunitas':'Bantuan memilih layanan STIFIn'} label="Konsultasikan kebutuhan" initialNotes={'Perkiraan '+count+' peserta; mohon konfirmasi pilihan paket dan harga.'} familyPromo={promo}/></div>}
 </section>
}
