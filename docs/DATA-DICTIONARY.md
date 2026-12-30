# Master data logis
Bukan DDL; petakan ke tabel existing sebelum menambah schema.
MD-01 Users; 02 Profiles; 03 Roles; 04 Permissions; 05 Branches; 06 Promoters; 07 Trainers; 08 Affiliates; 09 STIFIn Tests; 10 Products; 11 Categories; 12 Prices; 13 Orders; 14 Payments; 15 Entitlements; 16 Courses; 17 Modules; 18 Lessons; 19 Learning Progress; 20 Referrals; 21 Commissions; 22 Payouts; 23 Vouchers; 24 Leads; 25 Targets; 26 Sync Logs; 27 Audit Logs; 28 Account Merge.
User ID menjadi relasi utama. Cabang dan role assignment memiliki scope. Order memiliki item dan snapshot harga; payment memiliki referensi unik; entitlement merujuk user dan produk; progress merujuk user dan lesson; komisi merujuk transaksi dan aturan yang berlaku. Identitas resmi eksternal unik per penyedia. Definisi kolom, constraint, retention dan mapping fisik menunggu audit P00.

## 2026-12-16 · P01 · 055

platform_contact_profiles.district berupa teks kecamatan opsional sampai 100 karakter. reading_type adalah pilihan bacaan pribadi, kosong, untested, tested atau kode Si, Se, Ti, Te, Ii, Ie, Fi, Fe, In. Sumber berupa isian member. Tidak digunakan sebagai bukti tes atau kewenangan akun. Pemilik dapat mengosongkan keduanya di Profil.

## 16 Desember 2026 · V21
ks_site_copy menyimpan page_key (home atau ID produk dalam teks), body dan previous (JSONB), version dan updated_at. Hanya tujuan latihan ditampilkan di halaman publik. Isi latihan serta evaluasi untuk kelas yang memberikan akses. ks_public_images menyimpan name, content (bytea) dan created_at untuk gambar publik bila penulisan disk gagal. Jangan unggah dokumen privat sebagai sampul.

## 16 Desember 2026 · V22
Tidak ada perubahan skema. Saran profil memakai nama dan nomor dari commerce_orders yang terkait dengan learning_purchases milik pengguna sesi. Agenda lokal ks22.work.<kode mitra> memuat tanggal WIB dan ID empat aktivitas tanpa isi percakapan. Angka kebutuhan harian dihitung dari target dan realisasi periode berjalan.

## 16 Desember 2026 · 056
ks_partner_work menyimpan user_id UUID yang mengacu pada platform_users, work_day DATE dalam WIB dan task TEXT terbatas pada empat kegiatan. Kombinasi ketiganya menjadi kunci primer. Batal centang menghapus baris terkait. Tidak menyimpan kontak prospek.

## 16 Desember 2026 · V24
Tanpa perubahan skema. Rincian cabang mengelompokkan ks_partner_work.task per bulan. CSV inventaris menambahkan pemeriksaan visual dan URL produk terbit. Waktu kalender ditulis dalam UTC dari jadwal yang tersimpan.

## 16 Desember 2026 · V25
Tidak ada perubahan skema. campaigns pada aktivitas mitra berisi pengelompokan utm_campaign dan utm_medium untuk pengajuan 30 hari terakhir dengan source_partner_user_id pengguna sesi. requests menghitung pengajuan, contacted menghitung first_contact_at terisi dan closed menghitung sales_result Closing. Maksimal 30 kelompok, null bila kueri gagal.

## 16 Desember 2026 · V26
Tidak ada skema baru. /api/admin/check-books mengembalikan count ebook terbit nonlayanan dan failed berupa daftar judul yang tidak memiliki file terbit atau memiliki file bermasalah. Konten, jalur file dan identitas member tidak dikirim.

## 16 Desember 2026 · V27
Tidak ada migrasi. Ringkasan superadmin memakai akun role member yang dibuat selama 168 jam, promotor dengan catatan kegiatan hari ini dan enam hari kalender sebelumnya (WIB), dan produk terbit tanpa source_product_key. Ringkasan prospek fresh dan due dihitung sebelum pembatasan 100 baris, hanya atas penugasan berizin yang masih terbuka.

## 17 Desember 2026 · V33–V35
Tanpa perubahan skema. Cohort = akun aktif ber-role member tanpa admin/super_admin, dibuat dalam 7/30/90 hari kalender WIB. Progres = last_lesson_id atau learning_progress untuk grant aktif. Permintaan = lead_status_history event created dengan details.requestOwner sama ID sesi, bukan identitas kontak. Referral = keberadaan platform_referral_registrations untuk ID akun. Promotor = role dan pemetaan platform_promoter_accounts. Agenda = ks_partner_work pada tujuh hari WIB. Metrik kampanye = public_interest_leads dengan UTM yang tercatat. Mail health = agregat ks_mail_candidates, ks_mail_jobs pada rule/list/fingerprint aktif, ks_service_mail, serta email_notification_outbox dedupe v32. Seluruhnya query baca saja.

