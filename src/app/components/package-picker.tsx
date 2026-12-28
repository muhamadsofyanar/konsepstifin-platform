'use client';
import CalculatorLink from './calculator-link';
import Link from 'next/link';
import {useState} from 'react';

type Package = {title:string;participants:string;price:string;detail:string;href:string;count:number};
export default function PackagePicker({items}:{items:Package[]}) {
 const [count,select]=useState(0);
 const counts=[...new Set(items.map(item=>item.count).filter(n=>n>0))].sort((a,b)=>a-b);
 const shown=items.filter(item=>!count||item.count===count);
 return <>
  <div className="v4-picker" role="group" aria-label="Pilih jumlah peserta">
   <b>Berapa peserta?</b>
   {[0,...counts].map(n=><button type="button" aria-pressed={count===n} key={n} onClick={()=>select(n)}>{n?n+' orang':'Semua'}</button>)}
   <CalculatorLink>Jumlah lain →</CalculatorLink>
  </div>
  {!shown.length&&<p>Rincian paket belum tersedia. <Link href="/kontak">Tanyakan kepada tim →</Link></p>}
  <div className="km-grid" aria-live="polite">
   {shown.map(pkg=><article key={pkg.title+pkg.href}>
    <h3>{pkg.title}</h3><span>{pkg.participants}</span>
    <strong>{pkg.price}</strong><span>{pkg.detail}</span>
    <Link href={pkg.href}>Pilih {pkg.title} →</Link>
   </article>)}
  </div>
 </>;
}
