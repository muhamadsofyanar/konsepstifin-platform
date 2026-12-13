'use client'
import {useState,useEffect} from 'react'
import {sample,shuffle,questions,videoId,type Course} from './model'
import './studio.css'
type Props={courses:Course[];scope:string;branches?:string[];create?:(data:FormData)=>void;fixed?:Record<string,string>;label?:string;initial?:string}
type Record12={done?:number[];videos?:Record<string,string>;pre?:number;final?:number;order?:number[];notes?:Record<string,string>;room?:string}
export default function Studio(p:Props){
 const [selected,select]=useState(p.initial||p.courses[0].id)
 const [search,find]=useState(''),[filter,group]=useState(p.courses.find(x=>x.id===p.initial)?.group||p.courses[0].group)
 const list=p.courses.filter(c=>search?c.title.toLowerCase().includes(search.toLowerCase()):filter===c.group)
 const c=p.courses.find(x=>x.id===selected)||p.courses[0]
 return <div className="ks12">
 <div className="brand12"><strong>Konsep<span>STIFIn</span>　 /　 Akademi</strong><small>PRATINJAU • LATIHAN</small></div>
 {p.courses.length>1&&<><div className="path12"><div><small>JALUR PROMOTOR</small><h3>WSL 1 → WSL 2 → Beli ID Tes</h3></div><div><small>JALUR TRAINER</small><h3>WSL 1 → WSL 2 → Health, Learning &amp; Tahfizh</h3></div></div>
 <div className="bar12"><select aria-label="Kategori" value={filter} onChange={e=>{group(e.target.value);find('');select(p.courses.find(x=>x.group===e.target.value)!.id)}}>{[...new Set(p.courses.map(x=>x.group))].map(g=><option key={g}>{g}</option>)}</select>
 <input type="search" placeholder="Cari kelas atau paket…" aria-label="Cari kelas" value={search} onChange={e=>find(e.target.value)}/></div>
 <div className="bar12">{list.map(x=><button key={x.id} aria-pressed={x.id===c.id} onClick={()=>select(x.id)}>{x.title}</button>)}{!list.length&&'Kelas tidak ditemukan.'}</div></>}
 <Room key={c.id} {...p} course={c}/>
 </div>
}
function Room({course:c,scope,branches,create,fixed,label}:Props&{course:Course}){
 const key='akademi12:'+scope+':'+c.id
 const [state,set]=useState<Record12>({}),[warn,warning]=useState(false)
 useEffect(()=>{try{set(JSON.parse(localStorage.getItem(key)||'{}'))}catch{warning(true)}},[key])
 function update(patch:Record12){const v={...state,...patch};set(v);try{localStorage.setItem(key,JSON.stringify(v))}catch{warning(true)}}
 const [step,go]=useState(-1),[phase,mode]=useState<'pre'|'final'>('pre'),[order,arrange]=useState<number[]>([]),[answers,answer]=useState<number[]>([]),[pos,jump]=useState(0),[review,mark]=useState(false)
 const bank=questions(c),done=state.done||[],n=c.lessons.length,video=fixed?.[step]||state.videos?.[step]||sample
 function start(k:'pre'|'final'){
 const a=shuffle(bank.length,state.order);update({order:a});arrange(a);mode(k);answer([]);jump(0);mark(false);go(n+1)
 }
 const q=bank[order[pos]],score=order.filter((j,i)=>answers[i]===bank[j][5]).length
 const title=step===-1?'Kelas pra':step<n?c.lessons[step][0]:step===n?'Ujian akhir':phase==='pre'?'Simulasi pra-kelas':'Ujian akhir'
 return <><div className="hero12"><small>{label||state.room||'RUANG BELAJAR'}　 /　 {c.group}</small><h1>{c.title}</h1>
 <div>{n} sesi　·　{bank.length} soal {c.bank.length?'dari dokumen WSL':'contoh'}　·　{done.length} sesi selesai</div>
 <progress max={n} value={done.length} aria-label="Progres sesi"/></div>
 {warn&&<p>Penyimpanan browser tidak tersedia. Progres hanya berlaku selama halaman dibuka.</p>}
 {!fixed&&<details><summary>Ruang BM · Buka kelas dan atur video</summary>
 <form action={create} onSubmit={e=>{if(!create){e.preventDefault();update({room:String(new FormData(e.currentTarget).get('label'))})}}}>
 <input type="hidden" name="course" value={c.id}/><input type="hidden" name="videos" value={JSON.stringify(state.videos||{})}/>
 {branches&&<select aria-label="Cabang" name="branch">{branches.map(b=><option key={b}>{b}</option>)}</select>}
 <input name="label" required maxLength={80} aria-label="Nama angkatan" placeholder="Nama angkatan"/><button className="main12">{create?'Buka kelas selama 7 hari':'Buka simulasi lokal'}</button></form>
 <p>{create?'Peserta masuk dengan akun dan tautan undangan. Atur video tiap sesi sebelum membuka kelas.':'Simulasi di perangkat ini. Untuk mengundang peserta, gunakan dashboard cabang.'}</p>
 {c.lessons.map(([t],i)=><form key={i} onSubmit={e=>{e.preventDefault();const id=videoId(String(new FormData(e.currentTarget).get('url')));if(!id)return alert('Gunakan tautan YouTube watch atau youtu.be yang valid.');update({videos:{...state.videos,[i]:id}});alert('Video sesi tersimpan di browser ini.')}}>
 <label>{i+1}. {t}<input key={state.videos?.[i]} aria-label={'Video sesi '+(i+1)} name="url" required defaultValue={'https://www.youtube.com/watch?v='+(state.videos?.[i]||sample)}/></label><button>Simpan video</button></form>)}</details>}
 <div className="grid12"><aside><small>KURIKULUM</small>
 {['Kelas pra',...c.lessons.map((l,i)=>(i+1)+'. '+l[0]),'Ujian akhir'].map((s,j)=><button key={j} aria-pressed={step===j-1} onClick={()=>go(j-1)}>{(j===0?state.pre!=null:j===n+1?state.final!=null:done.includes(j-1))?'✓ ':''}{s}</button>)}</aside>
 <article><small>{step>=0&&step<n?'SESI '+(step+1)+' / '+n:'AKADEMI　 /　 '+c.title}</small><h2>{title}</h2>
 {step===-1&&<><p>Siapkan catatan untuk <b>{c.title}</b>. Coba ujian awal untuk mengetahui topik yang perlu dipelajari. Anda dapat mengulang dengan urutan soal berbeda.</p>
 <ol><li>Baca tujuan sesi pertama — {c.lessons[0][0]}.</li><li>Tuliskan dua pertanyaan yang ingin Anda jawab selama kelas.</li><li>Kerjakan simulasi, lalu tinjau jawaban yang keliru.</li></ol>
 <label>Catatan persiapan<textarea placeholder="Tuliskan tujuan dan pertanyaan Anda…" value={state.notes?.pra||''} onChange={e=>update({notes:{...state.notes,pra:e.target.value}})}/></label>
 <button className="main12" onClick={()=>start('pre')}>Mulai simulasi · {bank.length} soal</button> <button onClick={()=>go(0)}>Buka sesi 1 →</button></>}
 {step>=0&&step<n&&<><iframe key={video} title="Video pembelajaran" src={'https://www.youtube-nocookie.com/embed/'+video} allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
 <a href={'https://www.youtube.com/watch?v='+video} target="_blank" rel="noreferrer">{video===sample?'Video contoh':'Video sesi'} · Buka di YouTube ↗</a>
 <p className="copy12">{c.lessons[step][1]}</p>
 <label>Catatan praktik<textarea value={state.notes?.[step]||''} placeholder="Apa yang akan Anda coba setelah sesi ini?" onChange={e=>update({notes:{...state.notes,[step]:e.target.value}})}/></label>
 <button className="main12" onClick={()=>{update({done:[...new Set([...done,step])]});go(step+1);window.scrollTo(0,0)}}>Tandai selesai dan lanjut →</button></>}
 {step===n&&<><p>{done.length===n?'Seluruh sesi selesai.':'Selesaikan '+(n-done.length)+' sesi lagi untuk membuka ujian akhir.'} Hasil dapat ditinjau setelah seluruh soal dijawab.</p><button disabled={done.length!==n} className="main12" onClick={()=>start('final')}>Mulai ujian akhir</button></>}
 {step===n+1&&q&&!review&&<><small>SOAL {pos+1} / {order.length} · {answers.filter(Boolean).length} TERJAWAB</small><h3>{q[0]}</h3>
 {q.slice(1,5).map((x,i)=><button key={i} className="option12" aria-pressed={answers[pos]===i+1} onClick={()=>{const a=answers.slice();a[pos]=i+1;answer(a)}}>{'ABCD'[i]}.　{x}</button>)}
 <button disabled={!pos} onClick={()=>jump(pos-1)}>Kembali</button> <button className="main12" disabled={!answers[pos]} onClick={()=>{if(pos+1<order.length)jump(pos+1);else{mark(true);update({[phase]:score})}}}>{pos+1===order.length?'Lihat hasil':'Berikutnya →'}</button></>}
 {step===n+1&&review&&<><h2>{score} / {order.length} benar · {Math.round(score/order.length*100)}%</h2><button onClick={()=>start(phase)}>Ulangi dengan urutan baru</button> <button className="main12" onClick={()=>go(0)}>Pelajari materi</button>
 {order.map((j,i)=><details key={j}><summary>{answers[i]===bank[j][5]?'✓ Benar':'Perlu ditinjau'} · {bank[j][0]}</summary>Jawaban Anda — {bank[j][answers[i]]}<p>Kunci latihan — {bank[j][Number(bank[j][5])]}</p></details>)}</>}
 <hr/>Pra-kelas　{state.pre??'–'}/{bank.length}　 •　 Ujian akhir　{state.final??'–'}/{bank.length}
 <p><small>Skor dan catatan tersimpan di browser ini. Berpindah sesi akan mengakhiri percobaan yang belum dikirim. Latihan tidak memberikan sertifikasi, ID Tes atau status resmi.</small></p>
 </article></div></>
}
