import {JSDOM} from 'jsdom'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {PGlite} from '@electric-sql/pglite'
const db=new PGlite()
await db.exec("CREATE TABLE learning_products(id int,title text,kind text,state text,source_product_key text); CREATE TABLE learning_lessons(product_id int,module text,title text,kind text,body text,url text,position int,state text,required boolean); INSERT INTO learning_products VALUES(1,'A','course','published',null),(2,'B','bundle','draft',null);INSERT INTO learning_lessons VALUES(1,'A','lama','video','asli','asli',1,'published',true),(2,'B','lama','text','asli',null,1,'draft',true),(2,'B','lama2','text','asli',null,2,'draft',true);")
for(let i=0;i<2;i++)for(const f of ['scripts/migrations/048-practice.sql','docs/dashboard-12/preview-only.sql'])await db.exec(readFileSync(f,'utf8'))
assert.deepEqual((await db.query('select count(*) as n from learning_lessons group by product_id')).rows,[{n:7},{n:7}])
assert.equal((await db.query("select count(*) as n from learning_lessons where body='asli'")).rows[0].n,3)
await db.close()
console.log('SQL OK')
const cs=JSON.parse(readFileSync('src/app/belajar/akademi/courses.json'))
const dom=new JSDOM(readFileSync('Akademi-STIFIn.html','utf8'),{url:'https://example.org',runScripts:'dangerously',pretendToBeVisual:true})
const w=dom.window,d=w.document
w.scrollTo=()=>{};w.alert=()=>{}
const tick=()=>new Promise(r=>setTimeout(r,8))
await tick();await tick()
const find=s=>d.querySelector(s)
const click=async s=>{const el=[...d.querySelectorAll('button')].find(b=>b.textContent.includes(s));assert(el,s);el.click();await tick()}
async function exam(c){
 for(let i=0;i<50;i++){
 const q=c.bank.find(q=>q[0].replace(/^\s*\d+[.)]\s+/,'')===find('article h3').textContent)
 assert(q);d.querySelectorAll('.option12')[q[5]-1].click();await tick()
 await click(i===49?'Lihat hasil':'Berikutnya')
 }
 assert(find('article').textContent.includes('100%'))
}
for(const c of cs.slice(0,2)){
 await click(c.title);await click('Ujian akhir');assert(find('article button').disabled)
 await click('Kelas pra');await click('Mulai simulasi')
 const first=find('article h3').textContent
 await exam(c);await click('Ulangi dengan');assert.notEqual(first,find('article h3').textContent)
 await click('1. '+c.lessons[0][0])
 for(const l of c.lessons)await click('Tandai selesai')
 await click('Mulai ujian akhir');await exam(c);console.log(c.title,'OK')
}
find('input[name=label]').value='Batch 01';await click('Buka simulasi');assert(find('.hero12').textContent.includes('Batch 01'))
find('input[name=url]').value='https://youtu.be/abcdefghijk';await click('Simpan video');await click('1. Review');assert(find('iframe').src.includes('abcdefghijk'))
for(const c of cs){
 const s=find('select');s.value=c.group;s.dispatchEvent(new w.Event('change',{bubbles:true}));await tick()
 ;[...d.querySelectorAll('.bar12 button')].find(b=>b.textContent===c.title).click();await tick();assert.equal(find('h1').textContent,c.title)
}
console.log('50 previews, video, batch OK')
w.close()
