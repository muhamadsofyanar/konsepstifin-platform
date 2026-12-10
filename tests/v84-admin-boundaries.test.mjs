import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readAdminJson} from '../src/lib/admin-json.ts';
for(const route of ['knowledge/[id]','comments/[id]','intelligence/optimize','marketing','products/[id]','articles','articles/[id]','leads','leads/[id]']) test(`${route} uses bounded JSON`,()=>{const s=readFileSync(`src/app/api/admin/${route}/route.ts`,'utf8');assert.match(s,/await readAdminJson\(request, \d+\)/);assert.doesNotMatch(s,/await request\.json\(/);});
for(const route of ['knowledge/[id]','comments/[id]','intelligence/optimize','products/[id]']) test(`${route} mutation requires origin and admin`,()=>{const s=readFileSync(`src/app/api/admin/${route}/route.ts`,'utf8');for(const m of s.matchAll(/export async function (PATCH|POST|DELETE)\([^\n]+\n([^\n]+)/g)) assert.match(m[2],/requireAdminRequest\(request\)/);});
test('article body limit rejects oversized content',async()=>{await assert.rejects(readAdminJson(new Request('https://example.com',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({body:'x'.repeat(2097152)})}),2097152));});
