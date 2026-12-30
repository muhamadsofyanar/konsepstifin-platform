import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('landing routes to learning and recruitment',()=>{const s=read('src/app/page.tsx');for(const route of ['jenis=course','jenis=ebook','/jadi-promotor'])assert.ok(s.includes(route));});
test('catalog checkout anchor and access flow',()=>{assert.ok(read('src/app/belajar/portal.tsx').includes("+'?checkout=1'"));assert.ok(read('src/app/produk/product-checkout.tsx').includes('id="checkout"'));});
test('class completion keeps the next step focused on learning',()=>{const s=read('src/app/belajar/kelas/[id]/classroom.tsx');assert.ok(s.includes('finished&&total>0'));assert.ok(s.includes('<NextCourse '));assert.ok(s.includes('Kembali ke koleksi'));assert.ok(!s.includes('href="/jadi-promotor"'));});

test('catalog separates purchase and salespage actions',()=>{const s=read('src/app/belajar/portal.tsx');assert.ok(s.includes('lr-catalog-actions'));assert.ok(s.includes('Beli sekarang'));assert.ok(s.includes('Lihat materi') && s.includes('href={productPath(p)}') && s.includes('?checkout=1'));});

test('ebook preview retains authenticated file route',()=>{const s=read('src/app/api/learning/files/[id]/route.ts');for(const x of ['learningGuard(request)','s.material(g.principal!.userId, id)','safePrivatePath','private, no-store',"extension === '.pdf'"])assert.ok(s.includes(x));const classroom=read('src/app/belajar/kelas/[id]/classroom.tsx');
  assert.ok(classroom.includes('from "../../../akun/study/reader"'));
  assert.match(classroom, /<Reader\b[^>]*lesson=\{Number\(material\.id\)\}/);
  const reader=read('src/app/akun/study/reader.tsx');
  assert.match(reader, /["']\/api\/learning\/files\/["']\s*\+\s*lesson\s*\+\s*["']\?view=inline["']/);
  assert.match(reader, /<iframe\b[^>]*src=\{source\}/);
});
test('dedicated checkout preserves server ownership check',()=>{const s=read('src/app/produk/[...identifier]/page.tsx');assert.ok(s.includes("(await searchParams).checkout === '1'"));assert.ok(s.includes('owned={owned}'));});
