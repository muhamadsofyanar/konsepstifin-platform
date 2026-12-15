import {PGlite} from '@electric-sql/pglite';
import {expect,it,vi} from 'vitest';
import {syncedCart,clearOrderedItem} from './member-cart';
const db=new PGlite();
vi.mock('next/headers',()=>({cookies:async()=>({get:()=>undefined,set:()=>{}})}));
vi.mock('./article-store',()=>({getDatabaseClient:()=>async(parts:TemplateStringsArray,...values:unknown[])=>
 (await db.query(parts.reduce((s,p,i)=>s+(i?'$'+i:'')+p,''),values)).rows}));
it('syncs by account and detects a stale update from a second device',async()=>{
 try{
 expect((await syncedCart('one')).synced).toBe(false);
 await db.exec('create table member_carts(user_id text primary key,items text,updated_at timestamptz default now())');
 await (await syncedCart('one')).write([5,7]);
 const device2=await syncedCart('one');
 expect(device2.ids).toEqual([5,7]);
 expect((await syncedCart('two')).ids).toEqual([]);
 await clearOrderedItem('one',7);
 await expect(device2.write([5,7,8])).rejects.toThrow('cart_changed');
 expect((await syncedCart('one')).ids).toEqual([5]);
 }finally{await db.close()}
},45000);
