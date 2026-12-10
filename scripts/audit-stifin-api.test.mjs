import {test} from 'node:test';
import assert from 'node:assert/strict';
import {probe} from './audit-stifin-api.mjs';
const env={STIFIN_AUDIT_BRANCH:'JML-CAB-62',STIFIN_AUDIT_MONTH:'2026-11'};
test('aggregate only, documented endpoint',async()=>{const row={KodeID:'BKS-HRA-40-2611-9999',Nama:'Synthetic'};const r=await probe(env,async(url,opts)=>{assert.match(url,/repHasCab\/1\/2026-11-1\/2026-11-30\/JML-CAB-62$/);assert.equal(opts.redirect,'error');return Response.json({Pesan:'Success',data:[row,row,null]});});assert.deepEqual(r,{ok:false,received:3,validUnique:1,invalid:1,duplicates:1});});
test('rejects incomplete auth',async()=>{await assert.rejects(probe({...env,STIFIN_API_AUTH_HEADER:'Authorization'},()=>{throw Error('must not fetch')}),/Incomplete/);});
test('reports HTTP error without body',async()=>{assert.deepEqual(await probe(env,async()=>new Response('secret',{status:401})),{ok:false,httpStatus:401});});
test('rejects untrusted API host before sending credentials',async()=>{
 await assert.rejects(probe({STIFIN_AUDIT_BRANCH:'JML-CAB-62',STIFIN_AUDIT_MONTH:'2026-11',STIFIN_API_BASE:'https://example.com/api'},()=>assert.fail()),/Invalid API base/);
});
