export type MailSummaryData = {
  list: string;
  name: string;
  since?: string;
  tokenReady: boolean;
  changed: boolean;
  counts: { state: string; n: number }[];
};
const reasons: Record<string, string> = {
  inactive: "Akun nonaktif",
  stopped: "Berhenti berlangganan",
  none: "Belum memberi izin",
  blocked: "Pengiriman diblokir",
  verify: "Menunggu verifikasi email",
  unmapped: "Belum ada list tujuan",
  before: "Izin diberikan sebelum pemetaan list",
  ready: "Memenuhi syarat, belum masuk antrean",
  review: "Periksa perubahan token",
  pending: "Menunggu diproses",
  sending: "Sedang diproses",
  failed: "Gagal, periksa riwayat",
  unknown: "Periksa langsung di Mailketing",
  cancelled: "Dibatalkan",
  added: "Kontak baru diterima",
  existing: "Sudah terdaftar",
  done: "Diterima API",
};
export function MailSummary({
  report: r,
  enabled,
  paused,
  alive,
}: {
  report: MailSummaryData;
  enabled: boolean;
  paused: boolean;
  alive: boolean;
}) {
  const total = r.counts.reduce((sum, row) => sum + row.n, 0);
  const mapped = Number(r.list) > 0;
  const issues = [
    !enabled &&
      "Sinkronisasi terkunci. Periksa MAILKETING_SYNC_ENABLED di Coolify.",
    paused && "Sinkronisasi dijeda oleh admin.",
    !alive && "Proses email belum terpantau. Periksa log email worker.",
    !r.tokenReady && "Token Mailketing belum tersedia.",
    !mapped && "Pilih list Member baru agar izin berikutnya dapat diproses.",
    mapped &&
      r.tokenReady &&
      r.changed &&
      "Token berubah. Periksa list tujuan dan simpan ulang.",
  ].filter(Boolean);
  return (
    <section aria-label="Status list member">
      <h2>Member baru · 30 hari terakhir</h2>
      <p>
        {mapped ? (
          <>
            Tujuan{" "}
            <strong>
              {r.name} · #{r.list}
            </strong>
            {r.since && (
              <>
                {" "}
                sejak{" "}
                {new Date(r.since).toLocaleString("id-ID", {
                  timeZone: "Asia/Jakarta",
                })}{" "}
                WIB
              </>
            )}
          </>
        ) : (
          "Tujuan belum dipilih"
        )}
      </p>
      {issues.length > 0 && (
        <ul>
          {issues.map((issue) => (
            <li key={String(issue)}>{issue}</li>
          ))}
        </ul>
      )}
      <p>
        <strong>{total} akun member</strong> · Hanya kontak baru yang menambah
        jumlah di list.
      </p>
      {total > 0 && (
        <dl>
          {r.counts.map(({ state, n }) => (
            <div className="line" key={state}>
              <dt>{reasons[state] ?? "Perlu diperiksa"}</dt>
              <dd>
                <strong>{n}</strong>
              </dd>
            </div>
          ))}
        </dl>
      )}
      <small>
        Ringkasan berdasarkan catatan aplikasi. Jumlah pelanggan aktif dapat
        berubah di Mailketing.
      </small>
      <p>
        <a href="#tujuan-mailketing">Periksa list dan riwayat ↓</a>
      </p>
    </section>
  );
}
