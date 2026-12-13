# Verifikasi lokal 0.12.0-beta.2

Basis kerja adalah konsepstifin-platform-main.zip. Tidak ada koneksi produksi. Node 24, Next.js 16, data sintetis.

| Kelompok | Lulus | Catatan |
|---|---:|---|
| Unit Node | 181 | Termasuk tautan katalog |
| Identitas | 79 | Termasuk migrasi, target lintas cabang, batas WIB, aktivasi dan pencabutan |
| Jaringan | 7 | Impor dan pemetaan |
| Skrip Node | 7 | Dijalankan terpisah dari Vitest |
| Vitest | 441 | Enam tes DB dilewati pada putaran ini |
| Integrasi PostgreSQL | 6 | Enam tes yang dilewati kemudian dijalankan dengan basis data sementara |
| Total | 721 | Tidak menghitung ulang tes terarah |

Build Next dan pemeriksaan tipe lulus. Smoke standalone lulus pada PostgreSQL lokal dengan data sintetis, termasuk alur referral, akses kontak, pembayaran sebagian dan penuh, pesanan berulang, komisi, refund, hak unduh, sertifikat, dan pemulihan worker. Pada simulasi socket PGlite sebelumnya, alur voucher dan pesanan tidak stabil. Belum diuji pada Docker atau beban produksi.

Chromium lokal dengan akun contoh berhasil membuka halaman publik dan pengaturan pada 390 piksel. Superadmin mengaktifkan BM, membuka dashboard, menyimpan target dan memuat ulang nilai tes 35. Lebar dokumen BM sesuai viewport 360, 390, 768 dan 1440 piksel. Pengujian ini juga menemukan masalah konversi parameter boolean pada driver PostgreSQL yang telah dikoreksi dan diuji ulang.

Tidak dilakukan pengiriman pesan, pembayaran nyata, sinkronisasi API STIFIn produksi, atau deployment. Laporan tersimpan dan simulasi tidak mengukur dampak pada bisnis.
