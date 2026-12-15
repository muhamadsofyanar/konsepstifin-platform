import Link from 'next/link';
import {getDatabaseClient} from '@/lib/article-store';
import { parseOrderList, type OrderParams } from '@/lib/order-filter';
import { redirect } from 'next/navigation';
import { getAdminPrincipal } from '@/lib/admin-auth';
import { listOrders } from '@/lib/commerce-store';
import CommerceWorkspace from './commerce-workspace';
export const dynamic='force-dynamic';

export default async function OrdersPage({searchParams}:{searchParams:Promise<OrderParams>}){
  const principal=await getAdminPrincipal();
  if(!principal) redirect('/admin/login');
  const parsed=parseOrderList(await searchParams);
  const {filter,page,leadId,q}=parsed;
  let data,error=parsed.error;
  if(!error){
    try{
      data=await listOrders({page,...(filter==='all'?{}:{filter}),...(leadId?{leadId:Number(leadId)}:{}),...(q?{q}:{})});
    }catch{
      error='Daftar pesanan belum dapat dibaca. Periksa koneksi database dan jalankan migrasi sebelum digunakan.';
    }
  }
  const missing=principal.roles?.includes('super_admin')&&!error?await getDatabaseClient()`
    SELECT o.number,p.snapshot->>'title' AS title FROM learning_purchases p
    JOIN commerce_orders o ON p.order_id=o.id
    WHERE o.state='issued' AND NOT o.is_simulation AND o.total>0
      AND p.snapshot->>'kind'<>'service'
      AND (NOT EXISTS(SELECT 1 FROM learning_grants g WHERE g.purchase_id=p.id AND g.user_id=p.user_id)
       OR (p.snapshot->>'kind'='bundle' AND EXISTS(
         SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(p.snapshot->'bundleCourses')='array' THEN p.snapshot->'bundleCourses' ELSE '[]'::jsonb END) AS item
         WHERE NOT EXISTS(SELECT 1 FROM learning_grants g WHERE g.purchase_id=p.id AND g.user_id=p.user_id AND g.product_id::text=item->>'productId')
       )))
      AND (SELECT SUM(l.amount) FROM commerce_ledger l WHERE l.order_id=o.id)=o.total
    ORDER BY o.id DESC LIMIT 20`.catch(()=>null):[];
  const workspace=<CommerceWorkspace key={JSON.stringify([filter,leadId,page,q,error])} filter={filter} search={q}
    initialOrders={data?.orders??[]} total={data?.total??0} page={data?.page??page} initialLeadId={leadId} error={error}/>;
  if(missing?.length===0)return workspace;
  return <>{missing===null?<p role="alert">Pemeriksaan akses belum tersedia.</p>:missing.length>0&&<section className="commerce-panel">
    <h2>Sudah lunas, akses belum terbit atau paket belum lengkap</h2><p>Cocokkan isi paket saat dibeli dengan akses peserta. Periksa antrean aktivasi sebelum memberi akses manual. Maksimal 20 transaksi terbaru.</p>
    {missing.map(row=><p key={row.number}><Link href={'/admin/pesanan?q='+encodeURIComponent(row.number)}>{row.number}</Link> · {row.title}</p>)}
    <Link href="/admin/kelas?section=students">Buka peserta dan hak akses</Link>
  </section>}{workspace}</>;
}
