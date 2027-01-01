import Link from "next/link";
import ui from "../../components/growth.module.css";

export function contactUrl(group = "", page = 1) {
  const query=new URLSearchParams();
  if(group || page===1)query.set("kontak",group || "semua");
  if(page>1)query.set("halaman",String(page));
  return "/akun"+(query.size?"?"+query.toString():"")+"#my-leads";
}
export default function ContactPages({
  counts,
  group,
  page,
}: {
  counts: {
    total: number;
    due: number;
    fresh: number;
    today: number;
    upcoming: number;
    unscheduled: number;
  };
  group: string;
  page: number;
}) {
  const tabs = [
    ["", "Semua", counts.total],
    ["due", "Jatuh tempo", counts.due],
    ["new", "Belum dihubungi", counts.fresh],
    ["today", "Hari ini (WIB)", counts.today],
    ["upcoming", "7 hari ke depan", counts.upcoming],
    ["unscheduled", "Belum dijadwalkan", counts.unscheduled],
  ] as const;
  const current = tabs.find(([key]) => key === group) ?? tabs[0];
  const pages = Math.max(1, Math.ceil(current[2] / 100));
  return (
    <div className={ui.board}>
      <nav className={ui.actions} aria-label="Kelompok kontak">
        {tabs.map(([key, label, count]) => (
          <Link
            key={key}
            prefetch={false}
            href={contactUrl(key)}
            className={group === key ? ui.cta : undefined}
            aria-current={group === key ? "page" : undefined}
          >
            {label} · {count}
          </Link>
        ))}
      </nav>
      <nav className={ui.actions} aria-label="Halaman kontak">
        {page > 1 && (
          <Link
            prefetch={false}
            href={contactUrl(group, page > pages ? 1 : page - 1)}
          >
            ← {page > pages ? "Halaman pertama" : "Sebelumnya"}
          </Link>
        )}
        <strong>
          {page > pages
            ? "Halaman tidak tersedia"
            : "Halaman " + page + " dari " + pages}
        </strong>
        {page < pages && (
          <Link prefetch={false} href={contactUrl(group, page + 1)}>
            Berikutnya →
          </Link>
        )}
      </nav>
      <small>
        Pilihan kelompok mencakup semua kontak. Pencarian, status dan kota
        berlaku di halaman ini.
      </small>
    </div>
  );
}
