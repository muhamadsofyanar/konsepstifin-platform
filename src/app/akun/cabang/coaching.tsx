"use client";
import Link from "next/link";
import { useState } from "react";
import { coach } from "@/lib/growth-insights";
import ui from "../../components/growth.module.css";
type Entry = {
  name: string;
  code: string;
  tasks: number;
  clients: number;
  recruits: number;
  last: string;
};
export default function Coaching({
  rows,
  month,
}: {
  rows: Entry[];
  month: string;
}) {
  const [filter, set] = useState("all"),
    [message, say] = useState("");
  const [query, search] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const needle = query.trim().toLocaleLowerCase("id-ID");
  if (!rows.length)
    return <p>Belum ada akun promotor tertaut di cabang ini.</p>;
  const matching = rows.filter((r) =>
    [r.name, r.code].some((value) =>
      value.toLocaleLowerCase("id-ID").includes(needle),
    ),
  );
  const list = matching
    .filter(
      (r) =>
        filter === "all" ||
        (filter === "empty"
          ? !r.tasks
          : filter === "clients"
            ? r.tasks && !r.clients
            : r.clients && !r.recruits),
    )
    .sort(
      (a, b) =>
        a.last.localeCompare(b.last) ||
        a.tasks - b.tasks ||
        a.name.localeCompare(b.name),
    );
  return (
    <section className={ui.board}>
      <small>PEMBINAAN · {month}</small>
      <h3>Siapa yang perlu didampingi?</h3>
      <p>
        {rows.filter((r) => !r.tasks).length} dari {rows.length} promotor belum
        mencatat agenda. Tanyakan kendalanya sebelum menilai aktivitas di
        lapangan.
      </p>
      <p>
        <Link href="/akun/cabang/pembinaan">Lihat pembinaan mingguan →</Link>
      </p>
      <label>
        Cari promotor
        <input
          type="search"
          value={query}
          placeholder="Nama atau kode promotor"
          onChange={(e) => {
            search(e.target.value);
            say("");
          }}
        />
      </label>
      <label>
        Prioritas
        <select
          value={filter}
          onChange={(e) => {
            set(e.target.value);
            say("");
          }}
        >
          <option value="all">Semua · catatan terlama dahulu</option>
          <option value="empty">
            Belum ada catatan · {matching.filter((r) => !r.tasks).length}
          </option>
          <option value="clients">
            Belum mencatat prospek tes ·{" "}
            {matching.filter((r) => r.tasks && !r.clients).length}
          </option>
          <option value="recruits">
            Sudah prospek tes, belum rekrutmen ·{" "}
            {matching.filter((r) => r.clients && !r.recruits).length}
          </option>
        </select>
      </label>
      <output>{message || list.length + " promotor"}</output>
      {(query || filter !== "all") && (
        <div className={ui.actions}>
          {!list.length && <span>Tidak ada promotor yang cocok.</span>}
          <button
            type="button"
            onClick={() => {
              search("");
              set("all");
              say("");
            }}
          >
            Tampilkan semua promotor
          </button>
        </div>
      )}
      {list.map((r) => {
        const [title, body] = coach(r.tasks, r.clients, r.recruits);
        const draft = "Assalamu’alaikum, " + r.name + ". " + body;
        return (
          <details key={r.code}>
            <summary>
              {r.name} · {title} <small>{r.code}</small>
            </summary>
            <p>
              {r.tasks} kegiatan · Terakhir {r.last || "belum tercatat"}
            </p>
            <textarea
              aria-label={"Pesan untuk " + r.name}
              value={drafts[r.code] ?? draft}
              onChange={(e) => {
                const text = e.target.value;
                setDrafts((old) => ({ ...old, [r.code]: text }));
                say("");
              }}
              rows={3}
            />
            <button
              type="button"
              onClick={async (e) => {
                const field =
                  e.currentTarget.parentElement?.querySelector("textarea");
                try {
                  await navigator.clipboard.writeText(field?.value ?? draft);
                  say("Pesan untuk " + r.name + " disalin.");
                } catch {
                  field?.select();
                  say("Salin teks pilihan secara manual.");
                }
              }}
            >
              Salin pesan pembinaan
            </button>
          </details>
        );
      })}
    </section>
  );
}
