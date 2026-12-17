# Quality gate
Uji registrasi/login, upgrade role tanpa akun baru, merge konflik dan rollback, akses lintas cabang ditolak, checkout gratis/berbayar, webhook duplikat, akses belum bayar/expired ditolak, progres dan resume, referral dan komisi tanpa duplikasi, refund/payout sesuai aturan, sync timeout/invalid/duplicate/partial response, scheduler concurrency, ekspor scoped, migrasi pada salinan DB, build, healthcheck dan smoke test. Catat expected/actual, bukti, commit, status. Jangan deploy bila gate kritis gagal.

## V33–V35
Tambahkan fixture PGlite dan tes halaman: akun lain tidak terhitung sebagai pengajuan sendiri, cohort mengecualikan admin/nonaktif/lama, deduplikasi riwayat, transaksi simulasi/refund tidak dihitung lunas, status izin email akurat, status gagal bukan sukses, periode invalid default 30, data gagal bukan nol, pengguna selain superadmin tidak memuat query agregat. Pembuat tautan hanya menerima tujuan/saluran tetap dan slug kampanye tervalidasi. Uji staging mengikuti MULAI-V35.md.

## V36–V40
Uji tepat empat list dan 20 subjek unik, hari setelah email V32, validasi HTML dan sandbox editor, tidak ada fetch saat edit; segmentasi eksklusif dan jumlah consent, queue hanya lead berizin dan belum ditutup, urutan tenggat, status data tidak tersedia. Agenda tanggal WIB lintas bulan, scope user, batas tujuh hari, duplikasi checklist tidak dihitung, BM aktif hanya cabang penugasan aktif, akun nonaktif tidak dihitung, server menolak role salah. Uji smoke rute baru dan regresi lama; staging sesuai MULAI-V40.md.
