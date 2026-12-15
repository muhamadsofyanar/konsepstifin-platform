import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('product editor retains save action and adds preview',()=>{const s=read('src/app/admin/kelas/product-editor.tsx');assert.match(s,/actionName="product.save"/);assert.match(s,/Pratinjau kartu produk dan penawaran/);});
test('admin filters products and materials independently',()=>{const s=read('src/app/admin/kelas/learning-admin.tsx').replace(/\s+/g,'').replaceAll('"',"'");assert.match(s,/publication==='all'\|\|p.state===publication/);assert.match(s,/lessonProduct==='all'\|\|String\(l.product_id\)===lessonProduct/);});
test('member growth links are signed-in only',()=>{const s=read('src/app/belajar/portal.tsx');assert.match(s,/signedIn&&tab==='classes'&&<section className="lr-card"><h2>Langkah berikutnya/);assert.match(s,/href="\/jadi-promotor"/);});
