import { isUploadedCoverUrl } from "./product-cover-url";
export type Copy = Record<string, string>;
export const common = {
  seoTitle: ["Judul mesin pencari", 85],
  seoDescription: ["Deskripsi mesin pencari", 170],
  question: ["Pertanyaan tambahan", 150],
  answer: ["Jawaban", 650],
} as const;
export const storyIds = [1, 2, 3] as const;
export function publishedStories(copy: Copy) {
  return storyIds.flatMap((id) => {
    const quote = copy["storyQuote" + id]?.trim(),
      by = copy["storyBy" + id]?.trim();
    return quote && by && copy["storyOk" + id] === "1"
      ? [{ id, quote, by }]
      : [];
  });
}
const storyFields: Record<string, readonly [string, number]> = {};
for (const id of storyIds) {
  storyFields["storyQuote" + id] = ["Kutipan peserta " + id, 360];
  storyFields["storyBy" + id] = ["Nama tampilan atau inisial " + id, 64];
  storyFields["storyOk" + id] = [
    "Izin publikasi kutipan dan nama tampilan " + id + " sudah diperoleh",
    1,
  ];
}
export const homeFields = {
  announcement: ["Pengumuman", 140],
  headline: ["Judul utama", 65],
  accent: ["Baris penekanan", 65],
  intro: ["Pengantar", 340],
  cta: ["Teks tombol permintaan tes", 42],
  phone: ["WhatsApp publik beranda", 18],
  featured: ["Produk unggulan", 120],
  banner: ["Banner desktop", 200],
  mobile: ["Banner HP", 200],
  alt: ["Keterangan foto", 160],
  ...storyFields,
  ...common,
} as const;
export const productFields = {
  audience: ["Untuk siapa", 300],
  benefits: ["Manfaat, satu per baris", 1100],
  bonus: ["Bonus atau fasilitas", 450],
  ...common,
} as const;
export const courseFields = {
  ...productFields,
  goal: ["Tujuan praktik", 180],
  work: ["Langkah latihan mandiri", 2500],
  check: ["Pertanyaan evaluasi", 900],
} as const;
export function fieldsFor(
  kind: string,
): Record<string, readonly [string, number]> {
  return kind === "home"
    ? homeFields
    : kind === "course"
      ? courseFields
      : productFields;
}
export function validateCopy(kind: string, raw: unknown): Copy {
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    throw Error("Data tidak valid.");
  const fields = fieldsFor(kind),
    copy: Copy = {};
  for (const [k, v] of Object.entries(raw)) {
    if (
      !Object.hasOwn(fields, k) ||
      typeof v !== "string" ||
      v.length > fields[k][1] ||
      v.includes("\0")
    )
      throw Error("Periksa isian dan batas panjang teks.");
    if (v.trim()) copy[k] = v.trim();
  }
  if (kind === "home")
    for (const id of storyIds) {
      const quote = copy["storyQuote" + id],
        by = copy["storyBy" + id],
        ok = copy["storyOk" + id];
      if ((quote || by || ok) && !(quote && by && ok === "1"))
        throw Error(
          "Testimoni " +
            id +
            " memerlukan kutipan, nama tampilan dan konfirmasi izin. Hapus ketiganya untuk mengosongkan.",
        );
      if (/[\w.+-]+@[\w.-]+|(?:\d[ .()+-]*){8,}/.test([quote, by].join(" ")))
        throw Error("Hapus kontak pribadi pada testimoni " + id + ".");
    }
  if (!!copy.question !== !!copy.answer)
    throw Error("Lengkapi pertanyaan beserta jawaban.");
  if (copy.phone) {
    copy.phone = copy.phone.replace(/[ +().-]/g, "").replace(/^0/, "62");
    if (!/^[1-9]\d{7,14}$/.test(copy.phone))
      throw Error("Periksa nomor WhatsApp.");
  }
  if (copy.featured && !/^[1-9]\d{0,12}$/.test(copy.featured))
    throw Error("Pilih produk unggulan.");
  if ([copy.banner, copy.mobile].some((v) => v && !isUploadedCoverUrl(v)))
    throw Error("Unggah ulang banner.");
  if ((copy.banner || copy.mobile) && !copy.alt)
    throw Error("Isi keterangan foto untuk pembaca layar.");
  if (
    (copy.goal || copy.work || copy.check) &&
    !(copy.goal && copy.work && copy.check)
  )
    throw Error("Lengkapi tujuan, latihan dan evaluasi.");
  return copy;
}
