import Link from "next/link";
import { activityTracks, weekDates } from "@/lib/growth-operations";
import ui from "../../components/operations.module.css";

export function summarizeWeek(
  rows: { day: string; task: string }[],
  today: string,
) {
  const days = weekDates(today);
  const prior = weekDates(
    new Date(Date.parse(days[0] + "T00:00:00Z") - 86400000)
      .toISOString()
      .slice(0, 10),
  );
  const tracks = activityTracks.map(([id, label]) => {
    const dates = new Set(rows.filter((r) => r.task === id).map((r) => r.day));
    return {
      id,
      label,
      marks: days.map((d) => dates.has(d)),
      total: days.filter((d) => dates.has(d)).length,
      previous: prior.filter((d) => dates.has(d)).length,
    };
  });
  const totals = days.map((_, i) => tracks.filter((t) => t.marks[i]).length);
  return {
    tracks,
    days,
    totals,
    active: totals.filter((n) => n > 0).length,
    previous: prior.filter((day) =>
      rows.some((r) => r.day === day && tracks.some((t) => t.id === r.task)),
    ).length,
  };
}
const short = (d: string) => d.slice(8) + "/" + d.slice(5, 7);
export default function Week({
  rows,
  today,
}: {
  rows: { day: string; task: string }[];
  today: string;
}) {
  const { tracks, days, totals, active, previous } = summarizeWeek(rows, today);
  const least = [...tracks]
    .filter((t) => !t.marks[6])
    .sort((a, b) => a.total - b.total)[0];
  return (
    <section className={ui.panel}>
      <div className={ui.top}>
        <h2>Ritme kerja Anda</h2>
        <span className={ui.pill}>
          {short(days[0])} – {short(today)} WIB
        </span>
      </div>
      <div className={ui.stats}>
        <div className={ui.stat}>
          <b>{active}/7</b>Hari tercatat
        </div>
        <div className={ui.stat}>
          <b>{previous}/7</b>Tujuh hari sebelumnya
        </div>
        <div className={ui.stat}>
          <b>{totals[6]}/4</b>Jenis kegiatan hari ini
        </div>
      </div>
      <div className={ui.item}>
        <strong>
          {least
            ? "Saran hari ini · " + least.label
            : "Keempat kegiatan hari ini sudah tercatat"}
        </strong>
        <p>
          {least
            ? "Kegiatan ini belum dicentang hari ini dan termasuk yang paling jarang tercatat dalam tujuh hari terakhir. Pilih jika sesuai kebutuhan."
            : "Tinjau tanggapan dan jadwal kontak Anda."}
        </p>
        <div className={ui.actions}>
          <Link
            className={ui.primary}
            href={
              least
                ? "/akun/mitra?tab=growth&kit=" + least.id + "#kit18"
                : "/akun?ruang=pribadi&kontak=today#my-leads"
            }
          >
            {least ? "Siapkan pesan" : "Lihat jadwal"}
          </Link>
          <Link href="/akun/mitra?tab=growth#agenda-hari">Catat kegiatan</Link>
        </div>
      </div>
      <div className={ui.list}>
        {tracks.map((t) => (
          <div className={ui.item} key={t.id}>
            <div className={ui.top}>
              <h3>{t.label}</h3>
              <strong>{t.total + "/7 hari"}</strong>
            </div>
            <div className={ui.days}>
              {days.map((d, i) => (
                <span
                  key={d}
                  data-done={t.marks[i]}
                  aria-label={
                    d + (t.marks[i] ? " tercatat" : " belum tercatat")
                  }
                >
                  {d.slice(8)}
                  <br />
                  {t.marks[i] ? "✓" : "–"}
                </span>
              ))}
            </div>
            <small>Tujuh hari sebelumnya · {t.previous} hari</small>
            <Link href={"/akun/mitra?tab=growth&kit=" + t.id + "#kit18"}>
              Buka materi promosi
            </Link>
          </div>
        ))}
      </div>
      <small>
        Satu tanda per jenis kegiatan per hari. Angka ini mengikuti catatan
        Anda, bukan jumlah klien atau penjualan. Hari ini masih berjalan.
      </small>
    </section>
  );
}
