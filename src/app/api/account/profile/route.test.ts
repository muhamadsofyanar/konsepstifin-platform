import {it,expect,vi,afterEach} from 'vitest';
import sharp from 'sharp';
import {POST} from './route';
const {principal,exec}=vi.hoisted(()=>({principal:vi.fn(),exec:vi.fn()}));
vi.mock('@/lib/identity/server',()=>({getAccountPrincipal:principal}));
vi.mock('@/lib/article-store',()=>({getDatabaseClient:()=>({begin:(fn:(tx:unknown)=>Promise<unknown>)=>fn(exec)})}));
vi.mock('@/lib/account-origin',()=>({resolveAccountOrigin:async()=>true}));
afterEach(()=>{vi.unstubAllEnvs();exec.mockReset();principal.mockReset()});
function send(image?:Blob,alerts=false){
 const body=new FormData();
 body.set('phone','081234567890');
 body.set('name','Peserta');
 body.set('userId','other');
 if(image)body.set('photo',image,'demo.png');
 if(alerts)body.set('alerts','on');
 return POST(new Request('https://example.test/api/account/profile',{method:'POST',body,headers:{'Content-Length':'1234'}}));
}
it('refuses a missing session',async()=>{
 expect((await send()).status).toBe(401);
 expect(exec).not.toHaveBeenCalled();
});
it('rejects invalid images and refuses alert activation for an unlinked number',async()=>{
 principal.mockResolvedValue({userId:'member',sessionValid:true,active:true});
 expect((await send(new Blob(['invalid']))).status).toBe(400);
 vi.stubEnv('WA_LOGIN_ENABLED','true');vi.stubEnv('WA_OTP_SECRET','z'.repeat(44));vi.stubEnv('LEARNING_WA_ALERTS','true');
 exec.mockResolvedValueOnce([{id:'member'}]).mockResolvedValueOnce([]);
 expect((await send(undefined,true)).status).toBe(400);
 expect(exec).toHaveBeenCalledTimes(2);
});
it('converts images to bounded WebP and uses the current account',async()=>{
 principal.mockResolvedValue({userId:'member',sessionValid:true,active:true});
 exec.mockResolvedValue([{id:'member'}]);
 const png=await sharp({create:{width:320,height:250,channels:3,background:'green'}}).png().toBuffer();
 expect((await send(new Blob([new Uint8Array(png)]))).status).toBe(200);
 const args=exec.mock.calls.at(-1)!;
 expect(args[1]).toBe('member');
 expect(args[3]).toBe('6281234567890');
 expect(args[5]).toMatch(/^data:image\/webp;base64,/);
 expect((await sharp(Buffer.from(args[5].split(',')[1],'base64')).metadata()).width).toBe(192);
});
