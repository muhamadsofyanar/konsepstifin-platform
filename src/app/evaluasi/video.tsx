"use client";
import { useState, useEffect } from "react";
import Youtube from "../belajar/youtube";
import books from "@/lib/v15/books.json";
export type Media = {
  video: string;
  temporary: boolean;
  books: string[];
  objective: string;
};
export function Video({
  video,
  temporary,
}: Pick<Media, "video" | "temporary">) {
  return /^[\w-]{11}$/.test(video) ? (
    <div style={{ marginBlock: 16 }}>
      <strong>
        {temporary
          ? "Video contoh · Materi video sedang disiapkan"
          : "Video pembelajaran"}
      </strong>
      <iframe
        title={temporary ? "Video contoh" : "Video pembelajaran"}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        style={{
          width: "100%",
          aspectRatio: "16/9",
          border: 0,
          borderRadius: 14,
          display: "block",
          marginBlock: 10,
        }}
        src={"https://www.youtube-nocookie.com/embed/" + video}
      />
      <a
        href={"https://www.youtube.com/watch?v=" + video}
        target="_blank"
        rel="noreferrer"
      >
        Video tidak tampil? Buka YouTube ↗
      </a>
    </div>
  ) : (
    <p>Masukkan ID YouTube 11 karakter.</p>
  );
}
export default function Resource({
  p,
  l,
  show,
  bookmark,
}: {
  p: number;
  l: number;
  show: boolean;
  bookmark?: string;
}) {
  const [m, set] = useState<Media>();
  const [failed, fail] = useState(false),
    [attempt, retry] = useState(0);
  const url = "/api/v15?p=" + p + "&l=" + l;
  useEffect(() => {
    let alive = true;
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((v) => {
        if (alive && v && Array.isArray(v.books)) set(v);
        else if (alive) fail(true);
      })
      .catch(() => {
        if (alive) fail(true);
      });
    return () => {
      alive = false;
    };
  }, [url, attempt]);
  if (failed)
    return (
      <p role="alert">
        Lampiran materi belum termuat.{" "}
        <button
          onClick={() => {
            fail(false);
            retry((x) => x + 1);
          }}
        >
          Muat ulang lampiran
        </button>
      </p>
    );
  return m ? (
    <aside>
      {show &&
        (bookmark && /^[\w-]{11}$/.test(m.video) ? (
          <>
            <strong>
              {m.temporary
                ? "Video contoh · Materi video sedang disiapkan"
                : "Video pembelajaran"}
            </strong>
            <Youtube
              id={m.video}
              title={m.temporary ? "Video contoh" : "Video pembelajaran"}
              bookmark={bookmark}
            />
          </>
        ) : (
          <Video {...m} />
        ))}
      {m.objective && <p>{m.objective}</p>}
      {m.books.map((k) => (
        <p key={k}>
          <a href={url + "&book=" + k} target="_blank" rel="noreferrer">
            PDF · {books[k as keyof typeof books]} ↗
          </a>
        </p>
      ))}
    </aside>
  ) : null;
}
