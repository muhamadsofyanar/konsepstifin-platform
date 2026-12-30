import {beforeEach,expect,it,vi} from 'vitest';
import {GET} from './route';
const {principal,store}=vi.hoisted(()=>({principal:vi.fn(),store:vi.fn()}));
vi.mock('@/lib/identity/server',()=>({getAccountPrincipal:principal}));
vi.mock('@/lib/learning-store',()=>({getLearningService:store}));
const get=(view:string)=>GET(new Request('https://example.org/api/learning?view='+view+'&id=7'));
const member={active:true,sessionValid:true,userId:'student',roles:['member']};
beforeEach(()=>{principal.mockReset();store.mockReset()});
it.each([null,{...member,active:false},{...member,sessionValid:false}])('rejects invalid session before opening learning database %j',async session=>{
 principal.mockResolvedValue(session);
 const r=await get('classroom');
 expect(r.status).toBe(401);
 expect(r.headers.get('cache-control')).toContain('no-store');
 expect(store).not.toHaveBeenCalled();
});
it.each(['admin','users','setup','partner'])('rejects member for %s',async view=>{
 principal.mockResolvedValue(member);
 expect((await get(view)).status).toBe(403);
 expect(store).not.toHaveBeenCalled();
});
it('uses session identity and removes file paths',async()=>{
 principal.mockResolvedValue(member);
 const classroom=vi.fn().mockResolvedValue({material:{id:1,file_path:'/private/test.pdf'}});
 store.mockReturnValue({classroom});
 const response=await get('classroom&user=other');
 expect(classroom).toHaveBeenCalledWith('student',7,undefined);
 expect((await response.json()).material).toEqual({id:1,isPdf:true,hasFile:true});
});
it('reports unavailable database after authentication',async()=>{
 principal.mockResolvedValue(member);
 store.mockImplementation(()=>{throw new Error('private')});
 vi.spyOn(console,'error').mockImplementation(()=>{});
 const r=await get('classroom');
 expect(r.status).toBe(503);
 expect(await r.text()).not.toContain('private');
});
vi.mock('@/lib/promotion-store',()=>({getActivePromotion:async()=>({familyActive:false,workshopActive:false})}));
it('keeps the catalog public',async()=>{
 store.mockReturnValue({catalog:async()=>[]});
 const r=await get('catalog');
 expect(r.status).toBe(200);
 expect((await r.json()).products).toEqual([]);
 expect(principal).not.toHaveBeenCalled();
});
it('keeps public certificate verification available',async()=>{
 store.mockReturnValue({verifyCertificate:async(code:string)=>({code})});
 const r=await get('certificate&code=test');
 expect((await r.json()).certificate.code).toBe('test');
 expect(principal).not.toHaveBeenCalled();
});
it('marks a private MP4 for playback without exposing the storage location',async()=>{
 principal.mockResolvedValue(member);
 const classroom=vi.fn().mockResolvedValue({material:{id:2,file_path:'db19/private.mp4'}});
 store.mockReturnValue({classroom});
 const response=await get('classroom');
 expect((await response.json()).material).toEqual({id:2,isPdf:false,isMp4:true,hasFile:true});
});
it('keeps reading cases behind the accessible classroom material',async()=>{
 principal.mockResolvedValue(member);
 const grant={kind:'ebook',slug:'hasil-penjelasan-tes-ti'};
 const classroom=vi.fn().mockResolvedValueOnce({grant,material:null}).mockResolvedValueOnce({grant,material:{id:1}});
 store.mockReturnValue({classroom});
 expect((await (await get('classroom')).json()).study).toBeUndefined();
 expect((await (await get('classroom')).json()).study.title).toBe('Menemukan asumsi yang tersembunyi');
});
