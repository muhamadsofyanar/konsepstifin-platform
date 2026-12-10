import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonSummary,accessPresentation} from '../src/lib/learning-presentation.ts';
test('progress ignores duplicates, optional and invalid ids',()=>assert.deepEqual(lessonSummary([1,'1',2,null,0],[{lesson_id:1},{lesson_id:'1'},{lesson_id:9}]),{total:2,done:1,percent:50,finished:false}));
test('empty required curriculum does not imply completion',()=>assert.equal(lessonSummary([],[]).finished,false));
test('access labels match supported product types',()=>assert.deepEqual(['ebook','course','webinar','consultation','bundle','unknown'].map(k=>accessPresentation(k).action),['Buka ebook','Mulai belajar','Buka webinar','Buka konsultasi','Buka paket','Buka akses']));
import {servicePurchaseGuidance} from '../src/lib/learning-presentation.ts';
test('service purchase guidance never claims a paid test is completed',()=>{const g=servicePurchaseGuidance({kind:'service',productKey:'tesPersonal'},'paid');assert.match(g.message,/bukan bukti layanan selesai/);assert.equal(g.href,'/belajar?tab=support');});
test('service guidance distinguishes recruitment and cancelled orders',()=>{assert.match(servicePurchaseGuidance({kind:'service',productKey:'wsl1'},'unpaid').heading,/promotor/);assert.match(servicePurchaseGuidance({kind:'service'},'cancelled').message,/memeriksa status/);assert.equal(servicePurchaseGuidance({kind:'course'},'paid'),null);});
