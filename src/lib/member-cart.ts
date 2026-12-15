import 'server-only';
import {createHash} from 'node:crypto';
import {cookies} from 'next/headers';

export function cartIds(raw:string){
 return [...new Set(raw.split(',').filter(id=>/^[1-9]\d{0,14}$/.test(id)).map(Number))].slice(0,20);
}
export async function memberCart(user:string){
 const jar=await cookies();
 const key='ks_cart_'+createHash('sha256').update(user).digest('hex').slice(0,24);
 const ids=cartIds(jar.get(key)?.value||'');
 function write(items:number[]){
   jar.set(key,items.join(','),{maxAge:items.length?2592000:0,httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/'});
 }
 return {ids,write};
}

export async function removePurchased(user:string,id:number){
 const {ids,write}=await memberCart(user);
 if(ids.includes(id))write(ids.filter(x=>x!==id));
}

export async function syncedCart(user:string){
 const local=await memberCart(user);
 const {getDatabaseClient}=await import('./article-store');
 const sql=getDatabaseClient();
 try{
  const [row]=await sql`SELECT items,updated_at>now()-interval '30 days' AS fresh FROM member_carts WHERE user_id=${user}`;
  const ids=row?cartIds(row.fresh?row.items:''):local.ids;
  async function write(items:number[]){
   const next=items.join(',');
   const saved=row?await sql`UPDATE member_carts SET items=${next},updated_at=now() WHERE user_id=${user} AND items=${row.items} RETURNING user_id`:
    await sql`INSERT INTO member_carts(user_id,items) VALUES(${user},${next}) ON CONFLICT DO NOTHING RETURNING user_id`;
   if(!saved.length)throw new Error('cart_changed');
   local.write([]);
  }
  return {ids,write,synced:true};
 }catch(e){
  if((e as {code?:string}).code!=='42P01')throw e;
  return {...local,synced:false};
 }
}
export async function clearOrderedItem(user:string,id:number){
 for(let n=0;n<3;n++){
  const cart=await syncedCart(user);
  if(!cart.ids.includes(id))return;
  try{await cart.write(cart.ids.filter(x=>x!==id));return}
  catch(e){if(!(e instanceof Error&&e.message==='cart_changed')||n===2)throw e}
 }
}
