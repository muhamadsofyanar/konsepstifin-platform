import { readAdminJson } from '@/lib/admin-json';
import { resolveAccountOrigin } from '@/lib/account-origin';
import { getAccountPrincipal } from '@/lib/identity/server';
import { getReferralService } from '@/lib/referral-store';
export const runtime='nodejs';
const json=(body:object,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
async function account() {
 const p=await getAccountPrincipal();
 return p?.active&&p.sessionValid&&p.roles.some(r=>['promoter','affiliate'].includes(r))?p:null;
}
export async function GET() {
 try {const p=await account();if(!p)return json({message:'Akses mitra diperlukan.'},401);return json(await getReferralService().getPortal(p.userId));}
 catch{return json({message:'Tautan sementara tidak tersedia.'},503);}
}
export async function PATCH(request:Request) {
 if(!(await resolveAccountOrigin(request)))return json({message:'Permintaan ditolak.'},403);
 try {
  const p=await account();if(!p)return json({message:'Akses mitra diperlukan.'},401);
  let body: Record<string, unknown>;
  try { body = await readAdminJson(request, 1024); }
  catch { return json({message:'Data tidak valid atau terlalu besar.'},400); }
  if(Object.keys(body).length!==1 || typeof body.alias!=='string')return json({message:'Data tidak valid.'},400);
  return json(await getReferralService().saveAlias(p.userId,body.alias));
 }catch(error){const message=error instanceof Error?error.message:'';return /Alias|Keanggotaan/.test(message)?json({message},400):json({message:'Tautan belum dapat disimpan.'},503);}
}
