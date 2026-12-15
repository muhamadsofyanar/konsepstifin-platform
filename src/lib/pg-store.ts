import 'server-only';
import {createHash} from 'node:crypto';
import {inflateRaw} from 'node:zlib';
import {promisify} from 'node:util';
import {getDatabaseClient} from './article-store';
import {LearningError} from './learning-service';
import manifest from './pg19.json';
const inflate=promisify(inflateRaw);
const digest=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
type Book=typeof manifest.books[number];
const pathFor=(b:Book)=>'pg19/'+b.digest+'.pdf';
export async function prepareStorage(){
 const sql=getDatabaseClient();
 await sql`CREATE TABLE IF NOT EXISTS learning_private_blobs (
 key text PRIMARY KEY, content bytea NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
 )`;
}
export async function storePart(key:string,data:Buffer){
 if(digest(data)!==key)throw new LearningError('Isi tidak sesuai dengan ZIP STIFIn Pusat edisi 2026. Gunakan arsip asli.');
 await getDatabaseClient()`INSERT INTO learning_private_blobs(key,content) VALUES(${key},${data}) ON CONFLICT(key) DO NOTHING`;
}
export async function readPrivate(relative:string){
 const sql=getDatabaseClient();
 if(relative.startsWith('db19/')){
  const key=relative.slice(5).split('.')[0];
  const [row]=await sql`SELECT content FROM learning_private_blobs WHERE key=${key}`;
  if(!row||digest(row.content)!==key)throw new LearningError('Berkas tidak ditemukan.');
  return Buffer.from(row.content);
 }
 const book=manifest.books.find(b=>pathFor(b)===relative);
 if(!book)throw new LearningError('Ebook tidak ditemukan.');
 const rows=await sql`SELECT key,content FROM learning_private_blobs WHERE key IN ${sql(book.chunks)}`;
 const parts=new Map(rows.map(r=>[String(r.key),r.content as Buffer]));
 if(!book.chunks.every(k=>parts.has(k)))throw new LearningError('PDF belum lengkap. Ulangi impor.');
 const bytes=await inflate(Buffer.concat(book.chunks.map(k=>parts.get(k)!)),{maxOutputLength:book.size});
 if(digest(bytes)!==book.digest)throw new LearningError('PDF tidak cocok. Hubungi admin.');
 return bytes;
}
export async function publishCollection(actor:string){
 // Verify every private PDF before changing the catalog.
 for(const book of manifest.books)await readPrivate(pathFor(book));
 return getDatabaseClient().begin(async sql=>{
  await sql`LOCK TABLE learning_products IN SHARE ROW EXCLUSIVE MODE`;
  const report=[];
  for(const b of manifest.books){
   const filename=pathFor(b),legacy=b.code==='9PG'?'penjelasan hasil tes':'hasil penjelasan tes '+b.code.toLowerCase();
   const rows=await sql`SELECT * FROM learning_products WHERE slug=${b.slug} OR (kind='ebook' AND lower(trim(title)) IN (${legacy},${b.title.toLowerCase()})) FOR UPDATE`;
   const existing=rows[0];
   if(rows.length>1||existing&&(existing.kind!=='ebook'||existing.source_product_key||existing.state==='archived'||Number(existing.price)!==0))throw new LearningError('Periksa konflik produk '+b.code+'. Katalog tidak diubah.');
   const lessons=existing?await sql`SELECT * FROM learning_lessons WHERE product_id=${existing.id} AND state<>'archived' FOR UPDATE`:[];
   if(lessons.length>1||lessons.some(l=>l.kind!=='file'||l.file_path&&l.file_path!==filename))throw new LearningError('Produk '+b.code+' sudah mempunyai materi berbeda. Katalog tidak diubah.');
   if(lessons[0]?.file_path===filename){report.push({code:b.code,slug:existing.slug,status:'Sudah ada'});continue}
   const cover='/pg19/'+b.code+'.webp';
   const instructions='Buka PDF '+b.name+' ('+b.pages+' halaman). Simpan untuk penggunaan pribadi. Diskusikan pertanyaan tentang hasil Anda dengan promotor.';
   const [product]=existing?await sql`UPDATE learning_products SET title=${b.title},description=${b.description},state='published',cover_url=${cover},access_days=NULL,access_heading='Baca ebook Anda',access_instructions=${instructions},updated_at=now() WHERE id=${existing.id} RETURNING id,slug`:
    await sql`INSERT INTO learning_products(slug,title,description,kind,price,state,cover_url,access_heading,access_instructions) VALUES(${b.slug},${b.title},${b.description},'ebook',0,'published',${cover},'Baca ebook Anda',${instructions}) RETURNING id,slug`;
   if(lessons.length)await sql`UPDATE learning_lessons SET title=${b.title},file_path=${filename},state='published',preview=false,required=false,unlock_days=0 WHERE id=${lessons[0].id}`;
   else await sql`INSERT INTO learning_lessons(product_id,module,title,kind,file_path,state,preview,required) VALUES(${product.id},'Ebook',${b.title},'file',${filename},'published',false,false)`;
   await sql`INSERT INTO learning_audit(actor,action,entity,payload) VALUES(${actor},'ebook.pg19',${String(product.id)},${sql.json({code:b.code,previousTitle:existing?.title??null})})`;
   report.push({code:b.code,slug:product.slug,status:existing?'Dilengkapi':'Dibuat'});
  }
  return report;
 });
}
