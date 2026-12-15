"use client";
import { useRef, useState } from "react";
import { action } from "../belajar/ui";
import Link from "next/link";

export default function FreeAccess({
  id,
  contact,
  path,
}: {
  id: number;
  contact?: { name: string; phone: string };
  path: string;
}) {
  const key = useRef(""),
    lock = useRef(false);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  if (!contact?.name?.trim() || !contact.phone?.trim() || error)
    return (
      <div>
        {error && <p role="alert">{error}</p>}
        <Link className="lr-button" href={path + "?checkout=1"}>
          {error ? "Periksa akses" : "Lengkapi data untuk akses gratis"} →
        </Link>
      </div>
    );
  async function activate() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      key.current ||= crypto.randomUUID();
      const result = await action({
        action: "checkout",
        productId: id,
        key: key.current,
        expectedPrice: 0,
        quickFree: true,
        name: contact!.name,
        phone: contact!.phone,
      });
      if (!result.free) throw Error("Periksa status akses di Pembelian saya.");
      window.location.assign("/belajar/kelas/" + id);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Periksa akses sebelum mencoba lagi.",
      );
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <button
      type="button"
      className="lr-button"
      disabled={busy}
      onClick={activate}
    >
      {busy ? "Mengaktifkan…" : "Aktifkan gratis & buka →"}
    </button>
  );
}
