# Quality gate
Uji registrasi/login, upgrade role tanpa akun baru, merge konflik dan rollback, akses lintas cabang ditolak, checkout gratis/berbayar, webhook duplikat, akses belum bayar/expired ditolak, progres dan resume, referral dan komisi tanpa duplikasi, refund/payout sesuai aturan, sync timeout/invalid/duplicate/partial response, scheduler concurrency, ekspor scoped, migrasi pada salinan DB, build, healthcheck dan smoke test. Catat expected/actual, bukti, commit, status. Jangan deploy bila gate kritis gagal.

## V33–V35
Tambahkan fixture PGlite dan tes halaman: akun lain tidak terhitung sebagai pengajuan sendiri, cohort mengecualikan admin/nonaktif/lama, deduplikasi riwayat, transaksi simulasi/refund tidak dihitung lunas, status izin email akurat, status gagal bukan sukses, periode invalid default 30, data gagal bukan nol, pengguna selain superadmin tidak memuat query agregat. Pembuat tautan hanya menerima tujuan/saluran tetap dan slug kampanye tervalidasi. Uji staging mengikuti [arsip MULAI-V35.md](https://github.com/muhamadsofyanar/konsepstifin-platform/blob/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac/MULAI-V35.md).

## V36–V40
Uji tepat empat list dan 20 subjek unik, hari setelah email V32, validasi HTML dan sandbox editor, tidak ada fetch saat edit; segmentasi eksklusif dan jumlah consent, queue hanya lead berizin dan belum ditutup, urutan tenggat, status data tidak tersedia. Agenda tanggal WIB lintas bulan, scope user, batas tujuh hari, duplikasi checklist tidak dihitung, BM aktif hanya cabang penugasan aktif, akun nonaktif tidak dihitung, server menolak role salah. Uji smoke rute baru dan regresi lama; staging sesuai [arsip MULAI-V40.md](https://github.com/muhamadsofyanar/konsepstifin-platform/blob/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac/MULAI-V40.md).

## V41–V50
Uji kapasitas tepat, promo dan harga tidak pasti, UTM allowlist, catatan editable tanpa submit otomatis. Agregasi satu lead meski beberapa order, tidak menghitung simulated/cancelled/refunded sebagai lunas, receipt net; cek status data gagal. Role guard superadmin, owner scope calon promotor, grant/refund, role+mapping, BM 30 hari dan scope lama. Smoke HTTP kalkulator, konversi, jalur member/promo dan regresi. Staging sesuai [arsip MULAI-V50.md](https://github.com/muhamadsofyanar/konsepstifin-platform/blob/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac/MULAI-V50.md).

## V51–V55
Uji q literal, karakter berbahaya, identitas snapshot, scope lead, filter settlement net dan simulasi. Uji bundle parsial, replay, refund, hak pembelian terpisah dari pembelian lain dan akun lain. Uji order detail superadmin vs admin biasa/tamu, email scoped order dan list status per akun. Uji filter referral dan akses komisi, status data hilang/consent dicabut. Gate staging/produksi [arsip MULAI-V55.md](https://github.com/muhamadsofyanar/konsepstifin-platform/blob/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac/MULAI-V55.md).

## 29 Desember 2026 WIB · P01–P07, P11–P13 · Satu rilis dashboard

1. Uji member biasa, promotor, admin dan akun multiperan terpisah pada 320/390/1024/1440 px. Pada ponsel pastikan lima tujuan, tombol Menu, kembali, keyboard dan mode fokus tidak menumpuk. Desktop tetap memakai menu lengkap. Coba filter kontak dan halaman kedua sebagai promotor.
2. Gunakan data uji untuk membuka undangan, daftar, masuk dan sampai ke filter gratis. Buka produk gratis dan produk berbayar dengan seluruh metode dinonaktifkan. Pastikan tidak ada permintaan checkout tanpa kupon. Jangan gunakan uang sungguhan.
3. Uji e-book satu dan banyak berkas, PDF asli dan pas lebar, simpan halaman, buka kembali, putar YouTube contoh, periksa layar penuh, ganti materi, periksa catatan serta progres. Verifikasi langsung pada Android dan iOS sebelum menyatakan kompatibilitas perangkat.
4. Periksa tautan biaya dan formulir konsultasi. Pastikan izin dihubungi wajib dan tidak ada pengiriman otomatis. Uji tiga variasi pengingat dengan outbox lokal, opt-out dan deduplikasi. Bandingkan angka konversi 7/30/90 hari dengan akun uji termasuk duplikat lead. Admin biasa tidak boleh mengakses laporan super admin.

## 30 Desember 2026 WIB · P04/P05/P07/P12/P13 · Verifikasi sebelum rilis

1. Akun uji baru, simpan atau lewati pilihan awal. Periksa satu pintasan latihan, centang latihan dan muat ulang kalender tujuh hari WIB. Periksa prioritas saat ada tagihan.
2. Periksa agenda terdekat milik sendiri dan tautan pesan. Buka tiap tahap promotor. Pengajuan atau akses WSL saja tidak membuka peran.
3. Pada HP buka PDF privat dengan Pas lebar, perbesar dan pindah dua halaman. Tunggu status tersimpan, tutup, buka lagi. Coba PDF asli dan penanda manual. Periksa kegagalan koneksi dan akses akun lain.
4. Periksa YouTube contoh dan materi terkunci. Buka rekomendasi bacaan. Pastikan kelas aktif yang belum selesai didahulukan dan harga kosong tidak muncul gratis.
5. Verifikasi agregat konversi dengan super admin dan penolakan untuk peran lain. Pada staging periksa cache BuildKit, startup worker, akses tulis storage dan healthcheck. Catat waktu build pertama dan ulang.

## 30 Desember 2026 WIB · P04/P05/P12 · Fokus belajar

1. Gunakan akun uji untuk membuka kelas berisi video contoh, video utama, dan file video. Pastikan tidak ada tautan tambahan ke YouTube. Uji jeda, buka ulang, layar penuh, galat dan coba lagi di perangkat fisik. Bedakan kontrol bawaan penyedia dari tombol aplikasi.
2. Buka buku pada HP dan desktop. Geser di 100%, 125% dan batas halaman. Pastikan gulir vertikal tidak mengubah halaman. Buka kembali setelah penanda tersimpan. Uji favorit, catatan, PDF asli, mode gelap serta jalur pemulihan saat render gagal.
3. Coba Beranda, Belajar, Jelajahi, Kabar, Saya. Periksa menu aktif pada halaman turunan, akses admin dan promotor, serta kembali dari kelas ke koleksi. Pastikan penyelesaian kuis mengikuti penilaian sebelumnya.

## 30 Desember 2026 WIB · P04/P05/P12 · Kenyamanan member

- Masuk sebagai member baru. Buka bacaan gratis tanpa mengisi fokus. Periksa sapaan, lalu ganti nama dan coba pratinjau foto sebelum menyimpan.
- Cari di koleksi, katalog dan rak. Gulir, buka materi atau detail, lalu kembali dalam tab yang sama. Pastikan filter dan posisi pulih. Ulangi dengan akun lain dan pastikan filter sebelumnya tidak ikut.
- Dari koleksi buka favorit, lalu buka catatan pada materi tertentu. Periksa tujuan kembali, panel catatan dan materi berikutnya. Periksa catatan akun lain, akses kedaluwarsa dan jadwal mendatang tidak muncul.
- Pada akun uji, pilih topik chat tanpa mengirim. Saat membaca riwayat uji balasan baru, tombol menuju balasan, kirim gagal dan coba lagi. Pastikan draf tetap ada bila gagal.
- Pada HP dan desktop periksa menu, kolom pesan, tombol lanjut, pemutar contoh dan pembaca PDF. Ulangi di perangkat fisik sebelum rilis.

## 30 Desember 2026 WIB · P11/P12 · Pemeriksaan list

1. Di staging gunakan alamat internal, list uji tanpa autoresponder dan layanan API tiruan. Periksa /admin/member?segment=mail dengan Super Admin. Uji kontrol terkunci, jeda, worker berhenti, token berubah dan list kosong.
2. Daftar tanpa izin, lalu akun lain dengan izin. Pastikan hanya alamat kedua yang terverifikasi dapat masuk list. Uji pencabutan, batas waktu pemetaan dan verifikasi yang terlambat. Jangan mengubah waktu persetujuan untuk memasukkan akun lama.
3. Simulasikan added, already_exists, HTTP 429 dan timeout. Periksa status laporan, jeda percobaan ulang, penghentian putaran, dan tidak ada pengiriman ulang otomatis untuk unknown.
4. Verifikasi empat tujuan dengan pilihan pratinjau. Membatalkan konfirmasi tidak boleh mengubah pengaturan. Periksa kembali akun penyedia dan persetujuan operasional sebelum aktivasi.

## 30 Desember 2026 WIB · P11/P12 · Catatan Belajar 90 hari

- Uji empat jalur dengan tanggal relatif dan penerima simulasi. Pastikan satu jadwal dengan 20 langkah unik per jalur, hari terakhir 90, tombol tujuan sesuai materi, pratinjau tanpa pengiriman.
- Uji akun sebelum batas waktu, beberapa list per akun, pengulangan worker, pembatasan 72 jam, pencabutan sebelum pengiriman, jeda dan tautan berhenti per pesan.
- Sebelum aktivasi, verifikasi pengirim, izin, pemeriksaan laporan penyedia dan penghentian di kedua sistem memakai akun internal yang disetujui. Pastikan tidak ada kampanye eksternal tumpang tindih.
