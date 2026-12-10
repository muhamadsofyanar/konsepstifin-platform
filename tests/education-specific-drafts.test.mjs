import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sql=readFileSync(new URL('../scripts/migrations/030-education-specific-drafts.sql',import.meta.url),'utf8');
test('40 product and 120 lesson draft updates',()=>{assert.equal((sql.match(/UPDATE learning_products/g)||[]).length,40);assert.equal((sql.match(/UPDATE learning_lessons/g)||[]).length,120)});
test('lesson updates guard both draft states and original body',()=>{for(const line of sql.split('\n').filter(x=>x.startsWith('UPDATE learning_lessons'))) {assert.match(line,/p.state='draft' AND l.state='draft'/);assert.match(line,/AND l.body=/)}});
