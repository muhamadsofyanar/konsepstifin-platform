import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFile,readdir} from 'node:fs/promises';
import {IdentityStore} from '../../src/lib/identity/store.ts';
test('BM targets are versioned, isolated, month scoped, and revoked with assignment',async()=>{
 const db=new PGlite();
 try{
 for(const f of (await readdir('scripts/migrations')).filter(f=>/^\d{3}.*\.sql$/.test(f)).sort())await db.exec(await readFile('scripts/migrations/'+f,'utf8'));
 const store=new IdentityStore(async(q,p)=>(await db.query(q,p)).rows);
 const id='00000000-0000-4000-8000-000000000101', month='2026-12';
 await db.exec(`
 INSERT INTO platform_users(id,email,password_hash) VALUES('${id}','example@test.invalid','test');
 INSERT INTO platform_user_roles VALUES('${id}','branch_manager');
 INSERT INTO platform_branches(code,name,regency_code,regency_name,manager_code) VALUES ('A','A','91.98','A','M1'),('B','B','91.99','B','M2');
 INSERT INTO platform_branch_manager_assignments VALUES ('${id}','A',true);
 INSERT INTO platform_stifin_monthly_counts(branch,month,total) VALUES ('A','2026-12',20),('B','2026-12',900);
 INSERT INTO platform_promoter_accounts VALUES ('${id}','M1');
 INSERT INTO platform_promoter_profiles(user_id,branch_code,name,created_at) VALUES ('${id}','A','Tester','2026-11-30T17:00:00Z');
 INSERT INTO public_interest_leads(name,phone,service,source_partner_user_id,lead_type,created_at) VALUES ('Test','0','service','${id}','promoter_candidate','2026-12-31T16:59:59Z'),('Test','0','service','${id}','test_service','2026-12-31T17:00:00Z');
 `);
 const t={code:'A',tests:40,promoters:2,learners:12};
 assert.equal((await store.branchGoals(id,month,{...t,code:'B'})).length,0);
 await store.branchGoals(id,month,t);await store.branchGoals(id,month,{...t,tests:50});
 assert.equal((await store.branchGoals(id,month))[0].tests,50);
 assert.equal((await store.branchGoals(id,'2026-11')).length,0);
 assert.equal((await db.query('select * from platform_branch_goals')).rows.length,2);
 const g=await store.branchGrowth(id,month);assert.equal(g.length,1);assert.equal(g[0].total,20);assert.equal(g[0].promoters,1);
 assert.deepEqual(await store.branchInterests(id,'2026-12-01','2026-12-31'),[{branch_code:'A',requests:0,candidates:1,profiles:1,productive:1,fresh:1,contacted:0,scheduled:0,closed_sales:0,overdue:0}]);
 await db.exec(`INSERT INTO public_interest_leads(name,phone,service,source_partner_user_id,lead_type,created_at,status,sales_result,first_contact_at,follow_up_at)
 SELECT 'Simulasi','0','Tes','${id}','test_service','2026-12-04','dijadwalkan',result,now(),now()-interval '1 day'
 FROM (VALUES ('Closing'),(''),('Tidak berminat')) AS sales(result)`);
 const [report]=await store.branchInterests(id,'2026-12-01','2026-12-31');
 assert.deepEqual([report.contacted,report.scheduled,report.closed_sales,report.overdue],[3,3,1,1]);
 await db.exec("INSERT INTO platform_stifin_monthly_counts(branch,month,total) VALUES ('A','2026-11',0),('B','2026-11',321)");
 const history=await store.branchHistory(id,'2027-01');
 assert.deepEqual(history.map(r=>r.period),['2026-08','2026-09','2026-10','2026-11','2026-12']);
 assert.ok(history.every(r=>r.branch_code==='A'));
 assert.deepEqual(history.map(r=>r.total),[null,null,null,0,20]);
 assert.deepEqual(history.map(r=>r.tests),[null,null,null,null,50]);
 const edit={code:'A',manager:'M1',enable:false};
 assert.deepEqual(await store.officialManagers(id,edit),[]);
 await db.exec(`INSERT INTO platform_user_roles VALUES ('${id}','super_admin')`);
 assert.equal((await store.officialManagers(id)).length,1);
 assert.deepEqual(await store.officialManagers(id,{...edit,manager:'M2'}),[]);
 assert.equal((await store.officialManagers(id,edit)).length,1);
 assert.deepEqual(await store.branchHistory(id,month),[]);
 assert.deepEqual(await store.branchGoals(id,month,t),[]);
 assert.deepEqual(await store.branchGoals(id,month),[]);
 assert.deepEqual(await store.branchGrowth(id,month),[]);
 await db.exec("DELETE FROM platform_user_roles WHERE role='branch_manager'");
 assert.equal((await store.officialManagers(id,{...edit,enable:true})).length,1);
 assert.equal((await store.branchGrowth(id,month)).length,1);
 assert.equal((await db.query("select * from platform_admin_audit where action like 'branch.%'")).rows.length,2);
 } finally{await db.close()}
});
