import {renderToStaticMarkup} from 'react-dom/server';import {beforeEach,expect,it,vi} from 'vitest';
import PromoterAgendaPage from './page';import BranchCoachingPage from '../../cabang/pembinaan/page';
const mocks=vi.hoisted(()=>({actor:vi.fn(),own:vi.fn(),branch:vi.fn()}));
vi.mock('@/lib/identity/server',()=>({getAccountPrincipal:mocks.actor}));
vi.mock('@/lib/growth-operations-store',()=>({readOwnWeek:mocks.own,readBranchWeek:mocks.branch}));
vi.mock('next/navigation',()=>({usePathname:()=>'/akun/mitra/agenda',useRouter:()=>({}),useSearchParams:()=>new URLSearchParams(),redirect:(s:string)=>{throw new Error('redirect:'+s)}}));
beforeEach(()=>{vi.clearAllMocks();mocks.actor.mockResolvedValue({active:true,sessionValid:true,userId:'x',roles:['promoter']});mocks.own.mockResolvedValue([]);mocks.branch.mockResolvedValue([])});
it('promoter reads only own week; no branch query',async()=>{expect(renderToStaticMarkup(await PromoterAgendaPage())).toContain('Get Klien');expect(mocks.own).toHaveBeenCalledWith('x',true);expect(renderToStaticMarkup(await BranchCoachingPage())).toContain('Akses kepala cabang diperlukan');expect(mocks.branch).not.toHaveBeenCalled()});
it('manager reads scoped own assignments; guest and member denied',async()=>{mocks.actor.mockResolvedValue({active:true,sessionValid:true,userId:'manager',roles:['branch_manager']});expect(renderToStaticMarkup(await BranchCoachingPage())).toContain('Belum ada promotor aktif');expect(mocks.branch).toHaveBeenCalledWith('manager');expect(renderToStaticMarkup(await PromoterAgendaPage())).toContain('Akses promotor diperlukan');expect(mocks.own).not.toHaveBeenCalled();mocks.actor.mockResolvedValue(null);await expect(BranchCoachingPage()).rejects.toThrow('redirect:/akun/login')});
