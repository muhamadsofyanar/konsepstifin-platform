import {it,expect} from 'vitest';
import {calendarFile} from './reminder24';
it('converts a WIB appointment to UTC and includes a private reminder',()=>{
 const file=calendarFile('2026-12-17T01:00:00+07:00','abc');
 expect(file).toContain('DTSTART:20261216T180000Z\r\n');
 expect(file).toContain('TRIGGER:-PT10M');
 expect(file).not.toContain('ATTENDEE');
});
it('rejects broken dates and calendar line injection',()=>{
 expect(()=>calendarFile('invalid','abc')).toThrow();
 expect(()=>calendarFile('2026-12-17','x\nSUMMARY:other')).toThrow()
});