## 17 Desember 2026 · V36–V40
Tanpa skema baru. Seri pendidikan 20 draf statis (lima tiap event V31) + editor sementara; HTML dari renderLetter. Segmentasi eksklusif seluruh member aktif non-admin, menggunakan facts V35: promoter > candidateOpen > testOpen > unpaid > paid > started > access > member. opted dari consent/email cocok, bukan status sinkron. Prioritas CRM memakai public_interest_leads consent_to_contact, contact_result/sales_result, status, first_contact_at, response_due_at dan follow_up_at. Agregat aktivitas tujuh hari kalender WIB memakai ks_partner_work per user_id+tanggal+task; BM memakai platform_branch_manager_assignments aktif, role dan pemetaan platform_promoter_profiles/accounts ketika kueri. Jumlah aktivitas bukan hasil bisnis.

## 17 Desember 2026 · V41–V50
Tidak ada skema baru. Estimator read-only menggunakan harga nominal dan kapasitas eksplisit public_products plus familyPromoTotal existing. Catatan jumlah peserta masuk notes existing bila pengguna mengirim formulir. Conversion cohort lead created_at 7/30/90 hari WIB; order_balance sum commerce_ledger.amount untuk issued/non-simulation; paid count net>=total tanpa refund, kelompok lead unik, net receipts sum order nyata. UTM sumber/kampanye hanya metadata pengajuan. Jalur promotor membaca product_key, status, tanggal CRM dengan created requestOwner, hak akses grant aktif dari source_product_key dan ledger, pemetaan role/account active. Pembinaan days30 dan latest dari 30 hari terakhir ks_partner_work; days dan kategori tasks tetap 7 hari.

## V51–V55
Tidak ada skema baru. order_grants pada dashboard member: JSON daftar product_id,status,expires_at dari learning_grants yang tertaut purchase_id dan user_id pembeli. Status paket memakai snapshot bundleCourses. Rincian admin memakai learning_jobs.attempts, affiliate_entries.state/amount, email_notification_outbox.event_type/status/attempts/updated_at berdasarkan order_id, ks_mail_rules dan ks_mail_jobs berdasarkan akun, list dan fingerprint aktif, serta consent aktif/email cocok. Status list bukan status kampanye dan tidak mengklaim per-order delivery.

## 28 Desember 2026 WIB · P04/P05 · ks_study_marks

Migrasi 060-member-study.sql menambah satu tabel dengan kunci (user_id, kind, target), value dan updated_at. Penghapusan platform_users menghapus tanda terkait. favorite dan read menunjuk ID produk. page dan note menunjuk ID pelajaran, maksimum lima digit positif dan 2.000 karakter. step adalah langkah pilihan 1–8. daily menggunakan tanggal WIB. goal memakai target primary dan salah satu minat yang tersedia. Nilai kosong menghapus tanda. Riwayat read menyimpan waktu buka terbaru per produk. API hanya mengembalikan page dan note jika lesson ditentukan. Respons umum membatasi daily ke delapan hari terakhir tanpa menghapus data lama. Data ini tidak memberi hak materi, bukti tes maupun status pembayaran.

### 29 Desember 2026 WIB · P03/P04/P05 · Transfer belajar

Tanpa migrasi. Pesanan berbayar manual ditandai learning_purchases.snapshot.manual=true dan awalan manual-learning: pada commerce_orders.create_key. confirmation_pending berasal dari tiket terbuka milik pemesan dengan subjek Konfirmasi transfer diikuti nomor pesanan. Nilai ini hanya untuk tampilan. Saldo tetap dihitung dari commerce_ledger. Kolom learning_lessons.file_path mendukung MP4 privat kelas dan tetap disaring dari respons materi peserta.

## 29 Desember 2026 WIB · Pilihan belajar member

Migrasi 060 yang sudah ada menampung penanda per user_id pada ks_study_marks. Untuk kind goal, primary berisi satu minat, weekly berisi 1, 3, 5 atau 7 hari (tanpa baris jika tanpa target), intro bernilai 1 setelah simpan atau lewati. Target alerts menyimpan ID learning_notifications terakhir yang ditandai dibaca. Server mengecek kepemilikan dan mempertahankan ID terbesar. Penanda ini tidak mengubah status pengiriman. Nilai reading_type di platform_contact_profiles diperbarui hanya jika pilihan tipe dikirim. Nilai kosong menghapus preferensi. Hasil tes resmi tidak berubah.

## 29 Desember 2026 WIB · P05 · Materi kelas

Posisi YouTube di localStorage menggunakan ks:video:{grant}:{lesson}:{video}, dalam detik. Hapus saat video selesai. learning_tickets.subject memakai awalan [Kelas {product} / Materi {lesson}] diikuti spasi dan judul. Pengguna ditentukan dari sesi. ks_media.video tetap ID YouTube 11 karakter. Jumlah contoh dihitung dari materi terbit dan draf tanpa video utama atau MP4, bila ks_media belum ada, temporary aktif atau ID masih contoh bawaan. Tidak ada perubahan skema.

