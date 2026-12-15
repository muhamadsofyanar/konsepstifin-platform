"use client";
import { workbook } from "@/lib/workbook";
import { useState } from "react";
export default function Workbook({
  id,
  title,
  refresh,
}: {
  id: number;
  title: string;
  refresh: () => void;
}) {
  const [busy, lock] = useState(false),
    [message, notify] = useState("");
  const items = workbook(title);
  if (!items) return null;
  async function publish() {
    if (
      busy ||
      !confirm(
        "Terbitkan latihan pilihan sampai tersedia 7 materi berisi di " +
          title +
          "? Peserta dapat langsung membaca latihan. Draf dan materi wajib tetap sama.",
      )
    )
      return;
    lock(true);
    try {
      const r = await fetch("/api/admin/workbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, title }),
      });
      const d = await r.json();
      notify(d.message);
      if (r.ok) refresh();
    } catch {
      notify("Periksa daftar materi sebelum mencoba lagi.");
    } finally {
      lock(false);
    }
  }
  return (
    <details>
      <summary>Tinjau latihan tambahan untuk {title}</summary>
      <p>
        Tambahkan sebagai pelajaran pilihan hingga tujuh materi berisi. Judul
        yang sudah ada dilewati. Periksa draf lama agar isi tidak berulang.
      </p>
      {items.map(([label, body]) => (
        <div key={label}>
          <b>{label}</b>
          <p>{body}</p>
        </div>
      ))}
      <button type="button" disabled={busy} onClick={publish}>
        Terbitkan latihan pilihan
      </button>
      <p role="status">{message}</p>
    </details>
  );
}
