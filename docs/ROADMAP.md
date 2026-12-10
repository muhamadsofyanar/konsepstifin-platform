# Roadmap wajib
ID permanen; status Planned, Analyzed, In Progress, Implemented, Tested, Ready, Deployed, Verified, Blocked. Semua item berikut Planned kecuali bukti dicatat di DEVELOPMENT-STATUS.md. Target Beta.2 adalah kandidat ruang lingkup, bukan janji seluruh fitur selesai.

| ID | Fase | Kriteria penerimaan |
|---|---|---|
| P00 | Audit baseline | Commit dan schema produksi cocok; inventaris fitur dan gap |
| P01 | Identity | Satu akun multi-role, permission scoped, merge aman |
| P02 | Website | Landing page, segmentasi belum/sudah tes, salespage |
| P03 | Commerce | Katalog bergambar, kategori, pencarian, checkout, pembayaran, aktivasi akses, konfirmasi |
| P04 | Member | Dashboard, status tes, profil tujuan, produk saya, rekomendasi, transaksi, masa akses |
| P05 | LMS | Classroom, sidebar modul, video, teks, unduhan, checklist, progres, resume, diskusi, access page |
| P06 | Affiliate | Pendaftaran, dashboard, referral per produk, marketing kit, komisi, payout |
| P07 | Promotor | Landing page, belajar, pendaftaran, verifikasi, aktivasi, upgrade affiliate tanpa akun baru, ID resmi |
| P08 | Trainer | Kelas, workshop, peserta, jadwal dan kewenangan |
| P09 | Multi branch | Pendaftaran BM, verifikasi cabang, dashboard BM, isolasi, jaringan, landing page cabang, atribusi, role switcher, monitoring admin |
| P10 | STIFIn API | 12 item monitoring di bawah |
| P11 | Automation | WA, email, follow-up, scheduler dengan kontrol dan audit |
| P12 | Quality | Uji integrasi, keamanan, performa, backup, rollback |
| P13 | Release | Migrasi, build, deploy gabungan, smoke test, verifikasi |

## P10 — 12 item wajib
- P10-01 Desain tabel dan jarak kolom
- P10-02 Urutan bulan
- P10-03 Nama cabang
- P10-04 Filter bulan/tahun/cabang sesuai scope
- P10-05 Total tahunan
- P10-06 Grafik bulanan
- P10-07 Target dan realisasi
- P10-08 Tombol sinkronisasi dengan otorisasi
- P10-09 Scheduler, lock dan retry terbatas
- P10-10 Progres dan riwayat sinkronisasi
- P10-11 Ekspor Excel sesuai scope
- P10-12 Statistik promotor (blocked sampai API detail dan izin tervalidasi)

## Prioritas
P00/P01 fondasi; P02–P05 pengalaman pelanggan; P06–P09 kemitraan; P10–P11 operasional. P12 berlaku di semua fase. P13 setelah gate lulus. Jangan mengorbankan keamanan demi satu kali redeploy.
