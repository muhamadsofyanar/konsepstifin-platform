# STIFIn Mulia · V32 · 1.0.0-rc.6

Basis V31 fe342ba1. Fitur ini tidak otomatis mengaktifkan kiriman. Cabang GitHub untuk pemeriksaan adalah v32/email-stifin-mulia. Merge ke main bisa memicu deployment Coolify.

## Pemasangan
1. Simpan commit lama, cadangkan database dan uji pada staging dengan konfigurasi Mailketing khusus uji. Pastikan migrasi sebelumnya termasuk 014 dan 057 sudah diterapkan. Pastikan folder aplikasi yang dibangun memuat Dockerfile baru dan skrip worker.
2. Setelah deployment, periksa /api/health menunjukkan 1.0.0-rc.6. Di terminal aplikasi jalankan satu kali per database.

    IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 058-email-studio.sql

3. Sebagai Super Admin buka /admin/pengaturan#integrasi → Email otomatis & edukasi → Buka pengaturan email. Pastikan list dan pengirim benar. Mulai dari Member baru. Lihat pratinjau lalu gunakan Uji ke email saya. Tujuan uji selalu alamat akun Super Admin yang masuk, dengan batas jeda 30 detik. Status diterima API belum membuktikan email masuk inbox.
4. Periksa email uji di inbox dan spam. Bila sesuai, centang Aktifkan layanan dan simpan. Uji dengan pendaftaran baru. Tinjau riwayat setelah memuat ulang. Lakukan hal yang sama untuk tiap jenis. Jangan aktifkan pesan ganda dengan autoresponder serupa. Untuk peluncuran cukup mulai dari member dan akses gratis.
5. Setelah lolos uji staging, deploy commit teruji dan ulangi migrasi serta pengaturan pada produksi. Untuk menghentikan layanan, hilangkan centang dan simpan. Antrean tertunda untuk peristiwa itu dibatalkan. Proses yang sedang berjalan mungkin selesai. Untuk rollback nonaktifkan dahulu, pastikan antrean V32 kosong, lalu pulihkan commit V31. Tabel tambahan bisa dipertahankan.

## Layanan dan list

| Aktivitas | List rujukan V31 | Layanan V32 | Edukasi di Mailketing |
|---|---|---|---|
| Member baru | 96087 | Konfirmasi akun dan panduan | H+1 refleksi cara belajar |
| Produk gratis | 96088 | Akses Rp0 termasuk kupon penuh | H+1 latihan di rumah |
| Semua pemesan | 95072 | Pesanan LMS belum dibayar | 12 jam setelah bergabung, tentukan tujuan |
| Pembeli lunas | 95073 | Akses aktif setelah pelunasan | H+3 evaluasi belajar |

List yang ditampilkan mengikuti pengaturan V31. Layanan bersifat operasional, mengikuti aktivitas baru setelah diaktifkan, terlepas dari persetujuan promosi. Jangan masukkan iklan pada naskah layanan. Jeda 0–1440 menit, dengan waktu tambahan pemrosesan antrean. Pendaftaran memakai waktu pembuatan akun aktif dengan peran member. Pesanan simulasi dilewati. Pesanan dengan entri ledger atau instruksi pembayaran Moota yang masuk antrean tidak memicu konfirmasi pesanan baru. Bukti pembayaran Moota terpisah dari notifikasi akses. Perubahan naskah tidak mengubah isi yang sudah masuk antrean. Batas pemrosesan 72 jam dari kejadian. Status unknown perlu dicek di Mailketing sebelum memutuskan tindakan berikutnya.

Naskah edukasi hanya disimpan dan diekspor. Pilih Edukasi untuk Mailketing, salin subjek dan HTML. Di Mailketing pilih Autoresponder untuk list terkait, gunakan jeda di atas dan matikan Kirim ke Kontak yang Sudah Ada. Pastikan persetujuan kontak dan tautan unsubscribe bawaan berlaku. Tautan email manual juga perlu ditangani. Uji dengan alamat sendiri. Jangan aktifkan sambutan ganda. Tidak ada perubahan bagi list non-STIFIn atau WhatsApp.
