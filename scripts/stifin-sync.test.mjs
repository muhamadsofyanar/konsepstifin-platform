import {test} from 'node:test';
import assert from 'node:assert/strict';
import {synchronize} from './stifin-sync.mjs';
const env={STIFIN_SYNC_CONFIRM:'yes',STIFIN_AUDIT_BRANCH:'JML-CAB-62',STIFIN_AUDIT_MONTH:'2026-11'};
test('requires confirmation before fetch',async()=>{await assert.rejects(synchronize({},()=>assert.fail(),()=>assert.fail()),/confirmation/)});
test('stores only aggregate and deduplicates',async()=>{let saved;const row={KodeID:'BKS-HRA-40-2611-9999',Nama:'Synthetic'};await synchronize(env,x=>{saved=x},async()=>Response.json({Pesan:'Success',data:[row,row]}));assert.equal(saved.result.validUnique,1);assert.equal(saved.result.duplicates,1);assert.ok(!JSON.stringify(saved).includes('Synthetic'));});
test('records failure without raw error',async()=>{let saved;await synchronize(env,x=>{saved=x},async()=>{throw Error('secret')});assert.deepEqual(saved.result,{ok:false,reason:'probe-failed'});});
