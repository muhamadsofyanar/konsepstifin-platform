# KonsepSTIFIn • 60 langkah menuju rilis gabungan

16 Desember 2026 • Urutan kerja dan uji penerimaan. Tanda centang hanya untuk hasil lokal yang ada dalam paket. Gunakan akun uji di staging untuk langkah yang melibatkan transaksi dan data orang.

## P00 • Baseline dan bukti
- [x] 01. Gabungkan RC16 dengan V29 dan pertahankan audit-launch.mjs.
- [x] 02. Pisahkan 11 judul yang diketahui dari 53 temuan pola.
- [x] 03. Periksa migrasi 040 untuk URL video contoh dan 050 untuk outline.
- [ ] 04. Bandingkan repository aktif dengan V29 dan pertahankan perubahan khusus server.
- [ ] 05. Pulihkan cadangan ke staging dan bandingkan jumlah produk, pesanan serta akses.
- [ ] 06. Simpan hasil kedua audit sebelum mengubah konten.

## P02 • Calon peserta
- [x] 07. Tampilkan panduan sendiri, keluarga dan rombongan.
- [x] 08. Arahkan keluarga ke promo hanya saat skema aktif tersedia.
- [x] 09. Hubungkan kebutuhan kelompok ke pencarian promotor.
- [ ] 10. Cek satu harga dari landing sampai ringkasan pesanan.
- [ ] 11. Pastikan tombol bantuan menggunakan nomor cabang yang disetujui.
- [ ] 12. Uji halaman pada lebar 360 piksel dan navigasi keyboard.

## P03 • Transaksi
- [x] 13. Tambahkan jalan memeriksa transaksi lama sebelum memesan.
- [ ] 14. Pastikan akun lama dapat masuk dan kembali ke produk.
- [ ] 15. Uji produk gratis tanpa membuat tagihan.
- [ ] 16. Uji Moota dan Doit di lingkungan simulasi sesuai gateway aktif.
- [ ] 17. Kirim ulang notifikasi uji yang sama dan pastikan hanya satu aktivasi.
- [ ] 18. Cocokkan satu transaksi dengan ledger dan hak akses.

## P04 • Member
- [x] 19. Tampilkan bantuan ketika akses belum muncul.
- [x] 20. Hubungkan ke Pembelian dan Bantuan di portal lama.
- [ ] 21. Cek pembeli kedua tidak bisa membuka kelas pembeli pertama.
- [ ] 22. Bandingkan akses sebelum dan setelah kedaluwarsa.
- [ ] 23. Uji unduh ebook privat dan satu bundel dengan dua kelas.
- [ ] 24. Tutup lalu buka kembali materi untuk memeriksa progres.

## P05 • Konten dan admin
- [x] 25. Susun sebelas naskah pendamping dari judul yang diketahui.
- [x] 26. Kembangkan 280 latihan dari 40 silabus dengan kasus per kelas.
- [x] 27. Tambahkan filter penanda editorial pada daftar materi.
- [x] 28. Muat usulan hanya untuk judul dan kelas yang sama.
- [x] 29. Cegah penyimpanan terbit yang memuat catatan internal lewat saveLesson.
- [x] 30. Saring pilihan massal sebelum permintaan pertama.
- [ ] 31. Pisahkan video sementara, teks draf dan arsip dalam hasil audit server.
- [ ] 32. Cocokkan setiap temuan dengan silabus dan bahan pengajar yang sah.
- [ ] 33. Edit usulan yang relevan, simpan sebagai draf dan baca ulang sebagai peserta uji.
- [ ] 34. Periksa efek materi wajib pada progres lama sebelum publikasi.
- [ ] 35. Putar video awal, tengah dan akhir serta periksa izin akses.
- [ ] 36. Ulangi audit setelah persetujuan pengajar dan catat pengecualian.

## P06–P07 • Mitra dan promotor
- [x] 37. Sediakan empat pesan pembuka berdasarkan tujuan percakapan.
- [x] 38. Hubungkan ke produk promosi untuk mengambil referral.
- [x] 39. Sediakan pilihan tahapan sebelum dan sesudah tes atau WSL 1.
- [ ] 40. Uji salin pesan di Chrome Android dan penolakan izin clipboard.
- [ ] 41. Pastikan tautan membawa kode mitra sampai checkout.
- [ ] 42. Periksa komisi simulasi tidak muncul sebagai saldo riil.
- [ ] 43. Uji affiliate yang mendaftar promotor dengan akun sama.
- [ ] 44. Verifikasi peran baru hanya diberikan setelah persetujuan.

## P09 • Kepala cabang
- [x] 45. Hitung selisih tes dari target dan realisasi tersedia.
- [x] 46. Hindari pembagian ketika jumlah akun aktif nol.
- [x] 47. Tampilkan agenda koordinasi mingguan saat ada selisih.
- [ ] 48. Cocokkan angka dengan laporan bulan yang dipilih.
- [ ] 49. Konfirmasi jumlah promotor yang benar-benar bersedia melayani.
- [ ] 50. Periksa data cabang lain tidak terlihat oleh BM tanpa penugasan.

## P10–P13 • Rilis dan pengukuran
- [x] 51. Jalankan tes Node tingkat atas dan catat hasil.
- [x] 52. Uji pemilih paket, salinan pesan dan checkout.
- [x] 53. Kompilasi build produksi lokal.
- [ ] 54. Bangun ulang dari hasil penggabungan pada branch staging.
- [ ] 55. Pastikan container memuat postgres dan scripts/editorial/usulan.json.
- [ ] 56. Catat commit pemulihan dan uji rollback staging.
- [ ] 57. Deploy satu commit setelah pengecekan P0 lulus.
- [ ] 58. Pastikan login, katalog, checkout dan kelas terbuka pada server.
- [ ] 59. Bandingkan jumlah permintaan jadwal, tes terlaksana dan calon promotor per pekan.
- [ ] 60. Tinjau rasio pesanan lunas ke akses aktif dan tindak lanjuti pengecualian.
