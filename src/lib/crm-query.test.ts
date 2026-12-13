import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { listCrmLeads } from './crm-query';
const db = new PGlite();
const query = async (text: string, values: unknown[]) => (await db.query(text, values)).rows as Record<string, unknown>[];
beforeAll(async () => {
 await db.exec(`CREATE TABLE public_interest_leads(id serial PRIMARY KEY,first_contact_at timestamptz,follow_up_at timestamptz,contact_result text default '',sales_result text default '',meeting_result text default '',name text,phone text DEFAULT '',email text DEFAULT '',city text DEFAULT '',assigned_promoter_code text DEFAULT '',pic text DEFAULT '',lead_type text DEFAULT 'test_service',status text DEFAULT 'baru',province_name text DEFAULT '',regency_name text DEFAULT '',service text DEFAULT 'Tes',utm_campaign text DEFAULT '',response_due_at timestamptz DEFAULT now()-interval '1 hour',created_at timestamptz DEFAULT '2026-01-01');
 INSERT INTO public_interest_leads(name) SELECT 'Person '||n FROM generate_series(1,525)n;
 INSERT INTO public_interest_leads(name,province_name,utm_campaign,created_at) VALUES ('Old target','Aceh','old','2025-01-01');
 INSERT INTO public_interest_leads(name,status) VALUES('Client','selesai');
 INSERT INTO public_interest_leads(name,lead_type,status) VALUES('Promoter','promoter_candidate','selesai'),('Candidate','promoter_candidate','baru');`);
});
afterAll(async()=>{await db.close();});
it('queries all records with stable pagination and full counts, metrics and options beyond 500',async()=>{
 const page=await listCrmLeads(query,{});
 expect(page.items).toHaveLength(25); expect(page.total).toBe(526); expect(page.groups).toEqual({prospect:526,client:1,candidate:1,promoter:1});
 expect(page.metrics.baru).toBe(526); expect(page.options.province).toContain('Aceh');
 const last=await listCrmLeads(query,{page:22}); expect(last.items).toHaveLength(1); expect(last.items[0].name).toBe('Old target');
 const filtered=await listCrmLeads(query,{q:'Old target',province:'Aceh',campaign:'old',dateFrom:'2025-01-01',dateTo:'2025-01-01'});
 expect(filtered.total).toBe(1); expect(filtered.items[0].name).toBe('Old target');
 expect((await listCrmLeads(query,{q:"' OR 1=1 --"})).total).toBe(0);
 expect((await listCrmLeads(query,{group:'promoter'})).items[0].name).toBe('Promoter');
});
it('bounds page size and validates dates',async()=>{
 expect((await listCrmLeads(query,{pageSize:1000})).items).toHaveLength(100);
 await expect(listCrmLeads(query,{dateFrom:'invalid'})).rejects.toThrow();
});

it('filters overdue records without changing group metrics', async()=>{
 await db.exec("UPDATE public_interest_leads SET response_due_at=now()+interval '1 day' WHERE name='Old target'");
 const result=await listCrmLeads(query,{overdue:'1'});
 expect(result.total).toBe(525); expect(result.metrics.baru).toBe(526);
 expect((await listCrmLeads(query,{group:'client',overdue:'1'})).total).toBe(0);
 expect((await listCrmLeads(query,{group:'candidate',overdue:'1'})).total).toBe(1);
});

it('separates four offline outcomes, outstanding follow-ups and first contact',async()=>{
 await db.exec(`INSERT INTO public_interest_leads(name,sales_result,contact_result,meeting_result,follow_up_at) VALUES
 ('case1','Closing','','',null),('case2','Minta pindah cabang','','',null),
 ('case3','','Menunggu balasan','',now()-interval '1 hour'),('case4','','','Gagal bertemu',now())`);
 for(const outcome of ['Closing','Minta pindah cabang','Menunggu balasan','Gagal bertemu']){
  expect((await listCrmLeads(query,{outcome})).total).toBe(1);
 }
 expect((await listCrmLeads(query,{q:'case',overdue:'1'})).total).toBe(0);
 const due=await listCrmLeads(query,{overdue:'due'});
 expect(due.items.map(r=>r.name)).toEqual(['case3','case4']);
 expect(due.metrics.due).toBe(2);
 expect((await listCrmLeads(query,{overdue:'today'})).total).toBe(due.metrics.today);
});
it('uses one dashboard query matching both CRM groups', async()=>{
 let calls=0;
 const overview=await listCrmLeads(async(t,v)=>{calls++;return query(t,v)}, {pageSize:5},true);
 expect(calls).toBe(1);
 expect(overview.items).toHaveLength(5);
 expect(overview.metrics).toEqual((await listCrmLeads(query,{})).metrics);
 expect(overview.candidateMetrics).toEqual((await listCrmLeads(query,{group:'candidate'})).metrics);
});
