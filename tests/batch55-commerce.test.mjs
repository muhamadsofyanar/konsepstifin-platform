import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('homepage scoped visual refresh',()=>{assert.match(read('src/app/page.tsx'),/commerce-home/);assert.match(read('src/app/components/commerce-focus.css'),/\.commerce-home/);});
test('member summary uses actual account counts',()=>{const s=read('src/app/belajar/portal.tsx');for(const x of ['summary?.products','summary?.active','summary?.unpaid','summary?.purchases','!loading&&!accountError'])assert.ok(s.includes(x));});
test('salespage links to checkout and owned access',()=>{const s=read('src/app/produk/[...identifier]/page.tsx');assert.ok(s.includes('productPath(product)+"?checkout=1"'));assert.ok(s.includes('lr-checkout-steps'));});
test('responsive classroom and ebook styles',()=>{const s=read('src/app/belajar/learning.css');for(const x of ['lr-classroom-layout','lr-ebook-reader iframe','lr-member-summary','@media(max-width:700px)'])assert.ok(s.includes(x));});
