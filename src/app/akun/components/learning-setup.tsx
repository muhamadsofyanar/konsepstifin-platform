"use client";
import { useState } from "react";
import { choices } from "@/lib/reading-choice";
import { goals } from "@/lib/member-study";
import { readingProfile } from "../study/profile";
import styles from "./personal.module.css";

export default function LearningSetup({
  goal,
  code,
  weekly,
  initialOpen,
  onSaved,
}: {
  goal: string;
  code: string;
  weekly: string;
  initialOpen: boolean;
  onSaved: (choice?: string) => void;
}) {
  const [open, toggle] = useState(initialOpen),
    [focus, choose] = useState(goal),
    [reading, pick] = useState(code),
    [days, target] = useState(weekly);
  const [status, say] = useState(""),
    [busy, block] = useState(false);
  async function save(skip = false) {
    if (busy) return;
    block(true);
    say("");
    try {
      const res = await fetch("/api/account/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          skip
            ? { skip: true }
            : {
                goal: focus,
                reading: reading === code ? undefined : reading,
                weekly: days,
              },
        ),
      });
      if (!res.ok || !(await res.json()).saved) throw Error();
      toggle(false);
      onSaved(skip ? undefined : reading);
    } catch {
      say("Pilihan belum tersimpan. Coba lagi saat koneksi tersedia.");
    } finally {
      block(false);
    }
  }
  return (
    <section className={styles.setup} aria-label="Pilihan belajar">
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        onClick={() => {
          toggle(!open);
          say("");
        }}
      >
        <span>
          {open ? "Apa yang ingin Anda pelajari?" : "Fokus belajar · " + goal}
        </span>
        <span>{open ? "Tutup" : "Ubah"}</span>
      </button>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <p>
            Sesuaikan latihan dan rekomendasi. Anda boleh melewati langkah ini.
          </p>
          <fieldset disabled={busy}>
            <legend>Minat utama</legend>
            <div className={styles.tags}>
              {goals.map((g) => (
                <button
                  type="button"
                  key={g}
                  aria-pressed={focus === g}
                  onClick={() => choose(g)}
                >
                  {g === "Promotor" ? "Mengenal profesi promotor" : g}
                </button>
              ))}
            </div>
            <div className={styles.fields}>
              <label>
                Sudah pernah tes STIFIn?
                <select
                  value={
                    reading === "untested" || !reading ? reading : "tested"
                  }
                  onChange={(e) => pick(e.target.value)}
                >
                  <option value="">
                    {code ? "Hapus pilihan tipe" : "Lewati"}
                  </option>
                  <option value="untested">Belum</option>
                  <option value="tested">Sudah</option>
                </select>
              </label>
              {!!reading && reading !== "untested" && (
                <label>
                  Personal Genetic (opsional)
                  <select
                    value={reading}
                    onChange={(e) => pick(e.target.value)}
                  >
                    <option value="tested">Belum memilih tipe</option>
                    {choices.slice(3).map((c) => (
                      <option key={c} value={c}>
                        {c} · {readingProfile(c)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Target latihan
                <select value={days} onChange={(e) => target(e.target.value)}>
                  <option value="">Tanpa target</option>
                  {[1, 3, 5, 7].map((n) => (
                    <option key={n} value={n}>
                      {n} hari dalam 7 hari
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p>
              Pilihan tipe juga diperbarui di profil untuk saran bacaan. Hasil
              tes resmi dan status akun tetap sama.
            </p>
            <button className={styles.save}>
              {busy ? "Menyimpan…" : "Simpan pilihan"}
            </button>
            {initialOpen && (
              <button type="button" onClick={() => void save(true)}>
                Lewati dulu
              </button>
            )}
          </fieldset>
          {status && <p role="alert">{status}</p>}
        </form>
      )}
    </section>
  );
}
