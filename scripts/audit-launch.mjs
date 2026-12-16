import postgres from 'postgres';
if (!process.env.DATABASE_URL) throw Error('DATABASE_URL belum tersedia.');
const db=postgres(process.env.DATABASE_URL,{max:1,prepare:false,connect_timeout:8});
try {
 await db.begin('read only',async sql=>{
  await sql`SET LOCAL statement_timeout='15s'`;
  const orders=await sql`
   SELECT o.id AS pesanan, p.product_id AS produk
   FROM learning_purchases p JOIN commerce_orders o ON o.id=p.order_id
   WHERE NOT o.is_simulation AND o.state='issued' AND o.total>0
     AND (SELECT sum(amount) FROM commerce_ledger WHERE order_id=o.id)>=o.total
     AND NOT EXISTS(SELECT 1 FROM learning_grants g WHERE g.user_id=p.user_id AND g.product_id=p.product_id
       AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now()))
   ORDER BY o.id DESC LIMIT 101`;
  const lessons=await sql`
   SELECT p.id,p.title AS kelas,
   count(*) FILTER(WHERE l.state='draft') AS draf,
   count(*) FILTER(WHERE l.state='published' AND l.kind IN ('video','link') AND trim(l.url) !~* '^https://[^[:space:]]+$') AS cek_url,
   count(*) FILTER(WHERE l.state='published' AND l.kind='video') -
   count(DISTINCT trim(l.url)) FILTER(WHERE l.state='published' AND l.kind='video') AS video_berulang
   FROM learning_products p JOIN learning_lessons l ON l.product_id=p.id
   WHERE p.kind='course' AND p.state='published' GROUP BY p.id ORDER BY p.id`;
  console.log('Pesanan lunas tanpa akses langsung aktif (maksimal 100). Periksa masa berlaku, pencabutan, bundel dan antrean sebelum bertindak.');
  console.table(orders.slice(0,100));
  if(orders.length>100)console.log('Masih ada hasil lainnya.');
  console.log('Kelas yang perlu ditinjau. Pemeriksaan tautan hanya memeriksa format.');
  console.table(lessons.filter(r=>+r.draf||+r.cek_url||+r.video_berulang));
 });
} catch(e){console.error('Audit gagal',e.code||'periksa koneksi dan struktur database');process.exitCode=1}
finally{await db.end()}
