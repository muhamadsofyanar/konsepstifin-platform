import {it,expect,vi,beforeAll,afterAll} from 'vitest';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {begin,consume,finish} from './alternative';
import {IdentityStore,type Query} from './store';
import {resolveSession} from './session';
import {authorize,googleProfile} from './google';
const db=new PGlite();
const q:Query=async(t,v)=>(await db.query<Record<string,unknown>>(t,v)).rows;
const commit=(...args:Parameters<typeof finish> extends [Query,...infer A]?A:never)=>db.transaction(tx=>finish(async(t,v)=>(await tx.query<Record<string,unknown>>(t,v)).rows,...args));
beforeAll(async()=>{
 vi.stubEnv('WA_OTP_SECRET','a'.repeat(40));
 for(const file of ['001-identity','045-account-providers','045-account-providers'])
  await db.exec(readFileSync('scripts/migrations/'+file+'.sql','utf8'));
});
afterAll(async()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();await db.close()});
it('creates a member through WA, returns to class, consumes once and logs in with the same phone',async()=>{
 const a=await begin(q,'wa','register',null,'/belajar/kelas/7','081234567890','demo@example.test');
 await expect(begin(q,'wa','login',null,'/akun','6281234567890','')).rejects.toThrow(/satu menit/);
 const challenge=await consume(q,'wa',a.key,a.code);
 await expect(consume(q,'wa',a.key,a.code)).rejects.toThrow();
 const result=await commit(challenge,null,null);
 expect(result.next).toBe('/belajar/kelas/7');
 const store=new IdentityStore(q);
 const p=await resolveSession(result.session,store);
 expect(p?.roles).toEqual(['member']);
 const b=await begin(q,'wa','login',null,'//external.example','+6281234567890','');
 const login=await commit(await consume(q,'wa',b.key,b.code),null,null);
 expect(login.next).toBe('/akun');
 expect((await resolveSession(login.session,store))?.userId).toBe(p?.userId);
});
it('rejects expired and exhausted OTPs',async()=>{
 const a=await begin(q,'wa','login',null,'/akun','081234567899','');
 for(let i=0;i<5;i++)await expect(consume(q,'wa',a.key,'000000')).rejects.toThrow();
 await expect(consume(q,'wa',a.key,a.code)).rejects.toThrow();
 const b=await begin(q,'wa','login',null,'/akun','081234567898','');
 await q("UPDATE platform_login_challenges SET expires_at=now()-interval '1 second'",[]);
 await expect(consume(q,'wa',b.key,b.code)).rejects.toThrow();
});
it('does not auto-link a matching email, requires the same session to link and rejects inactive accounts',async()=>{
 const google={sub:'g1',email:'same@example.test'};
 const id=await new IdentityStore(q).createAccount(google.email,'scrypt$32768$8$1$'+'01'.repeat(16)+'$'+'00'.repeat(64),['member']);
 const a=await begin(q,'google','register',null,'/akun','','');
 const c=await consume(q,'google',a.key,a.code);
 await expect(commit(c,null,null,google)).rejects.toMatchObject({code:'23505'});
 const link={...c,intent:'link' as const,actor:id};
 await expect(commit(link,null,null,google)).rejects.toThrow(/Sesi/);
 await expect(commit(link,id,null,{...google,email:'other@example.test'})).rejects.toThrow(/email/);
 expect((await commit(link,id,null,google)).session).toBeNull();
 const login={...c,intent:'login' as const};
 expect((await resolveSession((await commit(login,null,null,google)).session,new IdentityStore(q)))?.userId).toBe(id);
 await q("INSERT INTO platform_user_roles VALUES($1,'admin')",[id]);
 await expect(commit(login,null,null,google)).rejects.toThrow(/tidak tersedia/);
 await q('UPDATE platform_users SET active=false WHERE id=$1',[id]);
 await q("DELETE FROM platform_user_roles WHERE user_id=$1 AND role='admin'",[id]);
 await expect(commit(login,null,null,google)).rejects.toThrow(/tidak tersedia/);
});
it('uses PKCE and requires a verified Google address',async()=>{
 vi.stubEnv('PLATFORM_ORIGIN','https://example.test');
 const url=new URL(authorize('state','verifier'));
 expect(url.searchParams.get('code_challenge_method')).toBe('S256');
 expect(url.searchParams.get('redirect_uri')).toBe('https://example.test/akun/google');
 vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce(Response.json({access_token:'demo'})).mockResolvedValueOnce(Response.json({email_verified:false,email:'demo@example.test',sub:'1'})));
 await expect(googleProfile('code','verifier')).rejects.toThrow(/terverifikasi/);
});
it('registers with a verified Google profile, then uses the subject across later logins',async()=>{
 const a=await begin(q,'google','register',null,'/akun','','');
 const c=await consume(q,'google',a.key,a.code);
 const g={sub:'sub-new',email:'new-google@example.test'};
 const first=await commit(c,null,null,g);
 const second=await commit({...c,intent:'login'},null,null,{...g,email:'renamed@example.test'});
 const store=new IdentityStore(q);
 const p=await resolveSession(first.session,store);
 expect(p?.email).toBe(g.email);
 expect((await resolveSession(second.session,store))?.userId).toBe(p?.userId);
});
