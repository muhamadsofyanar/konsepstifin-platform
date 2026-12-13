import assert from 'node:assert/strict'
import {PGlite} from '@electric-sql/pglite'
import fs from 'node:fs'
let db=new PGlite(),dir='scripts/migrations/'
async function run(file){let sql=fs.readFileSync(file,'utf8');try{await db.exec(sql)}catch(e){console.log(file,e.message,e.where,sql.slice(+e.position-60,+e.position+80));process.exit(1)}}
for(let f of fs.readdirSync(dir).sort())if(f.endsWith('.sql')&&+f.slice(0,3)<=50)await run(dir+f)
let q=async s=>(await db.query(s)).rows
let {plan}=await import(process.cwd()+'/scripts/academy/plan.mjs')
let sql=plan()
await db.exec("insert into platform_users(id,email,password_hash) select gen_random_uuid(), i||'@example.test','invalid' from generate_series(0,10) i;insert into platform_user_roles select id,'promoter' from platform_users; insert into platform_promoter_accounts select id,case when email like '0@%' then 'BKS-HRA-40' else 'KHU-ABU-'||lpad(split_part(email,'@',1),2,'0') end from platform_users")
await db.exec("insert into learning_products(slug,title,kind,price,access_days) select 'duplicate-example',title,kind,price,access_days from learning_products where slug='edukasi-v012-promotor-36';insert into learning_lessons(product_id,module,title,body,kind,state) select product_id,module,title,body,kind,'draft' from learning_lessons where kind='text' and state='published' and required limit 1")
let counts
for(let i=0;i<2;i++){
try{await db.exec('begin;'+sql);const [report]=await q('select * from academy_report')
console.log(report)
const [totals]=await q('select (select count(*) from learning_grants) grants,(select count(*) from learning_certificates) certs')
assert.deepEqual(totals,{grants:220,certs:44})
assert.equal(report.exams,51)
if(i)assert.equal(report.lessons,counts)
counts=report.lessons
assert.equal((await q("select count(*) n from learning_lessons where state='published' and title like 'Kasus · %'"))[0].n,35)
assert.equal((await q("select count(*) n from learning_products where slug='duplicate-example' and state='archived'"))[0].n,1)
await db.exec('commit')}catch(e){console.log(e.message,e.where,e.position);process.exit(1)}
}

const {LearningService}=await import(process.cwd()+'/src/lib/learning-service.ts')
const adapter={query:async(sql,args)=>(await db.query(sql,args)).rows,transaction:f=>f(adapter)}
const service=new LearningService(adapter)
const [{user_id,id}]=await q("select g.user_id,l.id from learning_grants g join learning_lessons l using(product_id) where l.academy_exam is not null limit 1")
const exam=await service.material(user_id,id)
assert.equal(exam.questions.length,3)
assert(!JSON.stringify(exam).includes('"answer"'))
await assert.rejects(service.complete(user_id,id))
const [{academy_exam}]=await q('select academy_exam from learning_lessons where id='+id)
await assert.rejects(service.complete(user_id,id,academy_exam.map(x=>(x.answer+1)%3)))
assert.equal((await service.complete(user_id,id,academy_exam.map(x=>x.answer))).score,3)
await assert.rejects(service.material('00000000-0000-0000-0000-000000000000',id))
console.log('exam and unauthorized access OK')
await db.exec("update platform_users set active=false where email='0@example.test'")
await assert.rejects(db.exec('begin;'+sql),/11 akun/)
await db.exec('rollback')
console.log('Missing promoter rejected')
await db.close()
