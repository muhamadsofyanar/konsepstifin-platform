import { after } from 'next/server';
import { resolveAccountOrigin } from '@/lib/account-origin';
import { getAccountPrincipal } from '@/lib/identity/server';
import { checkRateLimit } from '@/lib/rate-limit';
import { readAdminJson } from '@/lib/admin-json';
import { analyticsReady, recordPriority } from '@/lib/priority-analytics';
import { permitted } from '@/lib/priority';

export async function POST(request: Request) {
  const reply = (status:number) => new Response(null,{status,headers:{'Cache-Control':'no-store'}});
  if (!analyticsReady() || request.headers.get('sec-gpc') === '1' || request.headers.get('dnt') === '1') return reply(204);
  if (!checkRateLimit(request, 'priority', 30, 60000).allowed) return reply(429);
  if (!await resolveAccountOrigin(request)) return reply(403);
  const data = await readAdminJson(request, 128).catch(()=>null);
  if (!data || data.consent !== true || Object.keys(data).length !== 2) return reply(400);
  const user = await getAccountPrincipal().catch(()=>null);
  if (!user?.active || !user.sessionValid) return reply(401);
  const action = data.action;
  if (!permitted(action,user.roles)) return reply(403);
  after(()=>recordPriority(action));
  return reply(202);
}
