/** Optional, additive profile upgrade for an existing V19 database. */
import {readFile} from 'node:fs/promises';
import postgres from 'postgres';
if(!process.env.DATABASE_URL)throw Error('DATABASE_URL belum tersedia.');
const sql=postgres(process.env.DATABASE_URL,{max:1,prepare:false,connect_timeout:10});
try{
 await sql.unsafe(await readFile(new URL('./migrations/055-member-preferences.sql',import.meta.url),'utf8'));
 const [row]=await sql`SELECT count(*) AS n FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='platform_contact_profiles' AND column_name IN ('district','reading_type')`;
 if(Number(row.n)!==2)throw Error('Skema belum lengkap.');
 console.log('055 OK · Kecamatan dan pilihan bacaan siap.');
}catch(e){console.error('Migrasi 055 gagal. Periksa hak ALTER dan tabel profil.',e.code??'');process.exitCode=1}
finally{await sql.end({timeout:5})}
