export function calendarFile(
  start: string,
  uid: string,
  now = new Date(),
  kind: "contact" | "service" = "contact",
) {
  const date = new Date(start);
  if (!Number.isFinite(date.getTime()) || !/^[-a-z0-9]{1,50}$/i.test(uid))
    throw Error("Periksa jadwal.");
  const utc = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//KonsepSTIFIn//Agenda//ID",
    "BEGIN:VEVENT",
    "UID:" + uid + "@konsepstifin.com",
    "DTSTAMP:" + utc(now),
    "DTSTART:" + utc(date),
    ...(kind === "service"
      ? [
          "SUMMARY:Jadwal layanan STIFIn",
          "DESCRIPTION:Periksa kembali jadwal di akun Anda.",
          "URL:https://konsepstifin.com/akun/aktivitas#permintaan",
        ]
      : [
          "DURATION:PT15M",
          "SUMMARY:Tindak lanjut STIFIn",
          "DESCRIPTION:Buka akun untuk memeriksa izin dan status terbaru.",
          "URL:https://konsepstifin.com/akun",
        ]),
    "BEGIN:VALARM",
    "TRIGGER:-PT10M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Periksa agenda STIFIn",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
