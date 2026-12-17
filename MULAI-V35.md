# V33–V35 · Pusat Pertumbuhan
Kandidat gabungan 1.0.0-rc.7. Basis GitHub main V32: 1ab6f9ce7618a15d1f1a20fe92baa8c4ed757a00.

## Apa yang ditambahkan
- V33 (P04/P05): `/akun/perjalanan` dari menu member serta ringkasan akun. Status akses/progres, pengajuan tes dan calon promotor dari data akun yang sedang aktif. Rekomendasi langkah berikut tanpa memaksa tes atau status mitra.
- V34 (P02/P07/P11): CTA layanan di Perjalanan Saya memakai UTM tetap. Pembuat tautan kampanye tes/promotor dengan saluran dan nama kampanye; agregat UTM CRM pada periode 7/30/90 hari. Tautan dibagikan oleh admin sendiri.
- V35 (P04/P07/P09/P11/P12): `/admin/pertumbuhan` khusus Super Admin. Cohort akun aktif baru per hari WIB, daftar milestone independen dan rasio terhadap cohort, referral pendaftaran, prioritas CRM dan pemantauan status sinkronisasi serta email layanan V32. Tautan ke ruang kerja lama.
- Tidak ada migrasi baru, tidak ada import data, perubahan jadwal, penambahan subscriber, pengiriman pesan, perubahan gateway, perubahan akses kelas, atau penerbitan materi. Worker dan autoresponder V32 tidak diubah.

## Definisi dan batasan
Cohort menghitung akun aktif ber-role member yang dibuat selama 7/30/90 hari kalender WIB, selain admin/super admin, bukan semua pengunjung. Satu akun muncul sekali pada setiap milestone; milestone boleh tumpang tindih. Akses/progres mengikuti grant aktif saat ini, akses berbayar membutuhkan order issued, saldo ledger cukup, bukan simulasi. Tes selesai adalah status CRM, bukan verifikasi tes resmi dan tidak mengubah role. Pengajuan terhubung melalui requestOwner pada history created, bukan email, nama atau telepon. Akun yang telah tes di luar platform tidak diasumsikan belum tes. Promotor aktif berarti role dan pemetaan akun yang ada; agenda dalam 7 hari WIB bukan jumlah tes resmi.

Angka UTM adalah pengajuan, bukan unique visitor, klik, member atau penjualan; parameter dapat diisi sendiri. Referral pendaftaran berasal dari tabel atribusi resmi. Antrean CRM memerlukan izin kontak, mengecualikan tutup/selesai, jangan hubungi/nomor tidak aktif, dan tidak berminat; buka CRM dan tinjau izin terkini sebelum menghubungi. Antrean dapat tumpang tindih. Status sinkronisasi seluruh waktu untuk konfigurasi list+fingerprint saat ini; status layanan dihitung dari dedupe V32, bukan bukti inbox. Jeda edukasi adalah acuan lokal, status live autoresponder tetap dari Mailketing. Tidak ada pengiriman tambahan maupun fallback. Statistik kunjungan anonim, open/click email dan follow-up seri baru adalah tahap lanjutan; jangan memasukkan data pribadi ke parameter UTM.

## Quality gate dan aktivasi
1. Pastikan CI pada PR lulus (unit, identity, network, Vitest, typecheck, build, smoke). Tidak perlu merge sebelum lulus.
2. Cadangkan DB, volume/storage dan catat commit/image V32 sehat. Staging gunakan salinan database tanpa kredensial pengiriman produksi; migrasi 009, 014, 044, 056, 057, 058 sudah diterapkan. Tidak perlu mengulang migrasi yang sudah terpasang.
3. Staging: login sebagai member, akun lain, admin biasa, dan Super Admin. Tamu dialihkan login, admin biasa tidak dapat membuka dashboard, data member hanya sesi sendiri. Periksa 320/390/1440 px. Validasi rasio terhadap data DB serta link katalog dan CRM. Uji klik CTA dan kirim satu pengajuan uji yang berizin di staging, cocokkan UTM. Pastikan tidak ada mutasi saat membuka dashboard atau membuat tautan.
4. Verifikasi regresi transaksi gratis/berbayar, refund, login, akses LMS, email V32 dan CRM. Jangan melakukan pembayaran atau kampanye sungguhan di staging.
5. Sesudah lulus, merge satu paket dan redeploy sekali. `/api/health` harus melaporkan `1.0.0-rc.7`. Buka kedua halaman dan cek Email Studio; tidak perlu perubahan pengaturan Mailketing. Amati periode pemakaian, antrean error, dan data nyata sebelum menambah otomatisasi.

## Rollback
Rollback kode/image ke V32 commit 1ab6f9ce7618a15d1f1a20fe92baa8c4ed757a00. Tidak ada skema baru untuk dihapus, tidak ada data yang dipindahkan. Pesanan, grant, CRM, unsubscribe dan konfigurasi 057/058 tetap utuh. Jika deployment otomatis aktif, pastikan backup dan verifikasi staging sebelum merge.
