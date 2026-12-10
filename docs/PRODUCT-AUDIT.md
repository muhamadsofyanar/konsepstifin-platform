# Audit produk parsial
Sumber: scripts/migrations/028-education-catalog-drafts.sql hingga 042-product-access-copy.sql; src/lib/learning-service.ts; src/app/admin/kelas/product-editor.tsx. Jenis lokal: course, ebook, webinar, consultation, bundle; layanan legacy memakai source_product_key. Inventaris produksi (ID, harga, isi, status aktual) belum dapat diverifikasi. Tidak ada produk baru atau publikasi otomatis. Gunakan inventaris admin existing untuk ekspor aktual setelah verifikasi akses.


## V93 Partial 3
Editor now counts distinct populated published lessons; actual production inventory unverified.
