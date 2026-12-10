import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
test('retired canvas routes and navigation are absent',()=>{
 for(const path of ['src/app/admin/canvas','src/app/api/admin/canvas','src/app/api/account/canvas','src/app/c']) assert.equal(existsSync(path),false);
 assert.doesNotMatch(readFileSync('src/app/admin/portal-navigation.tsx','utf8'),/\/admin\/canvas/);
});
test('partner storefront retains referral links without canvas lookup',()=>{
 const s=readFileSync('src/app/etalase-mitra/page.tsx','utf8');assert.match(s,/\/r\//);assert.doesNotMatch(s,/promotion_affiliate_canvases/);
});
