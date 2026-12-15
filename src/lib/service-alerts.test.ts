import {it,expect} from 'vitest';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
it('checks verified opt-in, paid orders, appointments and assignments at send time',async()=>{
 const db=new PGlite();
 try{
 await db.exec(`
 CREATE TABLE platform_users(id uuid primary key,active boolean,created_at timestamptz);
 CREATE TABLE platform_login_providers(user_id uuid,provider text,subject_hash text);
 CREATE TABLE platform_promoter_accounts(user_id uuid,promoter_code text);
 CREATE TABLE platform_user_roles(user_id uuid,role text);
 CREATE TABLE learning_purchases(user_id uuid,order_id bigint,created_at timestamptz);
 CREATE TABLE commerce_orders(id bigint,state text,is_simulation boolean,total bigint);
 CREATE TABLE commerce_ledger(order_id bigint,kind text,amount bigint);
 CREATE TABLE lead_status_history(lead_id bigint,event_type text,details jsonb);
 CREATE TABLE public_interest_leads(id bigint,assigned_promoter_code text,status text,consent_to_share boolean,created_at timestamptz,contact_result text,scheduled_at timestamptz);
 INSERT INTO platform_users VALUES('12345678-1234-1234-1234-123456789012',true,now()-interval '5 hours');
 INSERT INTO platform_login_providers SELECT id,'wa','abc' FROM platform_users;
 INSERT INTO platform_user_roles SELECT id,'promoter' FROM platform_users;
 INSERT INTO platform_promoter_accounts SELECT id,'YY' FROM platform_users;
 INSERT INTO learning_purchases SELECT id,5,now()-interval '3 hours' FROM platform_users;
 INSERT INTO commerce_orders VALUES(5,'issued',false,500);
 INSERT INTO public_interest_leads VALUES(1,'YY','ditawarkan',true,now(),' ',null),(2,'ZZ','dijadwalkan',true,now(),'',now()+interval '2 hours');
 INSERT INTO lead_status_history SELECT 2,'created',jsonb_build_object('requestOwner',id) FROM platform_users;
 `);
 const sql=readFileSync('scripts/migrations/054-member-cart.sql','utf8');
 await db.exec(sql);await db.exec(sql);
 const events=async()=>(await db.query<{kind:string}>('select kind from ks18_alerts() order by kind')).rows.map(r=>r.kind);
 expect(await events()).toEqual([]);
 await db.exec("INSERT INTO member_service_alerts SELECT id,'628123456789','abc',created_at FROM platform_users");
 expect(await events()).toEqual(['appointment','assignment','balance','registered']);
 await db.exec("INSERT INTO commerce_ledger VALUES(5,'receipt',500); UPDATE public_interest_leads SET status='ditutup';");
 expect(await events()).toEqual(['registered']);
 await db.exec('DELETE FROM member_service_alerts');
 expect(await events()).toEqual([]);
 }finally{await db.close()}
},45000);
