"use client";
import { useState } from "react";
import ui from "../../components/operations.module.css";

export type Member = {
  code: string;
  branch: string;
  branchName: string;
  name: string;
  days: number;
  previous: number;
  days30: number;
  latest: string;
  clients: number;
  recruits: number;
  members: number;
  customers: number;
};
const tracks = [
  ["clients", "Klien"],
  ["recruits", "Promotor"],
  ["members", "Member"],
  ["customers", "Customer"],
] as const;
const filters = [
  ["Semua", () => true],
  ["Tanpa catatan 30 hari", (r: Member) => r.days30 === 0],
  ["Tanpa catatan 7 hari", (r: Member) => r.days === 0],
  ["Hari tercatat berkurang", (r: Member) => r.days < r.previous],
  ["Mulai mencatat lagi", (r: Member) => r.days > 0 && !r.previous],
  ["Belum ada prospek tes", (r: Member) => r.days > 0 && !r.clients],
] as const;
function support(r: Member) {
  if (!r.days30)
    return "Apakah ada kendala untuk memulai lagi? Kita bisa menyiapkan satu langkah kecil bersama.";
  if (!r.days)
    return "Apa yang bisa saya bantu pekan ini? Jika ada kegiatan yang belum tercatat, mari periksa agendanya.";
  if (!r.clients)
    return "Apakah ada pertanyaan calon klien yang ingin kita bahas bersama?";
  if (!r.recruits)
    return "Adakah alumni yang tertarik mengenal jalur promotor? Saya bisa membantu menjelaskan tahapannya.";
  return "Kegiatan mana yang paling membantu pekan ini? Mari tentukan satu prioritas berikutnya.";
}
export default function Board({ rows }: { rows: Member[] }) {
  const [branch, setBranch] = useState(""),
    [query, search] = useState(""),
    [filter, pick] = useState(0),
    [sort, order] = useState("need");
  const [drafts, write] = useState<Record<string, string>>({}),
    [notice, say] = useState("");
  const branches = new Map(rows.map((r) => [r.branch, r.branchName]));
  const team = rows.filter((r) => !branch || r.branch === branch);
  const found = team.filter((r) =>
    (r.name + " " + r.code).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const list = found
    .filter(filters[filter][1])
    .sort(
      (a, b) =>
        (sort === "name"
          ? 0
          : sort === "recent"
            ? b.days - a.days
            : a.days - b.days || a.days30 - b.days30) ||
        a.name.localeCompare(b.name, "id"),
    );
  const active = team.filter((r) => r.days > 0).length,
    prior = team.filter((r) => r.previous > 0).length;
  const summary = [
    "Evaluasi 7 hari · " +
      (branches.get(branch) ?? "Semua cabang dalam penugasan"),
    active +
      " dari " +
      team.length +
      " promotor mencatat agenda, dibanding " +
      prior +
      " pada 7 hari sebelumnya.",
    ...tracks.map(
      ([key, label]) =>
        label + " · " + team.filter((r) => r[key] > 0).length + " promotor",
    ),
    "Berdasarkan catatan agenda mandiri. Hari ini masih berjalan.",
  ].join("\n");
  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      say(label + " disalin.");
    } catch {
      say("Pilih teks dan salin secara manual.");
    }
  }
  return (
    <section className={ui.panel}>
      <div className={ui.top}>
        <h2>Evaluasi tujuh hari</h2>
        <span className={ui.pill}>Termasuk hari ini · WIB</span>
      </div>
      <label>
        Cabang
        <select
          value={branch}
          onChange={(e) => {
            setBranch(e.target.value);
            pick(0);
            search("");
            say("");
          }}
        >
          <option value="">Semua cabang dalam penugasan</option>
          {[...branches].map(([code, name]) => (
            <option value={code} key={code}>
              {name} · {code}
            </option>
          ))}
        </select>
      </label>
      <div className={ui.stats}>
        <div className={ui.stat}>
          <b>
            {active}/{team.length}
          </b>
          Mencatat agenda
        </div>
        <div className={ui.stat}>
          <b>
            {prior}/{team.length}
          </b>
          7 hari sebelumnya
        </div>
        <div className={ui.stat}>
          <b>{team.length - active}</b>Belum tercatat 7 hari
        </div>
        <div className={ui.stat}>
          <b>{team.filter((r) => !r.days30).length}</b>Belum tercatat 30 hari
        </div>
      </div>
      <div className={ui.list}>
        {tracks.map(([key, label]) => {
          const n = team.filter((r) => r[key] > 0).length;
          return (
            <div key={key} className={ui.item}>
              <div className={ui.top}>
                <strong>Get {label}</strong>
                <span>
                  {n}/{team.length} promotor
                </span>
              </div>
              <progress
                aria-label={"Get " + label}
                max={team.length}
                value={n}
              />
            </div>
          );
        })}
      </div>
      <small>
        Ringkasan mengikuti pilihan cabang dan pemetaan akun aktif saat ini.
        Agenda mandiri tidak membuktikan jumlah tes atau penjualan. Tanyakan
        kendala sebelum menarik kesimpulan.
      </small>
      <details>
        <summary>Ringkasan untuk rapat tanpa nama promotor</summary>
        <p style={{ whiteSpace: "pre-line" }}>{summary}</p>
        <button type="button" onClick={() => copy(summary, "Ringkasan")}>
          Salin ringkasan
        </button>
      </details>
      <h2>Daftar pendampingan</h2>
      <div className={ui.actions}>
        <label>
          Cari nama atau kode
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label>
          Urutkan
          <select value={sort} onChange={(e) => order(e.target.value)}>
            <option value="need">Hari tercatat paling sedikit</option>
            <option value="recent">Hari tercatat terbanyak</option>
            <option value="name">Nama A–Z</option>
          </select>
        </label>
      </div>
      <div className={ui.actions}>
        {filters.map(([name, test], i) => (
          <button
            type="button"
            key={name}
            aria-pressed={filter === i}
            onClick={() => pick(i)}
          >
            {name} · {found.filter(test).length}
          </button>
        ))}
      </div>
      <div className={ui.top}>
        <strong>{list.length} promotor sesuai pilihan</strong>
        {(query || filter !== 0) && (
          <button
            type="button"
            onClick={() => {
              search("");
              pick(0);
            }}
          >
            Reset daftar
          </button>
        )}
      </div>
      <div role="status">{notice}</div>
      <div className={ui.list}>
        {list.map((r) => {
          const id = JSON.stringify([r.branch, r.code]);
          const message =
            drafts[id] ?? "Assalamu’alaikum, " + r.name + ". " + support(r);
          return (
            <div className={ui.item} key={id}>
              <small>
                {r.branchName} · {r.code}
              </small>
              <h3>{r.name}</h3>
              <span className={ui.pill + " " + (!r.days ? ui.warn : "")}>
                {r.days}/7 hari · Sebelumnya {r.previous}/7
              </span>
              <small>
                {r.days30}/30 hari · Terakhir{" "}
                {r.latest || "belum tercatat dalam 30 hari"}
              </small>
              <div className={ui.stats}>
                {tracks.map(([key, label]) => (
                  <div className={ui.stat} key={key}>
                    {label} · {r[key]}
                  </div>
                ))}
              </div>
              <details>
                <summary>Siapkan pesan pembinaan</summary>
                <label>
                  Pesan untuk {r.name}
                  <textarea
                    rows={5}
                    maxLength={1500}
                    value={message}
                    onChange={(e) => {
                      write({ ...drafts, [id]: e.target.value });
                      say("");
                    }}
                  />
                </label>
                <small>
                  Draf tersimpan selama halaman terbuka. Salin untuk ditinjau
                  sebelum mengirim sendiri.
                </small>
                <button
                  type="button"
                  disabled={!message.trim()}
                  onClick={() => copy(message, "Draf " + r.name)}
                >
                  Salin pesan
                </button>
              </details>
            </div>
          );
        })}
      </div>
    </section>
  );
}
