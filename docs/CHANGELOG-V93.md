# V93 partial — perubahan aktual
- src/lib/learning-service.ts: arsip produk dan materi, validasi publikasi massal.
- src/lib/product-readiness.ts: helper bersama untuk menghitung materi terbit unik dan berisi.
- src/app/admin/kelas/learning-admin.tsx: label dan konfirmasi arsip.
- tests/learning/service.test.ts: regresi arsip dan publikasi.
- scripts/smoke-release.mjs: kontrak arsip.
- docs: laporan parsial dan panduan.
Tidak ada route, migration, dependency, environment variable baru atau file source yang dihapus. API action lama dipertahankan untuk kompatibilitas; hasil delete sekarang archived. Tidak ada perubahan integrasi eksternal.

## Siklus 2 — Access dan LMS
- learning-service.ts: syllabus membatasi metadata privat ke grant aktif; preview hanya untuk produk terbit bagi non-pembeli; preview produk arsip ditolak bagi non-pembeli.
- learning-presentation.ts: label webinar, konsultasi, bundel; portal.tsx memakai helper progres yang sama dengan classroom.
- tests/v93-access-presentation.test.mjs: tiga unit test baru; tests/learning/service.test.ts dan learning-presentation.test.ts: regresi integrasi dan label.
- Tidak ada migrasi, dependency, route, environment variable baru atau penghapusan file. Tidak ada perubahan kebijakan pembayaran/referral.


## V93 Partial 3
Editor: readiness count aligned, bundle access copy enabled, archived ebook files excluded from default selection. Service: preserve existing file state on product archive, validate published file path, return saved access copy. Classroom: ebook next-step links.
