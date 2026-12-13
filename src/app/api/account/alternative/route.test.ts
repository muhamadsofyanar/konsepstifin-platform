import {beforeAll,afterAll,it,vi,expect} from 'vitest';
import {PGlite,type Transaction} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {POST} from './route';
const db=new PGlite();
const {jar,send}=vi.hoisted(()=>({jar:new Map<string,string>(),send:vi.fn()}));
vi.mock('next/headers',()=>({cookies:async()=>({get:(name:string)=>({value:jar.get(name)}),set:(name:string,v:string)=>jar.set(name,v)})}));
vi.mock('@/lib/starsender-client',()=>({sendStarSenderText:send}));
vi.mock('@/lib/identity/server',()=>({getAccountPrincipal:async()=>null}));
vi.mock('@/lib/article-store',()=>({getDatabaseClient:()=>({
 unsafe:async(t:string,v:unknown[])=>(await db.query(t,v)).rows,
 begin:(fn:(adapter:unknown)=>Promise<unknown>)=>db.transaction((tx:Transaction)=>fn({unsafe:async(t:string,v:unknown[])=>(await tx.query(t,v)).rows}))
})}));
const origin='https://example.test';
const post=(data:object,url=origin)=>POST(new Request(origin+'/api/account/alternative',{method:'POST',headers:{origin:url,'content-type':'application/json'},body:JSON.stringify(data)}));
beforeAll(async()=>{
 vi.stubEnv('PLATFORM_ORIGIN',origin);
 vi.stubEnv('WA_LOGIN_ENABLED','true');
 vi.stubEnv('WA_OTP_SECRET','q'.repeat(40));
 vi.stubEnv('GOOGLE_CLIENT_ID','demo');vi.stubEnv('GOOGLE_CLIENT_SECRET','test');
 for(const file of ['001-identity','045-account-providers'])await db.exec(readFileSync('scripts/migrations/'+file+'.sql','utf8'));
});
afterAll(async()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();await db.close()});
it('rejects cross-origin requests and returns a session only after OTP verification',async()=>{
 const start={action:'begin',intent:'register',provider:'wa',phone:'081234567891',email:'participant@example.test',next:'/belajar/kelas/12'};
 expect((await post(start,'https://other.test')).status).toBe(403);
 send.mockResolvedValue({success:true});
 const r=await post(start);
 expect(await r.json()).toEqual({sent:true});
 const code=send.mock.calls[0][1].match(/[0-9]{6}/)[0];
 const finish={action:'finish',provider:'wa',code};
 const verified=await post(finish);
 expect(verified.headers.get('set-cookie')).toContain('HttpOnly; SameSite=Strict; Max-Age=28800; Secure');
 expect(await verified.json()).toEqual({next:'/belajar/kelas/12'});
 expect((await post(finish)).status).toBe(400);
});
it('binds Google state to the browser and creates an account through a simulated OAuth exchange',async()=>{
 const r=await post({provider:'google',intent:'register',action:'begin'});
 const state=new URL((await r.json()).url).searchParams.get('state');
 const fetcher=vi.fn().mockResolvedValueOnce(Response.json({access_token:'demo'})).mockResolvedValueOnce(Response.json({sub:'g-new',email:'example@example.test',email_verified:true}));
 vi.stubGlobal('fetch',fetcher);
 const body={provider:'google',action:'finish',code:'demo',state};
 expect((await post({...body,state:'bad'})).status).toBe(400);
 expect(fetcher).not.toHaveBeenCalled();
 expect((await post(body)).headers.get('set-cookie')).toContain('konsepstifin_account=');
 expect((await post(body)).status).toBe(400);
 expect(fetcher).toHaveBeenCalledTimes(2);
});
