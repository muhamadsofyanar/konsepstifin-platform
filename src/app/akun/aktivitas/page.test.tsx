import {PGlite} from '@electric-sql/pglite';
import {renderToStaticMarkup} from 'react-dom/server';
import {it,expect,vi} from 'vitest';
import Activity from './page';
const db=new PGlite();
vi.mock('@/lib/identity/server',()=>({getAccountPrincipal:async()=>({active:true,sessionValid:true,userId:'a',roles:[]})}));
vi.mock('../components/member-menu',()=>({default:()=>null}));
vi.mock('./support',()=>({default:()=>null}));
vi.mock('@/lib/article-store',()=>({getDatabaseClient:()=>async(parts:TemplateStringsArray,...values:unknown[])=>
 (await db.query(parts.reduce((s,p,i)=>s+(i?'$'+i:'')+p,''),values)).rows}));
it('shows only requests created under this account',async()=>{
 try{
 await db.exec(`CREATE TABLE public_interest_leads(id int,service text,status text,scheduled_at timestamp,created_at timestamp default now());
 CREATE TABLE lead_status_history(lead_id int,event_type text,details jsonb);
 INSERT INTO public_interest_leads(id,service,status) VALUES(1,'Tes','baru'),(2,'Tes','baru'),(3,'Tes','baru');
 UPDATE public_interest_leads SET status='dijadwalkan',scheduled_at=now()+interval '1 day' WHERE id=1;
 INSERT INTO lead_status_history VALUES(1,'created','{"requestOwner":"a"}'),(2,'created','{"requestOwner":"b"}'),(3,'created','{}');`);
 const html=renderToStaticMarkup(await Activity({searchParams:Promise.resolve({})}));
 expect(html).toContain('KSF-1');
 expect(html).toContain('Agenda terdekat');
 expect(html).toContain('/akun/pesan');
 expect(html).not.toMatch(/KSF-[23]/);
 }finally{await db.close()}
},30000);
