# Patch artikel Konsep STIFIn

Basis patch adalah isi ZIP konsepstifin-platform-main dengan package.json versi 0.10.27. Gunakan clone Git yang sudah tersambung ke repositori tujuan sebagai origin. Diperlukan Git, Node.js dan npm. Pengujian paket dilakukan dengan Node.js 24.22.3.

## Memasang dari PowerShell di Windows

Ekstrak ZIP patch ke folder tersendiri. Buka terminal PowerShell di folder hasil ekstraksi. Ganti D:\Proyek\konsepstifin-platform dengan lokasi clone Git Anda. Periksa bahwa remote origin mengarah ke repositori yang dimaksud.

```powershell
git -C "D:\Proyek\konsepstifin-platform" remote -v
.\Pasang-Artikel.ps1 -Repo "D:\Proyek\konsepstifin-platform" -Push
```

Skrip memeriksa kompatibilitas patch, membuat branch artikel/edisi-riset-stifin dari HEAD saat ini, memasang perubahan, menginstal dependensi dari lockfile, menjalankan pemeriksaan tipe, tes terkait, serta build. Setelah berhasil, skrip membuat commit dan opsi -Push mengirim branch ke origin. Buka pull request ke branch rilis Anda untuk meninjau perubahannya. Untuk commit lokal saja, hilangkan -Push. Opsi -Branch dapat dipakai untuk memberi nama branch lain.

Jika pemeriksaan indeks gagal, periksa git status. Simpan pekerjaan yang sudah berada di staging secara terpisah. Jika pengujian gagal setelah pemasangan, perubahan masih ada pada branch lokal. Perbaiki penyebab yang ditampilkan sebelum commit atau push. Jalankan skrip dari luar direktori clone agar berkas ZIP tidak ikut masuk commit.

## Memeriksa hasil

- /edukasi menampilkan pusat artikel.
- /edukasi/sembilan-profil-stifin menghubungkan sembilan profil.
- /edukasi/thinking-introvert-ti menampilkan contoh profil, daftar isi dan rujukan.
- /edukasi/riset-stifin-pecahan memuat ulasan cara membaca temuan dari 16 siswa.
- /edukasi/riset/pustaka memuat 107 publikasi, dikelompokkan menurut tahun.
- Administrator dapat memperbarui konten artikel melalui editor yang sudah ada. Tautan sumber ditulis pada paragraf tersendiri dalam bentuk [Judul sumber](https://alamat-sumber).
- Dalam mode PostgreSQL, pembacaan pertama menjalankan seed seperti versi sebelumnya. Lima artikel bawaan mendapat catatan riset bila isi badan artikel masih cocok persis dengan versi asal dan statusnya published. Untuk instalasi yang telah mengganti naskah, tinjau catatan di src/app/edukasi/catatan-penelitian.ts sebelum menambahkannya sendiri melalui CMS.
