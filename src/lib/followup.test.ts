import {expect,it} from 'vitest';
import {validateFollowup} from './followup';
it('rejects invalid dates, unrecognised outcomes and reminders after opt-out',()=>{
 for(const input of [{firstContactAt:'2099-01-01T10:00Z'},{salesResult:'Lunas'},{followUpAt:'bad'},{contactResult:'Jangan hubungi',followUpAt:'2026-12-13T09:00Z'}]) expect(()=>validateFollowup(input)).toThrow();
 expect(validateFollowup({salesResult:'Closing'}).contactResult).toBe('');
});
