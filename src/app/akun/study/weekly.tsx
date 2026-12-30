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
  days,
  today,
  preferences,
}: {
  goal: string;
  total: number;
  today?: string;
  days?: string[];
  preferences?: React.ReactNode;
}) {
  const [hour, set] = useState(19);
  return (
    <div className="ks-weekly">
      {today && days && (
        <div className="ks-week-row" aria-label="Latihan tujuh hari terakhir">
          {Array.from({ length: 7 }, (_, i) => {
            const date = new Date(Date.parse(today) - (6 - i) * 86400000),
              key = date.toISOString().slice(0, 10),
              done = days.includes(key);
            return (
              <span
                key={key}
                data-done={done}
                aria-label={key + (done ? " sudah latihan" : " belum latihan")}
              >
                {
                  ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"][
                    date.getUTCDay()
                  ]
                }
                <br />
                {done ? "✓" : date.getUTCDate()}
              </span>
            );
          })}
        </div>
      )}
      {goal ? (
        <>
          <span>
            {total >= Number(goal) ? "Target tercapai · " : ""}
            {total} hari latihan dalam 7 hari · Target {goal} hari
            {total < Number(goal)
              ? " · Kurang " + (Number(goal) - total) + " hari"
              : ""}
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
