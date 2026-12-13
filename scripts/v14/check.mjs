import assert from 'node:assert/strict'
import {PGlite} from '@electric-sql/pglite'
import fs from 'node:fs'
let db=new PGlite(),dir='scripts/migrations/'
async function run(file){let sql=fs.readFileSync(file,'utf8');try{await db.exec(sql)}catch(e){console.log(file,e.message,e.where,sql.slice(+e.position-60,+e.position+80));process.exit(1)}}
for(let f of fs.readdirSync(dir).sort())if(f.endsWith('.sql')&&+f.slice(0,3)<=50)await run(dir+f)
let q=async s=>(await db.query(s)).rows
let {plan}=await import(process.cwd()+'/scripts/academy/plan.mjs')
// Recreate the 12-recipient deployment in memory only.
let sql=plan().replace('u.id=a.user_id AND u.active','u.id=a.user_id').replace('<>11 THEN','<>12 THEN').replace("('KHU-ABU-10',","('KHU-ABU-11','Demo Eleven'),('KHU-ABU-10',")
await db.exec("insert into platform_users(id,email,password_hash) select gen_random_uuid(), i||'@example.test','invalid' from generate_series(0,11) i;insert into platform_user_roles select id,'promoter' from platform_users; insert into platform_promoter_accounts select id,case when email like '0@%' then 'BKS-HRA-40' else 'KHU-ABU-'||lpad(split_part(email,'@',1),2,'0') end from platform_users")
await db.exec(`update platform_users set active=false where email not in ('0@example.test','1@example.test','5@example.test','10@example.test');
 insert into learning_products(slug,title,kind,state,price) values('contoh-persiapan','persiapan wsl 1','course','published',0),('contoh-ti','Hasil Penjelasan Tes Ti','ebook','draft',0);
 insert into learning_lessons(product_id,module,title,kind,url,state,position) select id,'Modul 1','pendahuluan','video','https://youtu.be/wp97rjNjuNg','published',1 from learning_products where slug='contoh-persiapan';`)
await db.exec('BEGIN;'+sql+'COMMIT;')
const {plan:upgrade}=await import('./plan.mjs')
const snapshot=()=>q("select (select count(*) from learning_products) as products,(select count(*) from learning_lessons) as lessons,(select count(*) from learning_certificates) certs,(select count(*) from learning_grants) grants,(select count(*) from learning_progress) progress")
await db.exec("insert into learning_progress(user_id,lesson_id) select g.user_id,l.id from learning_grants g join learning_lessons l using(product_id) where l.state='published' limit 1")
const before=await snapshot()
assert.equal(before[0].certs,48)
assert.equal(before[0].grants,240)
let pass=0
for(const cmd of ['rollback','commit','commit']){
 try{
 await db.exec('begin;'+upgrade())
 const [r]=await q('select * from report14')
 console.log(cmd,r,await q('select * from review14 limit 3'))
 assert.equal(r.ujian,52)
 assert.equal(r.materi_termasuk_ujian,631)
 assert.deepEqual(await snapshot(),before)
 assert.equal(r.sesi_diperbarui,pass++===2?0:627)
 assert.equal((await q("select count(*) n from platform_users where active"))[0].n,4)
 assert.equal((await q("select state from learning_products where slug='contoh-ti'"))[0].state,'draft')
 assert.equal((await q("select count(*) n from learning_lessons where url='https://youtu.be/wp97rjNjuNg'"))[0].n,1)
 assert.equal((await q("select product_id,title from learning_lessons where state='published' group by product_id,title having count(*)>1")).length,0)
 await db.exec(cmd)
 }catch(e){console.log(e.message,e.where,e.position);process.exit(1)}
}
await db.close()
