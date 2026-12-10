import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readAdminJson} from '../src/lib/admin-json.ts';
const req = body => new Request('https://example.com',{method:'POST',headers:{'content-type':'application/json'},body});
test('payment payload accepts object',async()=>assert.deepEqual(await readAdminJson(req('{"orderId":1}'),1024),{orderId:1}));
test('payment rejects oversized body',async()=>assert.rejects(readAdminJson(req(JSON.stringify({orderId:'x'.repeat(1024)})),1024)));
test('reconciliation rejects array',async()=>assert.rejects(readAdminJson(req('[]'),2048)));
for(const route of ['learning/payment','admin/orders','admin/orders/[id]','admin/integrations/moota/events/reconcile','admin/whatsapp/templates','admin/whatsapp/drip','admin/whatsapp/groups','admin/whatsapp/inbox','admin/whatsapp/settings']) test(`${route} uses bounded JSON reader`,()=>{const s=readFileSync(`src/app/api/${route}/route.ts`,'utf8');assert.match(s,/await readAdminJson\(request,\s*\d+\)/);assert.doesNotMatch(s,/await request\.json\(/);});
