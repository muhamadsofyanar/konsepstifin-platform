"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { calendarFile } from "@/lib/reminder24";
import ui from "../components/operations.module.css";
const labels: Record<string, string> = {
  baru: "Diterima",
  mencari_promotor: "Mencari promotor",
  ditawarkan: "Menunggu promotor",
  diklaim: "Promotor ditugaskan",
  dijadwalkan: "Terjadwal",
  selesai: "Selesai",
  ditutup: "Ditutup",
  dihubungi: "Dihubungi",
  konsultasi: "Konsultasi",
  mengikuti_preview: "Mengikuti preview",
  mengikuti_wsl: "Mengikuti WSL",
  aktivasi: "Aktivasi",
};
export type ServiceRequest = {
  id: string;
  service: string;
  status: string;
  created: string;
  scheduled: string | null;
};
function completed(r: ServiceRequest) {
  return ["selesai", "ditutup"].includes(r.status);
}
function time(r: ServiceRequest) {
  return r.status === "dijadwalkan" && r.scheduled
    ? Date.parse(r.scheduled)
    : NaN;
}
function format(t: number) {
  return (
    new Date(t).toLocaleString("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }) + " WIB"
  );
}
export function nextStep(r: ServiceRequest, now: number) {
  if (r.status === "selesai")
    return "Layanan ditandai selesai. Jika masih ada pertanyaan, hubungi admin dengan nomor KSF.";
  if (r.status === "ditutup")
    return "Permintaan sudah ditutup. Tanyakan alasannya kepada admin sebelum mengajukan lagi.";
  if (r.status === "dijadwalkan")
    return time(r) >= now
      ? "Pastikan lokasi dan waktu bersama tim sebelum berangkat."
      : "Periksa jadwal dan konfirmasi status terbaru kepada tim.";
  if (["baru", "mencari_promotor", "ditawarkan"].includes(r.status))
    return "Tim sedang memproses pengajuan. Pastikan nomor di profil bisa dihubungi. Anda tidak perlu mengajukan ulang.";
  return "Simpan nomor KSF untuk menanyakan langkah berikutnya kepada tim.";
}
export default function Requests({
  rows,
  now,
}: {
  rows: ServiceRequest[];
  now: number;
}) {
  const [clock, tick] = useState(now),
    [query, search] = useState(""),
    [view, choose] = useState(0),
    [notice, say] = useState(""),
    [limit, more] = useState(5);
  useEffect(() => {
    const update = () => tick(Date.now());
    const id = setInterval(update, 30000);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", update);
    };
  }, []);
  const future = (r: ServiceRequest) => time(r) >= clock;
  const groups = [
    ["Semua", () => true],
    ["Dalam proses", (r: ServiceRequest) => !completed(r)],
    ["Jadwal mendatang", future],
    ["Selesai atau ditutup", completed],
  ] as const;
  const matches = rows.filter((r) =>
    ("KSF-" + r.id + " " + r.service)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const visible = matches
    .filter(groups[view][1])
    .sort(
      (a, b) =>
        (future(a) ? time(a) : Infinity) - (future(b) ? time(b) : Infinity),
    );
  function save(r: ServiceRequest, clickedAt:number) {
    if (!r.scheduled || time(r) < clickedAt) {
      tick(clickedAt);
      return;
    }
    try {
      const text = calendarFile(
        r.scheduled,
        crypto.randomUUID(),
        new Date(),
        "service",
      );
      const url = URL.createObjectURL(
        new Blob([text], { type: "text/calendar;charset=utf-8" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "jadwal-stifin.ics";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      say(
        "Impor berkas kalender satu kali. Jika jadwal berubah, hapus pengingat lama dan unduh ulang.",
      );
    } catch {
      say("Kalender tidak tersedia. Catat jadwal secara manual.");
    }
  }
  return (
    <div className={ui.panel}>
      <label>
        Cari layanan atau nomor KSF
        <input
          type="search"
          value={query}
          placeholder="Contoh KSF-123"
          onChange={(e) => {
            search(e.target.value);
            more(5);
          }}
        />
      </label>
      <div className={ui.actions}>
        {groups.map(([title, test], i) => (
          <button
            type="button"
            key={title}
            aria-pressed={view === i}
            onClick={() => {
              choose(i);
              more(5);
            }}
          >
            {title} · {matches.filter(test).length}
          </button>
        ))}
      </div>
      <small>
        Hingga 50 permintaan yang diajukan saat masuk ke akun ini. Jadwal
        mendatang ditampilkan lebih dulu.
      </small>
      {notice && <p role="status">{notice}</p>}
      {!visible.length && (
        <div>
          <p>Tidak ada permintaan yang cocok.</p>
          <button
            type="button"
            onClick={() => {
              choose(0);
              search("");
              more(5);
            }}
          >
            Tampilkan semua permintaan
          </button>
        </div>
      )}
      {visible.slice(0, limit).map((r, i) => (
        <div key={r.id} className={ui.item}>
          <div className={ui.top}>
            <strong>
              {r.service} · KSF-{r.id}
            </strong>
            <span className={ui.pill}>
              {labels[r.status] ?? "Dalam proses"}
            </span>
          </div>
          {Number.isFinite(time(r)) && (
            <b>
              {!i && future(r) ? "Jadwal terdekat" : "Jadwal"} ·{" "}
              {format(time(r))}
            </b>
          )}
          <small>Diajukan {r.created}</small>
          <p>{nextStep(r, clock)}</p>
          <div className={ui.actions}>
            {future(r) && (
              <button type="button" onClick={() => save(r, Date.now())}>
                Unduh pengingat kalender
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText("KSF-" + r.id);
                  say("Nomor KSF-" + r.id + " disalin.");
                } catch {
                  say("Salin nomor KSF-" + r.id + " secara manual.");
                }
              }}
            >
              Salin nomor KSF
            </button>
            <Link href="/akun/pesan">Ruang ngobrol</Link>
          </div>
        </div>
      ))}
      {limit < visible.length && (
        <button type="button" onClick={() => more(limit + 5)}>
          Tampilkan lebih banyak ({visible.length - limit})
        </button>
      )}
    </div>
  );
}
