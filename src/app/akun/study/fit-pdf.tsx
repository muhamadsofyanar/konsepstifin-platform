"use client";
import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "unpdf/pdfjs";
import css from "./study.module.css";

// The browser PDF plugin has its own zoom on phones. Render one page locally.
export function FitPdf({
  file,
  title,
  start,
  onPage,
}: {
  file: string;
  title: string;
  start: number;
  onPage: (page: string) => void;
}) {
  const [doc, loaded] = useState<PDFDocumentProxy>();
  const [number, go] = useState(start);
  const [failed, fail] = useState(false);
  const [drawing, draw] = useState(true);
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
      if (live) draw(false);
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
    draw(true);
    go(n);
    onPage(String(n));
  }
  if (failed)
    return (
      <p role="alert">Halaman tidak bisa ditampilkan. Buka PDF di tab baru.</p>
    );
  return (
    <div className={css.fit}>
      {drawing && <p role="status">Memuat halaman…</p>}
      <canvas
        ref={canvas}
        hidden={drawing}
        aria-label={title + " · halaman " + number}
      />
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
