import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeBranchTests, validBranchMonth } from '../src/lib/identity/branch-metrics.ts';
test('aggregate deduplicates certificates and excludes personal data',()=>assert.deepEqual(summarizeBranchTests([{certificateId:'A',name:'Private'},{certificateId:'A'},{certificateId:'B'}],2),{total:2,skippedRows:2}));
test('month rejects arrays and invalid periods',()=>{for(const x of ['2026-00','2026-13',['2026-12'],undefined])assert.equal(validBranchMonth(x),false);assert.equal(validBranchMonth('2026-12'),true);});
