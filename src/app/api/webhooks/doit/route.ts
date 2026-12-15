import {getIntegrationConfig} from '@/lib/integration-settings';
import {verifyDoit} from '@/lib/doit';
import {processDoit} from '@/lib/doit-store';

export async function POST(request:Request) {
  if (Number(request.headers.get('content-length'))>262144) return new Response(null,{status:413});
  const raw=await request.text();
  if (raw.length>262144) return new Response(null,{status:413});
  const {payments}=await getIntegrationConfig();
  if (!verifyDoit(raw,request.headers.get('paybridge-signature')??'',payments)) return new Response(null,{status:403});
  let event;
  try {event=JSON.parse(raw);} catch {return new Response(null,{status:400});}
  try {return new Response(null,{status:await processDoit(event,payments)});}
  catch {return new Response(null,{status:503});}
}
