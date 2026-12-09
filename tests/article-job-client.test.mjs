import test from 'node:test';
import assert from 'node:assert/strict';
import { requestArticleJob } from '../src/lib/article-job-client.ts';
test('returns initial error without polling and opts into jobs', async () => {
 const original = globalThis.fetch;
 try { globalThis.fetch = async (_, init) => { assert.equal(init.headers.get('x-article-job'),'1'); return Response.json({message:'denied'},{status:403}); }; assert.equal((await requestArticleJob('/api/test',{method:'POST'})).status,403); } finally { globalThis.fetch=original; }
});
test('polls and returns completed draft', async () => {
 const original=globalThis.fetch; let calls=0;
 try { globalThis.fetch=async (url)=> { calls++; if(calls===1)return Response.json({id:'abc'},{status:202}); assert.equal(url,'/api/test?id=abc'); return Response.json({state:'done',result:{article:{title:'Draft'}}}); }; const result=await requestArticleJob('/api/test',{method:'POST'}); assert.equal((await result.json()).article.title,'Draft'); } finally {globalThis.fetch=original;}
});
