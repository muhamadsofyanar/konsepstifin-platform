"use client";

import { useEffect, useState } from "react";

const endpoint = "/api/admin/members";

export default function ContactSync({
  onChange,
}: { onChange?: (value: boolean) => void } = {}) {
  const [active, setActive] = useState<boolean>();
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint + "?contactSync=1", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok || typeof data.active !== "boolean") throw Error();
        if (!controller.signal.aborted) setActive(data.active);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setMessage("Status belum terbaca. Muat ulang halaman.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, []);

  async function toggle() {
    if (busy || active === undefined) return;
    const reason = active
      ? "Jeda sinkronisasi kontak"
      : "Aktifkan sinkronisasi kontak";
    if (
      !confirm(
        active
          ? "Jeda sinkronisasi? Kampanye di Mailketing yang sudah berjalan tetap aktif."
          : "Sinkronkan kontak terverifikasi yang memberi izin ke semua list tujuan aktif? Autoresponder Mailketing dapat langsung mengirim email.",
      )
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: active ? "pause" : "resume",
          confirmed: true,
          reason,
        }),
      });
      const result = await res.json();
      if (!res.ok) {
        setMessage(result.message || "Pengaturan belum disimpan.");
        return;
      }
      setActive(!active);
      onChange?.(!active);
      setMessage(
        active
          ? "Sinkronisasi dijeda."
          : "Pengaturan tersimpan. Cek hasil di Kesehatan email.",
      );
    } catch {
      setActive(undefined);
      setMessage("Status belum pasti. Muat ulang halaman untuk memeriksa.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="portal-card" id="mailketing">
      <h2>Sinkronisasi kontak</h2>
      <p role="status">
        <strong>
          {active === undefined
            ? busy
              ? "Memuat…"
              : "Status belum tersedia"
            : active
              ? "Aktif"
              : "Nonaktif"}
        </strong>{" "}
        {message}
      </p>
      <p>
        Member dengan email terverifikasi dan izin pemasaran akan masuk ke list
        yang dipilih di bawah. Seri edukasi 90 hari diatur terpisah.
      </p>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          alignItems: "center",
        }}
      >
        <button
          type="button"
          className="portal-primary"
          disabled={busy || active === undefined}
          onClick={toggle}
        >
          {active ? "Jeda sinkronisasi" : "Aktifkan sinkronisasi"}
        </button>
        <a href="/admin/member?segment=mail">Kesehatan email →</a>
        <a href="#integrasi">Pengirim dan koneksi</a>
      </div>
    </section>
  );
}
