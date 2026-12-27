import { expect,it,vi,beforeEach } from 'vitest';
import { POST } from './route';
const m=vi.hoisted(()=>({send:vi.fn(),user:vi.fn(),origin:vi.fn(),enabled:vi.fn()}));
vi.mock('next/server',()=>({after:(work:()=>void)=>work()}));
vi.mock('@/lib/identity/server',()=>({getAccountPrincipal:m.user}));
vi.mock('@/lib/account-origin',()=>({resolveAccountOrigin:m.origin}));
vi.mock('@/lib/priority-analytics',()=>({recordPriority:m.send,analyticsReady:m.enabled}));
const payload={action:'promoter_due',consent:true};
function submit(data:object=payload,headers:Record<string,string>={}){
 return POST(new Request('http://localhost/api/account/priority',{method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'application/json',...headers}}));
}
beforeEach(()=>{m.enabled.mockReturnValue(true);m.origin.mockResolvedValue('http://localhost');m.user.mockResolvedValue({active:true,sessionValid:true,roles:['promoter']})});
it('queues only a permitted category',async()=>{
 expect((await submit()).status).toBe(202);
 expect(m.send).toHaveBeenCalledWith('promoter_due');
});
it('rejects unconsented, oversized and unexpected data',async()=>{
 for(const data of [{...payload,consent:false},{...payload,name:'x'},{action:'a'.repeat(200)}])expect((await submit(data)).status).toBe(400);
 expect(m.send).not.toHaveBeenCalled();
});
it('enforces session, origin and workspace',async()=>{
 expect((await submit({...payload,action:'branch_review'})).status).toBe(403);
 m.user.mockResolvedValue(null); expect((await submit()).status).toBe(401);
 m.origin.mockResolvedValue(null); expect((await submit()).status).toBe(403);
 expect(m.send).not.toHaveBeenCalled();
});
it('respects privacy headers and disabled analytics',async()=>{
 await submit(payload,{'sec-gpc':'1'});await submit(payload,{dnt:'1'});
 m.enabled.mockReturnValue(false);await submit();expect(m.send).not.toHaveBeenCalled();
});
