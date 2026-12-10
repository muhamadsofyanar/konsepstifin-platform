import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateTestBusiness} from '../src/lib/test-business.ts';
test('monthly estimate',()=>assert.deepEqual(estimateTestBusiness([5,500000,165000,100000]),{revenue:2500000,expenses:925000,margin:1575000}));
test('loss is visible',()=>assert.equal(estimateTestBusiness([0,0,0,100]).margin,-100));
test('invalid values',()=>{for(const v of [[1,2,3],[-1,2,3,4],[1.5,2,3,4],[NaN,2,3,4],[Number.MAX_SAFE_INTEGER,2,3,4]])assert.equal(estimateTestBusiness(v),null)});
