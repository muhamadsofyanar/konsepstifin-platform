import {learningFailure,learningGuard,learningJson} from '@/lib/learning-http';
import {prepareStorage,publishCollection,storePart} from '@/lib/pg-store';
import {getDatabaseClient} from '@/lib/article-store';
import manifest from '@/lib/pg19.json';
const keys=manifest.books.flatMap(b=>b.chunks);
export async function POST(req:Request){
 try{
  const auth=await learningGuard(req,true,true);
  if(auth.response)return auth.response;
  if(!auth.principal?.roles.includes('super_admin'))return learningJson({message:'Hanya superadmin dapat mengimpor koleksi.'},403);
  const part=new URL(req.url).searchParams.get('part');
  if(part==='start'){
   await prepareStorage();
   const sql=getDatabaseClient();
   const rows=await sql`SELECT key FROM learning_private_blobs WHERE key IN ${sql(keys)}`;
   return learningJson({done:rows.map(r=>r.key)});
  }
  if(part==='publish')return learningJson({books:await publishCollection(auth.principal.userId)});
  if(!part||!keys.includes(part)||!req.body)return learningJson({message:'Bagian tidak sesuai.'},400);
  const reader=req.body.getReader(),data:Uint8Array[]=[];let size=0;
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;
   if(size>786432){await reader.cancel();return learningJson({message:'Bagian terlalu besar.'},413)}
   data.push(value);
  }
  await storePart(part,Buffer.concat(data));
  return learningJson({ok:true});
 }catch(e){return learningFailure(e)}
}
