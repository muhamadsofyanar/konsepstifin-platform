import { readBoundedText } from "@/lib/bounded-body";
import { readAcquisition, acquisition } from "@/lib/acquisition";
import { validChoice } from "@/lib/reading-choice";
import { resolveAccountOrigin } from "@/lib/account-origin";
import { getIdentityStore } from "@/lib/identity/server";
import { hashPassword } from "@/lib/identity/password";
import { learningJson } from "@/lib/learning-http";
import { checkRateLimit } from "@/lib/rate-limit";
import { cookies } from "next/headers";
import { REFERRAL_COOKIE } from "@/lib/referral-service";
export async function POST(request: Request) {
  if (!(await resolveAccountOrigin(request)))
    return learningJson({ message: "Permintaan ditolak." }, 403);
  if (!checkRateLimit(request, "member-register", 5, 3600000).allowed)
    return learningJson(
      { message: "Terlalu banyak percobaan. Coba lagi nanti." },
      429,
    );
  try {
    let raw: string;
    try {
      raw = await readBoundedText(request, 16384);
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.startsWith("Data terlalu besar")
      )
        return learningJson(
          { message: "Data pendaftaran terlalu besar." },
          413,
        );
      return learningJson({ message: "Data pendaftaran tidak valid." }, 400);
    }
    if (raw.length > 4096)
      return learningJson({ message: "Data pendaftaran terlalu besar." }, 413);
    const d = JSON.parse(raw);
    if (
      !d ||
      typeof d !== "object" ||
      Array.isArray(d) ||
      typeof d.email !== "string" ||
      typeof d.password !== "string" ||
      d.password.length < 12 ||
      d.password.length > 1024
    )
      return learningJson(
        { message: "Gunakan email valid dan kata sandi minimal 12 karakter." },
        400,
      );
    const name = typeof d.name === "string" ? d.name.trim() : "";
    const rawPhone = typeof d.phone === "string" ? d.phone.trim() : "";
    const phone = rawPhone.replace(/\D/g, "").replace(/^0/, "62");
    if (name.length < 2 || name.length > 120 || !/[\p{L}]/u.test(name))
      return learningJson(
        { message: "Isi nama lengkap Anda (2–120 karakter)." },
        400,
      );
    if (
      rawPhone &&
      (rawPhone.length > 40 ||
        !/^\+?[\d\s().-]+$/.test(rawPhone) ||
        !/^[1-9]\d{7,14}$/.test(phone))
    )
      return learningJson(
        { message: "Periksa nomor WhatsApp, misalnya 081234567890." },
        400,
      );
    const email = d.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
      return learningJson({ message: "Gunakan alamat email yang valid." }, 400);
    const store = getIdentityStore();
    if (!(await store.consumeLoginAttempt("register:" + email)))
      return learningJson({ message: "Coba kembali nanti." }, 429);
    const referralToken = (await cookies()).get(REFERRAL_COOKIE)?.value ?? null;
    const province = typeof d.province === "string" ? d.province.trim() : "";
    const city = typeof d.city === "string" ? d.city.trim() : "";
    const region = Boolean(province || city);
    if (region && !(await store.supportsRegion()))
      return learningJson(
        { message: "Domisili belum dapat disimpan. Muat ulang formulir." },
        409,
      );
    if (region && [province, city].some((v) => v.length < 2 || v.length > 100))
      return learningJson(
        {
          message:
            "Lengkapi provinsi dan kabupaten/kota. Muat ulang formulir jika kolom belum muncul.",
        },
        400,
      );
    const district = typeof d.district === "string" ? d.district.trim() : "",
      readingType = typeof d.readingType === "string" ? d.readingType : "";
    if (!validChoice(district, readingType))
      return learningJson(
        { message: "Periksa kecamatan dan pilihan hasil tes." },
        400,
      );
    const hasPreferences = Boolean(district || readingType);
    if (hasPreferences && !(await store.supportsPreferences()))
      return learningJson(
        { message: "Preferensi belum dapat disimpan. Muat ulang formulir." },
        409,
      );
    const extra = hasPreferences ? { district, readingType } : {};
    const wantsMail = d.mailOpt === "yes";
    const saveMail = wantsMail && await store.mailOptReady().catch(() => false);
    const id = await store.createAccount(
      email,
      await hashPassword(d.password),
      ["member"],
      null,
      referralToken,
      {
        name,
        phone,
        ...(saveMail
          ? { mailOpt: true }
          : {}),
        ...(region ? { province, city } : {}),
        ...extra,
      },
    );
    if (id) {
      const data = {
        ...acquisition(d.utm),
        ...readAcquisition((await cookies()).get("ks_first")?.value),
      };
      if (Object.keys(data).length)
        await store.acquisition(id, data).catch(() => undefined);
    }
    return learningJson({
      message: wantsMail && !saveMail
        ? "Pilihan email belum tersimpan. Setelah masuk, Anda bisa berlangganan lewat Keamanan dan preferensi."
        : saveMail
          ? "Izin email tersimpan. Verifikasi email Anda agar bisa menerima edukasi dan promosi."
          : "Akun peserta dibuat. Silakan masuk.",
    });
  } catch (error) {
    if (error instanceof SyntaxError)
      return learningJson({ message: "Data pendaftaran tidak valid." }, 400);
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "23505"
    )
      return learningJson(
        {
          message:
            "Pendaftaran belum berhasil. Jika email sudah terdaftar, gunakan halaman masuk.",
        },
        400,
      );
    return learningJson(
      { message: "Pendaftaran belum tersedia. Coba kembali nanti." },
      503,
    );
  }
}
