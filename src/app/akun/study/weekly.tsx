"use client";
import { useState } from "react";
export function practiceCalendar(hour: number, now: Date) {
  const start = new Date(now.getTime() + 7 * 3600000);
  start.setUTCHours(hour, 0, 0, 0);
  start.setTime(start.getTime() - 7 * 3600000);
  if (start <= now) start.setUTCDate(start.getUTCDate() + 1);
  const stamp = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d+Z/, "Z");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//KonsepSTIFIn//Latihan//ID",
    "BEGIN:VEVENT",
    "UID:latihan-" + stamp(start) + "@konsepstifin.com",
    "DTSTAMP:" + stamp(now),
    "DTSTART:" + stamp(start),
    "DURATION:PT5M",
    "RRULE:FREQ=DAILY;COUNT=7",
    "SUMMARY:Latihan STIFIn",
    "URL:https://konsepstifin.com/akun#latihan",
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Waktu latihan STIFIn",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
export default function Weekly({
  goal,
  total,
  preferences,
}: {
  goal: string;
  total: number;
  preferences?: React.ReactNode;
}) {
  const [hour, set] = useState(19);
  return (
    <div className="ks-weekly">
      {goal ? (
        <>
          <span>
            {total >= Number(goal) ? "Target tercapai · " : ""}
            {total} hari latihan dalam 7 hari · Target {goal} hari
          </span>
          <progress
            aria-label="Target latihan"
            max={Number(goal)}
            value={Math.min(total, Number(goal))}
          />
        </>
      ) : (
        <span>Latihan {total} dari 7 hari terakhir</span>
      )}
      <details>
        <summary>Pengingat dan privasi</summary>
        {preferences}
        <label>
          Waktu latihan (WIB)
          <select value={hour} onChange={(e) => set(Number(e.target.value))}>
            {Array.from({ length: 24 }, (_, i) => (
              <option key={i} value={i}>
                {String(i).padStart(2, "0")}.00
              </option>
            ))}
          </select>
        </label>
        <p>
          Impor file ke kalender Anda untuk pengingat 5 menit setiap hari selama
          7 hari. Notifikasi mengikuti pengaturan kalender.
        </p>
        <button
          type="button"
          onClick={() => {
            const link = document.createElement("a");
            link.download = "latihan-stifin.ics";
            link.href =
              "data:text/calendar;charset=utf-8," +
              encodeURIComponent(practiceCalendar(hour, new Date()));
            link.click();
          }}
        >
          Unduh pengingat kalender
        </button>
      </details>
    </div>
  );
}