## 29 Desember 2026 WIB · P05/P12 · Latihan dan pengingat

ks_study_marks jenis goal memakai target reminder dan metrics dengan nilai 1 untuk pilihan aktif. Pembatalan menghapus baris. Delapan tanggal daily terakhir cukup untuk menghitung tujuh hari latihan dan pembatalan hari ini. Target mingguan tetap memakai tujuh hari kalender terakhir. email_notification_outbox memakai event_type study_weekly, created_by study dan kunci unik per akun dan Senin WIB. PostHog member_study_action hanya menerima kategori tindakan yang diizinkan dengan ID acak per kejadian. Tidak ada konten, identitas member atau tipe STIFIn.

Panel evaluasi admin menghitung completed_members dan pending_members untuk tiap materi terbit dari akses aktif terbaru per akun. Angka kedua hanya menghitung akun yang terakhir membuka materi itu dan belum mencatat penyelesaian.

## 29 Desember 2026 WIB · P04, P05, P07, P11 · Indikator member

Tidak ada migrasi baru. Tautan undangan menggunakan utm_source=member, utm_medium=invite dan utm_campaign=baca_gratis. Atribusi awal akun tetap berlaku. Angka undangan dari acquisition adalah indikator kampanye dan tidak boleh menjadi dasar komisi.

memberConversionQuery menghitung ID unik ks_member_index menurut created_at 7/30/90 hari kalender WIB termasuk hari ini, kecuali admin/super_admin. verified memakai verified_at, access dan paid memakai access_kind saat ini. interested memerlukan pengajuan promoter_candidate terkait requestOwner pada riwayat created. promoted memerlukan akun aktif, peran promoter dan pemetaan platform_promoter_accounts. Kelompok dapat beririsan. Laporan tidak menyimpulkan urutan atau penyebab aktivasi.

Pengingat memakai ks_study_marks.daily tujuh hari kalender sebelumnya atau read sejak awal hari ketujuh sebelumnya, dengan prioritas pada latihan. Hanya templat yang berubah. Tidak memasukkan judul, catatan, tipe atau identitas ke tautan email. Opt-in, penghentian, verifikasi, jeda, deduplikasi, jam WIB dan pemeriksaan sebelum pengiriman tetap berlaku.

## 30 Desember 2026 WIB · P04/P07 · Ringkasan super admin

Pada src/lib/conversion-query.ts, setiap indikator menghitung akun unik dalam periode pendaftaran WIB yang dipilih, di luar admin dan super admin. Tidak ada kolom baru.

- engaged dan quiet membagi akun menurut ada atau tidaknya read, page, daily, step yang diperbarui di ks_study_marks atau materi selesai di learning_progress dalam 168 jam terakhir. Aktivitas di luar aplikasi tidak teramati.
- exploring mencakup akun aktif yang belajar dan menyimpan favorit dalam jangka itu tanpa akses paid saat ini. Favorit bisa berupa produk gratis.
- potential mencakup akun aktif dengan fokus Promotor atau pengajuan promotor atas akun sendiri, kecuali yang sudah punya peran dan pemetaan aktif. Tidak menandakan kelulusan, persetujuan kontak, atau probabilitas pembelian.

## 30 Desember 2026 WIB · P05 · Pintasan catatan

Koleksi membaca hingga 100 penanda note terbaru berdasarkan ks_study_marks.updated_at untuk akun aktif yang sedang masuk. Target adalah ID materi. Judul dan ID materi serta produk dikirim hanya untuk materi terbit yang tersedia dengan akses aktif, sesuai jadwal atau pratinjau. Isi catatan tidak dikirim lewat daftar. Tidak ada tabel, kolom atau migrasi baru.

## 30 Desember 2026 WIB · P11 · Laporan list Member baru

memberMail menghitung satu status per akun berperan member yang dibuat dalam 30 hari terakhir. Ringkasan memakai platform_users, platform_user_roles, ks_mail_opt, ks_suppression, ks_mail_rules dan ks_mail_jobs. Hanya label, ID tujuan, waktu pemetaan, indikator konfigurasi dan hitungan dikirim ke Super Admin. added menunjukkan kontak baru diterima, existing menunjukkan kontak sudah ada saat permintaan diproses. Keduanya catatan lokal, bukan jumlah pelanggan aktif di penyedia. Tanpa migrasi.

## 30 Desember 2026 WIB · P11 · edu90

email_notification_outbox memakai event_type education90, created_by edu90 dan dedupe_key edu90:<UUID pengguna>:<hari>. content menyimpan kode jalur. Pekerja merender naskah saat akan mengirim, setelah memeriksa ulang izin dan daftar. Tautan berhenti menggunakan ks_actions dengan purpose stop dan masa berlaku 365 hari. Token tidak disimpan dalam naskah antrean. Tidak ada migrasi baru.
