"use client";
import { useEffect } from "react";
import Link from "next/link";
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const code = error.digest?.match(/^[a-z0-9-]{1,50}$/i)?.[0];
  useEffect(() => {
    console.error("ks.page.failure", code || "client");
  }, [code]);
  return (
    <main style={{ padding: 24, maxWidth: 640, margin: "auto" }}>
      <h1>Halaman belum bisa dibuka</h1>
      <p>
        Jika Anda baru memesan, periksa riwayat sebelum mengulang pembayaran.
      </p>
      <p>
        <Link href="/belajar?tab=orders">Periksa pembelian saya</Link> ·{" "}
        <Link href="/akun">Kembali ke akun</Link>
      </p>
      <button type="button" onClick={reset} style={{ padding: 14 }}>
        Muat ulang bagian ini
      </button>
      {code && <p>Kode untuk tim bantuan · {code}</p>}
      <p>
        <Link href="/kontak">Hubungi tim bantuan</Link>
      </p>
    </main>
  );
}
