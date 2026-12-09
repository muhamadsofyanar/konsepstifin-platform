import {getAdminPrincipal} from '@/lib/admin-auth';
import {requireAdminRequest} from '@/lib/admin-request';
import {getDatabaseClient} from '@/lib/article-store';
import {readAdminJson} from '@/lib/admin-json';
import {validateTarget} from '@/lib/persistent-plans';
const headers={'Cache-Control':'no-store'};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
export async function GET(request:Request){try{const p=await getAdminPrincipal();if(!p)return reply({message:'Akses ditolak.'},403);const days=Number(new URL(request.url).searchParams.get('days'));if(![7,30,90].includes(days))return reply({message:'Periode tidak valid.'},400);const sql=getDatabaseClient();const [row]=await sql`SELECT amount FROM platform_report_targets WHERE user_id=${p.userId} AND days=${days}`;return reply({amount:row?Number(row.amount):null});}catch{return reply({message:'Penyimpanan belum tersedia.'},503);}}
export async function PUT(request:Request){try{const p=await requireAdminRequest(request);if(!p)return reply({message:'Akses ditolak.'},403);let target;try{const data=await readAdminJson(request);target=validateTarget(data.days,data.amount);}catch{return reply({message:'Target tidak valid.'},400);}const sql=getDatabaseClient();await sql`INSERT INTO platform_report_targets(user_id,days,amount) VALUES(${p.userId},${target.days},${target.amount}) ON CONFLICT(user_id,days) DO UPDATE SET amount=excluded.amount,updated_at=now()`;return reply({saved:true});}catch{return reply({message:'Gagal menyimpan target.'},503);}}
