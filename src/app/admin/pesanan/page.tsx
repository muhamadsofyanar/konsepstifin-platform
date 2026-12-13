import { parseOrderList, type OrderParams } from '@/lib/order-filter';
import { redirect } from 'next/navigation';
import { getAdminPrincipal } from '@/lib/admin-auth';
import { listOrders } from '@/lib/commerce-store';
import CommerceWorkspace from './commerce-workspace';
export const dynamic='force-dynamic';

export default async function OrdersPage({searchParams}:{searchParams:Promise<OrderParams>}){
  if(!await getAdminPrincipal()) redirect('/admin/login');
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
  return <CommerceWorkspace key={JSON.stringify([filter,leadId,page,q,error])} filter={filter} search={q}
    initialOrders={data?.orders??[]} total={data?.total??0} page={data?.page??page} initialLeadId={leadId} error={error}/>;
}
