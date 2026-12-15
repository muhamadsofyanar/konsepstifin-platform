import {it,expect,vi} from 'vitest';
import {cartIds,memberCart,removePurchased} from './member-cart';
const jar=vi.hoisted(()=>new Map<string,string>());
vi.mock('next/headers',()=>({cookies:async()=>({get:(k:string)=>({value:jar.get(k)}),set:(k:string,v:string)=>jar.set(k,v)})}));
it('filters invalid identifiers and caps the cart',()=>{
 expect(cartIds('0,-1,3,4.2,3,x,4,9999999999999999999')).toEqual([3,4]);
 expect(cartIds(Array.from({length:25},(_,i)=>i+1).join(','))).toHaveLength(20);
});
it('separates accounts and removes only the ordered product',async()=>{
 (await memberCart('a')).write([2,5]);
 expect((await memberCart('b')).ids).toEqual([]);
 await removePurchased('b',2);
 await removePurchased('a',5);
 expect((await memberCart('a')).ids).toEqual([2]);
});
