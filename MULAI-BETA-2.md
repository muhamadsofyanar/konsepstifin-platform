# Konsep STIFIn 0.12.0-beta.2
13 Desember 2026 | Kandidat rilis dari ZIP pengguna, belum dipasang di server.

## Cara memakai

1. Superadmin membuka /admin/pengaturan#akses-cabang. Periksa kode cabang dan pengelola sebelum mengaktifkan penugasan. Daftar hanya menampilkan akun yang cocok dengan manager_code, promoter_code, dan profil di cabang yang sama. Perubahan tercatat pada platform_admin_audit. Menonaktifkan akses hanya mencabut penugasan cabang terpilih. Peran BM tetap ada untuk penggunaan lintas cabang. Verifikasi lagi penugasan jika ada pergantian pengelola.
2. Buka /akun/cabang. Pilih bulan, lalu buka Atur target bersama cabang. Isi tiga angka antara 1 dan 999999 dan simpan. Semua pengelola aktif cabang tersebut melihat versi terakhir. Riwayat disimpan di platform_branch_goals beserta waktu dan ID penulis. Simulasi tetap bersifat sementara.
3. Periksa tanggal sinkronisasi. Saat halaman pertama dibuka, angka tes berasal dari sinkronisasi tersimpan. Tombol Periksa laporan terbaru meminta laporan untuk bulan terpilih tanpa menulis ulang cache. Bila respons tidak lengkap, persentase tidak dihitung. Tanda garis berarti data belum tersedia. Periode mengikuti WIB.
4. Promotor dan affiliate membuka /akun/mitra. Di Marketing Kit pilih layanan atau edukasi, kanal, dan nama kegiatan tanpa data pribadi. Periksa tujuan dan pesan sebelum membagikan. Parameter kampanye berada pada tautan tujuan awal. Atribusi referral tetap mengikuti aturan server. UTM tidak dijamin bertahan saat berpindah halaman.
5. Member membuka /akun untuk melanjutkan belajar dan memilih latihan keluarga, pendidikan, kerja tim, atau pengembangan diri. Pilihan latihan berlaku pada tampilan saat ini. Isi artikel mengikuti publikasi yang tersedia.
6. Admin memeriksa nomor bisnis di pengaturan StarSender. Konfirmasi pengajuan memakai nomor konfigurasi yang valid. Jika kosong atau tidak valid, nomor cadangan lama digunakan. Pesan hanya dikirim setelah tindakan pengguna.

## Membaca hasil cabang

- Tes tercatat memakai sertifikat unik dari laporan. Transaksi dan akun aktif tidak dianggap tes selesai.
- Promotor baru berarti profil promotor dibuat pada periode terpilih. Impor massal bisa menaikkan angka ini. Belum ada pengukuran tes pertama per promotor.
- Member referral belajar menghitung akun unik yang menyelesaikan setidaknya satu materi sesudah pendaftaran lewat promotor cabang pada periode penyelesaian. Member tanpa referral dan pembaca artikel anonim tidak dihitung.
- Pengajuan dihitung dari formulir referral promotor, terpisah dari registrasi dan penerimaan. Status baru mencakup kedua jenis pengajuan.
- Pemetaan profil saat ini dipakai untuk laporan digital, pengajuan dan belajar. Mutasi promotor dapat mengubah angka historis. Jangan gunakan angka ini sebagai dasar pembagian komisi lintas cabang.
- Belum tersedia rekonstruksi historis mutasi, pelacakan jadwal menyeluruh, otomatisasi pesan baru, atau pemeringkatan tes per promotor. P10-12 menunggu izin dan data resmi. Belum ada klaim peningkatan penjualan.

## Pemasangan terkontrol

Gunakan Node.js 24. Periksa commit server dan riwayat migrasi dahulu. Buat cadangan PostgreSQL dan storage serta uji pemulihan pada salinan. Bandingkan konfigurasi dengan .env.example. Jangan menyalin rahasia ke repositori.

Untuk instalasi yang sudah sesuai hingga migrasi 042, jalankan pada salinan staging dengan DATABASE_URL yang ditetapkan oleh pengelola.

```sh
npm ci
IDENTITY_ADMIN_CONFIRM=yes npm run migration:apply -- 043-branch-goals.sql
npm run typecheck
npm run build
```

Migrasi 043 menambahkan tabel riwayat target, indeks, dan kolom lead_type jika belum ada. Nilai awal lead_type mengikuti default CRM. Periksa klasifikasi data lama setelah inisialisasi CRM. Jika basis data masih tertinggal, tinjau migrasi yang belum terpasang satu per satu. Beberapa migrasi lama memublikasikan atau mengubah konten. Hindari menjalankan ulang seluruh migrasi pada instalasi lama. Pembuatan indeks dapat menahan penulisan pada tabel besar.

Gunakan Dockerfile bawaan hanya setelah staging lulus. Periksa /api/health untuk versi, /api/ready, login, akses cabang, pengajuan, nomor layanan, kelas dan transaksi simulasi. Tidak ada perubahan server yang dijalankan dari paket ini.

Jika terjadi masalah, kembalikan image aplikasi sebelumnya. Pertahankan tabel target dan indeks tambahan saat rollback awal untuk menjaga riwayat. Pulihkan cadangan hanya menurut prosedur operator setelah rekonsiliasi transaksi sejak backup.

## Uji lokal

```sh
npm run test:unit:node
npm run test:identity
npm run test:network
npm run test:scripts
npm test
export SMOKE_PG_BIN="$(pg_config --bindir)"
node scripts/test-integration.mjs
npm run test:smoke
```

Gunakan pengguna non-root, PostgreSQL lokal dengan initdb dan pg_ctl serta direktori sementara yang dapat ditulis. Kedua perintah terakhir membuat basis data sementara yang terpisah. Jangan arahkan TEST_DATABASE_URL ke data produksi. Tanpa SMOKE_PG_BIN, smoke memakai PGlite yang pada pengujian bersamaan dengan worker pernah menghasilkan HTTP 503 dan 401. Uji PostgreSQL terpisah berhasil. Lihat docs/BETA2-VERIFIKASI.md.
