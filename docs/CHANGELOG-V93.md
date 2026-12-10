# V93 partial — perubahan aktual
- src/lib/learning-service.ts: arsip produk dan materi, validasi publikasi massal.
- src/lib/product-readiness.ts: helper bersama untuk menghitung materi terbit unik dan berisi.
- src/app/admin/kelas/learning-admin.tsx: label dan konfirmasi arsip.
- tests/learning/service.test.ts: regresi arsip dan publikasi.
- scripts/smoke-release.mjs: kontrak arsip.
- docs: laporan parsial dan panduan.
Tidak ada route, migration, dependency, environment variable baru atau file source yang dihapus. API action lama dipertahankan untuk kompatibilitas; hasil delete sekarang archived. Tidak ada perubahan integrasi eksternal.
