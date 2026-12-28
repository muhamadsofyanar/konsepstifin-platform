import Link from "next/link";
import { getDatabaseClient } from "@/lib/article-store";
import ui from "./operations.module.css";
export async function nextService(user: string) {
  const [r] = await getDatabaseClient()`
 SELECT l.service,l.scheduled_at FROM public_interest_leads l
 WHERE l.status='dijadwalkan' AND l.scheduled_at>=now()
 AND EXISTS (SELECT 1 FROM lead_status_history h WHERE h.lead_id=l.id
 AND h.event_type='created' AND h.details->>'requestOwner'=${user})
 ORDER BY l.scheduled_at,l.id LIMIT 1`;
  return r
    ? {
        service: String(r.service),
        when: new Date(r.scheduled_at).toLocaleString("id-ID", {
          dateStyle: "long",
          timeStyle: "short",
          timeZone: "Asia/Jakarta",
        }),
      }
    : null;
}
export default function ServiceLinks({
  next,
}: {
  next: Awaited<ReturnType<typeof nextService>>;
}) {
  return (
    <section className={ui.panel} aria-label="Layanan pribadi">
      {next && (
        <div className={ui.item}>
          <span className={ui.pill}>Jadwal terdekat</span>
          <h2>{next.service}</h2>
          <strong>{next.when} WIB</strong>
          <small>Konfirmasikan tempat dan waktu sebelum berangkat.</small>
        </div>
      )}
      <div className={ui.actions}>
        <Link
          className={next ? ui.primary : undefined}
          href="/akun/aktivitas#permintaan"
        >
          Jadwal dan permintaan
        </Link>
        <Link href="/akun/aktivitas#tagihan">Tagihan</Link>
        <Link href="/akun/aktivitas#bantuan">Bantuan dan balasan</Link>
        <Link href="/akun/perjalanan">Perjalanan saya</Link>
      </div>
    </section>
  );
}
