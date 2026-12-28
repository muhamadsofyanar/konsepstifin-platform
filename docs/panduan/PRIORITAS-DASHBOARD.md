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

Buka **Jatuh tempo** atau **Belum dihubungi**. Jika daftar melebihi 100 kontak, pilih kelompok lalu gunakan **Berikutnya**. Kelompok mencakup semua kontak milik promotor yang memiliki izin berbagi dan dihubungi. Gunakan **Cari di semua halaman kontak** untuk mencari nama, kota, email atau telepon di seluruh kelompok. Filter lokal tetap menyaring halaman yang sedang dibuka. Mengganti halaman mengatur ulang filter lokal.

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

## Operasional harian dan pekanan

### BM · /akun/cabang/pembinaan

Pilih cabang untuk membatasi seluruh ringkasan. Bandingkan tujuh hari terakhir termasuk hari ini dengan tujuh hari sebelumnya, berdasarkan WIB dan penugasan saat ini. Setiap indikator jalur menghitung promotor yang mencatat jalur itu sedikitnya sekali. Kartu individu menghitung kegiatan per jenis.

Gunakan filter aktivitas 7 atau 30 hari, penurunan jumlah hari, mulai mencatat kembali, atau belum mencatat prospek tes. Pencarian dan filter daftar tidak mengubah ringkasan rapat. Ringkasan hanya mencantumkan cabang dan angka agregat. Buka kartu promotor untuk menyesuaikan draf pribadi. Filter tidak menghapus draf selama halaman masih terbuka.

### Promotor · /akun/mitra dan /akun

1. Periksa kontak jatuh tempo dan belum dihubungi. **Hari ini** mengikuti tanggal WIB. **7 hari ke depan** mencakup jadwal yang akan datang dalam 168 jam. **Belum dijadwalkan** berarti sudah ada kontak pertama, tanpa jadwal berikutnya dan belum Closing. Kelompok dapat bertumpang tindih.
2. Pada daftar lebih dari 100 kontak, gunakan **Cari di semua halaman kontak** dengan minimal dua karakter. Hasil mencakup semua kelompok yang diizinkan untuk promotor tersebut. Pencarian tidak dicantumkan dalam alamat halaman.
3. Siapkan draf perkenalan, tindak lanjut, konfirmasi jadwal atau jalur promotor. Salin dan periksa sendiri sebelum mengirim. Tidak ada pengiriman otomatis.
4. Buka laporan untuk menetapkan tindak lanjut besok, tiga atau tujuh hari lagi pukul 09.00 WIB, atau masukkan waktu lain. Kolom menampilkan waktu perangkat. Simpan setelah memeriksa isinya. Status Jangan hubungi, Nomor tidak aktif dan Tidak berminat mengeluarkan kontak dari antrean dan menonaktifkan pintasan pesan.
5. Catat kegiatan yang benar-benar dilakukan. Buka **Bandingkan dua pekan** di Pusat bisnis. Dari empat jalur, halaman menyarankan kegiatan yang belum dicatat hari ini dan paling jarang tercatat pekan ini. Buka materi promosi untuk memilih pesan yang sesuai. Tidak ada centang otomatis.

### Klien · /akun/aktivitas

Jadwal terdekat tampil di akun member bila pengajuannya terhubung dengan akun tersebut. Pada **Jadwal dan permintaan**, cari layanan atau nomor KSF dan pilih status. Sistem menampilkan maksimal 50 permintaan dengan jadwal mendatang di urutan pertama, lalu permintaan terbaru. Bantuan, tagihan, dan balasan tersedia melalui pintasan akun.

Pengingat kalender merupakan unduhan manual untuk jadwal mendatang. Berkas hanya memuat waktu, judul umum, tautan ke halaman aktivitas, pengingat dan pengenal acak. Hapus pengingat lama bila jadwal berubah. Pengingat tidak melakukan sinkronisasi otomatis. Untuk pengajuan yang dibuat tanpa masuk, gunakan nomor KSF saat menghubungi admin.

## Atur beranda di HP

Pilih **Atur pintasan**. Ketuk salah satu pilihan bernomor untuk melepasnya, lalu pilih pengganti. Nomor menunjukkan urutan dari kiri ke kanan. Setelah ada empat pilihan, tekan **Simpan**. Untuk kembali ke susunan bawaan pilih **Urutan awal** lalu simpan.

Pengaturan berlaku di browser ini untuk peran yang sama, termasuk jika perangkat dipakai bergantian. Hanya tujuan menu yang disimpan. Menghapus data situs mengembalikan urutan bawaan.

- **Kepala cabang** dapat mengetuk jumlah pengajuan baru untuk meninjau cabang. Akun aktif mengikuti status administratif saat ini. Pengajuan mengikuti periode laporan. Tanda — berarti angka belum tersedia.
- **Promotor** dapat mengetuk angka untuk membuka kelompok kontak yang sesuai. Satu kontak bisa masuk beberapa kelompok. Buka Pusat bisnis lalu Hasil kampanye layanan untuk mencari nama kegiatan, memilih kanal, dan mengurutkan konversi atau jumlah closing. Ringkasan mengikuti baris terpilih dari maksimal 30 kombinasi selama 30 hari terakhir. Status closing berasal dari tim dan tidak memastikan pembayaran.
- **Peserta** dapat langsung membuka materi, memeriksa jadwal layanan, dan melihat tagihan. Informasi pemulihan akun dan metode masuk tetap tersedia.

