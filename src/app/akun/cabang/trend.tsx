import styles from "./growth.module.css";

export type Point = {
  period: string;
  total: number | null;
  target: number | null;
};
const names = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
function label(period: string) {
  return names[Number(period.slice(5)) - 1] + " " + period.slice(0, 4);
}

export default function Trend({
  points,
  currentMonth,
}: {
  points: Point[];
  currentMonth: string;
}) {
  const max = Math.max(
    1,
    ...points.flatMap((p) => [p.total ?? 0, p.target ?? 0]),
  );
  const assessed = points.filter(
    (p) => p.period < currentMonth && p.total !== null && p.target !== null,
  );
  const achieved = assessed.filter((p) => p.total! >= p.target!).length;
  const closed = points.filter((p) => p.period < currentMonth);
  const [before, last] = closed.slice(-2);
  const delta =
    last?.total != null && before?.total != null
      ? last.total - before.total
      : null;
  return (
    <section className={styles.trend} aria-label="Tren tes cabang">
      <h3>Tren tes enam bulan</h3>
      <div className={styles.trendSummary}>
        <strong>
          {assessed.length
            ? achieved + " dari " + assessed.length + " bulan mencapai target"
            : "Belum ada bulan yang bisa dinilai"}
        </strong>
        <span>
          {delta === null
            ? "Perbandingan dua bulan terakhir yang sudah berakhir belum tersedia."
            : label(last.period) +
              " " +
              (delta === 0
                ? "sama dengan"
                : (delta > 0 ? "naik " : "turun ") +
                  Math.abs(delta) +
                  " tes dibanding") +
              " " +
              label(before.period) +
              "."}
        </span>
      </div>
      <div className={styles.line}>
        <small>Bulan</small>
        <small>Tes tercatat</small>
        <small>Tes / target</small>
      </div>
      {points.map((p) => (
        <div className={styles.line} key={p.period}>
          <span>{label(p.period)}</span>
          <div aria-hidden className={styles.track}>
            {p.total != null && (
              <div
                className={styles.fill}
                style={{ width: (100 * p.total) / max + "%" }}
              />
            )}
            {p.target != null && (
              <i style={{ left: (100 * p.target) / max + "%" }} />
            )}
          </div>
          <b>
            {p.total ?? "—"} / {p.target ?? "—"}
          </b>
        </div>
      ))}
      <small>
        Hijau menunjukkan tes tercatat. Garis emas menandai target bersama.
        Tanda — berarti data belum tersedia. Ringkasan hanya menilai bulan yang
        sudah berakhir dengan data tes dan target.
      </small>
      <small>
        Riwayat memakai hasil sinkronisasi tersimpan. Bulan pilihan mengikuti
        laporan di atas.
      </small>
    </section>
  );
}
