"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { journey } from "./journey";
import { Preferences, measure } from "./engage";
import Weekly from "./weekly";
import { dayWib, goals } from "@/lib/member-study";
import type { useMarks } from "./use-marks";
import css from "./study.module.css";

type State = ReturnType<typeof useMarks>;
export function SaveStatus({ store }: { store: State }) {
  if (store.state === "failed")
    return (
      <p role="status">
        Penyimpanan belajar belum tersedia.{" "}
        <button type="button" onClick={store.again}>
          Muat ulang penyimpanan
        </button>
      </p>
    );
  return store.error ? <p role="alert">{store.error}</p> : null;
}
const themes: Record<string, [string, string, string]> = {
  Parenting: [
    "anak",
    "Beri anak kesempatan memilih cara mengerjakan tugas.",
    "mendampingi-anak-belajar-tanpa-label",
  ],
  Pendidikan: [
    "belajar",
    "Bandingkan hasil latihan dengan membaca ulang.",
    "mendampingi-anak-belajar-tanpa-label",
  ],
  Karier: [
    "pekerjaan",
    "Tentukan hasil yang ingin dicapai sebelum menyusun tugas.",
    "kolaborasi-tim-dari-perbedaan-cara-kerja",
  ],
  Keluarga: [
    "keluarga",
    "Beri waktu pada orang terdekat untuk menyelesaikan ceritanya.",
    "mendengar-sebelum-menilai-dalam-keluarga",
  ],
  Bisnis: [
    "pelanggan",
    "Tanyakan kendala pelanggan sebelum menawarkan produk.",
    "kolaborasi-tim-dari-perbedaan-cara-kerja",
  ],
  Promotor: [
    "pendampingan",
    "Minta izin sebelum membahas pengalaman tes seseorang.",
    "alur-tes-stifin-offline",
  ],
  "Pengembangan diri": [
    "diri sendiri",
    "Pilih satu kebiasaan yang bisa dicoba selama lima menit.",
    "memilih-program-pengembangan-diri",
  ],
};
const exercises = [
  [
    "Amati satu kejadian",
    "Catat apa yang terjadi sebelum menyimpulkan penyebabnya.",
    "Fakta apa yang mengubah dugaan awal Anda?",
  ],
  [
    "Coba cara lain",
    "Ulangi satu kegiatan kecil dengan cara berbeda.",
    "Cara mana yang terasa lebih mudah?",
  ],
  [
    "Ringkas dalam satu kalimat",
    "Ceritakan kembali satu gagasan yang baru dipelajari.",
    "Bagian apa yang masih sulit dijelaskan?",
  ],
  [
    "Mulai dari pertanyaan",
    "Ubah satu asumsi menjadi pertanyaan terbuka.",
    "Apa yang baru Anda ketahui?",
  ],
  [
    "Beri ruang untuk jeda",
    "Berhenti sejenak sebelum menanggapi hal yang mengejutkan.",
    "Apa yang berubah setelah Anda mengambil jeda?",
  ],
  [
    "Cari contoh nyata",
    "Hubungkan satu gagasan dari bacaan dengan kejadian minggu ini.",
    "Apa yang ingin Anda coba besok?",
  ],
  [
    "Tinjau satu keberhasilan",
    "Tuliskan langkah kecil yang paling membantu minggu ini.",
    "Bagaimana Anda bisa mengulanginya?",
  ],
];
const cues: Record<string, string> = {
  Si: "Gunakan satu contoh yang pernah Anda alami.",
  Se: "Praktikkan langsung dalam situasi sederhana.",
  Ti: "Urutkan alasan sebelum menarik kesimpulan.",
  Te: "Tentukan satu ukuran keberhasilan yang terlihat.",
  Ii: "Gambarkan kemungkinan lain sebelum memilih.",
  Ie: "Diskusikan ide baru dengan teman.",
  Fi: "Perhatikan perasaan yang muncul.",
  Fe: "Tanyakan bagaimana orang lain memaknai situasinya.",
  In: "Ringkas pilihan Anda menjadi satu tindakan sederhana.",
};
export function useWibDay() {
  const [day, change] = useState(() => dayWib());
  useEffect(() => {
    const tick = () => change(dayWib());
    const t = setInterval(tick, 30000);
    window.addEventListener("focus", tick);
    return () => {
      clearInterval(t);
      window.removeEventListener("focus", tick);
    };
  }, []);
  return day;
}

