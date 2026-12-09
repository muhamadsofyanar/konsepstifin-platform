import test from 'node:test';
import assert from 'node:assert/strict';
import {requestArticleJob,pollArticleJob} from '../src/lib/article-job-client.ts';
import {readAdminJson} from '../src/lib/admin-json.ts';
test('rejects missing job ID',async()=>{const old=fetch;try{globalThis.fetch=async()=>Response.json({}, {status:202});assert.equal((await requestArticleJob('/api',{method:'POST'})).status,502);}finally{globalThis.fetch=old;}});
test('preserves existing query',async()=>{const old=fetch;try{globalThis.fetch=async url=>{assert.equal(url,'/api?a=1&id=abc');return Response.json({state:'done',result:{ok:true}});};assert.equal((await pollArticleJob('/api?a=1','abc',null,1,1000)).status,200);}finally{globalThis.fetch=old;}});
test('does not poll after deadline',async()=>{const old=fetch;try{globalThis.fetch=async()=>{assert.fail('unexpected fetch');};assert.equal((await pollArticleJob('/api','abc',null,100,5)).status,504);}finally{globalThis.fetch=old;}});
test('aborts during delay',async()=>{const c=new AbortController();setTimeout(()=>c.abort(),5);assert.equal((await pollArticleJob('/api','abc',c.signal,1000,2000)).status,499);});
test('rejects declared oversized body',async()=>{await assert.rejects(readAdminJson(new Request('https://example.com',{method:'POST',headers:{'content-type':'application/json','content-length':'999'},body:'{}'}),10),/besar/);});
