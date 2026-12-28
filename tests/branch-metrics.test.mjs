import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeBranchTests, validBranchMonth } from '../src/lib/identity/branch-metrics.ts';
test('aggregate deduplicates certificates and excludes personal data',()=>assert.deepEqual(summarizeBranchTests([{certificateId:'A',name:'Private'},{certificateId:'A'},{certificateId:'B'}],2),{total:2,skippedRows:2}));
test('month rejects arrays and invalid periods',()=>{for(const x of ['2026-00','2026-13',['2026-12'],undefined])assert.equal(validBranchMonth(x),false);assert.equal(validBranchMonth('2026-12'),true);});
import { parsePlanningTarget, targetProgress } from '../src/lib/identity/branch-metrics.ts';
test('planning target validates input and permits overachievement',()=>{for(const v of ['0','-1','1.5','1e3','1000000',['25']])assert.equal(parsePlanningTarget(v),null);assert.equal(parsePlanningTarget('25'),25);assert.equal(targetProgress(30,25),120);assert.equal(targetProgress(0,null),null);});
test('a remaining shortfall cannot display 100 percent',()=>{assert.equal(targetProgress(999,1000),99);assert.equal(targetProgress(1000,1000),100);assert.equal(targetProgress(0,25),0)});
