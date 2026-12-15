import { parseOrderList, orderListUrl, type OrderParams } from '@/lib/order-filter';
import { notFound,redirect } from 'next/navigation';
import { getAdminPrincipal } from '@/lib/admin-auth';
import { getOrder } from '@/lib/commerce-store';
import CommerceWorkspace from '../commerce-workspace';
export const dynamic='force-dynamic';
export default async function OrderPage({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<OrderParams>}){
 if(!await getAdminPrincipal())redirect('/admin/login');const id=Number((await params).id);if(!Number.isSafeInteger(id)||id<1)notFound();
 let order;try{order=await getOrder(id);}catch{return <CommerceWorkspace error="Rincian pesanan belum dapat dibaca. Periksa database dan migrasi."/>;}if(!order)notFound();
 const {filter,leadId,page,q,error}=parseOrderList(await searchParams);
 const back=error?'/admin/pesanan':orderListUrl(filter,leadId,page,q);
 return <CommerceWorkspace initialOrder={order} back={back}/>;
}
