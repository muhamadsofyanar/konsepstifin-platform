"use client";
import { useState, useEffect, useRef } from "react";
import { useMarks } from "./use-marks";
import { SaveStatus } from "./coach";
import css from "./study.module.css";
export default function Reader({
  lesson,
  product,
  pdf,
  title,
  ebook,
}: {
  lesson: number;
  product: number;
  pdf: boolean;
  title: string;
  ebook: boolean;
}) {
  const store = useMarks(lesson);
  const { save, state } = store;
  const [note, edit] = useState<string>(),
    [page, choose] = useState<string>(),
    [message, say] = useState("");
  const container = useRef<HTMLElement>(null);
  const favorite = !!store.get("favorite", product);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const changed = () =>
      setFull(
        !!container.current && document.fullscreenElement === container.current,
      );
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);
  const oldPage = store.get("page", lesson),
    oldNote = store.get("note", lesson);
  const source =
    "/api/learning/files/" +
    lesson +
    "?view=inline" +
    (oldPage ? "#page=" + oldPage : "");
  const disabled = store.busy || state !== "ready";
  useEffect(() => {
    if (state === "ready") void save("read", product, "1");
  }, [state, save, product]);
  async function update(kind: "note" | "page", value: string) {
    say("");
    if (await save(kind, lesson, value)) {
      if (kind === "note") edit(undefined);
      else choose(undefined);
      say(
        (kind === "note" ? "Catatan" : "Penanda") +
          (value ? " tersimpan." : " dihapus."),
      );
    }
  }
  return (
    <section className={css.panel} data-reader="" ref={container}>
      {ebook && (
        <button
          type="button"
          aria-pressed={favorite}
          disabled={disabled}
          onClick={() =>
            void store.save("favorite", product, favorite ? "" : "1")
          }
        >
          {favorite ? "★ Favorit" : "☆ Simpan ke favorit"}
        </button>
      )}
      {pdf && (
        <>
          <h3>{ebook ? "Baca ebook online" : "Baca PDF materi"}</h3>
          <div className={css.actions}>
            <button
              type="button"
              onClick={async () => {
                try {
                  if (document.fullscreenElement)
                    await document.exitFullscreen();
                  else await container.current?.requestFullscreen();
                } catch {
                  say("Gunakan tautan tab baru untuk tampilan lebih luas.");
                }
              }}
            >
              {full ? "Keluar dari layar penuh" : "Layar penuh"}
            </button>
            <a href={source} target="_blank" rel="noopener noreferrer">
              Buka PDF di tab baru ↗
            </a>
          </div>
          {state === "loading" ? (
            <p role="status">Memuat penanda…</p>
          ) : (
            <iframe key={source} title={title} src={source} />
          )}
          <form
            className={css.actions}
            onSubmit={(e) => {
              e.preventDefault();
              void update("page", page ?? oldPage);
            }}
          >
            <label>
              Halaman terakhir{" "}
              <input
                type="number"
                min={1}
                max={99999}
                required
                value={page ?? oldPage}
                disabled={disabled}
                onChange={(e) => choose(e.target.value)}
              />
            </label>
            <button disabled={disabled}>Simpan halaman</button>
            {oldPage && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => void update("page", "")}
              >
                Hapus penanda
              </button>
            )}
          </form>
          <small>
            {oldPage && <strong>Halaman {oldPage} tersimpan. </strong>}
            Masukkan nomor halaman secara manual. Pembaca PDF yang mendukung
            penanda akan membukanya saat Anda kembali.
          </small>
        </>
      )}
      <details>
        <summary>Catatan pribadi {oldNote ? "· tersimpan" : ""}</summary>
        <label>
          Gagasan yang ingin saya ingat
          <textarea
            value={note ?? oldNote}
            disabled={disabled}
            maxLength={2000}
            onChange={(e) => {
              edit(e.target.value);
              say("");
            }}
          />
        </label>
        <p>
          {(note ?? oldNote).length} / 2.000 ·{" "}
          {note !== undefined && note !== oldNote
            ? "Perubahan belum disimpan."
            : "Simpan sebelum berpindah materi."}{" "}
          Hindari informasi sensitif.
        </p>
        <div className={css.actions}>
          <button
            type="button"
            disabled={disabled || !(note ?? oldNote).trim()}
            onClick={() => void update("note", (note ?? oldNote).trim())}
          >
            Simpan catatan
          </button>
          {oldNote && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                if (window.confirm("Hapus catatan materi ini?"))
                  void update("note", "");
              }}
            >
              Hapus catatan
            </button>
          )}
        </div>
      </details>
      <SaveStatus store={store} />
      <span role="status">{message}</span>
    </section>
  );
}
