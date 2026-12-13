import { formatRupiah } from '@/lib/catalog-presentation';
export default function Trends({rows,users}:{rows:Record<string,unknown>[];users:Record<string,unknown>[]|null}){
 const signups=new Map(users?.map(r=>[String(r.label),Number(r.users)]));
 const values=rows.map(r=>({label:String(r.label),amount:Number(r.amount),users:signups.get(String(r.label))??0}));
 return <div className="ks-trends">{(['amount','users'] as const).map(key=>{
  const revenue=key==='amount';
  const title=revenue?'Pembayaran bersih harian':'Akun baru per hari';
  const format=(n:number)=>revenue?formatRupiah(n):String(n);
  const max=Math.max(1,...values.map(v=>v[key])),min=Math.min(0,...values.map(v=>v[key]));
  const scale=(n:number)=>100*n/(max-min);
  if(!revenue&&!users)return <div key={key}>Data akun belum tersedia.</div>;
  return <section key={key}><h3>{title}</h3><strong>{format(values.reduce((sum,v)=>sum+v[key],0))}</strong>
   <div className="ks-bars" aria-hidden="true">{values.map(v=><div key={v.label} title={v.label+' · '+format(v[key])}>
   <i style={{bottom:scale(Math.min(0,v[key])-min)+'%',height:scale(Math.abs(v[key]))+'%',background:v[key]<0?'#b24621':revenue?'#116d53':'#315b98'}}/></div>)}</div>
   <div className="ko-axis"><span>{values[0]?.label}</span><span>{values.at(-1)?.label}</span></div>
   <details><summary>Lihat angka harian</summary><table><thead><tr><th>Tanggal WIB</th><th>{title}</th></tr></thead>
   <tbody>{values.map(v=><tr key={v.label}><td>{v.label}</td><td>{format(v[key])}</td></tr>)}</tbody></table></details>
  </section>;
 })}</div>
}
