import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeActivity} from '../src/lib/business-summary.ts';
import {validateAssistant} from '../src/lib/business-assistant.ts';
import {readAdminJson} from '../src/lib/admin-json.ts';
test('aggregate strips personal data and preserves refunds',()=>{const r=summarizeActivity([{leads:'2',orders:1,amount:500,phone:'secret'},{leads:1,orders:2,amount:-100}]);assert.equal(r.netPayments,400);assert.equal(r.leads,3);assert.equal(r.orders,3);assert.equal('phone' in r,false);});
test('reject invalid and missing activity',()=>{assert.throws(()=>summarizeActivity([]));assert.throws(()=>summarizeActivity([{leads:1,orders:1,amount:'bad'}]));});
test('analyst mode accepted',()=>assert.equal(validateAssistant({mode:'analyst',prompt:'evaluasi'}).mode,'analyst'));
test('JSON media type exact',async()=>{const req=type=>new Request('http://localhost',{method:'POST',headers:{'content-type':type},body:'{}'});assert.deepEqual(await readAdminJson(req('application/json; charset=utf-8')),{});await assert.rejects(readAdminJson(req('application/jsonx')));});
