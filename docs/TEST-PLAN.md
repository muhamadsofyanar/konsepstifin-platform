# Quality gate
Uji registrasi/login, upgrade role tanpa akun baru, merge konflik dan rollback, akses lintas cabang ditolak, checkout gratis/berbayar, webhook duplikat, akses belum bayar/expired ditolak, progres dan resume, referral dan komisi tanpa duplikasi, refund/payout sesuai aturan, sync timeout/invalid/duplicate/partial response, scheduler concurrency, ekspor scoped, migrasi pada salinan DB, build, healthcheck dan smoke test. Catat expected/actual, bukti, commit, status. Jangan deploy bila gate kritis gagal.

## V33–V35
Tambahkan fixture PGlite dan tes halaman: akun lain tidak terhitung sebagai pengajuan sendiri, cohort mengecualikan admin/nonaktif/lama, deduplikasi riwayat, transaksi simulasi/refund tidak dihitung lunas, status izin email akurat, status gagal bukan sukses, periode invalid default 30, data gagal bukan nol, pengguna selain superadmin tidak memuat query agregat. Pembuat tautan hanya menerima tujuan/saluran tetap dan slug kampanye tervalidasi. Uji staging mengikuti MULAI-V35.md.

## V36–V40
Uji tepat empat list dan 20 subjek unik, hari setelah email V32, validasi HTML dan sandbox editor, tidak ada fetch saat edit; segmentasi eksklusif dan jumlah consent, queue hanya lead berizin dan belum ditutup, urutan tenggat, status data tidak tersedia. Agenda tanggal WIB lintas bulan, scope user, batas tujuh hari, duplikasi checklist tidak dihitung, BM aktif hanya cabang penugasan aktif, akun nonaktif tidak dihitung, server menolak role salah. Uji smoke rute baru dan regresi lama; staging sesuai MULAI-V40.md.

## V41–V50
Uji kapasitas tepat, promo dan harga tidak pasti, UTM allowlist, catatan editable tanpa submit otomatis. Agregasi satu lead meski beberapa order, tidak menghitung simulated/cancelled/refunded sebagai lunas, receipt net; cek status data gagal. Role guard superadmin, owner scope calon promotor, grant/refund, role+mapping, BM 30 hari dan scope lama. Smoke HTTP kalkulator, konversi, jalur member/promo dan regresi. Staging sesuai MULAI-V50.md.

## V51–V55
Uji q literal, karakter berbahaya, identitas snapshot, scope lead, filter settlement net dan simulasi. Uji bundle parsial, replay, refund, hak pembelian terpisah dari pembelian lain dan akun lain. Uji order detail superadmin vs admin biasa/tamu, email scoped order dan list status per akun. Uji filter referral dan akses komisi, status data hilang/consent dicabut. Gate staging/produksi MULAI-V55.md.
