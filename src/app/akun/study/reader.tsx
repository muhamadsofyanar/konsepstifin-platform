"use client";
import { FitPdf } from "./fit-pdf";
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
  const notes=useRef<HTMLDetailsElement>(null);
  useEffect(()=>{
    if(state!=="ready"||location.hash!=="#catatan"||!notes.current)return;
    notes.current.open=true;
    notes.current.scrollIntoView?.({block:"center"});
  },[state]);
  const container = useRef<HTMLElement>(null);
  const favorite = !!store.get("favorite", product);
  const [pending, queue] = useState("");
  const [unsaved, setUnsaved] = useState("");
  const revision = useRef(0);
  const [fit, setFit] = useState(true);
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
  async function remember(value: string) {
    const current = ++revision.current;
    choose(value);
    queue(value);
    setUnsaved("");
    say("");
    const ok = await save("page", lesson, value);
    if (revision.current !== current) return;
    queue("");
    if (ok) choose(undefined);
    else setUnsaved(value);
  }
  async function update(kind: "note" | "page", value: string) {
    if (kind === "page") { queue(""); setUnsaved(""); }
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
      <div className={css.actions}>
        {ebook && (
          <button
            type="button"
            aria-pressed={favorite}
            aria-label="Favorit"
            title="Favorit"
            disabled={disabled}
            onClick={() =>
              void store.save("favorite", product, favorite ? "" : "1")
            }
          >
            {favorite ? "★" : "☆"}
          </button>
        )}
        {pdf && (
          <>
            {!ebook && <h3>Baca PDF materi</h3>}

            <button
              type="button"
              onClick={async () => {
                try {
                  if (document.fullscreenElement)
                    await document.exitFullscreen();
                  else await container.current?.requestFullscreen();
                } catch {
                  say("Layar penuh belum tersedia di perangkat ini.");
                }
              }}
            >
              {full ? "Keluar dari layar penuh" : "Layar penuh"}
            </button>
            {!fit && (
              <button type="button" onClick={() => setFit(true)}>
                Pas lebar
              </button>
            )}
          </>
        )}
      </div>
      {pdf && (
        <>
          {state === "loading" ? (
            <p role="status">Memuat penanda…</p>
          ) : fit ? (
            <FitPdf
              key={lesson}
              title={title}
              file={source.split("#")[0]}
              start={Number(pending || unsaved || oldPage) || 1}
              onFallback={() => setFit(false)}
              onPage={value => void remember(value)}
            />
          ) : (
            <iframe key={source} title={title} src={source} />
          )}
          {!fit && (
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
          )}
          <small role="status">
            {unsaved ? <>
              Halaman {unsaved} belum tersimpan.{" "}
              <button type="button" disabled={disabled} onClick={() => void remember(unsaved)}>Coba simpan lagi</button>
            </> : pending
              ? "Menyimpan posisi…"
              : oldPage
                ? "Halaman " + oldPage + " tersimpan."
                : null}
          </small>
          {fit && (
            <details>
              <summary>Opsi membaca</summary>
              <button type="button" onClick={() => setFit(false)}>
                PDF asli
              </button>
            </details>
          )}
        </>
      )}
      <details ref={notes} id="catatan">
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
            : ""}{" "}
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
