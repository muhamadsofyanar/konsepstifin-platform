"use client";
import { useState } from "react";
import ui from "./booking.module.css";
export function localDay(now: number, days = 0) {
  return new Date(now + 7 * 3600000 + days * 86400000)
    .toISOString()
    .slice(0, 10);
}
export function proposedSlot(date: string, time: string) {
  return [
    date
      ? new Date(date + "T00:00:00Z").toLocaleDateString("id-ID", {
          dateStyle: "long",
          timeZone: "UTC",
        })
      : "",
    time,
  ]
    .filter(Boolean)
    .join(" · ");
}
export function BookingSchedule({
  now,
  date,
  time,
  selectDate,
  selectTime,
}: {
  now: number;
  date: string;
  time: string;
  selectDate: (s: string) => void;
  selectTime: (s: string) => void;
}) {
  const weekend = (6 - new Date(localDay(now)).getUTCDay() + 7) % 7 || 7;
  return (
    <div className={ui.slot}>
      <b>
        Usulan jadwal tes <small>· opsional</small>
      </b>
      <div role="group" aria-label="Pilihan tanggal cepat">
        {[0, 1, weekend === 1 ? 2 : weekend].map((days, i) => {
          const value = days ? localDay(now, days) : "";
          return (
            <button
              type="button"
              key={days}
              aria-pressed={value === date}
              onClick={() => selectDate(value)}
            >
              {
                [
                  "Fleksibel",
                  "Besok",
                  days === 2 && weekend === 1 ? "Minggu" : "Sabtu",
                ][i]
              }
            </button>
          );
        })}
      </div>
      <div className={ui.fields}>
        <label>
          Usulan tanggal tes
          <input
            name="preferredDate"
            type="date"
            min={localDay(now)}
            value={date}
            onChange={(e) => selectDate(e.target.value)}
          />
        </label>
        <label>
          Waktu setempat
          <select
            name="preferredTime"
            value={time}
            onChange={(e) => selectTime(e.target.value)}
          >
            <option value="">Fleksibel</option>
            <option>Pagi</option>
            <option>Siang</option>
            <option>Sore</option>
          </select>
        </label>
      </div>
      <small aria-live="polite">
        {proposedSlot(date, time) || "Waktu fleksibel"} · Menunggu konfirmasi
        tim
      </small>
    </div>
  );
}
export function BookingReceipt({
  reference,
  slot,
  service,
}: {
  reference: string;
  slot: string;
  service: string;
}) {
  const [notice, say] = useState("");
  return (
    <div className={ui.receipt}>
      <strong>{reference}</strong>
      <b>{service}</b>
      {slot && <span>Usulan waktu · {slot}</span>}
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(reference);
            say("Nomor disalin.");
          } catch {
            say("Pilih nomor di atas lalu salin secara manual.");
          }
        }}
      >
        Salin nomor referensi
      </button>
      {notice && <small role="status">{notice}</small>}
    </div>
  );
}
