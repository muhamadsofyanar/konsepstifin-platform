import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('cover fallback is scoped to failed URL',()=>{const s=read('src/app/belajar/course-cover.tsx');assert.match(s,/failedUrl!==url/);assert.match(s,/setFailedUrl\(url\)/);});
test('promotion includes consultation and empty description fallback',()=>{const s=read('src/app/akun/produk/promotion-list.tsx');assert.match(s,/value="consultation"/);assert.match(s,/p.description \?\? ""/);});
test('unexpected web exit is a container failure',()=>assert.match(read('scripts/start-with-worker.mjs'),/web.on\('exit',code=>\{if\(!stopping\)stop\('SIGTERM',code\|\|1\)/));
