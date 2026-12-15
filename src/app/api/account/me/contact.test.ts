import {it,expect,vi} from 'vitest';
import {PGlite} from '@electric-sql/pglite';
import {GET} from './route';
const principal=vi.hoisted(()=>vi.fn());
const db=new PGlite();
vi.mock('@/lib/identity/server',()=>({getAccountPrincipal:principal}));
vi.mock('@/lib/article-store',()=>({getDatabaseClient:()=>async(parts:TemplateStringsArray,id:string)=>(await db.query(parts.join('$1'),[id])).rows}));
it('scopes contact to the session, supports missing city and reads manager without lead data',async()=>{
 const req=new Request('https://example.test/api/account/me?contact=1');
 try{
  principal.mockResolvedValue(null);
  expect((await GET(req)).status).toBe(401);
  await db.exec(`CREATE TABLE platform_users(id text,active boolean);
   CREATE TABLE platform_contact_profiles(user_id text,display_name text, whatsapp_phone text);
   CREATE TABLE platform_promoter_profiles(user_id text,name text,branch_code text);
   CREATE TABLE platform_promoter_accounts(user_id text,promoter_code text);
   CREATE TABLE platform_branches(code text,manager_code text);
   INSERT INTO platform_users VALUES ('me',true),('other',true);
   INSERT INTO platform_contact_profiles VALUES ('other','Other','628999999999'),('me','Demo','628123456789');
   INSERT INTO platform_promoter_profiles VALUES ('me','Demo Manager','XX');
   INSERT INTO platform_promoter_accounts VALUES ('me','P01');
   INSERT INTO platform_branches VALUES ('XX','P01');`);
  principal.mockResolvedValue({active:true,sessionValid:true,userId:'me',roles:['promoter']});
  expect((await (await GET()).json()).contact).toBeUndefined();
  expect(await (await GET(req)).json()).toMatchObject({displayName:'Demo',isBranchManager:true,contact:{phone:'628123456789',city:''}});
  await db.exec("ALTER TABLE platform_contact_profiles ADD COLUMN city text; UPDATE platform_contact_profiles SET city='Bandung' WHERE user_id='me'");
  expect((await (await GET(req)).json()).contact.city).toBe('Bandung');
 }finally{await db.close();}
});
