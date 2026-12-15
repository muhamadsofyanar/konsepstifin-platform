const paths: Record<string, string[][]> = {
  "Akses Business & Career": [
    [
      "Peta keterampilan",
      "Buat tiga kolom untuk tugas yang pernah Anda kerjakan, keterampilan yang dipakai dan bukti hasil. Misalnya, mengatur jadwal tim menghasilkan pembagian tugas siap pakai. Pilih dua keterampilan yang bisa Anda tunjukkan kepada orang lain.",
    ],
    [
      "Wawancara kebutuhan",
      "Tanyakan kepada satu calon pengguna kapan terakhir ia mengalami masalah, cara mengatasinya, dan biaya waktu yang timbul. Catat kata-katanya tanpa identitas. Rumuskan kebutuhan dalam satu kalimat dan minta ia mengoreksinya.",
    ],
    [
      "Contoh hasil kerja",
      "Gunakan kebutuhan tadi untuk membuat satu contoh hasil dalam 30 menit. Untuk kasus jadwal tim, buat rancangan jadwal satu hari. Minta pengguna mencari tugasnya tanpa bantuan. Tandai bagian yang membuatnya berhenti.",
    ],
    [
      "Keputusan pekan depan",
      "Bandingkan perkiraan waktu dengan waktu aktual dan catat satu manfaat yang diakui pengguna. Tentukan apakah akan memperbaiki contoh, mencoba pengguna lain, atau menghentikan percobaan. Tuliskan alasan dan tanggal tinjauan.",
    ],
  ],
  "Akses Couple": [
    [
      "Membaca rutinitas",
      "Pilih waktu yang disepakati berdua. Masing-masing mencatat urutan kegiatan pada satu malam biasa dan menandai saat paling melelahkan. Bandingkan catatan tanpa menilai siapa yang lebih sibuk.",
    ],
    [
      "Bergantian mendengar",
      "Satu orang bercerita selama dua menit. Pasangan merangkum dengan kalimat “Yang paling kamu butuhkan saat itu ...”. Beri kesempatan mengoreksi sebelum bertukar peran. Catat hal baru yang dipahami.",
    ],
    [
      "Menyusun kesepakatan",
      "Ubah permintaan umum menjadi tindakan yang bisa diamati. Contohnya, setelah makan malam satu orang membereskan meja sementara yang lain menemani anak. Sepakati alternatif jika salah satu berhalangan.",
    ],
    [
      "Meninjau bersama",
      "Setelah tiga hari, masing-masing menyebutkan satu hal yang terasa lebih mudah dan satu kendala. Pilih satu perubahan berdasarkan masukan keduanya. Sepakati waktu mengecek lagi tanpa memberi skor pada pasangan.",
    ],
  ],
  "Persiapan WSL 1": [
    [
      "Memilah istilah",
      "Salin kode tipe dari hasil tes ke catatan pribadi. Tulis arti yang Anda pahami untuk mesin kecerdasan dan personaliti genetik. Tandai bagian yang masih membingungkan untuk ditanyakan kepada trainer.",
    ],
    [
      "Membawa kasus",
      "Pilih satu peristiwa belajar atau bekerja dalam sepekan terakhir. Tulis tindakan yang terlihat, situasi saat itu dan hasilnya. Pisahkan dugaan tentang penyebab dari kejadian yang benar-benar diamati.",
    ],
    [
      "Menyusun agenda peserta",
      "Pilih dua pertanyaan prioritas dari catatan. Siapkan waktu untuk mencatat jawaban saat workshop, lalu tentukan satu kebiasaan kecil untuk diuji setelahnya. Konfirmasi detail acara ke penyelenggara.",
    ],
  ],
};
export default function PracticeSteps({ title }: { title: string }) {
  const steps = paths[title];
  if (!Array.isArray(steps)) return null;
  return (
    <>
      {steps.map(([label, body], i) => (
        <section key={label}>
          <h3>
            {i + 1}. {label}
          </h3>
          <p>{body}</p>
        </section>
      ))}
    </>
  );
}
