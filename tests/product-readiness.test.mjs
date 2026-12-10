import test from 'node:test';
import assert from 'node:assert/strict';
import {productReadiness} from '../src/lib/product-readiness.ts';
test('drafts and duplicate titles do not count as published content',()=>{const p={id:1,kind:'course',description:'x'};const rows=Array.from({length:7},()=>({product_id:1,state:'published',kind:'text',title:'same',body:'x'}));assert.equal(productReadiness(p,rows,[]).length,1);assert.equal(productReadiness(p,rows.map((r,i)=>({...r,title:String(i)})),[]).length,0);});
test('archive excluded and missing ebook flagged',()=>{assert.deepEqual(productReadiness({state:'archived'},[],[]),[]);assert.equal(productReadiness({kind:'ebook',description:'x'},[],[]).length,1);});
