import postgres from 'postgres'
import {plan} from './plan.mjs'
const cmd=process.argv[2]
if(!process.env.DATABASE_URL||!['--preview','--apply'].includes(cmd))throw Error('Gunakan DATABASE_URL dan --preview atau --apply')
const sql=postgres(process.env.DATABASE_URL,{max:1,connect_timeout:10})
const cancel=Error('preview')
try {
 await sql.begin(async tx=>{
   await tx.unsafe(plan(),[],{simple:true})
   console.table(await tx.unsafe('select * from report14'))
   console.table(await tx.unsafe('select * from review14 order by title'))
   if(cmd==='--preview')throw cancel
 })
 console.log('V14 diterapkan')
} catch(e){
 if(e===cancel)console.log('Simulasi selesai. Perubahan dibatalkan.')
 else {console.error(e.message);process.exitCode=1}
} finally {await sql.end()}
