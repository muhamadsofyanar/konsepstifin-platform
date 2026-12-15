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
