"use client";
import { useState } from "react";
import type { Exam } from "@/lib/v15/model";
import { youtubeId } from "@/lib/learning-video";
import { Video, type Media } from "./video";
import books from "@/lib/v15/books.json";
export type Save = (
  action: string,
  id?: number | string,
  data?: unknown,
) => Promise<boolean>;
export type Lesson = Partial<Media> & {
  main_video?: boolean;
  completed_members?:number;pending_members?:number;
  state?: string;
  id: number;
  title: string;
  module: string;
};
export function Content({ lesson: l, save }: { lesson: Lesson; save: Save }) {
  const [m, set] = useState<Media>({
    video: l.video ?? "M7lc1UVf-VE",
    temporary: l.temporary ?? true,
    books: l.books ?? [],
    objective: l.objective ?? "",
  });
  const id = youtubeId(m.video);
  const blocked = !id || (!m.temporary && id === "M7lc1UVf-VE");
  return (
    <section>
      <h3>
        {l.module} / {l.title}
      </h3>
      <label>
        Tautan atau ID YouTube
        <input
          value={m.video}
          onChange={(e) => set({ ...m, video: e.target.value.trim() })}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={m.temporary}
          onChange={(e) => set({ ...m, temporary: e.target.checked })}
        />{" "}
        Referensi sementara
      </label>
      {l.main_video && (
        <p role="note">
          Video utama dari editor kelas diputar lebih dulu. Video ini hanya
          cadangan.
        </p>
      )}
      {id ? (
        <Video {...m} video={id} />
      ) : (
        <p role="alert">
          Tempel tautan YouTube yang valid atau ID 11 karakter.
        </p>
      )}
      {id === "M7lc1UVf-VE" && !m.temporary && (
        <p role="alert">
          Ganti video contoh bawaan sebelum menandainya sebagai video final.
        </p>
      )}
      <label>
        Tujuan dan petunjuk
        <textarea
          value={m.objective}
          onChange={(e) => set({ ...m, objective: e.target.value })}
        />
      </label>
      <details>
        <summary>Bacaan · {m.books.length} dipilih</summary>
        {Object.entries(books).map(([k, title]) => (
          <label key={k}>
            <input
              type="checkbox"
              checked={m.books.includes(k)}
              onChange={(e) =>
                set({
                  ...m,
                  books: e.target.checked
                    ? [...m.books, k]
                    : m.books.filter((x) => x !== k),
                })
              }
            />
            {title}
          </label>
        ))}
      </details>
      <button
        disabled={blocked}
        onClick={() => save("media", l.id, { ...m, video: id })}
      >
        Simpan materi
      </button>
    </section>
  );
}
const blank: Exam["questions"][number] = {
  text: "",
  type: "pilihan",
  options: ["", ""],
  key: "",
  explanation: "",
};
export const fresh: Exam = {
  title: "Kuis modul",
  minutes: 15,
  tries: 3,
  minimum: 70,
  active: false,
  required: false,
  shuffle: true,
  opens: "",
  closes: "",
  questions: [blank],
};
export function Editor({
  id,
  initial,
  save,
  bank,
  close,
}: {
  id: number;
  initial: Exam;
  save: Save;
  bank: Exam["questions"];
  close: () => void;
}) {
  const [c, set] = useState(initial);
  function patch(i: number, v: Partial<typeof blank>) {
    set({
      ...c,
      questions: c.questions.map((q, n) => (n === i ? { ...q, ...v } : q)),
    });
  }
  return (
    <section>
      <h2>Pengaturan ujian</h2>
      <label>
        Nama ujian atau kuis modul
        <input
          value={c.title}
          onChange={(e) => set({ ...c, title: e.target.value })}
        />
      </label>
      <div className="grid15">
        {(["minutes", "tries", "minimum"] as const).map((k, i) => (
          <label key={k}>
            {["Durasi (menit)", "Batas percobaan", "Nilai lulus"][i]}
            <input
              type="number"
              value={c[k]}
              onChange={(e) => set({ ...c, [k]: Number(e.target.value) })}
            />
          </label>
        ))}
      </div>
      {(["opens", "closes"] as const).map((k) => (
        <label key={k}>
          {k === "opens" ? "Buka" : "Tutup"} (waktu perangkat, opsional)
          <input
            type="datetime-local"
            value={
              c[k]
                ? new Date(
                    Date.parse(c[k]) -
                      new Date(c[k]).getTimezoneOffset() * 60000,
                  )
                    .toISOString()
                    .slice(0, 16)
                : ""
            }
            onChange={(e) =>
              set({
                ...c,
                [k]: e.target.value
                  ? new Date(e.target.value).toISOString()
                  : "",
              })
            }
          />
        </label>
      ))}
      {(["active", "required", "shuffle"] as const).map((k, i) => (
        <label key={k}>
          <input
            type="checkbox"
            checked={c[k]}
            onChange={(e) => set({ ...c, [k]: e.target.checked })}
          />
          {
            [
              "Aktif",
              "Wajib untuk sertifikat · dibuka setelah materi wajib selesai",
              "Acak soal dan opsi",
            ][i]
          }
        </label>
      ))}
      {c.questions.map((q, i) => (
        <fieldset key={i}>
          <legend>Soal {i + 1}</legend>
          <select
            value={q.type}
            onChange={(e) =>
              patch(i, {
                type: e.target.value as typeof q.type,
                options:
                  e.target.value === "esai"
                    ? []
                    : e.target.value === "boolean"
                      ? ["Benar", "Salah"]
                      : ["", ""],
                key: "",
              })
            }
          >
            <option value="pilihan">Pilihan ganda</option>
            <option value="boolean">Benar / salah</option>
            <option value="esai">Esai</option>
          </select>
          <textarea
            placeholder="Pertanyaan"
            value={q.text}
            onChange={(e) => patch(i, { text: e.target.value })}
          />
          {q.type === "pilihan" && (
            <label>
              Opsi, satu per baris
              <textarea
                value={q.options.join("\n")}
                onChange={(e) =>
                  patch(i, { options: e.target.value.split("\n") })
                }
              />
            </label>
          )}
          {q.type !== "esai" && (
            <label>
              Kunci
              <select
                value={q.key}
                onChange={(e) => patch(i, { key: e.target.value })}
              >
                <option value="">Pilih jawaban</option>
                {q.options.map((s, j) => (
                  <option key={j}>{s}</option>
                ))}
              </select>
            </label>
          )}
          <textarea
            placeholder="Pembahasan"
            value={q.explanation}
            onChange={(e) => patch(i, { explanation: e.target.value })}
          />
          <button
            className="alt"
            onClick={() =>
              set({ ...c, questions: c.questions.filter((_, j) => j !== i) })
            }
          >
            Hapus soal
          </button>
        </fieldset>
      ))}
      <select
        value=""
        onChange={(e) =>
          set({
            ...c,
            questions: [...c.questions, bank[Number(e.target.value)]],
          })
        }
      >
        <option value="" disabled>
          Ambil dari bank soal kelas
        </option>
        {bank.map((q, i) => (
          <option key={i} value={i}>
            {q.text}
          </option>
        ))}
      </select>
      <button
        className="alt"
        onClick={() => set({ ...c, questions: [...c.questions, blank] })}
      >
        + Soal
      </button>
      <button
        onClick={async () => {
          if (await save("save", id, c)) close();
        }}
      >
        Simpan ujian
      </button>
      <button className="alt" onClick={close}>
        Batal
      </button>
    </section>
  );
}
