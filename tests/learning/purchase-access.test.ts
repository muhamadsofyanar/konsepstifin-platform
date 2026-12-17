import {expect,it} from 'vitest';
import {purchaseAccess} from '../../src/lib/purchase-access';

const bundle={product_id:99,snapshot:{kind:'bundle',bundleCourses:[{productId:1},{productId:2}]}};
it('distinguishes unissued, incomplete, active and inactive bundle grants',()=>{
 expect(purchaseAccess({...bundle,order_grants:[]})).toMatchObject({state:'waiting',expected:2,issued:0,active:0});
 expect(purchaseAccess({...bundle,order_grants:[{product_id:1,status:'active'}]})).toMatchObject({state:'incomplete',expected:2,issued:1,active:1});
 expect(purchaseAccess({...bundle,order_grants:[{product_id:1,status:'active'},{product_id:2,status:'active'}]})).toMatchObject({state:'active',expected:2,issued:2,active:2});
 expect(purchaseAccess({...bundle,order_grants:[{product_id:1,status:'active'},{product_id:2,status:'suspended'}]})).toMatchObject({state:'inactive',expected:2,issued:2,active:1});
});
it('does not count unrelated grants or report an expired grant as active',()=>{
 const p={product_id:4,snapshot:{kind:'course'}};
 expect(purchaseAccess({...p,order_grants:[{product_id:3,status:'active'}]}).state).toBe('waiting');
 expect(purchaseAccess({...p,order_grants:[{product_id:4,status:'active',expires_at:'2020-01-01'}]}).state).toBe('inactive');
 expect(purchaseAccess({...p,order_grants:[{product_id:4,status:'active'}]})).toMatchObject({state:'active',productId:4});
});
it('treats a service as not requiring class grants and missing data as unknown',()=>{
 expect(purchaseAccess({snapshot:{kind:'service'}}).state).toBe('service');
 expect(purchaseAccess(bundle).state).toBe('unknown');
 expect(purchaseAccess({snapshot:{kind:'bundle',bundleCourses:[]},order_grants:[]}).state).toBe('unknown');
});
