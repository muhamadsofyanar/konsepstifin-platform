"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import type { Mark } from "@/lib/member-study";
export function useMarks(lesson?: number) {
  const [marks, set] = useState<Mark[]>([]),
    [state, status] = useState<"loading" | "ready" | "failed">("loading"),
    [busy, block] = useState(false),
    [error, say] = useState(""),
    [attempt, retry] = useState(0);
  const [features, configure] = useState({ email: false, analytics: false });
  const writing = useRef<Promise<void> | null>(null);
  const pageVersion = useRef(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/account/study" + (lesson ? "?lesson=" + lesson : ""), {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
        if (!Array.isArray(data.marks)) throw Error();
        if (!controller.signal.aborted) {
          configure({
            email: data.features?.email === true,
            analytics: data.features?.analytics === true,
          });
          set(data.marks);
          status("ready");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) status("failed");
      });
    return () => controller.abort();
  }, [lesson, attempt]);
  const save = useCallback(
    async (kind: string, id: string | number, value: string) => {
      if (state !== "ready") return false;
      if (kind === "page") {
        // Keep only the newest rendered page behind an in-flight write.
        const version = ++pageVersion.current;
        if (writing.current) await writing.current;
        if (version !== pageVersion.current) return false;
      } else if (writing.current) return false;
      let release!: () => void;
      writing.current = new Promise<void>(resolve => { release = resolve; });
      block(true);
      say("");
      const mark = { kind, target: String(id), value };
      try {
        const r = await fetch("/api/account/study", {
          method: "PUT",
          keepalive: kind === "page",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(mark),
        });
        if (!r.ok || !(await r.json()).saved) throw Error();
        set((old) => [
          ...(value ? [mark] : []),
          ...old.filter((m) => m.kind !== kind || m.target !== mark.target),
        ]);
        return true;
      } catch {
        say("Belum tersimpan. Periksa koneksi dan coba lagi.");
        return false;
      } finally {
        writing.current = null;
        release();
        block(false);
      }
    },
    [state],
  );
  return {
    marks,
    features,
    state,
    busy,
    error,
    save,
    again: () => {
      status("loading");
      retry((n) => n + 1);
    },
    get: (kind: string, id: string | number) =>
      marks.find((m) => m.kind === kind && m.target === String(id))?.value ||
      "",
  };
}
