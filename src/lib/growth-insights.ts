export function conversion(part: number, total: number) {
  return total > 0 &&
    Number.isFinite(part) &&
    part >= 0 &&
    Number.isFinite(total)
    ? ((part * 100) / total).toLocaleString("id-ID", {
        maximumFractionDigits: 1,
      }) + "%"
    : "—";
}
export function coach(tasks: number, clients: number, recruits: number) {
  if (!tasks)
    return [
      "Belum mencatat agenda",
      "Apakah ada kendala membuka agenda? Kita bisa siapkan satu pesan untuk calon klien bersama.",
    ];
  if (!clients)
    return [
      "Mulai percakapan tes",
      "Siapa yang sudah meminta informasi tes? Mari sesuaikan satu pesan dengan kebutuhannya.",
    ];
  if (!recruits)
    return [
      "Buka jalur promotor",
      "Apakah ada alumni yang ingin belajar mendampingi orang lain? Tawarkan penjelasan tahap menjadi promotor.",
    ];
  return [
    "Tinjau hasil",
    "Percakapan mana yang perlu ditindaklanjuti minggu ini? Mari tentukan jadwal berikutnya.",
  ];
}
export function studyChoice(
  state: string,
  verified: boolean,
  interests: string[],
) {
  if (!verified)
    return [
      "Verifikasi email",
      "Amankan akses pemulihan akun.",
      "/akun/keamanan",
    ];
  if (state === "yes" && interests.includes("Promotor"))
    return [
      "Pelajari jalur promotor",
      "Periksa tahap workshop dan persiapan menjadi promotor.",
      "/akun/jalur-promotor",
    ];
  if (state === "yes")
    return [
      "Baca panduan hasil tes",
      "Pilih bacaan sesuai hasil yang Anda miliki.",
      "/akun/ebook",
    ];
  if (state === "no")
    return [
      "Bandingkan biaya tes",
      "Hitung kebutuhan untuk diri sendiri atau keluarga.",
      "/cek-biaya-tes",
    ];
  return [
    "Lengkapi minat belajar",
    "Pilih tujuan dan isi status tes bila berkenan.",
    "/akun/keamanan",
  ];
}

export function educationDraft(m: Record<string,unknown>) {
  if (m.active !== true || !m.verified_at || m.marketing !== "allowed")
    return null;
  const interested =
    Array.isArray(m.interests) && m.interests.includes("Promotor");
  const partner = Array.isArray(m.roles) && m.roles.includes("promoter");
  if (m.test_state === "yes" && interested && !partner)
    return {
      topic: "Promotor",
      subject: "Bagaimana mulai mendampingi peserta tes?",
      body: "Apakah Anda tertarik belajar menjelaskan hasil tes? Pelajari urutan WSL1, WSL2 dan persiapan menjadi promotor sebelum mengambil keputusan.",
      path: "/jadi-promotor",
    };
  if (m.test_state === "no")
    return {
      topic: "Tes",
      subject: "Berapa biaya tes untuk keluarga?",
      body: "Sesuaikan pilihan tes dengan jumlah anggota keluarga yang ingin ikut. Anda dapat melihat perkiraan biaya sebelum menentukan jadwal.",
      path: "/cek-biaya-tes",
    };
  if (m.test_state === "yes")
    return {
      topic: "Alumni",
      subject: "Satu bacaan untuk memahami hasil tes",
      body: "Pilih panduan sesuai hasil Anda. Coba catat satu hal yang terasa sesuai dan satu hal yang masih ingin Anda diskusikan.",
      path: "/akun/ebook",
    };
  if (m.access_kind === "none")
    return {
      topic: "Member",
      subject: "Mulai dari satu bacaan gratis",
      body: "Pilih satu topik yang dekat dengan keseharian Anda. Setelah membaca, catat satu ide yang bisa dicoba di rumah.",
      path: "/akun/ebook",
    };
  return {
    topic: "Belajar",
    subject: "Lanjutkan kegiatan belajar Anda",
    body: "Buka ruang belajar dan pilih materi berikutnya dari kelas yang sedang Anda ikuti.",
    path: "/belajar?tab=classes",
  };
}
