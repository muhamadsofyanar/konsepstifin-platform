import {syncedCart} from '@/lib/member-cart';
import {learningGuard,learningJson,learningFailure} from '@/lib/learning-http';
import {getDatabaseClient} from '@/lib/article-store';
export async function POST(request:Request){
 try{
  const g=await learningGuard(request,true);
  if(g.response)return g.response;
  const user=g.principal!.userId;
  const body=await request.json().catch(()=>null);
  const id=Number(body?.id);
  if(!Number.isSafeInteger(id)||id<1||!['add','remove'].includes(body?.operation))return learningJson({message:'Produk tidak valid.'},400);
  const {ids,write}=await syncedCart(user);
  if(body.operation==='remove'){
    await write(ids.filter(n=>n!==id));
    return learningJson({removed:true});
  }
  if(!ids.includes(id)){
    if(ids.length>=20)return learningJson({message:'Keranjang sudah berisi 20 produk. Hapus satu produk terlebih dahulu.'},409);
    const [product]=await getDatabaseClient()`SELECT p.id FROM learning_products p WHERE p.id=${id} AND p.state='published' AND p.source_product_key IS NULL AND p.price>0 AND NOT EXISTS(SELECT 1 FROM learning_grants g WHERE g.user_id=${user} AND g.product_id=p.id AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now()))`;
    if(!product)return learningJson({message:'Produk sudah dimiliki atau tidak tersedia.'},409);
    await write([...ids,id]);
  }
  return learningJson({added:true});
 }catch(e){if(e instanceof Error&&e.message==='cart_changed')return learningJson({message:'Keranjang berubah di perangkat lain. Muat ulang halaman.'},409);return learningFailure(e)}
}