## Superadmin · Kelola testimoni pengunjung

Di **Editor website**, pilih **Beranda** lalu buka **Testimoni peserta**. Tersedia tiga tempat. Salin kutipan yang telah disetujui, isi nama tampilan atau inisial sesuai izin, dan periksa kembali sebelum mencentang konfirmasi izin. Hindari kontak pribadi, detail hasil tes dan informasi sensitif. Kutipan tampil pada beranda dan halaman Tes STIFIn setelah diterbitkan.

Untuk menarik satu testimoni, kosongkan kutipan beserta nama tampilan dan terbitkan kembali. Jika semua kosong, bagian testimoni disembunyikan. Penyuntingan teks dan pemulihan versi sebelumnya memerlukan konfirmasi ulang. Jika izin telah dicabut, hapus kutipan tersebut juga dari revisi lama yang hendak diterbitkan.

## Permintaan tes dan tindak lanjut

- **Klien** boleh memilih jadwal fleksibel atau mengusulkan hari dan waktu. Periksa biaya, kirim permintaan, lalu salin nomor referensi. Tunggu konfirmasi lokasi dan jadwal.
- **Promotor** membuka kontak aktif yang ditugaskan. Cocokkan waktu usulan dengan ketersediaan, sunting draf, lalu periksa nomor sebelum membuka WhatsApp. Catat hasil kontak dan jadwal tindak lanjut.
- **BM** memilih bulan pembuatan referral tes. Kontak pertama, jadwal saat ini, closing dan tindak lanjut jatuh tempo bisa tumpang tindih. Gunakan agenda pembinaan untuk meninjau keterlambatan.

Untuk memantau formulir, gunakan konfigurasi server POSTHOG_ENABLED=true, POSTHOG_PROJECT_TOKEN dan POSTHOG_HOST sesuai wilayah proyek. Di PostHog pilih Trends, hitung booking_submission_result dan kelompokkan berdasarkan action. Nilai accepted berarti API menerima permintaan, needs_correction berarti perlu pemeriksaan input dan server_error berarti gangguan server. Hanya pengiriman dengan izin analitik yang lolos pemeriksaan awal yang dapat tercatat. Percobaan ulang dapat dihitung lagi. Batas bersama klik prioritas adalah 200 event per proses per hari UTC. Angka ini tidak mewakili seluruh pengunjung atau jumlah pemesan unik.

## Beranda member · Belajar hari ini

1. Gunakan tombol utama untuk melanjutkan satu materi. Jika belum punya akses, pilih e-book gratis dan aktifkan buku pilihan di perpustakaan. Ubah filter ke Semua ebook untuk melihat katalog lengkap.
2. Buka **Kelas dan e-book saya** untuk mencari judul, memilih jenis materi atau memeriksa akses yang akan berakhir dalam tujuh hari. Pilih Semua akses dan riwayat untuk memeriksa akses sebelumnya.
3. Pilih **Atur pintasan** untuk menyimpan empat tujuan di browser ini. Di menu Belajar tersedia sertifikat. Di Pesanan & jadwal tersedia aktivitas, pembelian dan keranjang.
4. Gunakan **Latihan sehari-hari** untuk mencoba satu kegiatan. Buka **Jurnal dan rencana 30 hari** untuk mencatat hasilnya dan tekan tombol simpan sebelum berpindah halaman.
5. Periksa pengingat jadwal dan pembayaran bila muncul. Bagian Untuk Anda memberi pilihan lanjutan sesuai kondisi akun. Tidak ada pesanan yang dibuat hanya dengan membuka beranda.

## STIFIn Daily dan jalur belajar

- Di Beranda, pilih fokus di STIFIn Daily. Ubah kode bacaan melalui Profil saya. Tandai satu latihan per hari WIB. Klik lagi untuk membatalkan. Ringkasan mencakup hari ini dan enam hari sebelumnya.
- Di Belajar, buka Perpustakaan ebook. Pilih topik, simpan favorit dan lihat Terakhir dibaca. Gunakan Hapus dari riwayat pada daftar tersebut bila diperlukan.
- Di ruang kelas, simpan catatan sebelum berpindah materi. Untuk PDF, masukkan nomor halaman secara manual. Gunakan tab baru bila tombol layar penuh tidak didukung perangkat.
- Buka Jalur belajar dari Beranda. Delapan langkah bersifat pilihan. Mencentang langkah tidak memesan tes, memberikan sertifikat atau membuka akses berbayar.
- Pengelola dapat melihat klik agregat yang disetujui di PostHog melalui dashboard_priority_clicked dengan action study_recommend. Angka ini tidak menunjukkan jumlah pengguna unik.

## Ruang belajar · navigasi

- Buka **Kelas dan e-book saya** untuk materi yang sudah dimiliki. Cari judul atau pilih jenis dan status akses. Kelas yang sedang dipelajari muncul di awal daftar. Pilih **Lanjutkan belajar** untuk kembali ke materi.
- Buka **Perpustakaan e-book** untuk menemukan buku, favorit dan riwayat baca. **Katalog** berisi pilihan produk dan layanan lain.
- Gunakan **Pembelian** untuk status pembayaran dan **Aktivitas saya** untuk permintaan layanan. Bantuan untuk akses yang belum muncul tersedia di bawah koleksi.
- Di ponsel tekan **Menu**. Pada akun dengan beberapa peran, buka **Ruang kerja** untuk alat kerja atau **Beralih Peran** untuk mengganti ruang tujuan.
