"use client";
import { useEffectEvent, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "unpdf/pdfjs";
import css from "./study.module.css";

// The browser PDF plugin has its own zoom on phones. Render one page locally.
export function FitPdf({
  file,
  title,
  start,
  onPage,
  onFallback,
}: {
  file: string;
  title: string;
  start: number;
  onFallback?: () => void;
  onPage: (page: string) => void;
}) {
  const notify = useEffectEvent(onPage);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const [doc, loaded] = useState<PDFDocumentProxy>();
  const [number, go] = useState(start);
  const [zoom, setZoom] = useState(100);
  const [failed, fail] = useState(false);
  const [drawing, draw] = useState(true);
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    let dispose: (() => void) | undefined;
    async function load() {
      const { getDocument } = await import("unpdf/pdfjs");
      if (!live) return;
      const task = getDocument({
        url: file,
        isEvalSupported: false,
        useSystemFonts: true,
      });
      dispose = () => {
        void task.destroy().catch(() => {});
      };
      const pdf = await task.promise;
      if (live) {
        go((n) => Math.min(n, pdf.numPages));
        loaded(pdf);
      }
    }
    void load().catch(() => {
      if (live) fail(true);
    });
    return () => {
      live = false;
      dispose?.();
    };
  }, [file]);
  useEffect(() => {
    if (!doc) return;
    let live = true;
    let cancel: (() => void) | undefined;
    async function paint(pdf: PDFDocumentProxy) {
      const page = await pdf.getPage(number);
      const el = canvas.current;
      if (!el || !live) return;
      const box = page.getViewport({ scale: 1 });
      const scale = Math.min(1400 / box.width, 2200 / box.height);
      const viewport = page.getViewport({ scale });
      el.width = Math.ceil(viewport.width);
      el.height = Math.ceil(viewport.height);
      const render = page.render({ canvas: el, viewport });
      cancel = () => render.cancel();
      await render.promise;
      if (live) {
        draw(false);
        if (moved.current) {
          moved.current = false;
          notify(String(number));
          const viewport = viewportRef.current;
          if (viewport && viewport.getBoundingClientRect().top < 0)
            viewport.scrollIntoView?.({ block: "start" });
        }
      }
    }
    void paint(doc).catch(() => {
      if (live) fail(true);
    });
    return () => {
      live = false;
      cancel?.();
    };
  }, [doc, number]);
  function change(n: number) {
    if (drawing || !doc || !Number.isInteger(n) || n < 1 || n > doc.numPages || n === number) return;
    if (viewportRef.current) viewportRef.current.scrollLeft = 0;
    draw(true);
    moved.current = true;
    go(n);
  }
  if (failed)
    return (
      <div role="alert">
        Halaman belum bisa ditampilkan.{" "}
        {onFallback && (
          <button type="button" onClick={onFallback}>
            Baca dengan tampilan asli
          </button>
        )}
      </div>
    );
  return (
    <div className={css.fit}>
      {drawing && <p role="status">Memuat halaman…</p>}
      {doc && (
        <div className={css.actions} role="group" aria-label="Ukuran halaman">
          <button
            type="button"
            aria-label="Perkecil halaman"
            disabled={zoom === 100}
            onClick={() => setZoom(zoom - 25)}
          >
            −
          </button>
          <button
            type="button"
            onClick={() => setZoom(100)}
            aria-label="Kembali ke lebar layar"
          >
            {zoom}%
          </button>
          <button
            type="button"
            disabled={zoom === 250}
            aria-label="Perbesar halaman"
            onClick={() => setZoom(zoom + 25)}
          >
            +
          </button>
        </div>
      )}
      {doc && doc.numPages > 1 && (
        <form key={number} className={css.pageJump} onSubmit={(event) => {
          event.preventDefault();
          const input = event.currentTarget.elements.namedItem("page") as HTMLInputElement;
          change(input.valueAsNumber);
        }}>
          <label>Halaman
            <input name="page" type="number" inputMode="numeric" required min={1}
              max={doc.numPages} defaultValue={number} disabled={drawing}
              onFocus={event=>event.currentTarget.select()} />
            dari {doc.numPages}
          </label>
          <button type="submit" disabled={drawing}>Buka</button>
        </form>
      )}
      <div
        ref={viewportRef}
        onTouchStart={(e) => {
          const t = e.touches[0];
          swipe.current =
            zoom === 100 && !drawing && e.touches.length === 1
              ? { x: t.clientX, y: t.clientY }
              : null;
        }}
        onTouchCancel={() => {
          swipe.current = null;
        }}
        onTouchEnd={(e) => {
          const start = swipe.current;
          swipe.current = null;
          const t = e.changedTouches[0];
          if (
            !doc ||
            !start ||
            !t ||
            drawing ||
            zoom !== 100 ||
            e.touches.length
          )
            return;
          const dx = t.clientX - start.x,
            dy = t.clientY - start.y;
          if (Math.abs(dx) < 55 || Math.abs(dx) < 2 * Math.abs(dy)) return;
          const next = number + (dx < 0 ? 1 : -1);
          if (next >= 1 && next <= doc.numPages) change(next);
        }}
        className={css.viewport}
        tabIndex={zoom > 100 ? 0 : undefined}
      >
        <canvas
          style={{ width: zoom + "%", maxWidth: "none" }}
          ref={canvas}
          hidden={drawing}
          aria-label={title + " · halaman " + number}
        />
      </div>
      {doc && (
        <div className={css.actions}>
          <button
            type="button"
            disabled={drawing || number <= 1}
            onClick={() => change(number - 1)}
            aria-label="Halaman sebelumnya"
          >
            ←
          </button>
          <span aria-live="polite">
            {number} / {doc.numPages}
          </span>
          <button
            type="button"
            disabled={drawing || number >= doc.numPages}
            onClick={() => change(number + 1)}
            aria-label="Halaman berikutnya"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
