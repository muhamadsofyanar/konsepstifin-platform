import test from 'node:test';import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {educationSeries,seriesListIds,seriesHtml} from '../src/lib/education-series.ts';
import {keys,delays,education,service,validLetter} from '../src/lib/email-studio.ts';
import {ownFortnightQuery,ownWeekQuery,branchWeekQuery,weekDates} from '../src/lib/growth-operations.ts';
test('20 valid unique education drafts use approved list IDs and start after V32',()=>{
 assert.deepEqual(Object.values(seriesListIds),[96087,96088,95072,95073]);
 const subjects=new Set([...keys.map(k=>service[k].subject),...keys.map(k=>education[k].subject)]);
 for(const key of keys){const steps=educationSeries[key];assert.equal(steps.length,5);assert.ok(steps[0].day*24>delays[key]);assert.equal(steps.at(-1).day,30);
 for(const [i,step] of steps.entries()){assert.ok(validLetter(step));assert.ok(!subjects.has(step.subject));subjects.add(step.subject);if(i)assert.ok(step.day>steps[i-1].day);const html=seriesHtml(key,step);assert.match(html,/STIFIn Mulia/);assert.match(html,/Berhenti%20berlangganan/);assert.match(html,/https:\/\/konsepstifin.com/);}
 }
 assert.equal(subjects.size,28);
 assert.ok(!seriesHtml('member',{...educationSeries.member[0],title:'<script>x</script>'}).includes('<script>'));
 assert.deepEqual(weekDates('2026-01-03'),['2025-12-28','2025-12-29','2025-12-30','2025-12-31','2026-01-01','2026-01-02','2026-01-03']);
 assert.throws(()=>weekDates('2026-02-31'));
});
test('promoter own week and branch scope exclude inactive, out of window and other branch',async t=>{
 const db=await PGlite.create();t.after(()=>db.close());
 for(const m of ['001-identity','004-promoter-network','032-branch-identity-foundation','056-partner-work'])await db.exec(readFileSync('scripts/migrations/'+m+'.sql','utf8'));
 const [a,b,c,manager,otherManager]=[1,2,3,4,5].map(i=>'aaaaaaa0-aaaa-aaaa-aaaa-aaaaaaaaaaa'+i);
 for(const [i,id] of [a,b,c,manager,otherManager].entries())await db.query("INSERT INTO platform_users(id,email,password_hash,active) VALUES($1,$2,'x',$3)",[id,'test'+i+'@example.test',id!==c]);
 await db.query("INSERT INTO platform_user_roles VALUES($1,'promoter'),($2,'promoter'),($3,'promoter'),($4,'branch_manager'),($5,'branch_manager')",[a,b,c,manager,otherManager]);
 await db.exec("INSERT INTO platform_branches(code,name,regency_code,regency_name,manager_code) VALUES('A','Cab A','32.01','A','MA'),('B','Cab B','32.02','B','MB')");
 await db.query("INSERT INTO platform_promoter_accounts VALUES($1,'A-1'),($2,'B-1'),($3,'A-2')",[a,b,c]);
 await db.query("INSERT INTO platform_promoter_profiles(user_id,branch_code,name) VALUES($1,'A','One'),($2,'B','Two'),($3,'A','Three')",[a,b,c]);
 await db.query("INSERT INTO platform_branch_manager_assignments VALUES($1,'A',true),($1,'B',false),($2,'B',true)",[manager,otherManager]);
 await db.query("INSERT INTO ks_partner_work VALUES($1,(now() AT TIME ZONE 'Asia/Jakarta')::date,'tes-personal'),($1,(now() AT TIME ZONE 'Asia/Jakarta')::date-6,'customer'),($1,(now() AT TIME ZONE 'Asia/Jakarta')::date-7,'customer'),($2,(now() AT TIME ZONE 'Asia/Jakarta')::date,'calon-promotor'),($3,(now() AT TIME ZONE 'Asia/Jakarta')::date,'ebook-pg')",[a,b,c]);
 assert.equal((await db.query(ownFortnightQuery,[a])).rows.length,3);
 const own=(await db.query(ownWeekQuery,[a])).rows;assert.equal(own.length,2);assert.ok(own.every(r=>['tes-personal','customer'].includes(r.task)));
 const branch=(await db.query(branchWeekQuery,[manager])).rows;assert.equal(branch.length,1);assert.equal(branch[0].promoter_code,'A-1');assert.equal(branch[0].tasks,2);assert.equal(branch[0].days,2);assert.equal(branch[0].days30,3);assert.equal(branch[0].previous,1);assert.ok(branch[0].latest);
 assert.deepEqual((await db.query(branchWeekQuery,[otherManager])).rows.map(r=>r.promoter_code),['B-1']);
 assert.equal((await db.query(branchWeekQuery,[a])).rows.length,0);
});

import {journeySteps,journeyHtml} from '../src/lib/education-series.ts';
test('90 day plan keeps V32 separate and renders one safe action for each lesson',()=>{
 for(const key of keys){
  const steps=journeySteps(key);
  assert.equal(steps.length,20);
  assert.equal(steps.at(-1).day,90);
  assert.equal(new Set(steps.map(s=>s.subject)).size,20);
  for(const [index,s] of steps.entries()){
    assert.ok(validLetter(s));
    if(index)assert.ok(s.day-steps[index-1].day>=3);
    const html=journeyHtml(key,s.day,s,"<script> Test");
    assert.ok(!html.includes("<script>"));
    assert.equal(html.match(/href="https:\/\/konsepstifin.com/g).length,1);
    if(s.day===82)assert.ok(html.includes('/akun/jalur-promotor'));
  }
 }
});
