# KonsepSTIFIn • Member, CRM dan Mailketing

**1.1.0-rc.1 | 17 Desember 2026 | Kandidat staging**

Dasar pengembangan adalah ZIP 1.0.0-rc.10 dengan SHA 148fa8c22877880666e1c9203d6b390a77f50a6b yang cocok dengan main saat audit. Pemeriksaan ulang di akhir pengembangan belum mengonfirmasi HEAD terbaru. Sebelum menggabungkan cabang, bandingkan setiap commit yang masuk setelah SHA tersebut. Jangan menimpa perubahan baru. Tidak ada deployment atau push dalam pekerjaan ini.

## 1. Keputusan rilis dan changelog

Satu paket berisi aplikasi, seluruh migrasi, pengujian dan panduan. Pertahankan promosi serta sinkronisasi daftar dalam kondisi mati. Gunakan staging terisolasi sampai operator membuktikan pemulihan backup, konfigurasi sender, penerimaan email dan penghentian daftar eksternal. RC2 belum dibuka karena persyaratan operasional tersebut belum terverifikasi.

| Modul | Perubahan dan perilaku |
|---|---|
| Daftar | Nama, email dan sandi dengan konfirmasi. WA dan wilayah dipindah ke bagian opsional. Bila mengisi wilayah, isi provinsi dan kota bersama. Pencatatan UTM lewat cookie hingga 30 hari pada jalur yang didukung. Referral tetap memakai cookie mitra dan validasi server. |
| Login | Login sukses menghapus hitungan percobaan email. Batas berdasarkan alamat jaringan tetap ada. Pesan login mengarahkan pengguna Google/WA ke metode yang tepat. Metode tertaut berbeda dari nomor kontak. |
| Keamanan | Tautan bertanda tangan, lewat fragmen URL, dipakai sekali setelah konfirmasi POST. Verifikasi 24 jam, reset 30 menit, tautan berhenti pribadi 365 hari. Jeda permintaan ulang dua menit per tujuan. Sandi baru mencabut sesi lama. Status sandi akun lama yang tidak diketahui tidak ditebak. |
| Member | Beranda menampilkan pintasan verifikasi, bacaan gratis dan tindak lanjut deklarasi tes. Keamanan dan preferensi memuat minat, tujuan, workshop sukarela dan izin. Pembelian tidak membuktikan kehadiran. |
| CRM | Pengguna tetap menjadi identitas utama. Tautan prospek berdasarkan ID memerlukan verifikasi manual superadmin. Profil tambahan, tag jamak, histori, sumber dan izin disimpan terpisah. |
| Admin | Daftar dan 12 tab, 20 baris per halaman, filter server, ekspor JSON halaman aktif, keterangan diagnosis, tindakan berdasarkan kewenangan dan catatan audit. |
| Produk | Pemberian melalui LearningService, cabut, tambahan 30 hari untuk grant bertanggal, identifikasi akses bertumpuk dan order lunas tanpa grant per member. Perbaikan memanggil reconcile yang sudah ada. Tidak menghapus progres atau ledger. |
| Mailketing | Verifikasi format respons credits, cek alamat pada daftar sender, kontrol sinkronisasi, riwayat izin dan pencabutan, input kejadian manual dan endpoint relay terautentikasi. Penerimaan API tidak dianggap delivery. |
| Worker | Pemantauan heartbeat, status antrean, backoff 429, timeout dan hasil ambigu masuk unknown. Konfirmasi penerimaan membutuhkan bukti. Jeda subscriber tidak menghentikan email akun. |
| Infrastruktur | Kunci integrasi independen dengan fallback lama. CI mencakup lint dan tes script. Dockerfile dan arsitektur entrypoint tetap. Tidak memerlukan Redis atau layanan antrean baru. |
| Kualitas | Perbaikan lint pada hook, nilai waktu render, tipe transaksi, elemen gambar, pengujian dan nama helper. Daftar perubahan terperinci ada di [FILES-RC1.txt](https://github.com/muhamadsofyanar/konsepstifin-platform/blob/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac/FILES-RC1.txt). |

### Batasan yang masih perlu diselesaikan

- P0 eksternal belum selesai secara otomatis. API v2 yang ditinjau menyediakan penambahan subscriber. Belum ada operasi penghapusan otomatis terverifikasi. Matikan autoresponder dan broadcast terkait di Mailketing, termasuk yang sudah terjadwal. Jangan mengandalkan sakelar aplikasi untuk menghentikannya.
- Webhook langsung membutuhkan cara autentikasi yang benar-benar didukung penyedia. Endpoint RC1 ditujukan untuk relay tepercaya yang sudah memvalidasi asal kejadian. Gunakan pencatatan manual jika relay tidak ada. Complaint hanya input manual atau relay tepercaya. Delivered tergantung paket dan ID pesan yang dapat dicocokkan.
- Profil tes adalah deklarasi. Belum ada validasi kehadiran WSL atau mesin segmen dinamis. Statistik aktif berarti akun diizinkan masuk. Filter aktivitas memakai login terakhir sejak migrasi. Angka persetujuan lokal tidak sama dengan jumlah subscriber aktif provider.
- Konsol baru untuk admin platform dan superadmin. Kepala cabang atau promotor tanpa role admin ditolak. Belum ada konsol 360 per cabang. Jangan memberikan role admin global untuk menggantikan pembatasan cabang. Akun staf tidak masuk daftar member biasa. Metode provider lama dengan sandi acak tidak dapat diidentifikasi secara sempurna dari hash.
- Perbaikan akses dilakukan per member. Cakupan belum termasuk pemulihan otomatis semua bundle parsial, pemindahan akses lintas akun atau pengaktifan ulang grant sengaja dicabut. Ekspor hanya halaman yang tampil. Migrasi tidak menyatukan akun berdasarkan nomor atau email secara otomatis.
- Template layanan standar dikunci untuk menghindari penyisipan promosi. Pesan perubahan sandi dan status menggunakan pemberitahuan keamanan bersama. Verifikasi ulang memakai template verifikasi yang sama. Pengingat masa berlaku hanya untuk grant baru setelah migrasi yang memenuhi syarat. Perpanjangan manual di konsol memicu email untuk alamat terverifikasi. Jalur konfirmasi pembayaran dan instruksi lama tetap bergantung pada metode pembayaran yang dipakai. Belum ada 14 editor independen.
- Belum ada bukti kapasitas antrean produksi, load test multi-replika, pengiriman eksternal nyata, pemulihan backup perusahaan atau uji Docker/Coolify langsung. Uji login Google dan OTP menggunakan simulasi. Jangan menyatakan seluruh roadmap selesai.

## 2. Urutan deployment Coolify

**Gunakan staging dahulu.** Satu redeploy aplikasi ditargetkan per lingkungan bila tidak ada perbaikan setelah pengujian. Jangan menyalakan auto-deploy main saat menguji. Ekstrak ZIP. package.json, Dockerfile, src dan scripts harus berada di akar repository. Gunakan cabang khusus dan periksa perubahan sebelum merge. Direktori private/v15 berisi materi sumber bawaan. Periksa hak publikasi materi sebelum mengunggah ke repositori publik.

### Langkah 1. Backup dan pemeriksaan awal

Buat snapshot PostgreSQL dan salinan volume materi. Simpan image lama, commit lama, konfigurasi origin dan rahasia lama dalam pengelola rahasia. Uji restore ke database kosong yang terisolasi. Jangan jalankan restore ke database aktif. Matikan koneksi eksternal pada salinan uji dan samarkan data pelanggan. Gunakan penerima dummy.

**Terminal PostgreSQL** berarti shell container database yang memiliki pg_dump dan psql. Sesuaikan nama variabel bila instalasi memakai penamaan lain. Berkas /tmp bersifat sementara. Pindahkan cadangan ke penyimpanan terenkripsi di luar container sebelum melanjutkan.

~~~sh
set -eu
: "${POSTGRES_USER:?}" "${POSTGRES_DB:?}"
umask 077
pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc -f /tmp/ks-before-rc1.dump
pg_restore -l /tmp/ks-before-rc1.dump | head -30
psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 <<'SQL'
SHOW server_version;
SELECT x AS objek, to_regclass(x) IS NOT NULL AS tersedia
FROM unnest(ARRAY['platform_users','platform_sessions','platform_user_roles',
'platform_login_providers','platform_contact_profiles','platform_login_attempts',
'platform_referral_registrations','public_interest_leads','platform_admin_audit',
'commerce_orders','commerce_ledger','learning_grants','learning_progress',
'learning_purchases','ks_mail_candidates','ks_mail_opt','ks_service_ready',
'ks_mail_rules','ks_mail_jobs','email_notification_outbox']) x;
SELECT column_name FROM information_schema.columns
WHERE table_schema='public' AND table_name='platform_contact_profiles'
AND column_name IN ('display_name','whatsapp_phone','province','city');
SQL
~~~

Gunakan PostgreSQL 14 atau lebih baru untuk CREATE OR REPLACE TRIGGER. Periksa seluruh objek dan keempat kolom. Bila ada kekurangan, hentikan upgrade dan cocokkan histori migrasi. Periksa khusus 001–009, 011–014, 019, 045–046, 053–058. Migrasi lama dapat bergantung pada bootstrap katalog. Jangan menjalankan seluruh migrasi lama secara buta. Perintah pg_restore -l hanya mengecek daftar arsip. Uji restore sesungguhnya diperlukan.

### Langkah 2. Lingkungan aplikasi

Pertahankan DATABASE_URL, PLATFORM_ORIGIN=https://konsepstifin.com tanpa garis miring akhir, domain mitra dan konfigurasi layanan lama. Pada staging gunakan origin HTTPS milik staging. Pastikan proxy meneruskan Host publik. Callback Google harus sesuai origin dengan jalur /akun/google. WA memerlukan WA_LOGIN_ENABLED, WA_OTP_SECRET dan StarSender yang dikonfigurasi. Gunakan secret runtime di Coolify. Jangan masukkan nilai asli ke .env.example atau repository.

| Variabel | Pengaturan |
|---|---|
| ACCOUNT_LINK_SECRET | Wajib untuk tautan akun. Gunakan nilai acak unik minimal 32 karakter, stabil di seluruh replika. Rotasi membatalkan tautan lama. |
| INTEGRATION_ENCRYPTION_KEY | Gunakan nilai acak lain minimal 32 karakter. Jangan gunakan nilai ACCOUNT_LINK_SECRET. |
| LEGACY_INTEGRATION_SEED | Kosong bila DATABASE_URL lama tetap sama. Saat rotasi, simpan sementara seed sebelumnya sebagai rahasia runtime sampai seluruh konfigurasi tersimpan ulang dan teruji. |
| MAILKETING_SYNC_ENABLED | Default lama untuk kontak sebelum Super Admin memilih di Pengaturan → Mailketing. Pengaturan dashboard untuk kontak dan seri mengungguli nilai lama masing-masing. |
| MAILKETING_EVENT_SECRET | Opsional. Kosong menolak semua panggilan relay. Jika dipakai, rahasia unik minimal 32 karakter khusus relay. |
| MAILKETING_API_TOKEN, MAILKETING_FROM_NAME, MAILKETING_FROM_EMAIL, MAILKETING_API_URL | Gunakan konfigurasi terpusat yang ada. Endpoint https://api.mailketing.co.id/api/v2/send. Jangan mengandalkan konfigurasi produksi ketika menguji. |

Buat setiap nilai secara terpisah melalui pengelola rahasia atau jalankan perintah ini secara privat di komputer tepercaya. Jangan bagikan keluarannya.

~~~sh
openssl rand -hex 32
~~~

Setelah kunci baru dipasang, aplikasi mencoba kunci baru lalu seed transisi dan DATABASE_URL lama. Buka pengaturan integrasi dan pengaturan AI artikel, baca status lalu simpan ulang secara terkontrol agar ditulis dengan kunci baru. Verifikasi dekripsi dan tes integrasi di staging. Jangan mengubah URL database atau menghapus kunci lama sebelum verifikasi. Versi aplikasi lama tidak memahami ciphertext baru. Uji rollback kunci sebelum rotasi.

### Langkah 3. Build dan migrasi

Di Coolify pilih Dockerfile root, Node 24 Alpine, port 3000 dan healthcheck /api/health. Biarkan CMD bawaan menjalankan node scripts/start-with-worker.mjs. Jangan menambah worker kedua. Pertahankan mount /app/storage/learning dan /app/storage/stifin-sources yang dapat ditulis user node. Pastikan job lama kosong atau sudah ditinjau. Cegah worker lama mengambil pesan RC1 selama transisi. Gunakan jendela pemeliharaan dan satu instance aktif saat cutover.

Bangun image dari cabang RC1. **Jalankan migrasi hanya dari image baru** setelah backup dan sebelum membuka trafik. Gunakan tugas pra-rilis image baru jika tersedia. Jika hanya tersedia terminal aplikasi, jalankan setelah container RC1 aktif dalam mode pemeliharaan dan container lama berhenti. Jangan mengeksekusi perintah ini di psql.

**Terminal aplikasi Coolify** pada container RC1, bukan terminal PostgreSQL.

~~~sh
cd /app
node --version
test -f scripts/migrations/059-member-foundation.sql
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 059-member-foundation.sql
~~~

Hasil yang diharapkan adalah Applied 059-member-foundation.sql. Runner tidak menjalankan migrasi otomatis saat startup. Jika gagal, tahan trafik dan selesaikan perbedaan skema. Jangan mereset database. Migrasi berjalan dalam transaksi dan tidak mengirim promosi terhadap akun lama.

### Langkah 4. Verifikasi

~~~sh
cd /app
wget -qO- http://127.0.0.1:3000/api/health
node -e "Promise.all([import('./scripts/rc1-mail.mjs'),import('./scripts/mail-sync.mjs')]).then(()=>console.log('Modul email OK'))"
~~~

Harapkan versi 1.1.0-rc.1. Buka Admin → Member & email → Mailketing. Setelah maksimal 90 detik periksa detak proses, masalah konfigurasi, umur antrean, failed dan unknown. Web sehat tidak membuktikan worker sehat. Jika perlu, jalankan pemeriksaan baca saja dari terminal PostgreSQL.

~~~sh
psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT paused, heartbeat, problem FROM ks_mail_control"
psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT status,count(*) FROM email_notification_outbox GROUP BY status"
~~~

Gunakan akun dummy untuk daftar, verifikasi, login, reset, pembayaran simulasi dan unduhan privat. Pastikan akun lama tetap bisa masuk, izin tidak aktif tanpa persetujuan, tidak ada promosi dan kredensial tidak muncul di log. Lakukan uji pengiriman hanya ke inbox internal yang diizinkan.

### Langkah 5. Rollback

1. Tahan trafik, hentikan pengiriman eksternal serta worker baru. Simpan bukti posisi antrean dan status unknown. Jangan memutar ulang seluruh pesan.
2. Aplikasi lama tidak mengenali pesan bertanda rc1 dan tidak menghormati sakelar baru. Isolasi koneksi Mailketing dan nonaktifkan aturan sinkronisasi lama sebelum menjalankannya. Jangan biarkan versi lama mengirim isi placeholder tautan.
3. Kembalikan image dan konfigurasi lama. Jika ciphertext sudah berubah, pulihkan konfigurasi integrasi yang kompatibel dari backup terpisah atau tulis ulang dengan seed lama secara terkendali sebelum pergantian. Jangan mengembalikan seluruh database hanya untuk memulihkan kredensial.
4. Pertahankan tabel dan kolom tambahan serta riwayat opt-out. Trigger migrasi 059 tetap berlaku walau image diturunkan. Uji kompatibilitas sebelum membuka trafik dan hentikan worker lama bila ia belum memahami antrean baru.
5. Jika integritas rusak, pulihkan backup ke cluster terpisah dan rekonsiliasi transaksi baru, grant, progres dan pencabutan izin sejak snapshot. Kembalikan trafik hanya setelah pemeriksaan selesai.

## 3. Panduan operasional admin

1. **Cari member.** Masuk sebagai admin platform. Pilih Member & email. Ketik nama, nomor kontak atau email. Buka filter bila perlu. Tanggal mengikuti WIB. Klik Terapkan pencarian. Gunakan Berikutnya untuk halaman lain. Ringkasan mencakup semua member nonstaf, tidak mengikuti pencarian. Ekspor hanya mencakup halaman aktif. Simpan data dengan aman.
2. **Diagnosis akun.** Buka Lihat detail → Keamanan. Periksa status akun, metode tertaut, alamat terverifikasi, sandi dan waktu pembatasan. Jika Google atau WA dipakai saat mendaftar, minta member memilih metode itu. Nomor profil tidak membuktikan kepemilikan. Jangan meminta OTP atau sandi. Cek portal dan domain bila masalah berulang.
3. **Pulihkan sandi.** Kirim verifikasi jika alamat belum terbukti. Setelah member mengonfirmasi, pilih Kirim tautan reset. Pengguna juga bisa membuka Pulihkan akun melalui email. Minta pengguna memilih sandi unik minimal 12 karakter. Tautan kedaluwarsa dan hanya bisa dipakai sekali. Akun dengan role admin ditangani melalui prosedur staf lama.
4. **Nonaktifkan atau pulihkan.** Hanya superadmin dan hanya akun biasa yang diizinkan. Periksa identitas, masukkan alasan dan konfirmasi. Hindari menonaktifkan akun karena masalah login. Status promotor ditangani melalui modul jaringan.
5. **Kelola akses.** Buka Hak akses. Pilih produk terbit. Periksa nama dan alasan sebelum mengonfirmasi. Cabut hanya grant yang dimaksud. Perpanjangan manual menambah 30 hari sejak tanggal akhir atau hari ini bila sudah lewat. Periksa grant lain sebelum mencabut. Riwayat progres tetap tersimpan.
6. **Perbaiki ketidaksesuaian.** Buka Transaksi, periksa nomor dan total order. Jika muncul Lunas tanpa akses, periksa produk dan pembayaran terlebih dahulu. Konfirmasi rekonsiliasi dan periksa ulang Hak akses. Bila ada dua akses, cek perpanjangan dan bundle. Jangan mencabut hanya karena dua baris muncul.
7. **CRM.** Profil mengubah nama dan WhatsApp kontak. Referral menampilkan atribusi, termasuk UTM yang tercatat. Tautkan prospek lewat ID hanya setelah memverifikasi orangnya. Tag dipisahkan koma. Catatan internal berisi tindak lanjut, tanpa sandi atau hasil tes sensitif. Riwayat aktivitas dibatasi 100 baris terakhir. Tab audit merangkum perubahan bertarget ID member.
8. **Hubungkan Mailketing.** Masuk sebagai superadmin. Buka Pengaturan → Integrasi. Pastikan pengirim dan domain telah diverifikasi di dashboard provider. Simpan token secara privat. Uji koneksi memeriksa respons credits dan mencoba mencocokkan alamat dalam senders. Pengirim terdaftar tidak membuktikan email masuk inbox. Uji satu email ke akun superadmin internal yang diizinkan hanya pada lingkungan terkontrol.
9. **Daftar dan subscriber.** Di Member & email → Mailketing, pilih daftar untuk akun member sebagai pemetaan awal, lalu daftar akses gratis, pesanan dan pelunasan jika diperlukan. Tidak ada daftar cadangan global. Pemetaan berlaku ke depan. Sesudah ganti token, validasi kembali pemetaan. Periksa tab Email per orang. Antrekan sinkronisasi ulang hanya untuk alamat terverifikasi, izin aktif dan event yang masih memenuhi batas waktu. Jangan melakukan impor massal untuk melewati batas tersebut. Status done berarti pendaftaran diterima atau sudah ada, bukan bukti berlangganan saat ini.
10. **Penghentian promosi.** Member dapat mencabut izin lewat Keamanan & preferensi atau tautan pribadi yang dibuat di sana. Tautan stop tanpa login meminta konfirmasi. Untuk kampanye yang dibuat di Mailketing gunakan tautan unsubscribe native. Aplikasi membatalkan job lokal, termasuk menandai pekerjaan berjalan sebagai dibatalkan. Permintaan yang sudah keluar mungkin tetap diterima. Matikan kampanye terkait, hapus atau blokir alamat di semua daftar provider, periksa ulang setelah permintaan berjalan selesai, lalu catat bukti di Penghentian perlu konfirmasi. Konfirmasi ini tidak menambahkan izin baru. Member sendiri harus memberikan persetujuan baru. Bounce dan keluhan tidak dapat dibuka melalui opt-in biasa.
11. **Peristiwa masuk.** Tanpa relay, gunakan Catat laporan Mailketing. Cocokkan waktu, alamat dan ID pesan dari laporan resmi. ID pesan diperlukan untuk memperbarui status pesan tertentu. Jangan mencatat delivered berdasarkan open atau accepted. Bila sudah ada relay tepercaya, POST JSON ke /api/mailketing/events memakai Authorization Bearer dengan MAILKETING_EVENT_SECRET, Content-Type application/json dan bidang type, email, date, message_id. Jangan memasukkan rahasia dalam URL. Gunakan unsubscribe, bounce, delivered, emailopen, emailclick atau complaint hanya berdasarkan bukti yang valid. Relay harus memeriksa asal event. Endpoint tidak dapat langsung dianggap kompatibel dengan autentikasi bawaan provider.
12. **Email gagal.** Buka Gagal atau belum pasti. Status unknown mencakup timeout atau respons ambigu. Cocokkan laporan penyedia secara manual. Jangan kirim ulang otomatis. Retry manual hanya tersedia untuk penolakan HTTP 4xx tertentu yang belum kedaluwarsa. Respons 429 dijadwalkan ulang setelah 1, 2, 4 menit sampai empat percobaan total. Kegagalan server ambigu ditahan untuk mengurangi risiko duplikasi. Untuk tautan kedaluwarsa, buat permintaan baru.
13. **Template dan kesehatan.** Buka pengaturan email. Pilih event, atur jeda, pratinjau dan uji layanan. Naskah layanan dikunci. Naskah edukasi dapat disimpan sebagai draf. Editor seri 90 hari menyimpan naskah per jadwal. Jangan mengaktifkan pengiriman eksternal. Periksa heartbeat, pending tertua, unknown, suppressed, bounced dan jumlah gagal setiap hari. Bila proses berhenti, cek log container dan konfigurasi sebelum restart. Jangan membuka token di tangkapan layar.

## 4. URL pemeriksaan setelah instalasi

Tautan berikut mengikuti route di source build. Halaman baru belum dipublikasikan. Ganti hostname ke staging saat pengujian. Jangan menambahkan token asli pada laporan atau screenshot.

| Kelompok | Halaman |
|---|---|
| Publik | [Beranda](https://konsepstifin.com/) · [Registrasi](https://konsepstifin.com/akun/daftar) · [Login](https://konsepstifin.com/akun/login) · [Pemulihan](https://konsepstifin.com/akun/pulihkan) · [Konfirmasi dan reset](https://konsepstifin.com/akun/konfirmasi) |
| Member | [Beranda](https://konsepstifin.com/akun) · [Keamanan dan preferensi](https://konsepstifin.com/akun/keamanan) · [Profil](https://konsepstifin.com/akun/profil) · [Metode masuk](https://konsepstifin.com/akun/metode-masuk) · [Aktivitas](https://konsepstifin.com/akun/aktivitas) |
| Belajar | [Akses saya](https://konsepstifin.com/belajar?tab=classes) · [Pembelian](https://konsepstifin.com/belajar?tab=orders) · [Katalog](https://konsepstifin.com/belajar?tab=catalog) · [E-book](https://konsepstifin.com/akun/ebook) · [Bantuan](https://konsepstifin.com/belajar?tab=support) |
| Perjalanan | [Tes](https://konsepstifin.com/tes-stifin) · [Jalur promotor](https://konsepstifin.com/akun/jalur-promotor) · [Mitra](https://konsepstifin.com/akun/mitra) |
| Admin | [Login admin](https://konsepstifin.com/admin/login) · [Dashboard](https://konsepstifin.com/admin) · [Pengaturan](https://konsepstifin.com/admin/pengaturan) · [Akses kelas](https://konsepstifin.com/admin/kelas?section=students) · [Pesanan](https://konsepstifin.com/admin/pesanan) |
| CRM | [Member 360](https://konsepstifin.com/admin/member) · [Prospek](https://konsepstifin.com/admin/leads) · [Daftar lama](https://konsepstifin.com/admin/pengaturan#member-terdaftar) |
| Mailketing | [Konfigurasi](https://konsepstifin.com/admin/pengaturan#integrasi) · [Antrean dan daftar](https://konsepstifin.com/admin/member) lalu pilih Mailketing |
| Marketing | [Pusat email](https://konsepstifin.com/admin/pengaturan#mailketing) · [Seri edukasi 90 hari](https://konsepstifin.com/admin/pertumbuhan/seri) · [Marketing WhatsApp](https://konsepstifin.com/admin/marketing) |
| Laporan | [Statistik member dan email](https://konsepstifin.com/admin/member) · [Cabang sesuai peran](https://konsepstifin.com/akun/cabang) · [Healthcheck](https://konsepstifin.com/api/health) |

Perubahan API mencakup GET dan POST /api/account/security, GET dan POST /api/admin/members, POST /api/mailketing/events, registrasi, login, login alternatif, studio dan tes Mailketing. Endpoint yang mengubah data tidak diuji dengan membuka URL lewat GET.

Referensi penyedia yang digunakan adalah [API v2 Mailketing](https://api.mailketing.co.id/docs/index.html) dan [Webhook Mailketing](https://mailketing.co.id/docs/webhook/). Periksa kembali kontrak dan paket akun saat staging.

## 5. Laporan pengujian lokal

| Pengujian | Hasil | Bukti | Catatan |
|---|---|---|---|
| Instalasi | ✅ Lulus | npm ci --ignore-scripts, Node 24 | Instalasi image belum diuji |
| TypeScript dan ESLint | ✅ Lulus | npm run typecheck dan npm run lint, kode keluar 0 | 0 error dan 0 warning. Pemeriksaan komponen keamanan diulang setelah koreksi terakhir |
| Regresi Vitest | ✅ Lulus | 154 berkas lulus, 587 tes lulus | 3 berkas berisi 6 tes integrasi dilewati di putaran umum |
| Integrasi PostgreSQL | ✅ Lulus | node scripts/test-integration.mjs, 6 lulus | Database sementara, terpisah dari Vitest umum |
| Node | ✅ Lulus | Identitas 79, jaringan 7, script 8, unit 197 | Termasuk simulasi email. Jumlah eksekusi tidak menyatakan jumlah fitur |
| Build produksi | ✅ Lulus | npm run build, kode keluar 0 | Aplikasi standalone lokal |
| Smoke | ✅ Lulus | PGlite dan PostgreSQL lokal dengan browser | Tanpa data pelanggan |
| Registrasi dan login | ✅ Lulus | scripts/rc1-browser.mjs, Chromium 390 px | Daftar tanpa WA dan wilayah, verifikasi memakai tautan uji, lalu login |
| Izin dan pemulihan | ✅ Lulus | Chromium, opt-in, pencabutan, reset dan pencabutan sesi | Uji awal gagal saat fragmen URL berubah pada tab yang sama. Setelah koreksi, seluruh rangkaian lulus |
| Admin | ✅ Lulus | Browser membuka daftar, detail dan pemantauan email | Belum mencakup seluruh kombinasi cabang dan tindakan |
| Mailketing langsung, Google dan WA eksternal | 🔧 Perlu konfigurasi | Tidak ada kiriman nyata | Uji terpisah dengan alamat internal, bukti provider dan kredensial staging |
| Docker dan Coolify | ⚠️ Belum dapat diuji | CLI Docker tidak tersedia | Periksa image, volume, restart dan heartbeat di staging |
| Pemulihan data lama dan transaksi lengkap | ⚠️ Belum dapat diuji | Tidak ada salinan produksi | Uji restore tersamarkan dan cocokkan ledger serta progres sebelum rilis |

### Keputusan berdasarkan 20 kriteria

- 1, 2, 4, 9, 17 sampai 20 lulus dalam batas pengujian lokal. Verifikasi dan pemulihan memakai simulasi pengantaran.
- 3, 5, 6, 7, 8 dan 16 memerlukan pengujian akun lama, konflik identitas, hak cabang, refund, cicilan, webhook ganda dan perbandingan progres sebelum serta sesudah migrasi. Gunakan salinan tersamarkan. Tolak rilis jika muncul hak akses tambahan atau progres hilang.
- 10 sampai 15 memerlukan bukti penghentian eksternal, pengujian pergantian token dan daftar, restart dua worker bersamaan serta penerimaan layanan oleh alamat internal. Pastikan satu kejadian menghasilkan paling banyak satu penerimaan, timeout ambigu menunggu pemeriksaan dan akun yang menarik izin tetap menerima reset tanpa masuk daftar promosi.
- Jangan lanjut ke RC2 sampai pemeriksaan tersebut lulus. Berkas MANIFEST lama merupakan catatan historis. Gunakan [FILES-RC1.txt](https://github.com/muhamadsofyanar/konsepstifin-platform/blob/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac/FILES-RC1.txt) untuk daftar perubahan paket ini.

## 6. Revisi 2 | 17 Desember 2026

Gunakan ZIP Revisi-2 sebagai pengganti ZIP RC1 sebelumnya. Versi aplikasi tetap 1.1.0-rc.1. Tidak ada menu, endpoint, variabel lingkungan atau migrasi tambahan dibandingkan RC1 pertama. Jika migrasi 059 sudah terpasang, tidak perlu menjalankannya lagi untuk revisi ini. Business Center merupakan materi offline terpisah dan tidak perlu di-deploy.

Sinkronisasi subscriber berhenti jika kontrol migrasi 059 belum tersedia atau dijeda. HTTP 429 mengizinkan percobaan ulang terbatas. Timeout, HTTP 408, respons tidak pasti dan pekerjaan sending yang tertinggal lebih dari tiga menit masuk unknown. Periksa daftar penyedia sebelum mengambil tindakan. Pekerjaan unknown tidak diproses ulang otomatis. Rekonsiliasi status ini belum otomatis. Jaga MAILKETING_SYNC_ENABLED=false.

| Pengujian ulang revisi 2 | Hasil | Bukti | Catatan |
|---|---|---|---|
| Uji Node | ✅ Lulus | 197 lulus | Termasuk simulasi kontrol belum tersedia, jeda, timeout dan pekerjaan terputus |
| TypeScript, lint dan build | ✅ Lulus | Kode keluar 0 | Plugin ESLint mencetak diagnostik AwaitExpression tanpa pelanggaran lint |
| Chromium dan PostgreSQL sementara | ✅ Lulus | Empat rangkaian browser | Registrasi, login, izin, reset, pencabutan sesi dan admin |
| Pengujian lainnya di bagian 5 | ⚠️ Belum diulang pada revisi 2 | Hasil dasar RC1 | Batasan produksi tetap berlaku |

Untuk kembali ke paket RC1 pertama, hentikan worker dan pertahankan sinkronisasi nonaktif. Versi pertama berpotensi mengulang permintaan subscriber dengan hasil tidak pasti.

### Bila member bertambah tetapi list tetap · 30 Desember 2026

Buka /admin/member?segment=mail sebagai Super Admin. Tekan Perbarui dan lihat Member baru · 30 hari terakhir. Cocokkan nama dan ID tujuan, lalu cek apakah sinkronisasi kontak aktif dan proses email terpantau. Periksa log worker bila jumlah siap antre terus bertambah. Proses email yang aktif saja belum menjamin list tersinkron.

Gunakan Ambil list dari Mailketing untuk memeriksa koneksi dan tujuan. Pilih 4 list STIFIn Mulia hanya menyiapkan pilihan 96087 member, 96088 gratis, 95072 pemesan dan 95073 lunas. Periksa nama sebelum menyimpan. Pemetaan baru berlaku ke depan dan bisa memicu autoresponder. Jangan mengubah pemetaan yang sudah benar untuk mencoba ulang.

Periksa detail member → Email. Tanpa izin, biarkan member memilih sendiri di Keamanan dan preferensi. Jika menunggu verifikasi, member dapat mengirim ulang tautan. Jika sudah terdaftar, angka tidak naik. Bila hasil belum pasti, cocokkan langsung dengan Mailketing. Tinjau kegagalan sebelum mencoba lagi. Ikuti syarat aktivasi dan penghentian di atas.

### Seri 90 hari · P11/P12 · 30 Desember 2026

Buka /admin/pertumbuhan/seri sebagai Super Admin. Periksa 20 jadwal per jalur. Lima naskah awal per list diikuti 15 naskah bersama mulai hari 34 sampai 90. Simpan perubahan per hari. Worker memakai naskah tersimpan atau naskah bawaan jika belum ada perubahan. Pilih satu pengirim seri. Jangan menyalakan otomatisasi aplikasi saat kampanye setara di penyedia masih aktif.

1. Biarkan seri nonaktif di Pengaturan → Mailketing sampai pengujian selesai dan ada persetujuan untuk mengirim. Pastikan tautan berhenti, laporan bounce, keluhan, serta pencabutan di kedua sistem benar-benar berfungsi. Penghentian lokal tidak mematikan kampanye eksternal.
2. Periksa /admin/member?segment=mail. Perlu sinkronisasi diizinkan, proses email hidup, token sesuai pemetaan, pengirim tervalidasi, PLATFORM_ORIGIN=https://konsepstifin.com serta ACCOUNT_LINK_SECRET yang stabil minimal 32 karakter. Konfirmasi tujuan 96087, 96088, 95072, 95073. Jangan menaruh kredensial di Git.
3. Di Pengaturan → Mailketing pilih Aktifkan pada Seri edukasi 90 hari setelah diperiksa dan disetujui. Aktivasi pertama memakai waktu saat ini. Bila seri lama sudah berjalan, batas waktunya dipertahankan. Menjeda lalu melanjutkan seri menjaga batas yang tersimpan.
4. Akun dan persetujuan harus dibuat sejak batas waktu tersebut. Hanya penambahan baru dengan hasil added yang memulai jadwal. Jadwal mengikuti list pertama yang berhasil ditambahkan. Setiap langkah punya jendela 24 jam sejak hari jadwal. Pemeriksaan berjalan bersama worker email. Kontak yang sudah ada, kehilangan akses sumber, belum verifikasi, berhenti atau diblokir tidak mengikuti langkah yang tidak memenuhi syarat.
5. Lihat laporan 30 hari. Status diterima API tidak menjamin email dibaca. Cek penerimaan nyata dan tautan berhenti pada akun uji sebelum peluncuran luas. Evaluasi pengiriman terpisah dari hasil transaksi.
6. Untuk menghentikan seri, tekan Jeda di baris Seri edukasi 90 hari. Untuk rollback, tunggu pekerjaan edu90 pending/sending habis atau kedaluwarsa dengan worker versi ini sebelum mengembalikan kode. Worker lama tidak mengenali penanda edu90. Riwayat tetap tersimpan.

### P11 · Pengaturan → Mailketing · 30 Desember 2026

Super Admin membuka /admin/pengaturan#mailketing. Periksa tujuan lewat Ambil list dari Mailketing dan tinjau autoresponder sebelum mengaktifkan. Pilih Aktifkan sinkronisasi lalu konfirmasi. Kontak yang memenuhi syarat di seluruh list aktif dapat segera diproses. Periksa riwayat di Kesehatan email. Status aktif hanya menunjukkan izin memproses.

Pilihan pertama menambah kolom opsional ks_mail_control.contact_sync dalam transaksi audit (perlu hak ALTER tabel 059). Jeda sinkronisasi menghentikan pemrosesan kontak berikutnya. Kampanye eksternal, seri edukasi dan pengingat belajar diatur terpisah. Jangan menyalin database produksi aktif ke staging dengan akses API nyata.

### P11 · Pusat email · 31 Desember 2026

Buka Pengaturan → Mailketing sebagai Super Admin. Periksa ringkasan 30 hari dan Kesehatan email. Jumlah kontak yang pernah diterima API dihitung per akun dari hasil sinkronisasi lokal. Periksa daftar aktif di penyedia untuk angka aktual.

- **Email layanan otomatis** mengatur empat layanan dan jedanya. Validasi akun, pemulihan sandi dan bukti pembayaran tetap terpisah.
- **Pengingat mingguan** memerlukan persetujuan email dan pilihan pengingat pribadi. Jadwal Senin pukul 19.00 WIB. Jeda membatalkan antrean yang masih menunggu.
- **Seri edukasi** memakai lima naskah awal per jalur dan 15 naskah bersama. Menyimpan mulai hari ke-34 memperbarui semua jalur. Uji ke email saya mengirim satu contoh ke Super Admin yang masuk. Pengiriman otomatis memerlukan sinkronisasi kontak aktif. Hindari seri ganda dengan autoresponder eksternal.
- **Buat broadcast** memakai member terverifikasi yang aktif dan berizin di aplikasi, tanpa admin dan tanpa kontak yang diblokir. Periksa juga laporan penghentian di Mailketing sebelum mengirim. Isi pesan, lihat pratinjau, uji ke akun sendiri lalu tinjau penerima. Jadwal memakai WIB. Kolom kosong berarti antre sekarang. Perubahan daftar atau naskah memerlukan tinjauan ulang. Konfirmasi akhir memasukkan pesan ke antrean, dengan masa berlaku 24 jam setelah jadwal. Kapasitas bergantung pada proses email dan kuota penyedia. Aplikasi memberi jarak 72 jam antara broadcast, seri dan pengingat. Izin diperiksa kembali tepat sebelum pengiriman.
- **Riwayat broadcast** menampilkan 50 kampanye terakhir. Batalkan antrean hanya menghentikan pesan yang masih menunggu. Pesan dalam proses atau sudah diterima API tidak dapat ditarik. Menjeda sinkronisasi kontak tidak membatalkan broadcast.
- **Pemasangan** memerlukan tabel 059. Pada penyimpanan pertama, aplikasi menambahkan kolom opsional mail_preferences JSONB dengan hak ALTER dalam transaksi audit. Tidak ada perintah migrasi manual bila hak tersedia. Konfigurasi lama dipertahankan hingga setiap pilihan disimpan. Rahasia penandatangan tautan tetap di server.
- **Rollback** hentikan pembuatan kampanye, jeda pengingat dan seri, batalkan semua broadcast yang menunggu dan pastikan tidak ada pekerjaan broadcast atau edu90 yang masih diproses atau menunggu. Hentikan worker sebelum mengembalikan kode. Jangan jalankan worker lama bersama antrean baru karena pemeriksaan izin broadcast ada di versi ini. Pertahankan kolom dan riwayat.
