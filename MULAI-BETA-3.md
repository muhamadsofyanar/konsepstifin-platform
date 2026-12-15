# Konsep STIFIn 0.12.0-beta.3

Kandidat untuk pengujian dari ZIP commit 8957eb307a2f5b0ba37c955ac535d1a60d7a5a45. Belum dipasang di produksi. Gunakan panduan ini untuk menggantikan petunjuk rilis sebelumnya.

## Urutan pemasangan dari beta.2

1. Periksa bahwa server masih memakai commit dasar dan migrasi sampai 043. Jika ada perubahan baru di GitHub, bandingkan berkas di DAFTAR-PERUBAHAN.txt sebelum menggabungkan. Jangan timpa konfigurasi, storage, atau data pelanggan.
2. Buat cadangan PostgreSQL dan storage. Uji pemulihan ke salinan terpisah. Di staging gunakan salinan data yang disamarkan dan integrasi pengiriman nonproduksi. Pastikan DATABASE_URL mengarah ke salinan tersebut.
3. Jalankan skrip SQL scripts/migrations/044-crm-followup.sql di database staging melalui klien PostgreSQL. Alternatif dari direktori source beta.3 yang memiliki Node 24, dependensi npm ci dan DATABASE_URL yang benar, jalankan perintah berikut satu kali.

```sh
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 044-crm-followup.sql
```

Terminal aplikasi beta.2 belum berisi berkas 044. Gunakan skrip SQL yang disertakan lewat klien PostgreSQL atau perintah di atas dari source baru sebelum deploy. Migrasi hanya menambah lima kolom pada public_interest_leads. Jika gagal memperoleh kunci tabel dalam lima detik, proses dibatalkan. Periksa transaksi aktif dan ulangi pada waktu sepi. Jangan lanjut deploy jika migrasi gagal.

4. Verifikasi lima kolom dengan kueri berikut. Pastikan tiga hasil berjenis text dan dua waktu berjenis timestamp with time zone.

```sql
SELECT attname,format_type(atttypid,atttypmod)
FROM pg_attribute WHERE attrelid='public_interest_leads'::regclass AND NOT attisdropped
AND attname IN ('contact_result','sales_result','meeting_result','first_contact_at','follow_up_at');
```

5. Deploy staging dan uji skenario di bawah. Pastikan PLATFORM_ORIGIN cocok persis dengan origin HTTPS situs tanpa garis miring akhir. Uji pemulihan dan pastikan produk berbayar berisi materi final. Jika lolos, ulangi backup, migrasi, verifikasi dan deploy di produksi. Bila push main memicu Coolify otomatis, lakukan migrasi produksi sebelum push main. Cek /api/health versi 0.12.0-beta.3, kemudian uji dashboard dan akses kelas.
6. Jika perlu rollback, kembalikan image beta.2 dan biarkan kolom tambahan beserta riwayatnya. Beta.2 tidak menampilkan hasil baru dan bisa menampilkan kembali materi contoh. Batasi akses ke kelas terkait selama penanganan.

## Uji penerimaan dengan kontak simulasi

Di /admin/leads pilih Ref. KSF, buka Hasil komunikasi dan tindak lanjut, simpan lalu muat ulang. Catat waktu kontak yang diketahui saja. Jam formulir mengikuti perangkat. Rekap harian memakai WIB. Kosongkan jadwal tindak lanjut setelah ditangani atau masukkan tanggal berikutnya. Tindak lanjut hari ini dan jatuh tempo dapat beririsan.

| Skenario | Hasil yang harus terlihat |
|---|---|
| Sepakat melalui WA | Penjualan Closing, pembayaran tetap seperti semula |
| Memilih cabang lain | Minta pindah cabang, cabang tujuan dicatat di catatan internal admin. Penugasan tidak berubah otomatis |
| Belum membalas | Menunggu balasan, jadwal berikutnya muncul di filter terkait |
| Gagal bertemu | Gagal bertemu, jadwal tindak lanjut diisi. Ganti jadwal layanan setelah disepakati |
| Penugasan | Promotor hanya melihat kontak yang ditugaskan dan disetujui untuk dibagikan. Simpan laporan di /akun. Periksa riwayat admin |
| WhatsApp | Profil dengan referensi membuka lead yang sesuai. Percakapan pribadi perlu dicatat manual |
| Materi | Cek kelas uji, kelas asli, akses lama dan progres. Ganti video contoh dan teks penandanya dengan materi yang ditinjau sebelum menjual kelas |

## Batasan

Status utama untuk alur penugasan tetap terpisah dari hasil komunikasi. Kartu Baru mengikuti status utama. Peringatan respons pertama berlaku untuk tahap awal tanpa waktu kontak dan tanpa bukti perkembangan, kecuali nomor tidak aktif yang tetap perlu ditinjau. Ini indikator operasional, bukan rekonstruksi historis SLA. Penanda Jangan hubungi pada laporan tidak menggantikan pengaturan opt-out penyedia WA. Tidak ada pengiriman, pemindahan cabang, atau penagihan otomatis dari formulir.

Materi dikenali dari awalan teks migrasi 040 dan 041. Kelas yang seluruhnya berisi contoh dapat menjadi kosong. Checkout baru diblokir jika semua materi terbit merupakan contoh atau ada contoh wajib. Katalog masih dapat mencantumkan produknya. Periksa secara manual materi yang pernah diedit dan hak sertifikasi bila ada materi wajib yang tertahan. Tidak ada penghapusan atau perubahan progres oleh migrasi 044.
