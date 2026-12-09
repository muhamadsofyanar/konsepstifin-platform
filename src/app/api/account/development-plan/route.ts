import {getAccountPrincipal} from '@/lib/identity/server';
import {resolveAccountOrigin} from '@/lib/account-origin';
import {getDatabaseClient} from '@/lib/article-store';
import {readAdminJson} from '@/lib/admin-json';
import {validatePlan} from '@/lib/persistent-plans';
const headers={'Cache-Control':'no-store'};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
export async function GET(){try{const p=await getAccountPrincipal();if(!p)return reply({message:'Silakan masuk.'},401);const sql=getDatabaseClient();const [row]=await sql`SELECT goal,journal,done FROM platform_development_plans WHERE user_id=${p.userId}`;return reply(row??{goal:'',journal:'',done:[]});}catch{return reply({message:'Penyimpanan belum tersedia.'},503);}}
export async function PUT(request:Request){try{const p=await getAccountPrincipal();if(!p||!await resolveAccountOrigin(request))return reply({message:'Akses ditolak.'},403);let plan;try{plan=validatePlan(await readAdminJson(request));}catch{return reply({message:'Rencana tidak valid.'},400);}const sql=getDatabaseClient();await sql`INSERT INTO platform_development_plans(user_id,goal,journal,done) VALUES(${p.userId},${plan.goal},${plan.journal},${sql.array(plan.done,23)}) ON CONFLICT(user_id) DO UPDATE SET goal=excluded.goal,journal=excluded.journal,done=excluded.done,updated_at=now()`;return reply({saved:true});}catch{return reply({message:'Gagal menyimpan rencana.'},503);}}