export function Daily({
  day = dayWib(),
  store,
  personal = false,
  tested = false,
  goal,
  code,
}: {
  day?: string;
  store: State;
  personal?: boolean;
  tested?: boolean;
  goal: string;
  code: string;
}) {
  const [topic, tip, slug] = themes[goal] || themes["Pengembangan diri"];
  const [title, task, question] =
    exercises[Math.floor(Date.parse(day) / 86400000) % 7];
  const guide = journey(store.marks, day, tested);
  const active = personal && store.state === "ready";
  const mission = active ? guide.mission : undefined;
  const done = store.get("daily", day);
  const days = store.marks.filter(
    (m) =>
      m.kind === "daily" &&
      Date.parse(day) - Date.parse(m.target) < 7 * 86400000 &&
      day >= m.target,
  ).map(m=>m.target);
  return (
    <section className={css.panel}>
      <small>
        LATIHAN HARI INI ·{" "}
        {new Date(day).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          timeZone: "UTC",
        })}{" "}
        WIB
      </small>
      {mission && (
        <div
          className={css.days}
          aria-label={guide.count + " dari 7 hari latihan selesai"}
        >
          {guide.plan.map(([name], i) => (
            <span
              key={i}
              title={name}
              aria-current={i === guide.index ? "step" : undefined}
              data-done={i < guide.count}
            >
              {i < guide.count ? "✓" : i + 1}
            </span>
          ))}
        </div>
      )}
      <h2>{mission ? mission[0] : title}</h2>
      <p>{tip}</p>
      <details
        className={css.mission}
        onToggle={(e) => {
          if (active && e.currentTarget.open)
            measure(
              store,
              mission ? "day_" + (guide.index + 1) + "_open" : "mission_open",
            );
        }}
      >
        <summary>
          {done ? "✓ Sudah dicoba" : "Buka latihan"} · {goal}
        </summary>
        <label>
          Fokus hari ini{" "}
          <select
            value={goal}
            disabled={store.state !== "ready" || store.busy}
            onChange={(e) => void store.save("goal", "primary", e.target.value)}
          >
            {goals.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <p>{mission ? mission[1] : task}</p>
        {Object.hasOwn(cues, code) && (
          <p>
            <strong>Ide untuk {code}</strong> · {cues[code]}
          </p>
        )}
        <p>
          <b>Refleksi</b> · {question}
        </p>
        <div className={css.actions}>
          <button
            type="button"
            disabled={store.state !== "ready" || store.busy}
            aria-pressed={!!done}
            onClick={async () => {
              if (
                (await store.save("daily", day, done ? "" : "1")) &&
                !done &&
                active
              )
                measure(
                  store,
                  mission
                    ? "day_" + (guide.index + 1) + "_done"
                    : "mission_done",
                );
            }}
          >
            {done ? "✓ Sudah dicoba · Urungkan" : "Tandai sudah dicoba"}
          </button>
          {mission && guide.index === 0 ? (
            <Link
              onClick={() => measure(store, "reading_open")}
              href={tested ? "/sudah-tes" : "/akun/ebook?filter=gratis"}
            >
              {tested ? "Panduan setelah tes" : "Baca e-book gratis"} →
            </Link>
          ) : (
            <Link
              onClick={() => {
                if (active) measure(store, "reading_open");
              }}
              href={
                mission && guide.index === 5
                  ? "/akun/ebook?filter=gratis"
                  : "/edukasi/" + slug
              }
            >
              {mission && guide.index === 5
                ? "Pilih bacaan untuk dibagikan"
                : "Bacaan tentang " + topic}{" "}
              →
            </Link>
          )}
        </div>
      </details>
      {active && (
        <>
          <div className={css.reward} role="status">
            {done && (
              <strong>
                {guide.count === 7
                  ? "Tujuh hari latihan tercapai."
                  : "Latihan hari ini selesai."}
              </strong>
            )}
            {guide.badges.length > 0 && <span>★ {guide.badges.at(-1)}</span>}
          </div>
          <details
            onToggle={(e) => {
              if (e.currentTarget.open) measure(store, "guide_open");
            }}
          >
            <summary>
              {tested ? "Setelah tes" : "Panduan 7 hari"} · {guide.count}/7
            </summary>
            <p>
              Latihan boleh dijeda. Satu hari latihan dihitung sekali, mengikuti
              waktu WIB.
            </p>
            <ol className={css.plan}>
              {guide.plan.map(([name, description], i) => (
                <li
                  key={name}
                  aria-current={guide.index === i ? "step" : undefined}
                >
                  <strong>
                    {i < guide.count ? "✓ " : ""}
                    {name}
                  </strong>
                  <div>{description}</div>
                </li>
              ))}
            </ol>
            <p>
              Lencana pribadi diperoleh setelah 1, 3 dan 7 hari.{" "}
              {guide.badges.join(" · ")}
            </p>
            {tested && <Link href="/sudah-tes">Buka panduan hasil tes →</Link>}
            {!tested && (
              <Link href="/edukasi/alur-tes-stifin-offline">
                Cara mengikuti tes →
              </Link>
            )}
            {(goal === "Promotor" || guide.count >= 3) && (
              <details>
                <summary>Ingin mendampingi orang lain?</summary>
                <p>
                  Mulai dengan mendengarkan kebutuhan teman. Minta izin sebelum
                  membahas hasil dan jaga kerahasiaannya. Untuk mengenal
                  profesinya, pelajari tugas dan biaya pelatihan lebih dulu.
                </p>
                <Link
                  onClick={() => measure(store, "promoter_intro")}
                  href="/akun/jalur-promotor"
                >
                  Kenali peran promotor tanpa mendaftar →
                </Link>
              </details>
            )}
          </details>
        </>
      )}
      {store.state === "ready" && (
        <Weekly
          goal={store.get("goal", "weekly")}
          total={days.length} days={days} today={day}
          preferences={active ? <Preferences store={store} /> : undefined}
        />
      )}
      <SaveStatus store={store} />
    </section>
  );
}
export const steps = [
  [
    "Kenali konsep STIFIn",
    "Tuliskan satu pertanyaan yang ingin Anda jawab melalui bacaan.",
    "/akun/ebook?filter=gratis",
  ],
  [
    "Kenali lima Mesin Kecerdasan",
    "Bandingkan Sensing, Thinking, Intuiting, Feeling, dan Insting dalam satu situasi.",
    "/akun/ebook",
  ],
  [
    "Jelajahi sembilan Personal Genetic",
    "Baca dua profil dan catat perbedaan yang ingin ditanyakan.",
    "/akun/ebook",
  ],
  [
    "Pahami proses tes",
    "Pelajari alur dan biaya sebelum memutuskan apakah Anda ingin mengikuti tes.",
    "/edukasi/alur-tes-stifin-offline",
  ],
  [
    "Pelajari hasil tes",
    "Jika sudah tes, pilih panduan sesuai kode yang Anda miliki.",
    "/sudah-tes",
  ],
  [
    "Coba dalam keseharian",
    "Pilih satu latihan harian lalu tulis refleksi di jurnal.",
    "/akun#latihan",
  ],
  [
    "Kenali workshop",
    "Periksa materi dan kebutuhan belajar sebelum mendaftar.",
    "/produk/layanan/wsl1",
  ],
  [
    "Jelajahi peran promotor",
    "Kenali persiapan dan tanggung jawab sebelum bergabung.",
    "/akun/jalur-promotor",
  ],
];
