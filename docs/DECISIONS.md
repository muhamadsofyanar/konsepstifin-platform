> Nama berkas rilis lama merujuk ke [arsip Git sebelum pembersihan 27 Desember 2026](https://github.com/muhamadsofyanar/konsepstifin-platform/tree/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac).

# Keputusan dan pertanyaan terbuka
Disepakati dalam percakapan: fokus pelanggan dan edukasi; affiliate/promotor/BM satu akun; role BM berbeda; multi-cabang; update gabungan; referensi UX Averion/Darmutiara; 12 perbaikan monitoring.
Usulan menunggu persetujuan: struktur fase, ID master data, scope staff/trainer, prosedur merge, gate rilis. Belum ditentukan: kebijakan komisi antar cabang, kewenangan API detail, aturan refund/payout, metode verifikasi identitas, harga/publikasi 40 draft, SLA scheduler, cakupan final Beta.2.

## P03 — Desain penawaran
Harga diambil dari data produk dan skema aktif. Tidak menyisipkan bonus 4+2 atau nomor cabang ke layanan nasional. Pengajuan layanan tetap memakai formulir yang ada agar alur promotor dan sumber lead dipertahankan. Ringkasan dan tombol ditempatkan sebelum isi panjang pada perangkat kecil.

V3 mempertahankan skema harga dan autentikasi yang sudah ada. Parameter paket dicocokkan dengan skema aktif. Pintasan dashboard menggunakan data overview milik sesi pengguna. Hak akses materi tetap ditentukan oleh server.

V4 — Pilihan pembanding sementara di browser, tanpa penyimpanan kontak baru. Status dan akses materi tetap dari server. WhatsApp dibuka atas klik pengguna.

## Beta.2 | 13 Desember 2026
P09 dan P10-07 menggunakan target bersama per cabang dan bulan dengan versi tambahan, terpisah dari target pribadi periode 7/30/90 hari. Kode pengelola resmi dicocokkan di server, tanpa penetapan otomatis atas akun lain. Angka akuisisi dan edukasi memiliki cakupan referral promotor. Semua keputusan dan batasan di MULAI-BETA-2.md.

## Beta.3 | P03 P04 P05 P07 P09 P11 P12
Hasil komunikasi, penjualan dan pertemuan dipisah dari status utama dan pembayaran. Migrasi 044 eksplisit sebelum rollout. Laporan promotor dibatasi penugasan dan persetujuan. Materi uji 040/041 ditahan tanpa menghapus pembelajaran. Akses kepala cabang tetap bergantung peran dan penugasan.

## P00/P03/P04/P05 • Dashboard 13 Desember 2026
Satu menu Produk & Mitra, pertahankan alias /admin/produk. Metrik kedua grup memakai definisi yang sama. Jalur pembayaran tetap terpisah menurut otorisasi. Lihat Audit-KonsepSTIFIn.md.

## 13 Desember 2026 • P02 P04 P05 • Adaptasi template
Paket Admina yang diterima berisi HTML Bootstrap LTR/RTL. Eduspace berisi Vite, React 18 dan Bootstrap 5.3.3. Pertahankan App Router, React 19, TypeScript dan sistem CSS proyek. Adaptasi konsep navigasi berikon dan katalog tanpa memasang runtime template atau mengimpor contoh akun, gambar, transaksi dan router demo. Pilihan membaca lokal hanya menyimpan dua nilai on/off. Hak akses dan kemajuan wajib tetap berasal dari server. Gerak beranda mengikuti preferensi pengguna. Tidak ada migrasi DB.

## 13 Desember 2026 | P04/P05
Simpan detik pemutaran MP4, WebM dan OGV per ID hak akses dan materi pada browser yang sama. Tidak menyimpan URL, token atau nama. Simpan berkala sekitar lima detik, saat jeda dan setelah geser. Abaikan lima detik pertama dan hapus posisi di tiga detik terakhir. Pilihan lanjut memindahkan posisi tanpa autoplay. Sumber harus mendukung pencarian posisi. Penggantian video pada ID materi sama dapat memakai posisi lama. YouTube dan Vimeo mengikuti pemutar penyedia. Progres selesai dan otorisasi tetap di server. Referensi desain mengikuti catatan tahap 2 karena kedua ZIP tema tidak tersedia.

## 13 Desember 2026 | Dashboard 4 | P04 P05 P12
API GET privat memanggil learningGuard sebelum getLearningService. Katalog dan verifikasi sertifikat tetap publik. Tanpa cookie, pemeriksaan sesi dapat mengembalikan 401 tanpa DATABASE_URL. Sesi sah tetap memerlukan database. Kegagalan layanan tetap menghasilkan 503.
Main_file.zip (Eduspace, CoursesDetailsTwoArea.tsx) memberi acuan pengelompokan materi. Main-file_Admina_Dashboard_Template.zip (admina-admin/index.html) memberi acuan ringkasan progres. StudyHub menggunakan tombol filter dengan aria-pressed dan data hak akses yang sudah tersedia. Selesai berarti semua materi wajib tuntas. Batas akses tampil dalam WIB. Tidak mengimpor aset, akun, dependency atau runtime template.

## 13 Desember 2026 | Dashboard 5 | P03 P04 P05 P07 P09 P12 P13
Panel admin menggunakan tautan server tanpa prefetch. Halaman awal tidak menjalankan getNetworkOverview atau merender PerformanceReport. Parameter hari tetap membuka laporan, panel=jaringan membuka jaringan. Uji komponen mengukur pemanggilan fungsi dengan data simulasi, tanpa klaim latensi produksi. Pemilihan panel memuat ulang ringkasan. Pola navigasi mengikuti pengelompokan Admina. Katalog mengikuti pengelompokan Eduspace. Angka jenis mengikuti pencarian, topik dan harga sebelum pilihan jenis. Memilih jenis menghapus fokus satu produk. Pintasan akun memakai target lokal dan memanfaatkan izin yang ada.
Uji pembayaran menjalankan CommerceService, processMootaWebhookPayload, dan SQL migrasi 002 serta 011 pada PGlite sementara. Input simulasi masuk setelah tahap verifikasi tanda tangan. Layanan voucher dan rekonsiliasi belajar diganti dengan fungsi uji. Tidak mengubah aturan pembayaran, tidak menghubungi penyedia, tidak mengirim notifikasi.

## 13 Desember 2026 | Dashboard 6 | P03 P04 P05 P06 P07 P12
Gunakan required_lessons dari hak akses untuk penanda, filter dan prioritas materi wajib. Progres dan izin tetap berasal dari layanan belajar. Filter berlaku untuk daftar, sementara tombol Sebelumnya dan Berikutnya tetap mengikuti urutan silabus. Checkout berbayar menandai data peserta dan pembayaran, sedangkan halaman akses hanya dapat dibuka sesuai hak yang tersedia. Indikator tidak menetapkan status lunas. Navigasi mitra memakai tautan lama dan kartu admin memakai kembali MenuIcon.
Uji alur gabungan memakai PGlite dengan migrasi proyek, CommerceService, LearningService serta processMootaWebhookPayload. Pengujian memasukkan callback simulasi setelah tahap verifikasi tanda tangan. Adapter SQL dan layanan voucher menggunakan pengganti lokal. Tidak ada panggilan Moota, pengiriman notifikasi atau transaksi nyata. Pengujian menilai akses setelah rekonsiliasi refund selesai. Tidak mencakup jangka waktu sebelum worker berjalan.

## 13 Desember 2026 | Dashboard 7 | P01 P04 P07 P09 P11 P12
Averion 1.2.262 dipakai sebagai acuan alur OTP dan OAuth. Kode PHP, data contoh, dan rahasia tidak disalin. Gunakan akun, referral, dan sesi platform yang sudah ada. Identitas WA memakai HMAC nomor Indonesia yang dinormalisasi. Google memakai hash sub dari UserInfo, authorization code, PKCE S256 dan state yang terikat cookie browser. Alamat email kontak WA tidak diverifikasi lewat email. Email tidak cukup untuk menggabungkan akun. Tautan baru membutuhkan sesi aktif dan verifikasi penyedia. Untuk Google, email harus sama saat menautkan. Admin dan super admin tetap menggunakan login lama. Verifikasi dilakukan sebelum transaksi pembuatan akun, tautan dan sesi. Tidak menambahkan peran istimewa.
Tombol tambahan bersifat opsional. Panduan aktivasi, implikasi rollback dan batasan ada di docs/dashboard-07/AKTIVASI.md. Ilustrasi lokal ks-welcome.webp dibuat untuk halaman akun. Referensi teknis https://developers.google.com/identity/openid-connect/openid-connect

## 13 Desember 2026 | Dashboard 8 | P01 P03 P04 P05 P06 P07 P11 P12
Profil memperluas platform_contact_profiles. Kontak dapat diedit terpisah dari identitas login. Foto diproses ulang dalam ukuran kecil. Pemulihan hanya memakai OTP WhatsApp yang terikat ke identitas login. Pelepasan penyedia memerlukan kata sandi, sesi aktif dan pencabutan sesi. Akun admin tidak memakai pemulihan alternatif. Ringkasan mitra dan halaman komisi memakai perhitungan saldo yang sama. Grafik mengikuti periode WIB laporan admin. Notifikasi belajar memakai persetujuan eksplisit, pemeriksaan nomor tertaut serta notification_outbox dan worker lama. Tidak ada pengiriman selama pengembangan. Keterbatasan dan pengaturan di docs/dashboard-08/AKTIVASI.md.

## 13 Desember 2026 | Dashboard 9 | P03 P04 P12
Pilihan Doit disimpan saat transaksi checkout berbayar pada commerce_orders.doit (JSONB). NULL mempertahankan jalur Moota. Nomor pesanan menjadi kunci idempotensi dan referensi merchant. Tidak ada tabel akun, checkout, ledger atau akses kedua. Kunci merchant hanya di server. Webhook diverifikasi dari body asli dan dicocokkan dengan identitas tagihan serta nominal dasar rupiah. Lock pesanan, indeks unik dan status paid mencegah pemberian akses berulang setelah refund. Status expired boleh menjadi paid. Tautan baru setelah kedaluwarsa memerlukan peninjauan untuk mencegah penagihan ganda. Pembelian saya menyediakan pencarian dan filter pada data akun aktif. P09 multi-cabang tetap terpisah dari nomor iterasi Dashboard 9.

## 13 Desember 2026 | Dashboard 10 | P03 P12
Daftar pesanan admin memakai filter server yang sama untuk hitungan dan halaman. Filter lead tetap digabung dengan AND. Status tagihan Doit.id dan saldo ledger bisa berbeda setelah refund. Tampilan review hanya membaca selisih tanpa menulis transaksi, mengubah akses, atau menghubungi penyedia. Instruksi Moota disembunyikan pada pesanan Doit agar petugas tidak mengarahkan pembayaran kedua.

## 13 Desember 2026 | Dashboard 11 | P03 P12
Pencarian hanya mencocokkan commerce_orders.number dan doit.id. Query berparameter dengan strpos memperlakukan garis bawah sebagai karakter literal. Predikat gabungan diberlakukan sebelum hitungan dan paginasi serta tetap dibatasi filter lead dan status. Tautan kembali disusun dari parameter daftar yang divalidasi, tanpa menerima URL tujuan bebas. Tidak ada perubahan transaksi atau integrasi eksternal.

## 13 Desember 2026 · P05/P07/P08/P09
Akademi menggunakan akun dan akses LMS lama. Ruang latihan BM terpisah dari penjualan. Simulasi tidak mengubah status profesi. Pertahankan jumlah sesi sesuai CW, tujuh materi untuk templat umum. Detail di docs/dashboard-12/AKTIVASI.md.

## 13 Desember 2026 • P05 • Koreksi Dashboard 12
Gantikan pratinjau Akademi dengan learning_lessons pada wsl1, wsl2 dan wst. Tiga tema mengikuti satu hak WST. Admin mengelola materi dan akses manual di LMS lama. Pertahankan aturan checkout layanan dan riwayat migrasi 048.

## 13 Desember 2026 · P05 Dashboard 13
Gunakan learning_grants, learning_progress dan learning_certificates yang tersedia. Pisahkan pengakuan promotor lama dari kelulusan digital. Aktivasi katalog melalui transaksi eksplisit agar deploy berikutnya tidak menerbitkan draf tanpa sengaja. Detail dan rollback di P05-AKTIVASI.md.

## 2026-12-13 • P05 V14

Pertahankan ID agar progres, akses dan sertifikat tetap terhubung. scripts/v14 memakai transaksi terpisah dan memeriksa isi awal sebelum mengganti materi standar. scripts/academy/run.mjs mendeteksi penanda V14 untuk mengurangi risiko aktivasi lama. src/app memisahkan alur layanan, bacaan dan belajar. Video bersifat opsional. Draf e-book menunggu pemeriksaan file. Uji ulang lokal tidak menambah sesi. Pemulihan kode dan cadangan data dijelaskan di P14-AKTIVASI.md.

## 2026-12-13 · P05 · KonsepSTIFIn_V15
Gunakan grant, progress, audit dan nomor sertifikat V14. Sisipkan media hanya melalui rute yang memeriksa hak kelas. Simpan snapshot ujian di PostgreSQL agar penyuntingan soal tidak mengubah nilai lama. Trigger mencakup kedua urutan penyelesaian materi dan koreksi nilai. Pengisian 052 satu kali per kelas sebelum konfigurasi manual. Draf tidak diaktifkan tanpa tinjauan. Tidak menyertakan tanda tangan tiruan. Lihat docs/V15.md untuk prosedur pemulihan.

## 2026-12-15 • P01/P03/P04/P05
Kolom domisili aktif berdasarkan keberadaan skema 053. Pengaturan Doit dan pemilihan gateway memakai penyimpanan integrasi terenkripsi yang ada. Tagihan mempertahankan penyedia awal. Simulasi Doit diblokir di produksi. Checkout identik dalam 15 menit memakai ulang pesanan berbayar yang belum memiliki transaksi. Lihat BACA-V16.md.

## 15 Desember 2026 • P01/P02/P03
Baca kontak sendiri atas permintaan. Simpan setelah pengajuan berhasil jika diminta pemilik akun. Pisahkan mode peserta dan pertahankan persetujuan yang ada. Dukung basis data sebelum dan setelah 053.

## 2026-12-15 • V17 • P01–P05
Gunakan identitas sesi pada riwayat pembuatan lead agar kontak peserta tidak menjadi bukti kepemilikan. Simpan ID keranjang per akun di browser dan hitung ulang dari katalog. Checkout per produk mempertahankan aturan kupon dan pemenuhan. Gunakan tiket LMS yang ada untuk bantuan promotor. Tidak menambah skema setelah 053. Pemulihan dengan commit V16 sehat tanpa menghapus data. Lihat BACA-V17.md untuk pengujian dan tindak lanjut.

## 2026-12-15 • V18 • P01–P05
- P01–P02. Pertahankan pilihan jadwal sebagai usulan. Waktu resmi berasal dari CRM. Gunakan izin WhatsApp layanan terpisah dengan nomor tertaut. Worker menilai ulang status dan kelayakan sebelum mengirim.
- P03. Gunakan member_carts per akun dan update bersyarat untuk mencegah perangkat kedua menghapus perubahan pertama. Satu formulir mengirim pesanan terpisah berurutan, berhenti bila ada kegagalan. Pertahankan ledger, webhook, kupon satuan dan grant yang ada. Tidak memindahkan data rekening ke klien.
- P04–P05. Deteksi ketidaklengkapan grant berdasarkan snapshot. Draf lokal terpisah menurut admin dan produk. Salinan kursus dan ebook hanya metadata agar akses lama tidak ikut pindah. Metrik BM dibatasi cabang yang ditugaskan. Lihat BACA-V18.md untuk pemulihan, uji dan batasan.

## 2026-12-15 • P01–P05 • V19

Gunakan katalog, pelajaran file privat dan hak akses yang ada. Impor superadmin terbatas pada sepuluh PDF berizin dari ZIP edisi 2026. Manifest SHA-256 dan sampul masuk repositori. Isi buku tetap di database situs agar batas unggah 20 MB dan volume hanya-baca tidak menghalangi impor. Validasi semua file sebelum transaksi katalog, pertahankan ID lama dan hentikan bila ada konflik. Konsekuensi berupa tambahan ruang database dan memori per unduhan. Pertahankan versi manifest ini bila menambah koleksi baru. Gateway tetap mengikuti konfigurasi terverifikasi. Lihat BACA-V19.md untuk pengujian dan pemulihan.

## 2026-12-16 · V20 · P01–P05

Pertahankan katalog dan hak akses yang ada. Perpustakaan menggunakan status grant aktif dan waktu kedaluwarsa, pembaca tetap memanggil pemeriksaan hak di server. Klik gratis mengirim harga yang disetujui nol, diperiksa setelah penguncian akun dan produk. Kecamatan dan tipe hanya opsional melalui 055. Pilihan tipe tidak memverifikasi hasil tes, mengubah peran atau dikirim ke mitra untuk kampanye. Latihan mandiri dikaitkan dengan 43 judul yang diaudit dan dipisahkan dari progres wajib demi menjaga riwayat peserta. Penambahan aktivitas resmi menunggu pemeriksaan draf. Uji PGlite menjalankan worker voucher dan pembelajaran bergiliran karena semua koneksi emulator berbagi satu sesi database. Jalur PostgreSQL native tetap menguji worker bersamaan. Lihat BACA-V20.md untuk ruang lingkup dan pemulihan.

## 16 Desember 2026 · V21
Superadmin menerbitkan konten per halaman dengan pemeriksaan versi, satu revisi sebelumnya dan catatan learning_audit. Harga dan hak akses tetap melalui LMS. Modul Praktik terpandu ditambahkan secara opsional di dalam transaksi setelah pemeriksaan kelas dan judul. Profil tetap terbaca saat tabel notifikasi tidak tersedia. Tidak ada pengiriman pesan otomatis.

## 16 Desember 2026 · V22
Data pembeli hanya menjadi saran pada profil. Pengguna sendiri memilih untuk mengisi dan menyimpan karena orang yang memesan belum tentu peserta. Agenda mitra bersifat pribadi pada perangkat. Pratinjau gateway tidak menguji pembayaran. Materi baru diterbitkan dengan fitur V21 di produksi, tanpa seeding ulang.

## 16 Desember 2026 · V23
Gunakan operasi akun dan grant LMS yang sudah diaudit. Batasi aktivasi ulang anggota biasa pada superadmin. Tampilkan riwayat CRM hanya untuk laporan sendiri dengan izin dan penugasan terkini. Agenda lama tetap lokal. Agregat baru menggunakan pemetaan cabang saat ini.

## 16 Desember 2026 · V24
Galeri memakai komponen sampul yang sama dengan katalog. Status kegagalan gambar disimpan sementara di browser. Pengingat kalender dibuat saat pengguna mengunduh, tanpa kontak atau identitas prospek. Hitungan kegiatan cabang mengikuti lingkup penugasan V23.

## 16 Desember 2026 · V25
Rekomendasi mengikuti topik yang dipilih sendiri, mengutamakan akses aktif. Koreksi checkout hanya melepaskan kunci pada dua penolakan kupon yang jelas. Laporan kampanye dihitung dari pengajuan layanan milik mitra aktif, bukan kunjungan atau transaksi.

## 16 Desember 2026 · V26
Bekukan pengembangan fitur selama verifikasi. Pemeriksaan ebook khusus superadmin membaca berkas, tidak membuat grant atau log unduhan. Keranjang mengarahkan pemilik ke produk aktif dan mempertahankan satu tagihan per produk. Rilis publik mengikuti verifikasi produksi dan tujuh hari pemakaian nyata.

## 16 Desember 2026 · V27
Nomor paket 1.0.0-rc.1 menunjukkan kandidat, bukan keputusan rilis. Gunakan pemulihan WhatsApp yang telah ada dan tautan bantuan ketika metode tidak aktif. Laporan kesalahan tambahan hanya mencatat pola rute, jenis dan kode, tidak mencatat input formulir. Tautan berbagi memerlukan tindakan pengguna. Persyaratan produksi tetap di BACA-V27.md.

## V30 • 16 Desember 2026 • P00/P02–P07/P09
V29 menjadi basis integrasi karena memuat audit-launch.mjs dan migrasi 056. Pertahankan alur gateway, akun, referral, transaksi dan akses V29. Tambahkan panduan, pemeriksaan editorial dan audit baca saja tanpa migrasi. Usulan dimuat ketika diminta dan tidak disimpan otomatis. Dashboard BM memakai jumlah akun aktif administratif sebagai ilustrasi.

## 16 Desember 2026 • P01/P03/P04/P10
Pisahkan persetujuan email dari akses akun dan transaksi. Pilihan default nonaktif, cakupan aktivitas baru, kontak minimal tanpa nomor telepon. Pantau pekerjaan sinkronisasi secara terpisah dari email transaksi. Gunakan API v2 dengan token yang sudah ada, validasi list di server, tautkan pengaturan ke sidik token dan batasi ke Super Admin. Autoresponder dan unsubscribe eksternal tetap dikelola Mailketing.

## 16 Desember 2026 • P01/P03/P04/P10
Gunakan antrean transaksi 014 untuk layanan, idempotensi per peristiwa dan pemeriksaan ulang penerima sebelum pengiriman. Aturan 058 nonaktif saat awal. Simpan naskah teks dengan tata letak HTML tetap agar input admin tidak menyisipkan skrip. Uji hanya ke akun Super Admin sendiri. Sinkronisasi list tetap mengikuti persetujuan V31. Edukasi melalui autoresponder penyedia untuk mempertahankan pengelolaan unsubscribe.

## 17 Desember 2026 · V33–V35 · P02/P04/P05/P07/P09/P11/P12/P13
Pertumbuhan memanfaatkan data akun, entitlement, ledger, progres, histori penciptaan CRM requestOwner, referral dan pekerjaan V32 yang sudah ada. Satu member dihitung sekali per milestone. Milestone independen, bukan funnel wajib; tes selesai adalah status CRM, bukan hasil resmi. Akses member scoped melalui sesi dan dasbor agregat khusus superadmin. UTM kampanye mengukur pengajuan CRM, bukan pengunjung atau pendaftaran. Tidak ada pengiriman pesan baru, import list, perubahan consent, re-enqueue atau skema paralel. Jika data tidak tersedia, tampilkan pesan eksplisit, bukan 0. Versi 1.0.0-rc.7 gabungan, staging dan backup sebelum merge. Batasan dan rollback di MULAI-V35.md.

## 17 Desember 2026 • V36–V40 • P04/P06/P07/P09/P11/P12
Rangkaian edukasi memakai renderer V32 dan draf lokal sementara, bukan pengirim kedua. Tidak mengasumsikan fitur suppression atau unsubscribe eksternal; harus diverifikasi di Mailketing sebelum aktivasi. Segmentasi eksklusif prioritas status operasional, bukan tipe STIFIn, dan tidak mengubah persetujuan/list. CRM workboard hanya baca (ID, jenis, status, tenggat); tindakan tetap pada CRM terotorisasi. Reuse checklist 056 sebagai sumber tunggal aktivitas, tanpa mencampur angka centang dengan hasil penjualan/tes. Pembinaan BM memeriksa penugasan aktif serta akun dan role promotor aktif pada kueri. Semua rute server memeriksa role sebelum membaca data. Tidak ada migrasi, pengiriman baru atau aksi pada produksi. Lihat MULAI-V40.md.

## 17 Desember 2026 • V41–V50 • P02/P03/P04/P07/P08/P09/P11/P12
Perluas kalkulator existing, gunakan harga/keterangan kapasitas katalog dan skema promo aktif existing; tanpa tarif baru, kombinasi, estimasi palsu atau checkout paralel. UTM dengan allowlist hanya pada link hero menuju kalkulator. Laporan konversi berangkat dari lead unik dan pesanan issued nyata; ledger per order, refund dan status tidak terhitung lunas salah. Tidak ada atribusi pengunjung anonim atau pemasukan LMS tanpa lead. Follow-up draf manual. Jalur calon promotor memisahkan permintaan CRM, hak akses LMS, dan pemetaan role promotor; tidak menciptakan sertifikasi maupun mengubah role. BM memperluas window checklist 056 menjadi 30 hari untuk pembinaan, tanpa mengubah angka 7 hari atau identitas/penugasan. Lihat MULAI-V50.md.

## 17 Desember 2026 • V51–V55 • P03/P04/P05/P06/P07/P11
Prioritaskan keandalan alur existing dan pemantauan, bukan modul baru. Pencarian literal berparameter memakai snapshot pesanan, bukan CRM yang mungkin berubah. Status paid filter persis net ledger=total. Rekonsiliasi bundle melengkapi grant snapshot hanya pada order yang memang direkonsiliasi, tidak mengaktifkan ulang grant ditangguhkan/dicabut atau mengimpor pesanan lama. Status member memakai grant per purchase sehingga pembelian lain tidak menyamarkan akses yang belum terbit. Referral tetap scoped, filter lokal 100 terbaru. Panel pemenuhan read-only superadmin memakai relasi purchase/order, job akun/list dan fingerprint saat ini; tidak memberi hak baru, memanggil API eksternal, mengirim email, mengubah kebijakan V31/V32 atau membuat tabel. Batasan dan rollback MULAI-V55.md.

## 2026-12-17 • P01 • 1.1.0-rc.1

Kandidat staging member dan CRM. Sinkronisasi mati untuk mencegah pendaftaran ulang sebelum penghentian eksternal terbukti. Migrasi 059 aditif. Lihat [pengujian, batasan dan rollback](panduan/PANDUAN-RC1.md). Belum dipasang di produksi.

## 2026-12-17 · P01/P04 · Satu halaman masuk
/login memakai sesi dan API akun yang sudah ada. Kedua alamat lama meneruskan ke halaman ini. Tujuan eksplisit dari daftar izin tetap didahulukan. Untuk masuk umum, /akun/tujuan membaca sesi di server dan memilih admin, cabang, promotor, afiliasi, lalu akun pribadi. Beralih Peran hanya membuka ruang kerja. Otorisasi per halaman dan API, cakupan cabang, serta hak belajar tetap berlaku. Tidak ada migrasi.

## 17 Desember 2026 — Business & Growth 1.2.0-rc.1

P01, P02, P03, P04, P05, P06, P07 dan P09. Gunakan satu login dan halaman akun, mitra, cabang dan admin yang sudah ada. Simpan pilihan ruang selama 30 hari per akun di browser. Server memeriksa kembali hak akses. Tautan tujuan sah tetap didahulukan.

Karena tindak lanjut dan pembinaan tersebar, hubungkan empat jalur pemasaran ke aktivitas dan kontak. Gunakan catatan aktivitas sebagai petunjuk awal pembinaan. Ketiadaan catatan belum membuktikan promotor tidak bekerja. Pisahkan ringkasan afiliasi dan laporan cabang.

Hitung segmen CRM saat dibuka. Batasi ekspor Excel untuk super admin dengan alasan, konfirmasi dan audit hingga 5.000 hasil. Pertahankan persetujuan dan kontrol pengiriman. Saran draf perlu diperiksa manusia. Tidak mengubah izin, struktur database, harga atau status pengiriman.

## 27 Desember 2026 · P01/P02/P04/P12

Preferensi bacaan dan alamat bersifat independen. Simpan kolom yang dipilih dalam pernyataan SQL pembuatan akun yang sama, termasuk saat ada referral. Jika skema belum mendukung pilihan yang dikirim, tampilkan kesalahan sebelum membuat akun. Gunakan daftar bidang atribusi yang sudah ada. Parameter URL mengatur penanda navigasi saja. Hak akses tetap ditentukan di server. Pertahankan arsip patch di Git dan keluarkan dari konteks Docker.

## 27 Desember 2026 · P00/P12 · Arsip rilis

Gunakan riwayat Git pada ca33e2f untuk paket distribusi lama, hasil uji per versi dan berkas patch. Pertahankan panduan operasional, catatan keputusan, lisensi, materi pembelajaran, skrip serta bukti yang masih dirujuk. Status penerapan tiap patch lama tidak disimpulkan dari nama berkas. Kode dan migrasi pada branch tujuan tetap menjadi acuan.

## 27 Desember 2026 · P00/P12 · Dokumentasi dan konfigurasi uji

Simpan panduan per modul di docs/panduan, bahan perencanaan di docs/perencanaan dan latihan di docs/isi. Riwayat Git menyimpan bukti pengujian lama, checksum paket dan gambar versi terdahulu. Alat outline dipindahkan bersama panduannya karena mode simulasi dan penulisan berbeda meski menggunakan isi SQL 050 yang sama. Pertahankan vitest.config.mts yang dipakai perintah npm. Hapus konfigurasi kosong 0.2.6 dan pemasang artikel yang memerlukan patch yang sudah diarsipkan.

## 27 Desember 2026 · P01/P04/P07/P09/P12 · Prioritas per peran

Tampilkan satu langkah utama berdasarkan data yang sudah tersedia untuk tiap cabang, promotor atau peserta. Hindari hitung ganda kontak dan sembunyikan rekomendasi belajar selama pencarian atau filter aktif. Pertahankan akses ke daftar lengkap.

Pengukuran klik bersifat sukarela dan nonaktif secara bawaan. Server memeriksa sesi, hak akses, asal permintaan dan persetujuan sebelum meneruskan tindakan dengan pengenal acak per klik. Hindari profil pengguna dan rekaman sesi. Batas lokal per proses membantu mengendalikan penggunaan. Lihat [panduan dan batas pengukuran](panduan/PRIORITAS-DASHBOARD.md).

## 27 Desember 2026 · P04/P07/P09/P12 · Daftar kontak dan penyaringan dashboard

Ringkasan promotor menghitung seluruh kontak yang boleh dilihat, sedangkan daftar terdahulu berhenti pada 100 hasil. Terapkan kelompok kontak di server sebelum pembatasan halaman untuk daftar besar. Gunakan cakupan kode promotor dari sesi dan persetujuan berbagi pada sumber data yang sama. Pertahankan filter lokal untuk daftar kecil. Urutan memakai ID sebagai pembeda terakhir. Perubahan data di antara dua permintaan dapat menggeser posisi kontak.

Batasi pencarian BM pada data cabang yang telah diotorisasi. Simpan draf dalam memori selama tampilan yang sama terbuka. Tampilkan pengingat masa akses tujuh hari dari data akses aktif yang sudah tersedia. Tidak menambahkan penyimpanan, layanan berbayar, pelacakan atau pengiriman pesan.

## 28 Desember 2026 · P09/P10-04/P10-06/P10-07/P12 · Riwayat dan pembinaan BM

Grafik memakai lima bulan tersimpan dan laporan bulan pilihan. Satu kueri riwayat dibatasi pengguna aktif, peran BM serta penugasan aktif. Ambil versi target terakhir untuk setiap cabang dan bulan. Tanpa permintaan API tambahan, identitas peserta atau perubahan skema. Ringkasan mengecualikan periode yang masih berjalan, masa depan dan data yang tidak tersedia.

Satukan aktivitas digital dan agenda di server berdasarkan cabang serta kode promotor. Teruskan hanya jumlah pendaftaran dan pesanan dengan penerimaan ke komponen pembinaan. P10-12 tetap menunggu sumber tes per promotor dan verifikasi izin. Pencatatan agenda saja tidak membuktikan terlaksananya tes.

## 28 Desember 2026 · P01/P04/P07/P09/P11/P12 · Operasional tiga peran

Pertahankan catatan agenda dan kepemilikan yang ada. Gunakan dua rentang tujuh hari berurutan dalam WIB, dengan hari berjalan pada rentang terbaru. BM melihat akun aktif dalam penugasan saat ini. Ringkasan rapat dapat disalin tanpa nama promotor. Draf hanya disimpan selama komponen terbuka.

Batasi kontak promotor dengan kode dari sesi serta izin berbagi dan dihubungi. Pencarian lintas halaman memakai fungsi server dengan parameter terikat agar istilah pencarian tidak masuk URL. Tampilan pusat bisnis meminta angka agregat tanpa mengambil daftar kontak ke aplikasi. Agenda, pesanan dan tes memiliki arti yang berbeda.

Jadwal pribadi mengikuti pemilik pada riwayat pembuatan pengajuan. Gunakan waktu server untuk tampilan awal, lalu periksa ulang waktu saat unduhan. Tidak ada sinkronisasi kalender, pengiriman pesan, penambahan pelacakan atau perubahan pembayaran.

## 28 Desember 2026 · P04/P07/P09/P12 · Ringkasan dan pintasan per peran

Pada layar 390 piksel, menu berulang mendahului informasi kerja dan judul Pusat bisnis menyisakan kolom teks sangat sempit. Tampilkan ringkasan dari data yang sudah diizinkan server, arahkan angka ke daftar terkait dan kelompokkan menu sekunder. Pertahankan pemisahan pengajuan bulanan, akun administratif dan kegiatan promotor.

Pintasan memuat empat rute yang lolos daftar pilihan per peran. Validasi ulang pada pembacaan dan gunakan pilihan awal saat data browser rusak atau akses penyimpanan dibatasi. Jangan simpan identitas, kontak, kueri pencarian atau hasil kampanye. Penyaringan kampanye berlangsung di perangkat atas hasil yang sudah dikirim API. Tidak ada layanan atau pelacakan tambahan.

## 28 Desember 2026 · P02/P03/P07/P12 · Jalur pengunjung

Gunakan navigasi publik yang sama untuk halaman layanan, kalkulator, etalase, edukasi dan wilayah. Cari tujuan memakai daftar rute dan judul bagian yang terlihat saat dialog dibuka. Istilah pencarian tidak dikirim ke mesin pencari atau disimpan oleh komponen. Batas pencarian hanya menu dan bagian pada halaman aktif. Pencarian isi artikel dan katalog tetap memakai kontrol masing-masing.

Pakai kembali VisitorPathFinder, pemilih paket, data katalog, aturan promo, formulir permintaan, dan checkout yang sudah ada. Tombol jumlah peserta hanya mengisi kolom jumlah. Tim tetap mengonfirmasi biaya dan jadwal. Navigasi penawaran mitra tetap memakai tautan produk beratribusi. Pertahankan teks dan gambar beranda dari CMS saat tersedia.

## 28 Desember 2026 · P02/P03/P12 · Perbandingan paket dan pengalaman peserta

Gunakan testOffers dari kalkulator untuk perbandingan. Tampilkan hanya paket yang kapasitas dan totalnya diketahui. Tampilkan selisih kapasitas bersama selisih total agar pengunjung bisa menilai perbedaan dua paket. Jumlah bonus masuk pembagi rata-rata. Tidak ada tarif baru atau kombinasi promo.

Foto kegiatan berasal dari enam berkas dokumentasi yang telah ditampilkan di situs. Pertahankan foto terpisah dari kutipan peserta. Simpan paling banyak tiga testimoni pada revisi beranda ks_site_copy melalui editor superadmin. Tampilkan hanya entri lengkap dengan penanda izin. Editor menghapus tanda izin saat kutipan atau atribusi diubah dan saat memuat revisi lama. Konfirmasi editor adalah pernyataan pengelola, bukti izin aslinya harus dikelola oleh tim.

## 28 Desember 2026 WIB · P02/P03/P07/P09/P12 · Usulan waktu dan izin pengukuran

Simpan tanggal dan waktu tervalidasi dalam details.proposal pada riwayat pembuatan permintaan. Promotor yang ditugaskan dapat meninjau usulan tanpa membaca seluruh catatan. Jadwal tetap memerlukan konfirmasi. Draf WhatsApp bisa diedit dan dibuka manual. BM melihat agregat referral per periode tanpa daftar nomor klien.

Pisahkan izin analitik dari izin kontak. Hormati DNT dan GPC. Kirim kategori hasil setelah respons agar kegagalan pengukuran tidak menggagalkan permintaan. ID acak per event mencegah pelacakan perjalanan individu. Gunakan data operasional untuk jumlah referral dan closing.

## 28 Desember 2026 WIB · P04 · Satu langkah utama di beranda member

Prioritaskan materi yang sedang dipelajari, lalu akses yang belum dimulai. Jika ada beberapa materi dengan status sama, pertahankan urutan akses dari API. Tampilkan materi terakhir yang tersimpan untuk produk terpilih. Tanpa akses aktif, buka perpustakaan dengan filter gratis. Jika semua materi wajib sudah selesai, tawarkan katalog kelas. Jika pemuatan gagal, tampilkan tombol coba lagi.

Gunakan hook useStudyShelf yang sama dengan StudyHub dan API learning overview milik pengguna yang masuk. Hanya tampilkan akses aktif dalam koleksi. Tetap pakai formulir jurnal lama dan muat datanya setelah bagian jurnal dibuka. Pertahankan izin analitik tombol utama. Pisahkan rekomendasi dari kegiatan belajar. Dahulukan persiapan sesi terjadwal, lalu gunakan status tes dan minat promotor yang tersedia. Tidak ada tambahan profil, perubahan hak akses, atau pembelian otomatis.

## 28 Desember 2026 WIB · P04/P05/P12 · Belajar lintas perangkat

Simpan tanda belajar terpisah dari hak akses, jurnal dan progres resmi. Pemilik berasal dari sesi aktif. Penulisan catatan dan penanda baru memerlukan akses belajar aktif serta materi yang sudah terbuka. Gunakan penanda nomor halaman manual karena aplikasi tidak menerima posisi gulir iframe PDF bawaan. Tautan halaman tergantung dukungan pembaca. Konten latihan berganti menurut WIB dalam siklus tujuh hari. Pilihan tipe dipakai sebagai inspirasi bacaan saja.

Dasarkan rekomendasi pada kelas terbit yang memiliki materi, maksimal 150 calon kelas per pemuatan. Utamakan layanan terjadwal dan pesanan tertunda, periksa minat serta bacaan, prioritaskan akses yang sudah ada di antara pilihan yang relevan. Gunakan event dashboard_priority_clicked dan action study_recommend dengan izin per kartu. Jangan kirim judul, URL, isi catatan, tipe atau identitas ke PostHog. Klik bukan bukti pembelian.

## 28 Desember 2026 WIB · P04/P05/P12 · Satu navigasi di ruang belajar

Gunakan MemberMenu untuk semua akun yang masuk ke /belajar. Urutan tujuan pribadi tetap sama untuk akun dengan beberapa peran. Simpan tautan kerja berizin di Ruang kerja dan pemilihan tujuan tersimpan di Beralih Peran. Label admin dan rute ringkasan pribadi mengikuti aturan akun lama. Perubahan menu tidak memberikan akses API.

Gunakan parameter tab dari halaman Next sebagai sumber pilihan halaman. Hindari dua salinan status antara history.pushState dan komponen. Koleksi hanya meminta section=classes. Hitung akses dari daftar yang dimuat dan tampilkan kelas berjalan satu kali di awal daftar jika lolos filter. Riwayat dan nilai transaksi tetap di Pembelian. Gunakan bantuan kontekstual di bawah daftar.

## 28 Desember 2026 WIB · P04/P05/P12 · Beranda dan bacaan personal

Pisahkan pilihan eksplisit /akun?ruang=pribadi dari halaman awal peran kerja. Pertahankan tujuan masuk dan pemeriksaan izin pada server. Gunakan nama depan dan pilihan bacaan dari profil sendiri. Label sembilan tipe menunjukkan preferensi, tanpa menyimpulkan hasil tes. Fokus harian tersimpan mengungguli daftar minat. Tawarkan satu tindakan tambahan sesudah data akses tersedia, kecuali ada jadwal atau pembayaran tertunda. Jangan tawarkan ulang kelas utama atau yang selesai. Kenali WSL1 dari teks riwayat workshop jika tersedia. Tautan memakai halaman produk dan mekanisme referral yang ada. Tidak ada pemesanan atau pesan otomatis.

Gunakan kembali tanda belajar 060. Saat materi dibuka, ambil status favorit buku terkait bersama penanda dan catatan materi milik pengguna. Pertahankan penanda PDF manual dan kontrol tampilan pembaca bawaan. Muat latihan, jurnal dan pintasan saat dibuka. Referensi visual Figma 1:2 di panduan prioritas. Tetap gunakan event dashboard_priority_clicked sesuai persetujuan tanpa identitas atau tipe.

## 28 Desember 2026 WIB · P04/P05/P12 · Beranda member biasa

Tampilkan satu materi utama dan maksimal dua materi aktif lain, utamakan akses segera berakhir kemudian riwayat baca. Penanda baca dipakai untuk label sudah mulai tanpa menambah progres wajib. Mode cari menggantikan daftar ringkas. Jadwal dan tagihan mengalahkan tawaran baru ketika koleksi kosong. Riwayat transaksi tetap tersedia di Pembelian. Latihan hari ini menampilkan ringkasan dengan pilihan fokus dan refleksi saat dibuka. Berlaku untuk beranda belajar pribadi, termasuk bila dipilih oleh pemilik beberapa peran. Dashboard pekerjaan dan navigasi peran tetap.

## 29 Desember 2026 WIB · P03/P04/P05/P12 · Satu ringkasan per langkah

Gunakan langkah milik ProductCheckout agar status mengikuti hasil pesanan. Pada beranda dengan satu akses yang sedang dibuka, sembunyikan panel koleksi kosong. Satukan petunjuk Moota di panel tagihan belum lunas dan tempatkan data teknis, operasi internal serta pencatatan manual di bagian yang dibuka sesuai kebutuhan. Pertahankan seluruh pemeriksaan ledger dan mekanisme pembayaran. HTTP 422 memerlukan pemeriksaan kontrak endpoint dan konfigurasi rekening. Jangan menebak field atau membuat transaksi ulang untuk diagnosis.

Resource hanya menampilkan video yang tidak sementara di kelas. Editor tetap bisa memeriksa video contoh. Kirim origin melalui strict-origin-when-cross-origin pada iframe HTTPS sesuai pedoman https://developers.google.com/youtube/terms/required-minimum-functionality. Materi, PDF dan tujuan belajar tetap tersedia.

### 29 Desember 2026 WIB · P03/P04/P05/P12 · Belajar dan transaksi

Gunakan editor materi, penyimpanan privat dan pemeriksaan akses yang sama untuk MP4 kelas hingga 20 MB. Pemutaran mendukung permintaan bagian file, namun server masih membaca seluruh file per permintaan. Gunakan tautan HTTPS untuk video besar. Urutan materi dibandingkan di dalam transaksi agar penyunting kedua harus memuat ulang jika urutan berubah.

Transfer manual hanya ditawarkan jika LEARNING_MANUAL_TRANSFER=true, data rekening lengkap dan kedua gateway otomatis tidak tersedia. Konfirmasi memakai tiket bantuan. Admin harus memeriksa mutasi, identitas dan nomor pesanan sebelum mencatat penerimaan melalui ledger. Tiket tidak mengubah saldo atau hak akses. Jangan mengganti rekening selama masih ada transfer tertunda karena halaman membaca pengaturan terkini.

### 29 Desember 2026 WIB · P01–P05 · Pengunjung dan member

Header publik memakai satu pemeriksaan sesi untuk menu HP dan desktop. Status tes tidak menentukan status masuk atau hak akses. Menu ruang belajar tetap memakai tujuan dan aturan peran yang ada. Aktivitas menjadi tempat membaca notifikasi belajar, tiket dan balasan tetap di Bantuan, percakapan singkat di Pesan Admin. Filter tambahan tetap tersedia melalui elemen details. Halaman wilayah memuat daftar wilayah turunan secara terpisah agar informasi promotor tidak perlu menunggu daftar tersebut.

## 29 Desember 2026 WIB · P03/P04/P05/P12 · Belajar sesuai pilihan

Member baru boleh melewati pengaturan di beranda dan membukanya lagi. Akses belajar dan transaksi tertunda tetap diprioritaskan. Minat promotor memberi tautan pengenalan tanpa mengajukan pendaftaran atau mengubah peran. Target menghitung hari latihan unik selama tujuh hari terakhir menurut WIB. Kalender opsional mengingatkan setiap hari selama seminggu setelah impor file ICS. Tidak ada pengiriman pesan atau penjadwalan di server.

Navigasi bawah khusus member hingga 760 piksel. Aktivitas menandai notifikasi belajar melalui tindakan eksplisit. Tab lain yang masih terbuka tidak dapat memundurkan posisi baca. Pembatalan rilis cukup dengan revert commit. Penanda tambahan tetap tersimpan dan diabaikan versi lama.

## 29 Desember 2026 WIB · P05 · Contoh YouTube di kelas

Menggantikan keputusan menyembunyikan pemutar sementara. Selama pengembangan, tampilkan video contoh dengan label yang jelas jika kelas tidak memakai pemutar utama. Gunakan ID dari API yang sudah ada. Admin dapat mengganti ID YouTube dan menghapus centang Referensi sementara saat video final tersedia. Pertahankan pemeriksaan akses, tautan langsung dan kebijakan referrer.

## 29 Desember 2026 WIB · P05 · Kelas nyaman

Gunakan pemutar YouTube yang sama untuk URL utama dan video tambahan di kelas. API iframe mengingat detik terakhir di browser per akses, materi dan ID video. Memutar contoh tidak menandai materi selesai. Jika API gagal, tautan langsung tetap tersedia. Kontrol layar penuh mengikuti dukungan browser.

Diskusi berupa tanya jawab pribadi dengan admin melalui tiket yang ada. Ambil maksimal 50 tiket terbaru milik pengguna untuk pasangan kelas dan materi tersebut. Kelas setopik yang sudah dimiliki dan belum selesai didahulukan jika tersedia. Daftar pemeriksaan admin memakai prioritas pemutar kelas dan tidak menghapus contoh, mengubah izin atau memblokir penerbitan.

## 29 Desember 2026 WIB · P05/P12 · Kebiasaan belajar

Satu panel latihan memakai progres per tanggal WIB yang sudah ada. Tujuh hari latihan dapat diselingi jeda. Rencana berubah menurut pilihan tes, sementara lencana tetap menghitung hari latihan pribadi. Jalur promotor tersedia sebagai pilihan setelah tiga hari atau saat minat promotor dipilih. Berbagi memakai halaman publik e-book gratis tanpa data akun, tautan file atau atribusi baru.

Pengingat email nonaktif secara bawaan. Untuk peluncuran terpisah, siapkan Mailketing, verifikasi alamat, pastikan kontrol email tidak dijeda dan set STUDY_REMINDERS_ENABLED=true di aplikasi serta worker. Pengingat memerlukan izin email yang masih aktif dan pilihan tambahan di Pengingat dan privasi. Antrean diproses Senin pukul 19.00 hingga sebelum 20.00 WIB. Sebelum mengirim, periksa ulang tanggal, persetujuan, status akun, alamat, jeda, daftar blokir dan latihan hari itu. Matikan flag untuk menghentikan pengingat. Biarkan worker baru membatalkan antrean atau tunggu kedaluwarsa sebelum rollback ke worker lama.

Analitik PostHog opsional memerlukan konfigurasi, centang terpisah, sesi aktif dan tidak ada sinyal DNT atau GPC. Laporan internal Aktivitas per materi hanya memakai progres dan akses kelas yang sudah tersimpan. Posisi terakhir bukan bukti peserta berhenti.

## 29 Desember 2026 WIB · P01–P07, P11–P13 · Dashboard dan konversi

- Gunakan satu navigasi cepat lima posisi pada lebar hingga 760 px. Tujuan mengikuti ruang aktif. Menu lengkap tetap menyediakan halaman lain dan pergantian peran. Navigasi dipasang ke body agar animasi induk tidak menggeser posisi. Pada ponsel, aksi pelajaran mengikuti isi ketika bilah bawah terlihat. Mode fokus menyembunyikan bilah.
- Daftar dengan tiga isian wajib. Syarat sandi dan persetujuan tetap diperiksa seperti sebelumnya. Tautan undangan untuk member memakai sumber kampanye umum dan tujuan tetap. Tidak menerbitkan alias mitra, komisi atau identitas pengundang. Konsultasi menggunakan formulir minat dan persetujuan yang sama.
- Render satu halaman PDF dari rute privat dengan unpdf yang sudah tersedia. Mode asli dan tautan tab baru tetap tersedia. Pemutar YouTube contoh tetap memakai iframe, tanpa mengubah aturan akses.
- Ringkasan konversi hanya untuk super admin. Hitung per akun dalam periode pendaftaran, terpisah dari laporan lead. Pertahankan pemeriksaan pemilik, aktivasi dan jadwal pengingat. Hindari pengiriman tambahan dan perubahan konfigurasi pembayaran.

## 30 Desember 2026 WIB · P04/P05/P07/P12/P13 · Member aktif

- Gunakan data belajar dan akses yang ada. Di beranda, lanjutkan materi yang sudah dibuka dahulu. Untuk pilihan baru, dahulukan yang segera kedaluwarsa lalu tipe bacaan pilihan member. Panduan awal dapat dilipat dan menghilang setelah latihan atau penyelesaian kelas.
- Penanda otomatis hanya untuk mode Pas lebar setelah halaman berhasil digambar. Tunggu 350 ms agar perpindahan cepat tidak mengirim setiap halaman. Di PDF asli, nomor halaman tetap diisi manual karena pemutar peramban mengendalikan posisi. Pertahankan tautan ke PDF privat.
- Rekomendasi e-book dimuat saat diminta. Periksa kelas milik akun sebelum membaca katalog. Abaikan harga yang belum valid. Tahapan calon promotor merangkum bukti pengajuan dan akses tanpa memberi peran.
- Gunakan cache BuildKit terpisah untuk npm dan Next. Runner tetap memakai node dengan direktori penyimpanan dan cache yang dapat ditulis. Bandingkan build dingin dan ulang pada server yang sama sebelum menyimpulkan penghematan.

## 30 Desember 2026 WIB · P04/P05/P12 · Fokus belajar

- Pertahankan video contoh dan kontrol bawaan penyedia. Aplikasi tidak lagi menambahkan tautan ke YouTube. Kesalahan pemutar yang terdeteksi menawarkan coba lagi di kelas. Kegagalan API penanda tidak menghalangi penggunaan iframe.
- Jadikan Pas lebar sebagai tampilan awal di HP dan desktop. Geser mendatar berpindah halaman hanya pada zoom 100%. Pada zoom lebih besar, geser untuk menelusuri halaman. PDF asli tetap tersedia di Opsi membaca dan saat render gagal, tanpa tombol tab baru.
- Gunakan sapaan WIB saat beranda dimuat. Pertahankan tujuan navigasi dan hak akses. Akhiri materi dengan langkah belajar, sementara informasi promotor tetap tersedia melalui akun.

## 30 Desember 2026 WIB · P04/P05/P12 · Pendampingan member

- Dahulukan bacaan pertama. Pilihan fokus tetap dapat diubah tanpa menghalangi materi. Tampilkan tindakan berikutnya setelah materi selesai dan biarkan member memilih kapan berpindah.
- Simpan posisi satu daftar terakhir dalam memori tab selama 30 menit. Cocokkan akun dan URL, hormati tujuan dengan fragmen, dan ambil ulang hak akses dari server. Muat ulang penuh akan menghapus posisi.
- Di koleksi, tampilkan judul materi yang punya catatan. Isi pribadi baru dibuka lewat pembaca. Pertahankan posisi baca percakapan dan sediakan tombol untuk menuju balasan baru. Contoh pertanyaan hanya mengisi draf.

## 30 Desember 2026 WIB · P11/P12 · List member Mailketing

- Pisahkan penerimaan akun, izin promosi, verifikasi alamat dan hasil API. Bila pengecekan tabel izin gagal, beri tahu pengguna bahwa pilihannya belum tersimpan. Akses belajar tetap independen.
- Jaga batas waktu pemetaan dan izin. Tidak ada impor historis otomatis. Pemeriksaan ulang dari detail member tidak mengirim ulang status done atau unknown. Izin baru tetap mengikuti aturan worker yang sudah ada.
- Proses maksimal lima pekerjaan secara berurutan per putaran. Cek ulang kontrol sebelum setiap pekerjaan. Hentikan putaran bila hasil tidak pasti, dibatasi, gagal, dibatalkan atau kosong.
- Pratinjau empat ID STIFIn Mulia hanya bila semuanya tersedia pada akun penyedia. Simpan memerlukan konfirmasi dan validasi ulang oleh server. Tidak ada aktivasi otomatis.

## 30 Desember 2026 WIB · P11/P12 · Seri edukasi 90 hari

Gunakan antrean dan renderer V32 yang ada, satu jalur berdasarkan penambahan pertama, izin aktif dan tanggal mulai eksplisit. Pengiriman bawaan nonaktif. Pisahkan draf manual dari naskah worker. Jadwal tidak mengulang sambutan layanan. Cegah pengiriman bertumpuk dengan jeda 72 jam bersama pengingat belajar, tanpa menghambat verifikasi atau transaksi. Jangan menawarkan jalur promotor pada hari 82 kepada promotor atau BM. Kampanye eksternal tetap harus diperiksa terpisah.

### 2026-12-30 · P11 · Kontrol kontak Mailketing
Super Admin mengatur sinkronisasi semua list dari satu tab. ks_mail_control.contact_sync bernilai null atau belum ada mengikuti kombinasi lama MAILKETING_SYNC_ENABLED dan paused. Pilihan eksplisit mengungguli konfigurasi lama hanya untuk kontak. Kolom ditambahkan saat penyimpanan pertama, dalam transaksi dengan audit rc1.resume atau rc1.pause. Worker membaca ulang per kontak. Tidak mengubah status seri, pengingat, validasi persetujuan maupun pemetaan list.

### 2026-12-31 · P11 · Pusat email
Kontrol pengingat dan seri serta salinan naskah tersimpan di ks_mail_control.mail_preferences. Nilai lama tetap berlaku selama belum ada pilihan eksplisit. Hanya Super Admin dapat mengubah pengaturan dan mengantrekan pesan. Broadcast menggunakan antrean email yang ada, tinjauan daftar penerima, konfirmasi, deduplikasi, audit, pemeriksaan ulang izin dan tautan berhenti per penerima. Prioritas antrean layanan dan keamanan tetap lebih tinggi. Kredensial dan rahasia tautan tidak dikirim ke editor.

## 31 Desember 2026 · P03/P05/P12 · Materi pendamping dan harga contoh

Gunakan slug yang sudah diterbitkan untuk memetakan studi kasus dan sampul lokal. Halaman publik hanya menerima judul kasus. API ruang belajar menambahkan satu kasus setelah materi dapat dibuka. Pembahasan bisa dibaca tanpa menyelesaikan ujian dan tidak menjadi syarat sertifikat. Latihan terpisah dari berkas penerbit, soal dan rekaman. Perubahan slug memerlukan pemeriksaan pemetaan. Admin tetap dapat menimpa gambar dengan sampul unggahan. Gambar baru merupakan ilustrasi dan simulasi, tidak mewakili testimoni.

Saat promo Family Test aktif, pilih contoh berdasarkan skema yang tersedia dan gunakan logika sama pada kartu serta detail. Parameter paket valid mendahului pilihan bawaan. Jangan salin harga hasil audit ke data transaksi. Nilai pesanan tetap mengikuti alur yang sudah ada.

## 31 Desember 2026 · P03/P05 · Sampul katalog

Sampul kelas dan buku memakai jalur WebP semula. Tes Pasangan dan Keluarga Plus memakai aset khusus katalog agar perubahan tidak mengganti banner di luar katalog. Peninjauan pakaian dilakukan secara visual. Tes otomatis hanya memeriksa pemetaan dan keterbacaan berkas.

## 1 Januari 2027 · P01/P04/P07 · Navigasi harian

Pusat Bisnis tetap menjadi beranda kerja promotor di /akun/mitra?tab=growth. Gunakan /akun?kontak=semua untuk membuka daftar kontak, termasuk bagi admin yang juga promotor. /akun tetap membuka admin secara bawaan untuk peran tersebut. Ruang pribadi tetap terpisah. Pertahankan pemeriksaan peran dan penugasan di server. Navigasi cepat mengikuti ruang aktif. Admin membuka antrean dengan prioritas tertinggi tanpa menjumlahkan kelompok yang bisa beririsan.

## 1 Januari 2027 · P03/P04/P05/P07 · Kelanjutan dari PR 45

Koleksi, buku, pesanan dan bantuan kelas berada dalam ruang belajar. Tujuan kembali memakai nilai dari daftar tetap. Filter pesanan disimpan sementara di memori tab untuk akun yang sama. Status menunggu akses memakai hasil purchaseAccess dan purchaseState yang sudah ada. Tidak ada perubahan hak akses atau proses pembayaran. Editor materi tetap terpasang saat berpindah bagian dalam pengelolaan kelas. Konfirmasi diperlukan saat mengganti produk atau materi yang masih diedit.

## 1 Januari 2027 WIB · P04/P05/P12 · Beranda mengikuti aktivitas member

Setelah PR 46 (59019efb), beranda memakai koleksi aktif dan tanda belajar yang ada. Untuk member tanpa koleksi, src/app/akun/page.tsx hanya mengambil judul dan slug e-book gratis terbit yang memiliki materi berkas terbit. MemberHome mencocokkan kode pilihan dengan judul, lalu mencari pengantar umum 9 Personaliti Genetik. Jika tidak cocok atau kueri gagal, buka rak gratis. Tautan menuju detail produk tanpa memesan. Pesanan tertunda dan agenda layanan tetap didahulukan.

Latihan dan pintasan memakai hari WIB yang sama dari study/coach.tsx. Melewati pengaturan tidak berarti memilih fokus. Panduan boleh selesai setelah membuka materi dan mencoba latihan walau fokus belum dipilih. Ulangi materi hanya memakai kelas yang masih bisa diakses. Tidak ada status baru di database.

## 1 Januari 2027 WIB · P04/P05 · Kembali ke materi

Basis 8300f129 setelah tahap 3. Penanda halaman dikirim setelah PDF selesai menggambar halaman melalui API belajar yang ada. Jika penulisan masih berjalan, hanya halaman terbaru yang menunggu. keepalive membantu pengiriman ketika meninggalkan halaman, tetapi penyimpanan baru dikonfirmasi setelah respons sukses. Penanda video lokal tetap terpisah menurut akses dan materi. Tombol geser sepuluh detik khusus pemutar berkas. YouTube tetap memakai kontrol penyedia.

Saat berpindah materi, tampilan sebelumnya disembunyikan. Jika pemuatan gagal, kembalikan materi dan jawaban kuis sebelumnya serta tawarkan ulang tujuan yang gagal. Status selesai tetap mengikuti tindakan kelas yang sudah ada. Perubahan tidak menyimpan draf catatan pribadi secara otomatis.
