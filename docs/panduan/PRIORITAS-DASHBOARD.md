# Prioritas di dashboard KonsepSTIFIn

[Contoh desain ponsel di Figma](https://www.figma.com/design/GdJIN7TCwzVSsdDLsBffLg?node-id=1-2) menggunakan data ilustrasi. Kartu di aplikasi memakai data yang sudah tersedia pada setiap akun.

| Pengguna | Cara memeriksa | Hasil yang diharapkan |
| --- | --- | --- |
| Branch Manager | Masuk ke /akun/cabang, pilih periode dan periksa setiap cabang | Pengajuan baru mengarah ke ringkasan cabang yang tepat. Bila tidak ada pengajuan baru, tombol membuka pembinaan. Jika data pengajuan tidak tersedia, kartu menyatakan hal tersebut. |
| Promotor | Buka /akun/mitra?tab=growth | Kontak jatuh tempo didahulukan, lalu kontak baru. Jika keduanya kosong, buka agenda tujuh hari. Angka tidak dijumlahkan karena kelompok bisa bertumpang tindih. |
| Klien | Masuk ke /akun | Materi aktif yang sedang dipelajari didahulukan, lalu materi yang belum dimulai, lalu arahan profil jika tersedia. Pencarian dan filter menyembunyikan kartu agar daftar sesuai pilihan. |

Tombol membuka halaman atau bagian yang dituju. Tidak ada pesan otomatis kepada klien. Jumlah catatan agenda tidak membuktikan seluruh kegiatan promotor di luar aplikasi.

## Pengukuran opsional di staging

Aplikasi tetap berfungsi dengan POSTHOG_ENABLED=false. Untuk mencoba pengukuran pada staging, gunakan variabel runtime aplikasi di Coolify. Konfigurasi ini tidak memakai awalan NEXT_PUBLIC. Jangan memasukkan nilai token ke Git, log, tangkapan layar atau percakapan.

| Variabel | Isi |
| --- | --- |
| POSTHOG_ENABLED | true hanya di lingkungan yang akan diukur |
| POSTHOG_PROJECT_TOKEN | Project token dari pengaturan Default project di PostHog. Jangan gunakan personal API key. |
| POSTHOG_HOST | https://us.i.posthog.com untuk proyek ini |
| PLATFORM_ORIGIN | URL publik lingkungan yang sedang diuji, tanpa garis miring di akhir |

Setelah konfigurasi dimuat server, gunakan akun uji resmi dan browser biasa. Buka kartu, centang izin, lalu tekan tombol utamanya satu kali. Di [PostHog](https://us.posthog.com/project/848625) buka Activity dan cari dashboard_priority_clicked. Periksa properti action. Ulangi tanpa centang dan pastikan jumlah tidak bertambah. Jangan mengirim event buatan ke proyek untuk menguji koneksi.

| Nilai action | Makna |
| --- | --- |
| branch_review / branch_coach | Periksa pengajuan / pembinaan |
| promoter_due / promoter_new | Kontak jatuh tempo / belum dihubungi |
| promoter_agenda / promoter_contacts | Agenda / daftar saat ringkasan tidak tersedia |
| study_resume / study_start / study_guide | Lanjut belajar / mulai / arahan profil |

Angka ini menghitung klik sukarela pada tombol utama, bukan pengguna unik, jumlah tes, transaksi, atau tingkat konversi. Pengenal acak baru digunakan per event. Tidak ada session replay, pelacakan otomatis, judul produk, nomor telepon, nama, kode cabang, ID akun atau hasil tes di payload tindakan. DNT dan Global Privacy Control memblokir pengiriman.

Batas aplikasi adalah 200 percobaan pengiriman per hari UTC per proses. Penghitung lokal kembali ke nol saat restart. Beberapa replika memiliki penghitung masing-masing. Periksa kuota seluruh proyek di PostHog. Batas lokal tidak menjamin biaya atau penggunaan layanan lain. Tidak perlu mengaktifkan paket berbayar.

Untuk menonaktifkan, set POSTHOG_ENABLED=false dan muat ulang konfigurasi aplikasi. Untuk pemulihan kode, revert commit fitur. Tidak ada migrasi database.

Referensi teknis [PostHog untuk Next.js](https://posthog.com/docs/libraries/next-js).

## Dari prioritas ke tindakan

[Contoh layar lanjutan](https://www.figma.com/design/GdJIN7TCwzVSsdDLsBffLg?node-id=4-2) memakai data ilustrasi. Gunakan akun simulasi yang berbeda untuk memeriksa batas akses sebelum rilis.

### Branch Manager

Buka **Dashboard cabang → Tinjau pembinaan** atau gulir ke bagian **Siapa yang perlu didampingi?** Cari nama atau kode promotor. Angka pada pilihan prioritas mengikuti hasil pencarian di cabang dan periode tersebut. Promotor tanpa catatan agenda perlu dikonfirmasi terlebih dahulu.

Ubah teks pesan, ganti filter, lalu pilih **Tampilkan semua promotor**. Draf masih tersedia selama komponen yang sama terbuka. Memuat ulang halaman atau berpindah periode menghapus draf lokal. Tombol salin tidak mengirim pesan.

### Promotor

Buka **Jatuh tempo** atau **Belum dihubungi**. Jika daftar melebihi 100 kontak, pilih kelompok lalu gunakan **Berikutnya**. Kelompok mencakup semua kontak milik promotor yang memiliki persetujuan berbagi. Pencarian nama, status dan kota hanya menyaring halaman yang sedang dibuka. Mengganti halaman mengatur ulang filter lokal.

Contoh pengujian dengan data tetap terdiri dari 101 kontak jatuh tempo yang pernah dihubungi, satu kontak baru, satu kontak ditutup dan satu kontak yang meminta agar tidak dihubungi. Halaman kedua jatuh tempo memuat satu kontak. Kelompok belum dihubungi memuat satu kontak baru. Kontak yang ditutup dan yang menolak komunikasi hanya muncul di daftar umum tanpa tombol WhatsApp. Kelompok hari ini memakai WIB. Muat ulang halaman untuk memperbarui kelompok setelah perubahan jadwal atau pergantian hari.

### Klien

Di **Ruang belajar saya**, pilih **Berakhir dalam 7 hari**. Tombol muncul saat ada akses aktif dengan sisa waktu paling lama 168 jam. Urutan mengikuti tenggat terdekat. Tanggal ditampilkan dalam WIB. Pilih **Kembali ke semua akses** untuk mereset filter. Akses tanpa batas waktu tidak diberi peringatan. Jika terdapat beberapa akses aktif untuk produk yang sama, aplikasi memakai masa akses terpanjang.

Peringatan hanya tampil di dashboard. Tidak ada email, WhatsApp, perpanjangan atau tagihan otomatis. Pemeriksaan masa akses di server tetap berlaku.

## Evaluasi bulanan Branch Manager

Buka **Akun → Dashboard cabang**. Pilih periode dan periksa laporan. Baca grafik di bawah angka pencapaian cabang yang dipilih.

- Setiap baris menunjukkan tes tercatat dan target bersama. Semua batang memakai skala yang sama. Garis emas menunjukkan besarnya target. Simulasi pribadi tidak mengubah grafik.
- Lima bulan sebelumnya memakai hasil sinkronisasi yang tersimpan. Untuk bulan pilihan, perhatikan keterangan sumber dan waktu pembaruan di atas grafik. Jika laporan langsung memuat baris yang tidak valid, jumlah bulan itu ditandai tidak tersedia.
- Angka 0 berarti ada data dengan nilai nol. Tanda — berarti belum ada data. Jika Desember belum berakhir, ringkasan membandingkan November dengan Oktober. Tanpa data salah satu bulan, selisih tidak dihitung.
- Jumlah bulan yang mencapai target hanya mencakup bulan yang sudah berakhir dengan data tes dan target bersama. Pembulatan persentase dibatasi hingga 99% selama masih ada kekurangan.

Di **Siapa yang perlu didampingi?**, pilih **Ada agenda tanpa pendaftaran referral** untuk meninjau promotor yang mencatat kegiatan tetapi belum menghasilkan pendaftaran melalui tautan. Buka nama promotor, periksa kegiatan prospek tes dan rekrutmen, lalu sesuaikan draf pesan. Pendaftaran referral, pesanan dengan penerimaan, dan agenda mandiri mengukur kegiatan yang berbeda. Ketiganya tidak dapat dipakai untuk menyimpulkan jumlah tes per promotor. Data digital yang gagal dimuat tidak dikelompokkan sebagai nol.
