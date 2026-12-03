import { getAccountPrincipal } from '@/lib/identity/server';
import { getReferralService } from '@/lib/referral-store';
import { getDatabaseClient } from '@/lib/article-store';
export async function GET() {
  const p=await getAccountPrincipal();
  if (!p?.active || !p.sessionValid || !p.roles.some(r=>r==='affiliate'||r==='promoter')) return new Response(null,{status:403});
  const {url}=await getReferralService().getPortal(p.userId);
  const share=new URL(url);
  if (share.pathname !== '/') return Response.json({canvases:[]});
  const db=getDatabaseClient();
  const rows=await db`SELECT product_id::text AS product,name,slug FROM promotion_affiliate_canvases
    WHERE product_id IS NOT NULL AND kind IN ('product','standalone','rotator','redirect') ORDER BY name,id`;
  return Response.json({canvases:rows.map(c=>({...c,url:new URL('/c/'+c.slug,share).href}))},{headers:{'Cache-Control':'private, no-store'}});
}
