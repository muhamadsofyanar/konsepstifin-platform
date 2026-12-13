import {getLearningService} from '@/lib/learning-store'
import {learningAccess} from '@/lib/portal-ui'
import {redirect,notFound} from 'next/navigation'
import {getAccountPrincipal,getIdentityStore} from '@/lib/identity/server'
import {getDatabaseClient} from '@/lib/article-store'
import courses from './courses.json'
import Studio from './studio'
export const dynamic='force-dynamic'
export const metadata={title:'Akademi | KonsepSTIFIn',robots:{index:false,follow:false}}
async function account(next=''){
 if(process.env.AKADEMI_PREVIEW!=='1')notFound()
 const p=await getAccountPrincipal()
 if(!p?.active||!p.sessionValid)redirect('/akun/login?next='+encodeURIComponent('/belajar/akademi'+next))
 return p
}
async function manager(){
 const p=await account()
 if(!p.roles.includes('branch_manager'))notFound()
 const branches=(await getIdentityStore().branchDashboard(p.userId)).map(b=>String(b.code))
 if(!branches.length)notFound()
 return {branches,owner:String(p.userId)}
}
async function openRoom(data:FormData){
 'use server'
 const {branches,owner}=await manager()
 const branch=String(data.get('branch')),label=String(data.get('label')||'').trim(),course=courses.find(c=>c.id===data.get('course'))
 if(!branches.includes(branch)||!label||label.length>80||!course)notFound()
 const videos=JSON.parse(String(data.get('videos')))
 if(!videos||typeof videos!=='object'||Array.isArray(videos)||Object.entries(videos).some(([i,id])=>!/^\d+$/.test(i)||!course.lessons[Number(i)]||typeof id!=='string'||!/^[\w-]{11}$/.test(id)))notFound()
 const sql=getDatabaseClient()
 await sql`INSERT INTO practice_rooms(token,owner_id,branch,course,label,videos) VALUES (${crypto.randomUUID()},${owner},${branch},${course.id},${label},${sql.json(videos)})`
 redirect('/belajar/akademi?kelas='+course.id)
}
async function closeRoom(data:FormData){
 'use server'
 const {branches,owner}=await manager()
 const sql=getDatabaseClient()
 await sql`UPDATE practice_rooms SET closed=true WHERE token::text=${String(data.get('token'))} AND owner_id=${owner} AND branch IN ${sql(branches)}`
 redirect('/belajar/akademi')
}
export default async function Page({searchParams}:{searchParams:Promise<{undangan?:string;kelas?:string;produk?:string}>}){
 const {undangan,kelas,produk}=await searchParams
 if(produk){
 if(typeof produk!=='string'||!/^\d+$/.test(produk)||!Number.isSafeInteger(+produk)||+produk<1)notFound()
 const p=await account('?produk='+produk)
 const {grant}=await getLearningService().classroom(p.userId,+produk)
 if(!grant||!learningAccess(grant).active)notFound()
 const sql=getDatabaseClient()
 const [row]=await sql`SELECT slug FROM learning_products WHERE id=${+produk}`
 const source=grant.source_product_key
 const matches=courses.filter(c=>source==='wst'?['health','learning','tahfizh'].includes(c.id):c.id===(source||row?.slug))
 if(!matches.length){
 if(!['course','bundle'].includes(String(grant.kind)))notFound()
 matches.push({...courses[5],id:'produk-'+produk,title:String(grant.title),group:'Latihan umum',lessons:courses[5].lessons.map(([t],i)=>[t,['Tulis satu tujuan belajar yang terukur.','Rangkum tiga konsep dari kelas Anda.','Buat satu contoh kasus.','Coba satu langkah dan catat hasilnya.','Diskusikan pertanyaan dengan pendamping.','Susun jadwal praktik.','Bandingkan hasil dengan tujuan awal.'][i]])})
 }
 return <Studio courses={matches} scope={p.userId+':produk:'+produk} fixed={{}}/>
 }
 if(undangan){
 if(typeof undangan!=='string'||!/^[\da-f-]{36}$/.test(undangan))notFound()
 const p=await account('?undangan='+undangan)
 const sql=getDatabaseClient()
 const [room]=await sql`SELECT * FROM practice_rooms WHERE token::text=${undangan} AND NOT closed AND expires>now()`
 const course=courses.find(c=>c.id===room?.course)
 if(!course)notFound()
 return <Studio scope={p.userId+':'+undangan} courses={[course]} fixed={room.videos} label={room.label}/>
 }
 const {branches,owner}=await manager()
 const sql=getDatabaseClient()
 const rooms=await sql`SELECT * FROM practice_rooms WHERE owner_id=${owner} AND branch IN ${sql(branches)} AND NOT closed AND expires>now() ORDER BY expires DESC`
 return <>{rooms.length>0&&<section className="ks12"><h2>Undangan aktif</h2>{rooms.map(r=><form key={r.token} action={closeRoom}><input type="hidden" name="token" value={r.token}/><a href={'/belajar/akademi?undangan='+r.token}>Salin tautan kelas · {r.branch} · {r.label} · {courses.find(c=>c.id===r.course)?.title}</a><button>Tutup kelas</button></form>)}<p>Gunakan menu salin alamat tautan. Siapa pun dengan akun aktif dan tautan dapat berlatih sampai kelas ditutup atau kedaluwarsa.</p></section>}
 <Studio courses={courses} initial={kelas} branches={branches} scope={owner} create={openRoom}/></>
}
