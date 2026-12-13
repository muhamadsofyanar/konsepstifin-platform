import {it,expect,vi,beforeAll,afterAll} from 'vitest';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {begin,consume,finish,unlink} from './alternative';
import {IdentityStore,type Query} from './store';
import {resolveSession} from './session';
const db=new PGlite();
const q:Query=async(t,v)=>(await db.query<Record<string,unknown>>(t,v)).rows;
const store=new IdentityStore(q);
const commit=(...args:Parameters<typeof finish> extends [Query,...infer A]?A:never)=>db.transaction(tx=>finish(async(t,v)=>(await tx.query<Record<string,unknown>>(t,v)).rows,...args));
beforeAll(async()=>{
 vi.stubEnv('WA_OTP_SECRET','x'.repeat(50));
 await db.exec('CREATE TABLE public_interest_leads(id BIGSERIAL PRIMARY KEY,name TEXT,phone TEXT,email TEXT);');
 for(const f of ['001-identity','002-commerce','007-learning','011-integrations','014-checkout-moota-mailketing','019-dashboard-chat','045-account-providers','046-account-preferences','046-account-preferences'])
  await db.exec(readFileSync('scripts/migrations/'+f+'.sql','utf8'));
},30000);
afterAll(async()=>{vi.unstubAllEnvs();await db.close()});
async function challenge(intent:'register'|'reset',phone:string){
 const a=await begin(q,'wa',intent,null,'/akun',phone,phone+'@example.test');
 return consume(q,'wa',a.key,a.code);
}
it('resets only a linked phone, revokes existing sessions and rejects reuse',async()=>{
 const phone='081200011111';
 const original=await commit(await challenge('register',phone),null,null);
 const verified=await resolveSession(original.session,store);
 expect(verified?.active).toBe(true);
 const otp=await begin(q,'wa','reset',null,'/akun',phone,'');
 const c=await consume(q,'wa',otp.key,otp.code);
 const password='testing-new-password-8';
 const reset=await commit(c,null,null,undefined,password);
 expect(reset.session).toBeNull();
 expect(await resolveSession(original.session,store)).toBeNull();
 await expect(consume(q,'wa',otp.key,otp.code)).rejects.toThrow();
 expect(await store.verifyCredentials(phone+'@example.test',password)).toBe(verified?.userId);
 await expect(commit(await challenge('reset','081222222222'),null,null,undefined,password)).rejects.toThrow();
 await q("INSERT INTO platform_user_roles VALUES($1,'admin')",[verified!.userId]);
 await expect(commit(await challenge('reset',phone),null,null,undefined,password)).rejects.toThrow();
});
it('deduplicates notifications, checks refund and opt-out before sending',async()=>{
 const phone='081233333333';
 const account=await commit(await challenge('register',phone),null,null,undefined,undefined,phone);
 const id=(await resolveSession(account.session,store))!.userId;
 await q("INSERT INTO learning_products(slug,title,kind,price,state) VALUES('demo','Demo','course',10000,'published')",[]);
 await q("INSERT INTO learning_grants(user_id,product_id,started_at,expires_at,source) VALUES($1,1,now(),now()+interval '10 days','manual')",[id]);
 await db.exec('SELECT ks_queue_learning_alerts();SELECT ks_queue_learning_alerts();');
 const jobs=()=>q('SELECT event_type,ks_alert_allowed(n) AS ok FROM notification_outbox n ORDER BY id',[]);
 expect(await jobs()).toEqual([{event_type:'ks_registration',ok:true},{event_type:'ks_learning_active',ok:true}]);
 await db.exec("UPDATE learning_grants SET started_at=now()-interval '8 days',expires_at=now()+interval '2 days';SELECT ks_queue_learning_alerts();");
 expect((await jobs()).at(-1)).toEqual({event_type:'ks_learning_expiry',ok:true});
 await db.exec("UPDATE learning_grants SET status='suspended'");
 expect((await jobs()).at(-1)?.ok).toBe(false);
 await db.exec('DELETE FROM platform_learning_alerts');
 expect((await jobs()).some(j=>j.ok)).toBe(false);
});
it('rejects a mismatched session and revokes sessions on unlink',async()=>{
 const phone='081244444444';
 const login=await commit(await challenge('register',phone),null,null);
 const id=(await resolveSession(login.session,store))!.userId;
 await expect(unlink(q,id,'wa','other')).rejects.toThrow();
 await unlink(q,id,'wa',login.session!);
 expect(await resolveSession(login.session,store)).toBeNull();
 expect(await q('SELECT 1 FROM platform_login_providers WHERE user_id=$1',[id])).toHaveLength(0);
});
