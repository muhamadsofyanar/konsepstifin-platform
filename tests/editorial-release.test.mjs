import test from 'node:test';
import assert from 'node:assert/strict';
import {editorialMarker,countReadyCourseLessons} from '../src/lib/product-readiness.ts';
test('Catatan internal dan media pratinjau tidak dihitung siap',()=>{
 const bodies=['Draf editorial: cek','Video sementara untuk uji tampilan','Judul\n\nOutline sesi\n1. Isi','Lorem ipsum','Materi latihan sementara untuk kelas'];
 for(const b of bodies) assert.ok(editorialMarker(b));
 assert.equal(countReadyCourseLessons([...bodies,'Latihan menyusun keputusan'].map((body,i)=>({kind:'text',state:'published',body,title:String(i)}))),1)
});
import {review} from '../scripts/audit-release.mjs';
import {readFileSync} from 'node:fs';
test('Audit memisahkan usulan, tautan kosong, dan video berulang',()=>{
 const a={kelas:'Akses Couple',judul:'Tujuan Akses Couple',jenis:'text',status:'draft',body:'Draf editorial: cek'};
 const b={jenis:'video',status:'published',url:'https://example.com/v'};
 const out=review([a,{...a,kelas:'Kelas berbeda'},b,b,{...b,url:null}]);
 assert.deepEqual(out.map(r=>r.usulan),[true,false,false,false]);
 assert.equal(out[2].catatan,'video berulang');
 assert.equal(out[3].catatan,'format URL');
});
test('Usulan unik per kelas dan judul',()=>{
 const rows=JSON.parse(readFileSync(new URL('../scripts/editorial/usulan.json',import.meta.url)));
 assert.equal(new Set(rows.map(r=>JSON.stringify([r.course,r.title]))).size,291);
 for(const row of rows)assert.ok(row.body.length>200&&!editorialMarker(row.body));
});
