import { courseCover } from "@/lib/course-cover";
import { productPath } from "@/lib/product-links";
import { typeMatches, choices } from "@/lib/reading-choice";
export type Course = {
  title: string;
  id: number;
  slug: string;
  price: number;
  owned: boolean;
};
export function recommend({
  goal,
  code,
  tested,
  book,
  courses,
  finished,
  attended = false,
}: {
  goal: string;
  code: string;
  tested: boolean;
  book: string;
  courses: Course[];
  finished: number[];
  attended?: boolean;
}) {
  const theme: Record<string, string> = {
    Parenting: "parenting",
    Keluarga: "couple",
    Pendidikan: "parenting",
    Karier: "business",
    Bisnis: "business",
    Promotor: "partner",
    "Pengembangan diri": "personal",
  };
  const match = book ? courseCover(book, "ebook").theme : theme[goal];
  const items = courses.filter((c) => !finished.includes(c.id) && c.price >= 0);
  function score(c: Course) {
    const t = courseCover(c.title, "course").theme;
    const topic = t === theme[goal] && goal !== "Pengembangan diri";
    const profile =
      choices.slice(3).includes(code) &&
      (typeMatches(c.title, code) || c.title.startsWith(code + " "));
    if (topic && profile) return 5;
    if (topic) return 4;
    if (profile) return 3;
    return t === match ? 2 : t === theme[goal] ? 1 : 0;
  }
  const best = items
    .filter((c) => score(c) > 0)
    .sort(
      (a, b) =>
        Number(b.owned) - Number(a.owned) ||
        score(b) - score(a) ||
        a.price - b.price,
    )[0];
  if (best && (book || tested || best.owned || best.price === 0))
    return [
      best.title,
      best.owned
        ? "Kelas ini sudah tersedia di akun Anda."
        : book
          ? "Kelas yang berkaitan dengan bacaan atau minat Anda."
          : "Pilihan berdasarkan fokus atau tipe bacaan Anda.",
      best.owned
        ? "Buka kelas saya"
        : best.price === 0
          ? "Lihat kelas gratis"
          : "Lihat kelas · Rp" + best.price.toLocaleString("id-ID"),
      best.owned ? "/belajar/kelas/" + best.id : productPath(best),
    ];
  if (["Parenting", "Keluarga"].includes(goal))
    return [
      tested
        ? "Ingin memahami anggota keluarga lainnya?"
        : "Belajar bersama keluarga",
      "Bandingkan pilihan tes untuk orang tua dan anak.",
      "Lihat paket keluarga",
      "/tes-stifin#layanan",
    ];
  if (tested && !attended && finished.length)
    return [
      "Ingin memperdalam hasil tes?",
      "Pelajari materi dan biaya Workshop Level 1.",
      "Kenali workshop",
      "/produk/layanan/wsl1",
    ];
}
