import { describe, it, expect } from 'vitest';
import { canReadBranch } from './branch-policy';
const bm = {userId:'u',active:true,sessionValid:true,roles:['affiliate','branch_manager'],promoterCode:null};
describe('branch scope',()=>{
 it('allows assigned branch only',()=>{expect(canReadBranch(bm,'A',['A'])).toBe(true);expect(canReadBranch(bm,'B',['A'])).toBe(false);});
 it('denies promoter and invalid session',()=>{expect(canReadBranch({...bm,roles:['promoter']},'A',['A'])).toBe(false);expect(canReadBranch({...bm,sessionValid:false},'A',['A'])).toBe(false);expect(canReadBranch(null,'A',['A'])).toBe(false);});
});
