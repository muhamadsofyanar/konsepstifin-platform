import {readFileSync} from "node:fs";
import {promoterFollowupSql} from "./promoter-followup";
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
const state = vi.hoisted(()=>({sql:null as unknown}));
vi.mock('./article-store',()=>({getDatabaseClient:()=>state.sql}));
import {createInterestLead, initializeInterestSchema, updateLead, getLeadById} from './interest-store';
const db = new PGlite();
function adapter(connection: {query:(text:string,values:unknown[])=>Promise<{rows:unknown[]}>}) {
 const tag = Object.assign(async (strings: TemplateStringsArray, ...values:unknown[])=>{
  const text=strings.reduce((text,part,index)=>text+(index?`$${index}`:'')+part,'');
  return (await connection.query(text,values)).rows;
 },{json:(value:unknown)=>JSON.stringify(value), begin:async<T>(callback:(sql:ReturnType<typeof adapter>)=>Promise<T>):Promise<T>=>db.transaction(async tx=>callback(adapter(tx))),unsafe:async(text:string,values:unknown[]) => (await connection.query(text,values)).rows});
 return tag;
}
let id:number;
beforeAll(async()=>{
 state.sql=adapter(db);
 await initializeInterestSchema();
 await db.exec(readFileSync("scripts/migrations/044-crm-followup.sql","utf8"));
 const lead=await createInterestLead({idempotencyKey:'123e4567-e89b-42d3-a456-426614174099',interest:{leadType:'test_service',productKey:'tesPersonal',name:'Contact Test',phone:'628123456789',email:'',provinceCode:'32',provinceName:'Jawa Barat',regencyCode:'32.04',regencyName:'Bandung',city:'Bandung',service:'Tes',notes:'',sourcePath:'/',utmSource:'',utmMedium:'',utmCampaign:'',utmContent:'',utmTerm:'',referrer:'',consentToContact:true,consentToShare:true}});
 id=lead.id;
 await db.query("UPDATE public_interest_leads SET sale_amount=650000,payment_status='dibayar',sejoli_order_id='LEGACY' WHERE id=$1",[id]);
});
afterAll(async()=>{await db.close();delete (globalThis as {konsepStifinInterestSchema?:unknown}).konsepStifinInterestSchema;});
it('preserves financial history, audits authenticated actor, and repeated saves are idempotent',async()=>{
 const result=await updateLead(id,{status:'diklaim',internalNotes:'Contacted'},'user-123');
 expect(result.saleAmount).toBe(650000);expect(result.paymentStatus).toBe('dibayar');expect(result.sejoliOrderId).toBe('LEGACY');
 await updateLead(id,{status:'diklaim',internalNotes:'Contacted'},'user-123');
 const rows=(await db.query("SELECT actor,details FROM lead_status_history WHERE event_type='admin_update' AND lead_id=$1",[id])).rows;
 expect(rows).toHaveLength(1);expect((rows[0] as {actor:string}).actor).toBe('user-123');
});
it('rolls contact mutation back when audit insert fails',async()=>{
 await db.exec("ALTER TABLE lead_status_history ADD CONSTRAINT reject_test_audit CHECK(actor<>'reject-actor')");
 await expect(updateLead(id,{status:'selesai',internalNotes:'Should roll back'},'reject-actor')).rejects.toThrow();
 const lead=await getLeadById(id);expect(lead?.status).toBe('diklaim');expect(lead?.internalNotes).toBe('Contacted');
});

it('persists referral source separately and preserves it across admin reassignment',async()=>{
 const source={userId:'00000000-0000-4000-8000-000000000001',promoterCode:'ORIGIN',alias:'budi',name:'Budi',branchCode:'JML-CAB-62',area:''};
 const interest={leadType:'promoter_candidate' as const,productKey:'wsl1',name:'Registration Test',phone:'628123456789',email:'',provinceCode:'',provinceName:'',regencyCode:'',regencyName:'',city:'Sumedang',service:'WSL 1',notes:'',sourcePath:'/',utmSource:'',utmMedium:'',utmCampaign:'',utmContent:'',utmTerm:'',referrer:'',consentToContact:true,consentToShare:true};
 const command={idempotencyKey:'123e4567-e89b-42d3-a456-426614174098',interest,source,match:{assignedPromoterCode:'ORIGIN',matchedPromoterName:'Budi',matchedBranchCode:'JML-CAB-62',matchMethod:'referral' as const}};
 const lead=await createInterestLead(command);expect(lead.assignedPromoterCode).toBe('ORIGIN');expect(lead.sourceReferralAlias).toBe('budi');
 const reassigned=await updateLead(lead.id,{status:'dihubungi',assignedPromoterCode:'NEW'},'admin');expect(reassigned.assignedPromoterCode).toBe('NEW');expect(reassigned.sourcePartnerCode).toBe('ORIGIN');expect(reassigned.sourcePartnerUserId).toBe(source.userId);
 const repeated=await createInterestLead({...command,source:{...source,promoterCode:'ATTEMPT'}});expect(repeated.id).toBe(lead.id);expect(repeated.sourcePartnerCode).toBe('ORIGIN');
});

