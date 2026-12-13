import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {it,expect,vi} from 'vitest';
import {CommerceService,type CommerceDatabase} from '@/lib/commerce-service';
import {processMootaWebhookPayload} from '@/lib/moota-store';
const {client,reconcile}=vi.hoisted(()=>({client:vi.fn(),reconcile:vi.fn()}));
vi.mock('@/lib/article-store',()=>({getDatabaseClient:client}));
vi.mock('@/lib/learning-store',()=>({getLearningService:()=>({reconcile})}));
vi.mock('@/lib/voucher-store',()=>({processVoucherOrder:vi.fn()}));

it('records one Moota receipt for a CRM order, requests reconciliation once and accepts a refund',async()=>{
 const db=new PGlite();
 try{
  await db.exec("CREATE TABLE public_interest_leads(id BIGINT PRIMARY KEY,name TEXT,phone TEXT,email TEXT); INSERT INTO public_interest_leads VALUES(1,'Demo','','')");
  await db.exec(readFileSync('scripts/migrations/002-commerce.sql','utf8'));
  await db.exec(readFileSync('scripts/migrations/011-integrations.sql','utf8'));
  const adapter:CommerceDatabase={
   query:async(text,params=[]) => (await db.query(text,params)).rows as Record<string,unknown>[],
   transaction:fn=>db.transaction(tx=>fn({query:async(text,params=[]) => (await tx.query(text,params)).rows as Record<string,unknown>[]}))
  };
  client.mockReturnValue({begin:(fn:(query:unknown)=>Promise<void>)=>db.transaction(tx=>fn(async(parts:TemplateStringsArray,...values:unknown[])=>{
   const sql=parts.reduce((s,part,i)=>s+'$'+i+part);
   return (await tx.query(sql,values)).rows;
  }))});
  const service=new CommerceService(adapter);
  const {id}=await service.create({leadId:1,lines:[{name:'Kelas',unitPrice:100000,quantity:1}],key:'demo1'},'staff');
  await service.command(id,{action:'issue',key:'issue1'},'staff');
  await db.query("UPDATE commerce_orders SET moota_invoice_id='inv1' WHERE id=$1",[id]);
  const event={event_id:'evt1',invoice_id:'inv1',amount:100000,status:'paid'};
  const result=await processMootaWebhookPayload([event,event]);
  expect(result.results.map(r=>r.state)).toEqual(['processed','duplicate']);
  expect(reconcile).toHaveBeenCalledExactlyOnceWith(id);
  expect((await service.get(id))?.balance).toBe(100000);
  await service.command(id,{action:'refund',amount:100000,reference:'bank-refund',reason:'Pembatalan',key:'refund1'},'staff');
  expect((await processMootaWebhookPayload(event)).results[0].state).toBe('duplicate');
  const order=await service.get(id);
  expect(order?.balance).toBe(0);
  expect(order?.ledger).toHaveLength(2);
 } finally {await db.close()}
});
