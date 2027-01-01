import { redirect, notFound } from 'next/navigation';
import { getAccountPrincipal } from '@/lib/identity/server';
import {MemberTabs} from '../../../akun/components/member-tabs';
import Classroom from './classroom';
import '../../learning.css';
export const dynamic='force-dynamic';
export const metadata={title:'Ruang materi | KonsepSTIFIn',robots:{index:false,follow:false}};
export default async function Page({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{materi?:string;dari?:string}>}) {
 const {id}=await params;
 if(!/^[1-9][0-9]*$/.test(id)||!Number.isSafeInteger(Number(id)))notFound();
 const {materi:lesson,dari}=await searchParams;
 const from=typeof dari==="string" && ["gratis","favorit","koleksi","pesanan"].includes(dari)?dari:undefined;
 const initialLesson=lesson&&/^[1-9][0-9]*$/.test(lesson)&&Number.isSafeInteger(Number(lesson))?Number(lesson):undefined;
 const query=new URLSearchParams();
 if(initialLesson) query.set("materi",String(initialLesson));
 if(from) query.set("dari",from);
 const p=await getAccountPrincipal();
 if(!p?.active||!p.sessionValid)redirect('/akun/login?next='+encodeURIComponent('/belajar/kelas/'+id+(query.size?'?'+query.toString():'')));
 return <><MemberTabs active="/belajar?tab=classes" roles={p.roles}/><Classroom from={from} key={id+':'+(initialLesson??'resume')} productId={Number(id)} initialLesson={initialLesson}/></>;
}