it('keeps ID Alat referral attribution without assigning or sharing a nonconsenting contact',async()=>{
 const source={userId:'00000000-0000-4000-8000-000000000001',promoterCode:'KHU-ABU-10',alias:'khu-abu-10',name:'Mitra',branchCode:'JML-CAB-62',area:''};
 const interest={leadType:'promoter_candidate' as const,productKey:'idDanAlat',name:'ID Alat Private',phone:'628123456789',email:'private@example.test',provinceCode:'',provinceName:'',regencyCode:'',regencyName:'',city:'Bandung',service:'Informasi ID & Alat',notes:'Private note',sourcePath:'/produk/layanan/idDanAlat',utmSource:'',utmMedium:'',utmCampaign:'',utmContent:'',utmTerm:'',referrer:'',consentToContact:true,consentToShare:false};
 const lead=await createInterestLead({idempotencyKey:'123e4567-e89b-42d3-a456-426614174097',interest,source,match:{matchMethod:'referral',assignedPromoterCode:'KHU-ABU-10',matchedPromoterName:'Mitra',matchedBranchCode:'JML-CAB-62'}});
 expect(lead.sourceReferralAlias).toBe('khu-abu-10');expect(lead.sourcePartnerCode).toBe('KHU-ABU-10');expect(lead.assignedPromoterCode).toBe('');expect(lead.consentToShare).toBe(false);
 const rows=(await db.query("SELECT id FROM public_interest_leads WHERE assigned_promoter_code='KHU-ABU-10' AND consent_to_share=true AND id=$1",[lead.id])).rows;expect(rows).toHaveLength(0);
});

it('limits promoter reports to consented assignments and rejects stale revisions',async()=>{
 await db.exec(`CREATE TABLE platform_users(id uuid primary key,active boolean);
 CREATE TABLE platform_promoter_profiles(user_id uuid);
 CREATE TABLE platform_user_roles(user_id uuid,role text);
 CREATE TABLE platform_promoter_accounts(user_id uuid,promoter_code text);
 INSERT INTO platform_users VALUES('00000000-0000-4000-8000-000000000009',true);
 INSERT INTO platform_promoter_accounts SELECT id,'P' FROM platform_users;
 INSERT INTO platform_promoter_profiles SELECT id FROM platform_users;
 INSERT INTO platform_user_roles SELECT id,'promoter' FROM platform_users;`);
 const uid='00000000-0000-4000-8000-000000000009';
 await db.query("UPDATE public_interest_leads SET assigned_promoter_code='P',consent_to_share=false WHERE id=$1",[id]);
 const revision=(await getLeadById(id))!.updatedAt;
 const send=(actor:string)=>db.query(promoterFollowupSql,[id,actor,'Menunggu balasan','Closing','',null,null,revision,actor]);
 expect((await send(uid)).rows).toHaveLength(0);
 await db.query('UPDATE public_interest_leads SET consent_to_share=true,consent_to_contact=false WHERE id=$1',[id]);
 expect((await send(uid)).rows).toHaveLength(0);
 await db.query("UPDATE public_interest_leads SET consent_to_contact=true,contact_result='Nomor tidak aktif' WHERE id=$1",[id]);
 expect((await send(uid)).rows).toHaveLength(0);
 await db.query("UPDATE public_interest_leads SET contact_result='' WHERE id=$1",[id]);
 expect((await send('00000000-0000-4000-8000-000000000010')).rows).toHaveLength(0);
 expect((await send(uid)).rows).toHaveLength(1);
 expect((await send(uid)).rows).toHaveLength(0);
 expect((await getLeadById(id))?.salesResult).toBe('Closing');
});
