import { getIntegrationConfig } from '@/lib/integration-settings';
import { requireAdminRequest } from '@/lib/admin-request';
import { testMailketingConnection } from '@/lib/mailketing-client';
export const dynamic = 'force-dynamic';
const reply = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
export async function POST(request: Request) {
  const actor = await requireAdminRequest(request);
  if (!actor || !actor.roles.includes('super_admin')) return reply({ message: 'Hanya pemilik platform yang dapat menguji integrasi.' }, 403);
  try { const result = await testMailketingConnection(); const c=(await getIntegrationConfig()).mailketing;
 const listed=await fetch('https://api.mailketing.co.id/api/v2/senders',{headers:{'X-Api-Token':c.apiToken},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)}).then(async res=>{if(!res.ok)return false;const b=await res.json();return b.success===true&&Array.isArray(b.data?.senders)&&b.data.senders.some((s:{email:string})=>s.email?.toLowerCase()===c.fromEmail.toLowerCase())}).catch(()=>false);
 return reply({ ...result, listed, message:'Kredensial diterima. '+(listed?'Alamat pengirim terdaftar.':'Alamat pengirim belum terkonfirmasi.')+' Periksa verifikasi domain dan uji pengiriman.' }); }
  catch (error) { return reply({ message: error instanceof Error ? error.message : 'Tes koneksi Mailketing gagal.' }, 400); }
}
