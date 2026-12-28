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
  days?: number;
  registrations?: number | null;
  orders?: number | null;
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
  const categories = [
    { key: "all", label: "Semua · catatan terlama dahulu", test: () => true },
    { key: "empty", label: "Belum ada catatan", test: (r: Entry) => !r.tasks },
    {
      key: "clients",
      label: "Belum mencatat prospek tes",
      test: (r: Entry) => r.tasks > 0 && !r.clients,
    },
    {
      key: "recruits",
      label: "Sudah prospek tes, belum rekrutmen",
      test: (r: Entry) => r.clients > 0 && !r.recruits,
    },
    {
      key: "review",
      label: "Ada agenda tanpa pendaftaran referral",
      test: (r: Entry) => r.tasks > 0 && r.registrations === 0,
    },
    {
      key: "referral",
      label: "Ada pendaftaran referral",
      test: (r: Entry) => Number(r.registrations) > 0,
    },
    {
      key: "orders",
      label: "Ada penerimaan digital",
      test: (r: Entry) => Number(r.orders) > 0,
    },
  ];
  const list = matching
    .filter((categories.find((c) => c.key === filter) ?? categories[0]).test)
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
      <p>
        Bandingkan agenda mandiri dengan pendaftaran referral dan pesanan
        digital yang menerima pembayaran. Pesanan bisa baru dibayar sebagian.
        Jumlah tes per promotor belum tersedia.
      </p>
      {rows.some((r) => r.registrations == null || r.orders == null) && (
        <p role="status">
          Sebagian data digital belum tersedia (—). Filter digital hanya
          menghitung data yang tersedia.
        </p>
      )}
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
          {categories.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label} · {matching.filter(c.test).length}
            </option>
          ))}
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
              {r.name} · {title}
              <small>
                {r.code} · {r.days ?? "—"} hari kegiatan ·{" "}
                {r.registrations ?? "—"} pendaftaran · {r.orders ?? "—"} pesanan
                dengan penerimaan
              </small>
            </summary>
            <p>
              {r.tasks} kegiatan · Terakhir {r.last || "belum tercatat"}
            </p>
            <p>
              Prospek tes · {r.clients} kegiatan. Rekrutmen · {r.recruits}{" "}
              kegiatan.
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
