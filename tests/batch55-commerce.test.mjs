import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('homepage scoped visual refresh',()=>{assert.match(read('src/app/page.tsx'),/commerce-home/);assert.match(read('src/app/components/commerce-focus.css'),/\.commerce-home/);});
test('collection counts use active grants, with purchases scoped to orders',()=>{
 const s=read('src/app/belajar/portal.tsx');
 for(const x of ["tab==='classes'&&!loading&&!accountError","activeGrants = grants.filter(g => learningAccess(g).active)",'{activeGrants.length} akses aktif','grants.length-activeGrants.length','Belum lunas ({unpaid.length})'])assert.ok(s.includes(x),x);
 assert.doesNotMatch(s,/lr-member-summary/);
});
test('salespage links to checkout and owned access',()=>{const s=read('src/app/produk/[...identifier]/page.tsx');assert.ok(s.includes('productPath(product)+"?checkout=1"'));assert.ok(!s.includes('lr-checkout-steps'));assert.ok(read('src/app/produk/product-checkout.tsx').includes('ks-order-steps'));});
test('responsive classroom and ebook styles',()=>{const s=read('src/app/belajar/learning.css');for(const x of ['lr-classroom-layout','lr-ebook-reader iframe','lr-member-summary','@media(max-width:700px)'])assert.ok(s.includes(x));});
