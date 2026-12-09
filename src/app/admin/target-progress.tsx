'use client';
import {useState} from 'react';
import {targetProgress} from '@/lib/business-assistant';
export default function TargetProgress({actual}:{actual:number}){const [target,setTarget]=useState('');const progress=targetProgress(actual,Number(target));return <section><h3>Simulasi target periode laporan</h3><label>Target pembayaran bersih (Rp) <input type="number" min="1" value={target} onChange={e=>setTarget(e.target.value)}/></label>{progress!==null&&<p>Realisasi {progress.toFixed(1)}% <progress max={100} value={Math.min(100,progress)}/></p>}<p>Target simulasi tidak disimpan. Realisasi mengikuti pembayaran bersih pada periode yang dipilih.</p></section>}
