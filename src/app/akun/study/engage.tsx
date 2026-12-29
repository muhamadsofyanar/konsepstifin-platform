"use client";
import { useState } from "react";
import type { useMarks } from "./use-marks";
import css from "./study.module.css";
type Store = ReturnType<typeof useMarks>;
export function measure(store: Store, event: string) {
  if (
    !store.features.analytics ||
    !store.get("goal", "metrics") ||
    navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl
  )
    return;
  void fetch("/api/account/study/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event }),
    keepalive: true,
  }).catch(() => {});
}
export function Preferences({ store }: { store: Store }) {
  const reminder = !!store.get("goal", "reminder"),
    metrics = !!store.get("goal", "metrics");
  return (
    <>
      {(store.features.email || reminder) && (
        <label>
          <input
            type="checkbox"
            checked={reminder}
            disabled={store.busy}
            onChange={() =>
              void store.save("goal", "reminder", reminder ? "" : "1")
            }
          />
          Ingatkan lewat email setiap Senin pukul 19.00 WIB jika saya belum
          latihan hari itu.
        </label>
      )}
      {(store.features.analytics || metrics) && (
        <label>
          <input
            type="checkbox"
            checked={metrics}
            disabled={store.busy}
            onChange={() =>
              void store.save("goal", "metrics", metrics ? "" : "1")
            }
          />
          Izinkan penghitungan aktivitas belajar melalui PostHog tanpa nama,
          tipe, atau isi catatan.
        </label>
      )}
    </>
  );
}
export function ShareFree({
  path,
  title,
  store,
}: {
  path: string;
  title: string;
  store: Store;
}) {
  const [status, tell] = useState("");
  async function share() {
    const url = new URL(path, window.location.origin).href;
    try {
      if (navigator.share) {
        await navigator.share({
          title,
          text: "Bacaan gratis dari KonsepSTIFIn · " + title,
          url,
        });
        tell("Menu berbagi dibuka.");
      } else {
        await navigator.clipboard.writeText(url);
        tell("Tautan publik disalin.");
      }
      measure(store, "free_share");
    } catch (e) {
      if ((e as Error).name !== "AbortError") tell(url);
    }
  }
  return (
    <div className={css.share}>
      <button type="button" aria-label={"Bagikan " + title} onClick={share}>
        Bagikan ↗
      </button>
      {status.startsWith("https:") || status.startsWith("http:") ? (
        <input
          aria-label="Salin tautan publik"
          readOnly
          onFocus={(e) => e.target.select()}
          value={status}
        />
      ) : (
        status && <small role="status">{status}</small>
      )}
    </div>
  );
}
