import Trends from './trends';
import TargetProgress from './target-progress';
import Link from 'next/link';
import { getDatabaseClient } from '@/lib/article-store';
import { signupsQuery, activityQuery, productsQuery, recentQuery, reportPeriods } from '@/lib/dashboard-reports';
import { formatRupiah } from '@/lib/catalog-presentation';

const types: Record<string,string> = {receipt:'Pembayaran',refund:'Pengembalian',correction:'Koreksi'};
export default async function PerformanceReport({days}:{days:number}) {
  async function load(query:string) {
    try { return await getDatabaseClient().unsafe(query,[days]); }
    catch { return null; }
  }
  const [activity, products, receipts, users] = await Promise.all([load(activityQuery),load(productsQuery),load(recentQuery),load(signupsQuery)]);
  const peak = Math.max(1,...(activity ?? []).flatMap(row=>[Number(row.leads),Number(row.orders)]));
  return <section className="portal-card ko-report" aria-labelledby="activity-title">
    <div className="portal-card-heading"><h2 id="activity-title">Aktivitas bisnis</h2><Link href="/admin/asisten?mode=analyst">Analisis AI 30 hari</Link>
    <nav aria-label="Periode laporan">{reportPeriods.map(n=><Link prefetch={false} key={n} aria-current={days===n?'page':undefined} href={'/admin?hari='+n+'#activity-title'}>{n} hari</Link>)}</nav></div>
    {activity ? <>
      <div className="ko-metrics">{[['Lead masuk','leads'],['Pesanan dibuat¹','orders'],['Pembayaran bersih','amount']].map(([title,key])=>{
        const value=activity.reduce((sum,row)=>sum+Number(row[key]),0);
        return <div key={key}><small>{title}</small><strong>{key==='amount'?formatRupiah(value):value}</strong></div>;
      })}</div>
      <Trends rows={activity} users={users}/><TargetProgress key={days} days={days} actual={activity.reduce((sum,row)=>sum+Number(row.amount),0)}/><p>¹ Mencakup draf dan pesanan terbit. Hari dihitung dalam WIB.</p>
      <div className="ko-legend"><span>Lead masuk</span><span>Pesanan dibuat</span></div>
      <div className="ko-chart" aria-hidden="true">{activity.map(row=><div key={String(row.label)} title={row.label+' · '+row.leads+' lead · '+row.orders+' pesanan'}>
        <i style={{height:Number(row.leads)/peak*100+'%'}}/><i style={{height:Number(row.orders)/peak*100+'%'}}/></div>)}</div>
      <div className="ko-axis"><span>{String(activity[0]?.label??'')}</span><span>{String(activity.at(-1)?.label??'')}</span></div>
      <details><summary>Rincian harian</summary><table><thead><tr><th>Tanggal</th><th>Lead</th><th>Pesanan</th><th>Pembayaran bersih</th></tr></thead>
      <tbody>{activity.map(row=><tr key={String(row.label)}><td>{String(row.label)}</td><td>{String(row.leads)}</td><td>{String(row.orders)}</td><td>{formatRupiah(Number(row.amount))}</td></tr>)}</tbody></table></details>
    </> : <p role="status">Aktivitas harian belum dapat dimuat.</p>}
    <div className="portal-columns"><section><h3>Produk terlaris</h3><p>Unit dari pesanan yang dibuat dalam periode pilihan dan kini lunas.</p>
      {products?.length ? <ol className="portal-records">{products.map(row=><li key={String(row.name)}><b>{String(row.name)}</b><span>{String(row.units)} unit</span></li>)}</ol> : <p>{products?'Belum ada produk terjual pada pesanan lunas.':'Data produk belum dapat dimuat.'}</p>}</section>
    <section><h3>Transaksi terbaru</h3>{receipts?.length ? <ul className="portal-records">{receipts.map(row=><li key={String(row.id)}><div><Link href={'/admin/pesanan/'+row.order_id}>{String(row.number)}</Link><span>{types[String(row.kind)]} · {new Date(row.created_at as string).toLocaleDateString('id-ID',{timeZone:'Asia/Jakarta'})}</span></div><b>{formatRupiah(Number(row.amount))}</b></li>)}</ul> : <p>{receipts?'Belum ada transaksi pada periode ini.':'Data transaksi belum dapat dimuat.'}</p>}</section></div>
  </section>;
}
