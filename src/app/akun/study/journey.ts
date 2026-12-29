import type { Mark } from "@/lib/member-study";

const start = [
  [
    "Mulai dari satu situasi",
    "Ingat kapan Anda paling mudah memahami hal baru. Apa yang Anda lakukan saat itu?",
  ],
  [
    "Kenali cara belajar",
    "Bandingkan membaca panduan dengan mencoba langsung. Catat mana yang membantu.",
  ],
  [
    "Dengarkan cara orang lain",
    "Tanyakan bagaimana teman Anda belajar. Dengarkan tanpa menebak tipenya.",
  ],
  [
    "Ubah cara menjelaskan",
    "Jelaskan satu hal dengan contoh, lalu dengan langkah tertulis. Minta masukan.",
  ],
  [
    "Amati hasilnya",
    "Ulangi satu cara yang terasa cocok. Apa yang berubah dibanding percobaan pertama?",
  ],
  [
    "Bagikan satu manfaat",
    "Ceritakan satu hal yang membantu Anda. Jika teman tertarik, tawarkan bacaan gratis.",
  ],
  [
    "Pilih kebiasaan berikutnya",
    "Tinjau catatan Anda. Pilih satu kebiasaan yang ingin diteruskan minggu depan.",
  ],
];
const afterTest = [
  [
    "Baca kembali hasil Anda",
    "Pilih satu saran dari pembahasan hasil tes dan tulis dengan bahasa Anda sendiri.",
  ],
  [
    "Uji satu saran",
    "Terapkan saran itu pada kegiatan kecil selama lima menit.",
  ],
  [
    "Cari pengecualian",
    "Kapan saran itu kurang membantu? Perhatikan juga situasi dan pengalaman Anda.",
  ],
  [
    "Coba saat berkomunikasi",
    "Jelaskan kebutuhan Anda dengan contoh. Tanyakan kebutuhan lawan bicara.",
  ],
  [
    "Bandingkan dua pendekatan",
    "Ulangi kegiatan yang sama dengan cara lain. Bandingkan hasilnya.",
  ],
  [
    "Minta umpan balik",
    "Tanyakan perubahan yang dirasakan orang terdekat tanpa memberi label tipe.",
  ],
  [
    "Susun rencana pribadi",
    "Pilih kebiasaan yang terbukti membantu. Siapkan satu pertanyaan untuk sesi pendampingan.",
  ],
];
export function journey(marks: Mark[], day: string, tested: boolean) {
  const days = new Set(
    marks
      .filter((m) => m.kind === "daily" && m.target <= day && m.value === "1")
      .map((m) => m.target),
  );
  const done = days.has(day);
  const index = days.size - Number(done);
  const plan = tested ? afterTest : start;
  return {
    plan,
    index,
    done,
    mission: plan[index],
    count: Math.min(7, days.size),
    badges: ["Langkah pertama", "Tekun berlatih", "Tujuh hari belajar"].filter(
      (_, i) => days.size >= [1, 3, 7][i],
    ),
  };
}
