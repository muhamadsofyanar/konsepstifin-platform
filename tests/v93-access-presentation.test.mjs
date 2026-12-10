import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonSummary,accessPresentation} from '../src/lib/learning-presentation.ts';
test('progress ignores duplicates, optional and invalid ids',()=>assert.deepEqual(lessonSummary([1,'1',2,null,0],[{lesson_id:1},{lesson_id:'1'},{lesson_id:9}]),{total:2,done:1,percent:50,finished:false}));
test('empty required curriculum does not imply completion',()=>assert.equal(lessonSummary([],[]).finished,false));
test('access labels match supported product types',()=>assert.deepEqual(['ebook','course','webinar','consultation','bundle','unknown'].map(k=>accessPresentation(k).action),['Buka ebook','Mulai belajar','Buka webinar','Buka konsultasi','Buka paket','Buka akses']));
