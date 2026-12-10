import test from 'node:test';
import assert from 'node:assert/strict';
import { courseDraftBody } from '../src/lib/course-draft.ts';
test('draft exercises differ by topic and remain editorial',()=>{
 const a=courseDraftBody('Kelas keluarga','Anggaran');
 const b=courseDraftBody('Kelas keluarga','Komunikasi');
 assert.match(a,/omzet/); assert.match(b,/pertanyaan terbuka/); assert.notEqual(a,b); assert.match(a,/Draf editorial/);
});
