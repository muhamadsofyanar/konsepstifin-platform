"use client";
import { useState, useEffect } from "react";
import { Content, Editor, fresh, type Lesson } from "./editor";
import type { Exam } from "@/lib/v15/model";
type Entry = { id: number; config: Exam };
type Product = {
  samples?: number;
  id: number;
  title: string;
  category: string;
  topic: string;
  issuer: string;
  signer: string;
  automatic: boolean;
};
type Attempt = {
  id: number;
  exam: number;
  title: string;
  email: string;
  score: number | null;
  minimum: number;
  started: string;
  submitted: string;
  deadline: string;
  feedback: string;
  review: Exam["questions"];
  answers: string[];
};
type Data = {
  product: Product;
  lessons: Lesson[];
  exams: Entry[];
  history: Attempt[];
  certs: {
    code: string;
    participant_name: string;
    revoked_at: string;
    ks_template: unknown;
  }[];
  progress: { email: string; done: number; ready: boolean }[];
};
type Paper = {
  id: number;
  title: string;
  deadline: string;
  questions: Exam["questions"];
};
const status = (a: Attempt) =>
  !a.submitted
    ? Date.parse(a.deadline) < Date.now()
      ? "Waktu habis"
      : "Berjalan"
    : a.score === null
      ? "Perlu koreksi"
      : a.score >= a.minimum
        ? "Lulus"
        : "Belum lulus";
