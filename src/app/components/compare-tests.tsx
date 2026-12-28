"use client";
import Link from "next/link";
import { useState } from "react";
import { formatRupiah } from "@/lib/catalog-presentation";
import type { TestOffer } from "@/lib/conversion-plan";
import ui from "./compare-tests.module.css";

export default function CompareTests({ offers }: { offers: TestOffer[] }) {
  const [pair, setPair] = useState([0, 1]);
  if (offers.length < 2) return null;
  const picks = pair.every((i) => offers[i]) ? pair : [0, 1];
  const [a, b] = picks.map((i) => offers[i]);
  const difference = Math.abs(a.price - b.price);
  function pick(side: number, value: number) {
    const next = [...picks];
    if (next[1 - side] === value) next[1 - side] = next[side];
    next[side] = value;
    setPair(next);
  }
  return (
    <details className={ui.compare}>
      <summary>Bandingkan dua paket</summary>
      <div className={ui.columns}>
        {picks.map((index, side) => {
          const item = offers[index];
          return (
            <div key={side}>
              <label>
                Paket {side === 0 ? "A" : "B"}
                <select
                  value={index}
                  onChange={(e) => pick(side, Number(e.target.value))}
                >
                  {offers.map((o, i) => (
                    <option key={i} value={i}>
                      {o.count} orang
                      {offers.some(
                        (other) => other !== o && other.count === o.count,
                      )
                        ? " · " + o.title
                        : ""}
                    </option>
                  ))}
                </select>
              </label>
              <strong>{item.title}</strong>
              <span>{item.count} peserta</span>
              <small>Total paket</small>
              <b>{formatRupiah(item.price)}</b>
              <small>Rata-rata per peserta</small>
              <b>{formatRupiah(Math.round(item.price / item.count))}</b>
              <Link
                aria-label={"Lihat " + item.title}
                href={
                  "/produk/layanan/" +
                  item.key +
                  (item.scheme
                    ? "?paket=" + encodeURIComponent(item.scheme)
                    : "")
                }
              >
                Lihat paket →
              </Link>
            </div>
          );
        })}
      </div>
      <p role="status">
        {difference
          ? "Total paket " +
            (a.price < b.price ? "A" : "B") +
            " lebih rendah " +
            formatRupiah(difference) +
            "."
          : "Total kedua paket sama."}{" "}
        {a.count === b.count
          ? "Jumlah peserta sama."
          : "Selisih kapasitas " + Math.abs(a.count - b.count) + " peserta."}
      </p>
      <small>
        Rata-rata dibulatkan dan mencakup peserta bonus jika ada. Pembayaran
        mengikuti total paket. Tim akan mengonfirmasi harga dan jadwal.
      </small>
    </details>
  );
}
