import {renderToStaticMarkup} from 'react-dom/server';
import {beforeEach,expect,it,vi} from 'vitest';
import JourneyPage from './page';
import {toJourney} from '@/lib/growth-journey';
const mocks=vi.hoisted(()=>({principal:vi.fn(),journey:vi.fn()}));
vi.mock('@/lib/identity/server',()=>({getAccountPrincipal:mocks.principal}));
vi.mock('@/lib/growth-store',()=>({getOwnJourney:mocks.journey}));
vi.mock('../components/member-menu',()=>({default:()=>null}));
vi.mock('next/navigation',()=>({redirect:(s:string)=>{throw new Error('redirect:'+s)}}));
beforeEach(()=>{vi.clearAllMocks();mocks.principal.mockResolvedValue({active:true,sessionValid:true,userId:'account-owner',roles:['member']});mocks.journey.mockResolvedValue(toJourney({}))});
it('redirects inactive users before data loads',async()=>{
 mocks.principal.mockResolvedValue({active:false,sessionValid:true,userId:'another'});await expect(JourneyPage()).rejects.toThrow('redirect:/akun/login');expect(mocks.journey).not.toHaveBeenCalled();
});
it('uses only the authenticated user ID and optional pathways',async()=>{
 const html=renderToStaticMarkup(await JourneyPage());expect(mocks.journey).toHaveBeenCalledWith('account-owner');expect(html).toContain('Pilih materi pertama');expect(html).toContain('Pilihan terbuka');expect(html).toContain('utm_campaign=member-growth-v35');
});
it('does not fabricate milestones when data fails',async()=>{
 mocks.journey.mockRejectedValue(Error('missing'));expect(renderToStaticMarkup(await JourneyPage())).toContain('Status perjalanan belum tersedia');
});
