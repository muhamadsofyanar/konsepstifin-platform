"use client";
import { useState } from "react";
import styles from "./campaign-results.module.css";

type Row = {
  campaign: string;
  channel: string;
  requests: number;
  contacted: number;
  closed: number;
};
const rate = (r: Row) => (r.requests > 0 ? r.closed / r.requests : 0);

export function filterCampaigns(
  rows: Row[],
  channel: string,
  order: string,
  query: string,
) {
  const score = (r: Row) =>
    order === "rate" ? rate(r) : order === "closed" ? r.closed : r.requests;
  return rows
    .filter(
      (r) =>
        (!channel || channel === r.channel) &&
        r.campaign.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        score(b) - score(a) ||
        b.requests - a.requests ||
        a.campaign.localeCompare(b.campaign, "id"),
    );
}

export default function CampaignResults({ rows }: { rows: Row[] }) {
  const [channel, choose] = useState("");
  const [order, sort] = useState("requests");
  const [query, search] = useState("");
  const results = filterCampaigns(rows, channel, order, query);
  const total = results.reduce((sum, row) => sum + row.requests, 0);
  const closed = results.reduce((sum, row) => sum + row.closed, 0);
  return (
    <div className={styles.report}>
      <div>
        <label>
          Cari kampanye
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label>
          Kanal
          <select value={channel} onChange={(e) => choose(e.target.value)}>
            <option value="">Semua kanal</option>
            {[...new Set(rows.map((r) => r.channel))].sort().map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label>
          Urutkan
          <select value={order} onChange={(e) => sort(e.target.value)}>
            <option value="requests">Pengajuan terbanyak</option>
            <option value="closed">Closing terbanyak</option>
            <option value="rate">Konversi tertinggi</option>
          </select>
        </label>
      </div>
      <p role="status">
        {results.length
          ? results.length +
            " baris pilihan · " +
            total +
            " pengajuan · " +
            closed +
            " closing"
          : "Tidak ada yang cocok."}
      </p>
      {(query || channel || order !== "requests") && (
        <button
          type="button"
          onClick={() => {
            search("");
            choose("");
            sort("requests");
          }}
        >
          Hapus filter dan urutan
        </button>
      )}
      <ol>
        {results.map((r) => (
          <li key={JSON.stringify([r.campaign, r.channel])}>
            <small>{r.channel}</small>
            <strong>{r.campaign || "Tanpa nama"}</strong>
            <span>
              {r.requests} pengajuan · {r.contacted} dihubungi · {r.closed}{" "}
              closing
            </span>
            {r.requests > 0 ? (
              <>
                <progress
                  aria-label={"Konversi " + r.campaign + " " + r.channel}
                  max={r.requests}
                  value={r.closed}
                />
                Konversi{" "}
                {rate(r).toLocaleString("id-ID", {
                  style: "percent",
                  maximumFractionDigits: 1,
                })}
              </>
            ) : (
              "Konversi belum tersedia"
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
