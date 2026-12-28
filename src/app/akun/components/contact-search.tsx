"use client";
import { useState } from "react";
import { findContacts } from "./find-contacts";
import LeadList from "./lead-list";
import ui from "./operations.module.css";
export default function ContactSearch() {
  const [data, set] = useState<Awaited<ReturnType<typeof findContacts>>>(null),
    [query, change] = useState(""),
    [page, go] = useState(1),
    [busy, lock] = useState(false),
    [error, fail] = useState(false);
  async function search(next: number) {
    if (busy || query.trim().length < 2) return;
    lock(true);
    fail(false);
    set(null);
    try {
      const result = await findContacts(query, next);
      set(result);
      go(next);
      fail(!result);
    } catch {
      fail(true);
    } finally {
      lock(false);
    }
  }
  return (
    <details>
      <summary>Cari di semua halaman kontak</summary>
      <section className={ui.panel}>
        <form
          className={ui.actions}
          onSubmit={(e) => {
            e.preventDefault();
            void search(1);
          }}
        >
          <label>
            Nama, kota, email atau telepon
            <input
              type="search"
              minLength={2}
              maxLength={100}
              autoComplete="off"
              disabled={busy}
              value={query}
              onChange={(e) => {
                change(e.target.value);
                set(null);
                fail(false);
              }}
            />
          </label>
          <button
            className={ui.primary}
            disabled={busy || query.trim().length < 2}
          >
            {busy ? "Mencari…" : "Cari semua"}
          </button>
        </form>
        <small>
          Pencarian mencakup semua kelompok yang ditugaskan kepada Anda. Ketik
          minimal dua karakter.
        </small>
        {error && (
          <p role="alert">
            Pencarian belum berhasil. Periksa sesi dan coba kembali.
          </p>
        )}
        {data && (
          <>
            <div className={ui.actions}>
              <strong role="status">{data.total} kontak ditemukan</strong>
              {page > 1 && (
                <button type="button" onClick={() => search(page - 1)}>
                  Sebelumnya
                </button>
              )}
              {page * 100 < data.total && (
                <button type="button" onClick={() => search(page + 1)}>
                  Berikutnya
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  set(null);
                  change("");
                }}
              >
                Bersihkan hasil
              </button>
            </div>
            {data.leads.length > 0 && <LeadList leads={data.leads} paged />}
          </>
        )}
      </section>
    </details>
  );
}
