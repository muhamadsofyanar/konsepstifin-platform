"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { conversion } from "@/lib/growth-insights";
import ui from "../../components/growth.module.css";
type Stats = {
  counts: Record<string, number>;
  available: number | null;
  paid?: { orders: number; buyers: number; net: number } | null;
};
export default function AffiliateSummary() {
  const [stats, set] = useState<Stats | null>(null),
    [error, fail] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/account/referral/activity", {
      cache: "no-store",
      signal: abort.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
        if (!abort.signal.aborted) set(data);
      })
      .catch(() => {
        if (!abort.signal.aborted) fail(true);
      });
    return () => abort.abort();
  }, []);
  const amount = (n: unknown) =>
    n == null
      ? "—"
      : Number(n).toLocaleString("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0,
        });
  if (!stats)
    return (
      <p role="status">
        {error
          ? "Ringkasan afiliasi belum tersedia. Tautan tetap dapat dibuka."
          : "Menghitung hasil referral…"}
      </p>
    );
  const c = stats.counts;
  return (
    <section className={ui.board}>
      <small>AFILIASI · SEJAK AWAL</small>
      <h2>Hasil dari tautan saya</h2>
      <div className={ui.grid}>
        {[
          [c.visits, "Kunjungan"],
          [c.registrations, "Pendaftaran"],
          [
            conversion(Number(c.registrations), Number(c.visits)),
            "Pendaftaran per kunjungan",
          ],
          [stats.paid?.buyers, "Pembeli unik"],
          [stats.paid?.orders, "Pesanan lunas"],
          [amount(stats.paid?.net), "Nilai pesanan lunas"],
        ].map(([n, label]) => (
          <Link className={ui.tile} key={label} href="/akun/mitra?tab=activity">
            <strong>{n ?? "—"}</strong>
            {label}
          </Link>
        ))}
        <Link className={ui.tile} href="/akun/mitra?tab=commissions">
          <strong>{amount(stats.available)}</strong>Komisi tersedia →
        </Link>
      </div>
      <small>
        Nilai penjualan mengecualikan simulasi, pembatalan dan pengembalian
        dana. Komisi mengikuti status pencairan. Tanda — berarti data belum
        tersedia atau belum ada pembagi.
      </small>
      <Link href="/akun/mitra?tab=products">
        Pilih produk untuk dibagikan →
      </Link>
    </section>
  );
}
