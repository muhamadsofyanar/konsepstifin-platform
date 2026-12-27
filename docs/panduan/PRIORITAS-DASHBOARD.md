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
