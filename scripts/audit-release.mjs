import postgres from 'postgres';
import {readFileSync} from 'node:fs';
import {editorialMarker} from '../src/lib/product-readiness.ts';
const proposals=JSON.parse(readFileSync(new URL('./editorial/usulan.json',import.meta.url),'utf8'));
export function review(rows){
 const results=[],seen=new Set();
 for(const row of rows){
  const {id,kelas,judul,jenis,status,produk}=row;
  const flags=[];
  const url=String(row.url??'').trim();
  const body=String(row.body??'').trim();
  if(editorialMarker(body)||/pilih satu situasi nyata|placeholder|sebelum publikasi|rancangan materi|draf editorial|outline sesi|dokumentasikan hasil latihan/i.test(body)) flags.push('tinjau isi');
  if(jenis==='text'&&!body)flags.push('teks kosong');
  if(status==='published'&&['link','video'].includes(jenis)){
   if(!/^https:\/\/\S+$/i.test(url)||!URL.canParse(url))flags.push('format URL');
   if(jenis==='video'&&url){
    const key=JSON.stringify([produk,url]);
    if(seen.has(key))flags.push('video berulang');
    seen.add(key);
   }
  }
  if(jenis==='video'&&url.includes('wp97rjNjuNg'))flags.push('cek video migrasi 040');
  if(status==='draft'&&row.status_kelas==='published')flags.push('draf di kelas terbit');
  if(flags.length) results.push({id,kelas,judul,status,catatan:flags.join(', '),usulan:status==='draft'&&jenis==='text'&&editorialMarker(body)&&proposals.some(l=>l.course===kelas&&l.title===judul)});
 }
 return results;
}
async function audit(){
 if(!process.env.DATABASE_URL)throw Error('DATABASE_URL belum tersedia');
 const db=postgres(process.env.DATABASE_URL,{max:1,prepare:false,connect_timeout:8});
 try{
 await db.begin('read only',async sql=>{
 await sql`SET LOCAL statement_timeout='30s'`;
 const orders=await sql`SELECT o.id AS pesanan,p.product_id AS produk FROM learning_purchases p
 JOIN commerce_orders o ON o.id=p.order_id WHERE NOT o.is_simulation AND o.state='issued' AND o.total>0
 AND (SELECT sum(amount) FROM commerce_ledger WHERE order_id=o.id)>=o.total
 AND NOT EXISTS(SELECT 1 FROM learning_grants g WHERE g.user_id=p.user_id AND g.product_id=p.product_id
 AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now())) ORDER BY o.id DESC LIMIT 101`;
 console.log('Lunas tanpa akses langsung aktif. Periksa bundel, masa berlaku dan antrean.',orders.length>100?'Lebih dari 100':orders.length);
 console.table(orders.slice(0,100));
 const rows=await sql`SELECT l.id,p.id produk,p.title kelas,p.state status_kelas,l.title judul,l.kind jenis,l.state status,l.body,l.url
 FROM learning_products p JOIN learning_lessons l ON p.id=l.product_id
 WHERE p.kind='course' ORDER BY p.id,l.position,l.id`;
 const issues=review(rows);
 console.table(issues);
 console.log({materi:rows.length,periksa:issues.length,terbit_perlu_ditinjau:issues.filter(r=>r.status==='published').length,usulan_cocok:issues.filter(r=>r.usulan).length});
 console.log('Hanya format tautan diperiksa. Penanda adalah indikasi, bukan penilaian isi.');
 });
 }finally{await db.end()}
}
if(import.meta.main)await audit();
