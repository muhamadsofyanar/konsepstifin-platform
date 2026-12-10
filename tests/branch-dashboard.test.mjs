import test from 'node:test';
import assert from 'node:assert/strict';
import { IdentityStore } from '../src/lib/identity/store.ts';
import { memberLinks } from '../src/lib/portal-ui.ts';
test('branch dashboard binds manager and requires active assignment and role in SQL', async()=>{
 const store=new IdentityStore(async(sql,params)=>{assert.deepEqual(params,['manager-id']);assert.match(sql,/a\.user_id=\$1 AND a\.active=true/);assert.match(sql,/r\.role='branch_manager'/);assert.match(sql,/p\.branch_code=b\.code/);return [{code:'A',promoter_count:2}];});
 assert.deepEqual(await store.branchDashboard('manager-id'),[{code:'A',promoter_count:2}]);
});
test('branch dashboard menu only for explicit role',()=>{assert.ok(memberLinks(['branch_manager']).some(x=>x.href==='/akun/cabang'));assert.ok(!memberLinks(['promoter']).some(x=>x.href==='/akun/cabang'));});
test('partner report scopes all aggregates and excludes simulated orders',async()=>{const store=new IdentityStore(async(sql,params)=>{assert.deepEqual(params,['manager','2026-12-01','2026-12-31']);assert.match(sql,/a.user_id=\$1 AND a.active=true/);assert.match(sql,/NOT o.is_simulation/);assert.match(sql,/JOIN learning_purchases lp ON lp.partner_user_id=s.user_id/);return [];});assert.deepEqual(await store.branchPartnerActivity('manager','2026-12-01','2026-12-31'),[]);});
