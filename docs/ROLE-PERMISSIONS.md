# Matriks role usulan
| Role | Scope |
|---|---|
| Visitor | Publik |
| Member | Akun dan akses sendiri |
| Klien | Tes sendiri atau peserta yang sah diwakili |
| Affiliate | Referral dan komisi sendiri |
| Calon promotor | Pembelajaran dan aplikasi sendiri |
| Promotor | Operasional dan klien yang ditugaskan |
| Trainer | Kelas dan peserta yang ditugaskan |
| BM | Cabang yang ditugaskan |
| Staff | Permission eksplisit |
| Super Admin | Administrasi platform dengan audit |
Role bersifat aditif tetapi tidak menghapus batas scope. Tidak ada akses data pribadi lintas cabang secara default. Role switcher hanya UI, bukan kontrol keamanan. Hak akses aktual wajib diperiksa di server.

## V33–V35
Perjalanan Saya: hanya sesi sendiri yang aktif. Pusat Pertumbuhan: hanya Super Admin, tidak ada akses cabang atau admin biasa ke agregat platform. Link/menu bukan otorisasi; rute memeriksa sebelum query. Tidak menambah kewenangan mengirim email/WA, memutuskan role, atau mengubah transaksi.

## V36–V40
Seri edukasi serta operasi segmentasi/CRM: Super Admin saja, draf tidak memanggil pengiriman. Agenda 7 hari: promotor aktif, user ID hanya dari sesi. Pembinaan cabang: BM aktif, relasi penugasan aktif dan role/pemetaan promotor aktif di SQL. Tidak ada akses identitas kontak klien dari laporan BM; tidak menambah role atau hak tindakan CRM.

## V41–V50
Kalkulator publik, pengajuan tetap consent dan validasi intake. Konversi dan draf CRM hanya Super Admin. Jalur promotor hanya session aktif, query ID pemilik dari sesi, catatan pribadi; tidak mengubah role maupun kelulusan. Pembinaan BM 30 hari mengikuti scope V40, tanpa data kontak peserta.

## V51–V55
Pencarian pesanan memakai kewenangan admin existing. Rincian kontrol akses, komisi, outbox dan status list hanya superadmin; tanpa alamat, rahasia atau isi email tambahan. Hak kelas pada Pembelian saya milik user sesi dan purchase sendiri, bukan hak dari identitas kontak. Referral tetap user sesi dengan role mitra; filter lokal. Tidak ada perubahan role.
