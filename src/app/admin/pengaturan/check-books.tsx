"use client";
import { useState } from "react";
export default function CheckBooks() {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setMessage("");
          try {
            const response = await fetch("/api/admin/check-books", {
              cache: "no-store",
            });
            if (!response.ok) throw Error();
            const { count, failed } = await response.json();
            setMessage(
              !count
                ? "Belum ada ebook terbit."
                : failed.length
                  ? "Periksa file · " + failed.join(", ")
                  : count + " ebook terbit · berkas dapat dibaca.",
            );
          } catch {
            setMessage(
              "Pemeriksaan gagal. Periksa koneksi dan sesi superadmin.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Memeriksa…" : "Periksa file ebook terbit"}
      </button>
      <p role="status">{message}</p>
      <small>
        Memeriksa keberadaan file, awal PDF dan integritas berkas yang disimpan
        di database. Isi buku tetap perlu ditinjau.
      </small>
    </div>
  );
}