async function call(url: string, body?: unknown) {
  const r = await fetch(
    url,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const v = await r.json();
  if (!r.ok) throw Error(v.message || "Gagal memuat data");
  return v;
}
function exportCSV(rows: Attempt[]) {
  const csv = [
    ["Email", "Ujian", "Mulai", "Nilai", "KKM", "Status"],
    ...rows.map((a) => [
      a.email,
      a.title,
      a.started,
      String(a.score ?? ""),
      String(a.minimum),
      status(a),
    ]),
  ]
    .map((row) =>
      row
        .map(
          (s) =>
            '"' +
            String(s)
              .replace(/^[\s=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\uFEFF" + csv], { type: "text/csv" }),
  );
  a.download = "Nilai.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export default function Panel({ admin, p }: { admin: boolean; p: number }) {
  const [d, set] = useState<Data>(),
    [list, courses] = useState<Product[]>([]),
    [tab, show] = useState("Ujian"),
    [msg, tell] = useState(""),
    [busy, wait] = useState(false),
    [edit, select] = useState<Entry>(),
    [paper, start] = useState<Paper>(),
    [answers, write] = useState<string[]>([]),
    [query, search] = useState(""),
    [filter, change] = useState(""),
    [page, go] = useState(0),
    [index, pick] = useState(0);
  const url = "/api/v15?p=" + p + (admin ? "&admin=1" : "");
  useEffect(() => {
    if (admin)
      call("/api/v15?admin=1")
        .then(courses)
        .catch((e) => tell(e.message));
    if (p)
      call(url)
        .then(set)
        .catch((e) => tell(e.message));
  }, [admin, p, url]);
  async function save(action: string, id?: number | string, data?: unknown) {
    if (busy) return false;
    wait(true);
    tell("");
    try {
      const r = await call("/api/v15", {
        action,
        p,
        id,
        data,
        answers,
        ...(action === "grade" ? (data as object) : {}),
      });
      if (action === "start") {
        start(r);
        write(r.questions.map(() => ""));
        return true;
      }
      if (action === "submit") {
        start(undefined);
        show("Nilai");
      }
      set(await call(url));
      if (action === "media")
        void call("/api/v15?admin=1")
          .then(courses)
          .catch(() =>
            tell(
              "Materi tersimpan. Muat ulang untuk memperbarui jumlah video.",
            ),
          );
      tell(
        action === "sync"
          ? "Status diperbarui. Pastikan nama profil, materi dan ujian wajib sudah lengkap."
          : "Perubahan tersimpan.",
      );
      return true;
    } catch (e) {
      tell(e instanceof Error ? e.message : "Koneksi gagal");
      return false;
    } finally {
      wait(false);
    }
  }
  const find = (s: string) => s.toLowerCase().includes(query.toLowerCase());
  const rows =
    d?.history.filter(
      (a) => find(a.title + " " + a.email) && (!filter || filter === status(a)),
    ) ?? [];
  const lessons =
    d?.lessons.filter((l) => find(l.module + " " + l.title)) ?? [];
  const l = lessons[index];
  const samples =
    d?.lessons.filter(
      (v) =>
        v.state !== "archived" &&
        !v.main_video &&
        (v.temporary !== false || v.video === "M7lc1UVf-VE"),
    ) ?? [];
  const back = admin ? "/admin/kelas" : p ? "/belajar/kelas/" + p : "/belajar";
  return (
    <main className="ks15">
      <header>
        <a href={back}>← {admin ? "Administrasi kelas" : "Ruang belajar"}</a>
        <small>KonsepSTIFIn / {admin ? "Pengelola" : "Member"}</small>
        <h1>{d?.product.title ?? "Pusat evaluasi"}</h1>
        {d && (
          <p>
            {d.product.category || "Umum"} · {d.product.topic || "Pengantar"}
          </p>
        )}
        {admin && (
          <select
            aria-label="Pilih kelas"
            value={p}
            onChange={(e) =>
              location.assign("/evaluasi?admin=1&p=" + e.target.value)
            }
          >
            <option value="0" disabled>
              Pilih kelas
            </option>
            {list.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
                {c.samples ? " · " + c.samples + " video contoh" : ""}
              </option>
            ))}
          </select>
        )}
      </header>
      {msg && <p role="status">{msg}</p>}
      {!d ? (
        <section>
          {!p
            ? "Pilih kelas untuk membuka evaluasi."
            : msg
              ? "Periksa hak akses dan koneksi."
              : "Memuat kelas…"}
        </section>
      ) : paper ? (
        <section>
          <h2>{paper.title}</h2>
          <Clock end={paper.deadline} />
          {paper.questions.map((q, i) => (
            <fieldset key={i}>
              <legend>
                {i + 1}. {q.text}
              </legend>
              {q.type === "esai" ? (
                <textarea
                  maxLength={4000}
                  value={answers[i]}
                  onChange={(e) =>
                    write(answers.map((v, j) => (j === i ? e.target.value : v)))
                  }
                />
              ) : (
                q.options.map((o) => (
                  <label key={o}>
                    <input
                      type="radio"
                      name={"q" + i}
                      checked={answers[i] === o}
                      onChange={() =>
                        write(answers.map((v, j) => (j === i ? o : v)))
                      }
                    />
                    {o}
                  </label>
                ))
              )}
            </fieldset>
          ))}
          <button
            disabled={busy}
            onClick={() =>
              confirm("Kirim jawaban sekarang?") && save("submit", paper.id)
            }
          >
            Kirim jawaban
          </button>
        </section>
      ) : (
        <>
          <nav>
            {[
              "Ujian",
              "Nilai",
              "Sertifikat",
              ...(admin ? ["Materi", "Progres", "Pengaturan"] : []),
            ].map((t) => (
              <button
                key={t}
                aria-pressed={tab === t}
                onClick={() => {
                  show(t);
                  search("");
                  go(0);
                  pick(0);
                  tell("");
                }}
              >
                {t}
              </button>
            ))}
          </nav>
          {["Nilai", "Materi", "Progres", "Ujian"].includes(tab) && (
            <input
              type="search"
              placeholder={"Cari " + tab.toLowerCase() + "…"}
              value={query}
              onChange={(e) => {
                search(e.target.value);
                go(0);
                pick(0);
              }}
            />
          )}
          {tab === "Ujian" &&
            (edit && admin ? (
              <Editor
                id={edit.id}
                initial={edit.config}
                save={save}
                bank={d.exams.flatMap((e) => e.config.questions)}
                close={() => select(undefined)}
              />
            ) : (
              <>
                {admin && (
                  <button onClick={() => select({ id: 0, config: fresh })}>
                    + Buat ujian
                  </button>
                )}
                {!d.exams.length && (
                  <section>Belum ada ujian tersedia.</section>
                )}
                <div className="grid15">
                  {d.exams
                    .filter((e) => find(e.config.title))
                    .map(({ config: c, id }) => {
                      const h = d.history.filter((a) => a.exam === id),
                        scores = h.flatMap((a) =>
                          a.score === null ? [] : [a.score],
                        );
                      return (
                        <section key={id}>
                          <small>
                            {c.active ? "Aktif" : "Draf"} ·{" "}
                            {c.required ? "Wajib setelah materi" : "Latihan"}
                          </small>
                          <h2>{c.title}</h2>
                          <p>
                            {c.minutes} menit · Lulus ≥ {c.minimum}
                          </p>
                          <p>
                            {admin
                              ? h.length + " percobaan"
                              : h.length + " / " + c.tries + " kesempatan"}{" "}
                            · Terbaik{" "}
                            {scores.length ? Math.max(...scores) : "—"}
                          </p>
                          {c.opens && (
                            <p>
                              Mulai {new Date(c.opens).toLocaleString("id-ID")}
                            </p>
                          )}
                          {c.closes && (
                            <p>
                              Tutup {new Date(c.closes).toLocaleString("id-ID")}
                            </p>
                          )}
                          {admin ? (
                            <>
                              <button onClick={() => select({ id, config: c })}>
                                Sunting
                              </button>
                              <button
                                className="alt"
                                onClick={() =>
                                  confirm("Hapus ujian ini?") &&
                                  save("delete", id)
                                }
                              >
                                Hapus
                              </button>
                            </>
                          ) : (
                            <button
                              disabled={busy}
                              onClick={() => save("start", id)}
                            >
                              {h.some((a) => status(a) === "Berjalan")
                                ? "Lanjutkan"
                                : h.length
                                  ? "Ulangi"
                                  : "Mulai ujian"}
                            </button>
                          )}
                        </section>
                      );
                    })}
                </div>
              </>
            ))}
          {tab === "Nilai" && (
            <section>
              <h2>Riwayat nilai · {rows.length}</h2>
              <select
                aria-label="Status"
                value={filter}
                onChange={(e) => {
                  change(e.target.value);
                  go(0);
                }}
              >
                <option value="">Semua status</option>
                {[
                  "Lulus",
                  "Belum lulus",
                  "Perlu koreksi",
                  "Berjalan",
                  "Waktu habis",
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {admin && (
                <button onClick={() => exportCSV(rows)}>Ekspor CSV</button>
              )}
              {rows.slice(page * 10, page * 10 + 10).map((a) => (
                <details key={a.id}>
                  <summary>
                    {a.email} {a.title} ·{" "}
                    {new Date(a.started).toLocaleString("id-ID")} ·{" "}
                    {a.score ?? "—"} / 100 · {status(a)}
                  </summary>
                  <p>
                    Minimum {a.minimum} · {a.feedback}
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const f = new FormData(e.currentTarget);
                      save("grade", a.id, {
                        grades: f.getAll("grade").map(Number),
                        feedback: f.get("feedback"),
                      });
                    }}
                  >
                    {a.review?.map((q, i) => (
                      <fieldset key={i}>
                        <legend>{q.text}</legend>
                        <p>Jawaban · {a.answers?.[i] || "Kosong"}</p>
                        <p>
                          {q.key} {q.explanation}
                        </p>
                        {admin && q.type === "esai" && a.score === null && (
                          <input
                            name="grade"
                            type="number"
                            min="0"
                            max="100"
                            required
                            placeholder="Nilai esai 0–100"
                          />
                        )}
                      </fieldset>
                    ))}
                    {admin && a.submitted && a.score === null && (
                      <>
                        <textarea name="feedback" placeholder="Umpan balik" />
                        <button disabled={busy}>Simpan nilai</button>
                      </>
                    )}
                  </form>
                </details>
              ))}
              <button disabled={!page} onClick={() => go(page - 1)}>
                Sebelumnya
              </button>{" "}
              {page + 1}{" "}
              <button
                disabled={rows.length <= (page + 1) * 10}
                onClick={() => go(page + 1)}
              >
                Berikutnya
              </button>
            </section>
          )}
          {tab === "Materi" && (
            <>
              <details className="ks-check-media">
                <summary>Periksa video contoh ({samples.length})</summary>
                <p>
                  Kelas ini mencakup materi terbit dan draf tanpa video utama.
                  Pilih materi, ganti tautan, lalu hapus centang Referensi
                  sementara dan simpan.
                </p>
                {samples.length === 0 && (
                  <p>
                    Tidak ada video contoh yang terdeteksi. Periksa juga
                    pemutaran video final.
                  </p>
                )}
                {samples.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      search("");
                      pick(d.lessons.indexOf(v));
                      document.getElementById("ks-sublesson")?.focus();
                    }}
                  >
                    {v.module} · {v.title} ·{" "}
                    {v.state === "published" ? "Terbit" : "Draf"}
                  </button>
                ))}
              </details>
              <select
                id="ks-sublesson"
                aria-label="Subbab"
                value={index}
                onChange={(e) => pick(Number(e.target.value))}
              >
                {lessons.map((v, i) => (
                  <option key={v.id} value={i}>
                    {v.module} · {v.title}
                  </option>
                ))}
              </select>
              {l ? (
                <Content key={l.id} lesson={l} save={save} />
              ) : (
                <section>Materi tidak ditemukan.</section>
              )}
            </>
          )}
          {tab === "Progres" && (
            <section>
              <h2>Progres member</h2>
              <details className="ks-check-media">
                <summary>Aktivitas per materi</summary>
                <p>
                  Member dengan akses aktif, diurutkan dari jumlah terbanyak
                  yang terakhir membuka materi ini dan belum menyelesaikannya.
                  Angka ini tidak menunjukkan alasan mereka berhenti.
                </p>
                <ol>
                  {d.lessons
                    .filter(
                      (l) =>
                        l.state === "published" &&
                        find(l.module + " " + l.title),
                    )
                    .sort(
                      (a, b) =>
                        (b.pending_members ?? 0) - (a.pending_members ?? 0),
                    )
                    .map((l) => (
                      <li key={l.id}>
                        <strong>
                          {l.module} · {l.title}
                        </strong>
                        <p>
                          {l.pending_members ?? 0} terakhir di sini dan belum
                          selesai · {l.completed_members ?? 0} selesai
                        </p>
                      </li>
                    ))}
                </ol>
              </details>
              {d.progress
                .filter((r) => find(r.email))
                .map((r) => (
                  <p key={r.email}>
                    {r.email} · {r.done} selesai ·{" "}
                    {r.ready ? "Materi wajib lengkap" : "Belum memenuhi syarat"}
                  </p>
                ))}
            </section>
          )}
          {tab === "Sertifikat" && (
            <section>
              <h2>Sertifikat kelas</h2>
              {!d.certs.length && (
                <p>
                  Belum ada sertifikat. Lengkapi nama profil dan tuntaskan
                  seluruh persyaratan kelas.
                </p>
              )}
              {!admin && (
                <button onClick={() => save("sync")}>Periksa kelulusan</button>
              )}
              {d.certs.map((c) => (
                <p key={c.code}>
                  <a href={"/sertifikat/" + c.code}>
                    {c.participant_name} ·{" "}
                    {c.revoked_at ? "Dicabut" : "Verifikasi"}
                  </a>{" "}
                  {!admin && !!c.ks_template && !c.revoked_at && (
                    <a href={"/api/v15?cert=" + c.code}>Unduh PDF</a>
                  )}
                  {admin && c.revoked_at && (
                    <button
                      onClick={() =>
                        confirm("Terbitkan dengan nomor baru?") &&
                        save("reissue", c.code)
                      }
                    >
                      Terbitkan ulang
                    </button>
                  )}
                </p>
              ))}
              {admin && (
                <a href="/admin/kelas">
                  Kelola akses dan pencabutan di administrasi kelas
                </a>
              )}
            </section>
          )}
          {tab === "Pengaturan" && (
            <section>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  save("course", 0, {
                    ...Object.fromEntries(f),
                    automatic: f.has("automatic"),
                  });
                }}
              >
                {(["category", "topic", "issuer", "signer"] as const).map(
                  (k, i) => (
                    <label key={k}>
                      {
                        [
                          "Kategori",
                          "Subkategori",
                          "Penyelenggara",
                          "Penanda tangan",
                        ][i]
                      }
                      <input
                        name={k}
                        defaultValue={
                          d.product[k] ??
                          ["Umum", "Pengantar", "KonsepSTIFIn", ""][i]
                        }
                      />
                    </label>
                  ),
                )}
                <label>
                  <input
                    type="checkbox"
                    name="automatic"
                    defaultChecked={d.product.automatic}
                  />{" "}
                  Terbitkan otomatis setelah semua materi wajib dan ujian wajib
                  aktif lulus. Tetapkan minimal satu ujian wajib.
                </label>
                <button>Simpan pengaturan</button>
              </form>
            </section>
          )}
        </>
      )}
    </main>
  );
}
function Clock({ end }: { end: string }) {
  const [left, tick] = useState(0);
  useEffect(() => {
    const clock = () =>
      tick(Math.max(0, Math.ceil((Date.parse(end) - Date.now()) / 1000)));
    clock();
    const id = setInterval(clock, 1000);
    return () => clearInterval(id);
  }, [end]);
  return (
    <p role="status">
      Sisa waktu {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")} ·
      Jawaban belum dikirim akan hilang jika halaman ditutup.
    </p>
  );
}
