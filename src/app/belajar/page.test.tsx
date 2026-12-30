// @vitest-environment node
import { PGlite } from "@electric-sql/pglite";
import { expect, it, vi } from "vitest";
import Page from "./page";
const db=new PGlite();
vi.mock("./portal",()=>({default:()=>null}));
vi.mock("@/lib/identity/server",()=>({
  getAccountPrincipal:async()=>({active:true,sessionValid:true,userId:"one",roles:["member"]})
}));
vi.mock("@/lib/article-store",()=>({
  getDatabaseClient:()=>async(parts:TemplateStringsArray,...values:unknown[])=>
    (await db.query(parts.reduce((s,p,i)=>s+(i?"$"+i:"")+p,""),values)).rows
}));
it("returns only the member's currently accessible note titles without their text",async()=>{
 try {
  await db.exec(`
    CREATE TABLE learning_products(id int,state text);
    CREATE TABLE learning_lessons(id int,product_id int,title text,state text,body text,preview boolean,unlock_days int);
    CREATE TABLE ks_study_marks(user_id text,target text,kind text,value text,updated_at timestamptz);
    CREATE TABLE learning_grants(user_id text,product_id int,status text,expires_at timestamptz,started_at timestamptz);
    INSERT INTO learning_products VALUES (1,'published'),(2,'published');
    INSERT INTO learning_lessons SELECT i,case when i=4 then 2 else 1 end,'Materi '||i,'published','isi',false,case when i=3 then 1 else 0 end FROM generate_series(1,4) i;
    INSERT INTO ks_study_marks SELECT case when i=2 then 'two' else 'one' end,i::text,'note','private',now() FROM generate_series(1,4) i;
    INSERT INTO learning_grants VALUES ('one',1,'active',null,now()),('one',2,'active',now()-interval '1 day',now());
  `);
  const page=await Page({searchParams:Promise.resolve({tab:"classes"})});
  expect(page.props.notes).toEqual([{product:"1",lesson:"1",title:"Materi 1"}]);
 } finally {await db.close()}
},30000);
