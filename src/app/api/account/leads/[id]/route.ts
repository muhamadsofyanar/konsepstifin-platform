import { getAccountPrincipal, getScopedLeadStore } from '@/lib/identity/server';
export const runtime = 'nodejs';
export async function GET(_request: Request, context: { params: Promise<{id: string}> }) {
  const headers = { 'Cache-Control': 'private, no-store', Vary: 'Cookie' };
  try {
    const principal = await getAccountPrincipal();
    if (!principal) return Response.json({ message: 'Silakan masuk.' }, { status: 401, headers });
    const {id} = await context.params;
    const lead = /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0 ? await getScopedLeadStore().detail(principal, Number(id)) : null;
    if (!lead) return Response.json({ message: 'Data tidak ditemukan.' }, { status: 404, headers });
    if(new URL(_request.url).searchParams.get('view')==='history'){
      if(!principal.sessionValid||!principal.active||!principal.roles.includes('promoter'))return Response.json({},{status:403,headers});
      const history=await getDatabaseClient()`SELECT h.created_at,h.note FROM lead_status_history h JOIN public_interest_leads l ON l.id=h.lead_id
      JOIN platform_promoter_accounts a ON a.promoter_code=l.assigned_promoter_code WHERE l.id=${Number(id)} AND l.consent_to_share AND l.consent_to_contact AND a.user_id=${principal.userId} AND h.actor=${principal.userId} AND h.event_type='promoter_followup' ORDER BY h.id DESC LIMIT 10`;
      return Response.json({history},{headers});
    }
    return Response.json(lead, { headers });
  } catch { return Response.json({ message: 'Layanan sementara tidak tersedia.' }, { status: 503, headers }); }
}

import { isSameOriginMutation } from '@/lib/admin-request';
import { readAdminJson } from '@/lib/admin-json';
import { getDatabaseClient } from '@/lib/article-store';
import { validateFollowup } from '@/lib/followup';
import { promoterFollowupSql } from '@/lib/promoter-followup';

export async function PATCH(request:Request, context:{params:Promise<{id:string}>}){
 const reply=(message:string,status:number)=>Response.json({message},{status,headers:{'Cache-Control':'no-store'}});
 if(!isSameOriginMutation(request))return reply('Akses ditolak.',403);
 const p=await getAccountPrincipal();
 if(!p?.active||!p.sessionValid||!p.roles.includes('promoter'))return reply('Akses ditolak.',403);
 const id=Number((await context.params).id);
 if(!Number.isSafeInteger(id)||id<1)return reply('Referensi tidak valid.',400);
 let values;
 try{
  const body=await readAdminJson(request,4096);
  const v=validateFollowup(body);
  const revision=new Date(String(body.revision)).toISOString();
  values=[id,p.userId,v.contactResult,v.salesResult,v.meetingResult,v.followUpAt,v.firstContactAt,revision,p.userId];
 }catch{return reply('Periksa pilihan dan waktu. Hapus jadwal jika kontak dihentikan.',400)}
 try{
  const rows=await getDatabaseClient().unsafe(promoterFollowupSql,values);
  return rows.length?reply('Tersimpan.',200):reply('Data atau penugasan berubah. Muat ulang halaman.',409);
 }catch{return reply('Laporan belum tersimpan.',503)}
}
