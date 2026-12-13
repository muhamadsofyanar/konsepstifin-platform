import postgres from 'postgres'
import {plan} from './plan.mjs'
const apply=process.argv[2]==='--apply'
if(!process.env.DATABASE_URL||!['--apply','--preview'].includes(process.argv[2]))throw Error('DATABASE_URL dan --preview atau --apply diperlukan')
const sql=postgres(process.env.DATABASE_URL,{max:1,connect_timeout:10})
const preview=Error('preview')
try{
 await sql.begin(async tx=>{
  if((await tx.unsafe("select 1 from learning_lessons where module='Bab 1 · Memulai' and title='Tujuan kelas dan hasil akhir' limit 1")).length)throw Error('V14 telah terpasang. Aktivasi V13 dihentikan agar materi lama tidak masuk kembali.')
  await tx.unsafe(plan())
  console.table(await tx.unsafe('select * from academy_report'))
  console.table(await tx.unsafe('select promoter_code, count(distinct g.product_id) as akses, count(distinct c.code) as sertifikat from cohort a left join learning_grants g on a.user_id=g.user_id and g.status=\'active\' and g.product_id in(select id from targets) and (g.expires_at is null or g.expires_at>now()) left join learning_certificates c on c.user_id=a.user_id and c.code like \'KS-RPL-%\' and c.revoked_at is null group by 1 order by 1'))
  console.table(await tx.unsafe("select id,title,kind from learning_products where state='draft' order by id limit 100"))
  if(!apply)throw preview
 })
 console.log('P05 diterapkan')
}catch(e){if(e===preview)console.log('Simulasi selesai. Perubahan dibatalkan. Nomor urut dapat melompat.');else {console.error(e.message);process.exitCode=1}}
finally{await sql.end()}
