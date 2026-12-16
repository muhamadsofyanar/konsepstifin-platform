import {it,expect} from 'vitest';
import {dailyPlan,wibDay} from './pace';
it('uses Jakarta midnight',()=>expect(wibDay(new Date('2026-12-31T17:00Z'))).toBe('2027-01-01'));
it('includes today and leap day',()=>expect(dailyPlan('2028-02',1,4,new Date('2028-02-28T02:00Z'))).toBe('1,5'));
it('does not project historic, complete or unavailable measures',()=>{
 const now=new Date('2026-12-16T00:00Z');
 for(const target of [NaN,0,3])expect(dailyPlan('2026-12',3,target,now)).toBeNull();
 expect(dailyPlan('2026-11',0,9,now)).toBeNull()
});
