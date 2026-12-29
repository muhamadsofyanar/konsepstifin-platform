"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import ui from "./horizon.module.css";

const paths = {
  calendar: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4",
  chart: "M4 4v16h17M9 16v-4m5 4V6m5 10V9",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  person: "M15 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M4 21a7.5 7.5 0 0 1 15 0",
  chat: "M21 11a9 8 0 0 1-12 8l-6 2 1-6a9 8 0 1 1 17-4ZM8 10h8m-8 4h5",
  ticket: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM14 6v2m0 3v2m0 3v2",
  wallet: "M20 8H4a2 2 0 0 1 0-4h13v4M2 6v12q0 2 2 2h16V8m0 4h-5v4h5",
  send: "M3 10 21 3l-7 18-3-8zM11 13 21 3",
};
export type Option = [name: string, url: string, icon: keyof typeof paths];
const subscribe = (update: () => void) => {
  window.addEventListener("storage", update);
  window.addEventListener("dockchange", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("dockchange", update);
  };
};
export function resolveDock(raw: string | null, items: Option[]) {
  try {
    const urls: unknown = JSON.parse(raw || "null");
    if (
      Array.isArray(urls) &&
      urls.length === 4 &&
      new Set(urls).size === 4 &&
      urls.every((url) => items.some((i) => i[1] === url))
    )
      return urls.map((url) => items.find((i) => i[1] === url)!);
  } catch {}
  return items.slice(0, 4);
}
export default function Dock({
  scope,
  items,
}: {
  scope: string;
  items: Option[];
}) {
  const key = "ks.dock.1." + scope;
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
  const current = resolveDock(raw, items);
  const [draft, edit] = useState<string[] | null>(null);
  const [message, say] = useState("");
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(draft));
      window.dispatchEvent(new Event("dockchange"));
      edit(null);
      say("Pintasan tersimpan di browser ini.");
    } catch {
      say("Browser tidak mengizinkan penyimpanan.");
    }
  }
  return (
    <section className={ui.dock} aria-label="Pintasan saya">
      <div>
        {scope!=="peserta"&&<strong>Pintasan saya</strong>}
        <button
          type="button"
          aria-expanded={!!draft}
          onClick={() => {
            say("");
            edit(draft ? null : current.map((i) => i[1]));
          }}
        >
          {draft ? "Batal" : "Atur pintasan"}
        </button>
      </div>
      {draft ? (
        <div className={ui.edit}>
          <small>
            Pilih 4 sesuai urutan yang diinginkan. Berlaku untuk peran ini di
            browser ini.
          </small>
          {items.map(([name, url]) => {
            const pos = draft.indexOf(url);
            return (
              <button
                type="button"
                key={url}
                aria-pressed={pos >= 0}
                disabled={pos < 0 && draft.length === 4}
                onClick={() => {
                  say("");
                  edit(
                    pos < 0 ? [...draft, url] : draft.filter((v) => v !== url),
                  );
                }}
              >
                {pos < 0 ? "+" : pos + 1} · {name}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => edit(items.slice(0, 4).map((i) => i[1]))}
          >
            Urutan awal
          </button>
          <button type="button" disabled={draft.length !== 4} onClick={save}>
            Simpan ({draft.length}/4)
          </button>
        </div>
      ) : (
        <nav>
          {current.map(([name, url, icon]) => (
            <Link key={url} href={url}>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={paths[icon]} />
              </svg>
              {name}
            </Link>
          ))}
        </nav>
      )}
      <small role="status">{message}</small>
    </section>
  );
}
