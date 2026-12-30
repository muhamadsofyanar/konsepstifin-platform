"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { MailSummary, type MailSummaryData } from "./mail-summary";
import MailLists from "../pengaturan/mail-lists";
import { educationDraft } from "@/lib/growth-insights";
import ui from "../../components/growth.module.css";
import EmailStudio from "../pengaturan/email-studio";
import "../../rc.css";
type Row = Record<string, string>;
type Member = Row & { id: string; email: string };
type Data = {
  leads: Row[];
  metrics: Row;
  rows: Member[];
  page: number;
  me: Member;
  diagnosis: string[];
  control: {
    paused: boolean;
    alive: boolean;
    problem: string;
    heartbeat: string;
  };
  memberMail?: MailSummaryData;
  enabled: boolean;
  configured: boolean;
  journey?: Row[];
  queue: Row[];
  failures: Row[];
  blocked: Row[];
  grants: Row[];
  orders: Row[];
  classes: Row[];
  history: Row[];
  audit: Row[];
  consent: Row[];
  emails: Row[];
  sync: Row[];
  products: Row[];
};
const endpoint = "/api/admin/members";
const labels: Row = {
  total: "Total member",
  today: "Baru hari ini",
  month: "Baru bulan ini",
  active: "Akun aktif",
  inactive: "Nonaktif",
  unverified: "Belum verifikasi",
  paid: "Berbayar",
  free: "Gratis",
  tested: "Sudah tes",
  untested: "Belum tes",
  allowed: "Izin aktif",
  stopped: "Berhenti",
  none: "Tidak ada",
  waiting: "Izin tertahan",
  manual: "Manual",
  unknown: "Belum diketahui",
  yes: "Sudah",
  no: "Belum",
  created_at: "Terdaftar",
  last_login_at: "Login terakhir",
  verified_at: "Verifikasi email",
  access_kind: "Akses",
  marketing: "Izin email",
  display_name: "Nama",
  whatsapp_phone: "WhatsApp",
  methods: "Metode tertaut",
  password_ready: "Sandi dibuat",
  roles: "Peran",
  alias: "Referral",
  goal: "Tujuan",
  workshops: "Workshop (deklarasi)",
  test_state: "Tes (deklarasi)",
  interests: "Minat",
  tags: "Tag",
  province: "Provinsi",
  city: "Kota",
  acquisition: "Sumber",
  email: "Email",
  event: "Aktivitas",
  detail: "Keterangan",
  happened: "Waktu",
  status: "Status",
  event_type: "Pesan",
  updated_at: "Diperbarui",
  attempts: "Percobaan",
  action: "Tindakan",
  source: "Sumber",
  title: "Produk",
  completed: "Materi selesai",
  updated: "Terakhir",
  list_id: "Daftar",
  version: "Versi",
  state: "Status",
  oldest: "Tertua",
  n: "Jumlah",
  reason: "Alasan",
  issue: "Kendala",
  processing: "Diproses",
  accepted: "Diterima penyedia",
  failed: "Gagal",
  pending: "Menunggu",
  scheduled: "Terjadwal",
  suppressed: "Diblokir",
  cancelled: "Dibatalkan",
};
const tabs = [
  "Ringkasan",
  "Profil",
  "Keamanan",
  "Hak akses",
  "Kelas",
  "Transaksi",
  "Email",
  "Referral",
  "Tag & segmen",
  "Catatan",
  "Aktivitas",
  "Audit",
];
function fmt(x: unknown): string {
  if (x == null || x === "") return "Belum tercatat";
  if (typeof x === "boolean") return x ? "Ya" : "Tidak";
  if (Array.isArray(x)) return x.join(", ") || "Tidak ada";
  if (typeof x === "object")
    return (
      Object.entries(x)
        .filter(([, v]) => v)
        .map(([k, v]) => k + " " + v)
        .join(" · ") || "Belum tercatat"
    );
  if (/^\d{4}-\d\d-\d\dT/.test(String(x)))
    return new Date(String(x)).toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
    });
  return String(x);
}
function Fields({
  row,
  keys = Object.keys(row),
}: {
  row: Row;
  keys?: string[];
}) {
  return (
    <div className="grid">
      {keys.map((k) => (
        <div key={k}>
          <small>{labels[k] || k}</small>
          <div>
            {[
              "marketing",
              "test_state",
              "access_kind",
              "status",
              "state",
            ].includes(k) && Object.hasOwn(labels, row[k])
              ? labels[row[k]]
              : fmt(row[k])}
          </div>
        </div>
      ))}
    </div>
  );
}
function Rows({ rows }: { rows: Row[] }) {
  return rows.length ? (
    <>
      {rows.map((r, i) => (
        <article key={i}>
          <Fields row={r} />
        </article>
      ))}
    </>
  ) : (
    <p>Belum ada catatan.</p>
  );
}
export default function Console({
  owner,
  initialSegment = "",
}: {
  owner: boolean;
  initialSegment?: string;
}) {
  const [view, setView] = useState(initialSegment === "mail" ? "mail" : ""),
    [filters, filter] = useState(
      initialSegment && initialSegment !== "mail"
        ? "segment=" + initialSegment
        : "",
    ),
    [page, go] = useState(1),
    [tab, choose] = useState(0),
    [data, set] = useState<Data>(),
    [message, say] = useState(""),
    [busy, lock] = useState(false),
    [reload, refresh] = useState(0);
  const monitor = view === "mail",
    url =
      endpoint +
      "?" +
      (monitor
        ? "monitor=1"
        : view
          ? "id=" + encodeURIComponent(view)
          : filters + "&page=" + page);
  useEffect(() => {
    const c = new AbortController();
    fetch(url, { cache: "no-store", signal: c.signal })
      .then(async (r) => {
        const body = await r.json();
        if (c.signal.aborted) return;
        if (!r.ok) throw Error(body.message);
        set(body);
      })
      .catch((e) => {
        if (!c.signal.aborted) say(e.message || "Gagal memuat data");
      });
    return () => c.abort();
  }, [url, reload]);
  function open(v: string) {
    set(undefined);
    say("");
    choose(0);
    setView(v);
    refresh((x) => x + 1);
  }
  async function act(action: string, title: string, extra: object = {}) {
    if (busy) return;
    const reason = prompt(
      title +
        "\n" +
        (data?.me?.email || "") +
        "\nTulis alasan atau catatan (minimal 4 karakter).",
    )?.trim();
    if (!reason || reason.length < 4) {
      say("Dibatalkan. Alasan minimal empat karakter.");
      return;
    }
    if (!confirm(title + "\n" + reason + "\nKonfirmasi tindakan ini?")) return;
    lock(true);
    say("");
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: view,
          action,
          reason,
          confirmed: true,
          ...extra,
        }),
      });
      if (action === "workbook" && r.ok) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(await r.blob());
        link.download = "Member-KonsepSTIFIn.xlsx";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 5000);
        say(
          "File Excel disiapkan sesuai filter yang diterapkan. Izin email harus diperiksa lagi sebelum pengiriman.",
        );
        return;
      }
      const result = await r.json();
      say(result.message);
      if (!r.ok) return;
      if (action === "export" && data) {
        const rows = data.rows.map(
          ({ display_name, email, created_at, marketing }) => ({
            display_name,
            email,
            created_at,
            marketing,
          }),
        );
        const a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob([JSON.stringify(rows, null, 2)], {
            type: "application/json",
          }),
        );
        a.download = "member-halaman-" + page + ".json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      }
      refresh((x) => x + 1);
    } catch {
      say("Koneksi terputus. Periksa status sebelum mencoba kembali.");
    } finally {
      lock(false);
    }
  }
  const d = data,
    m = d?.me;
  const draft = owner && m ? educationDraft(m) : null;
  const button = (
    key: string,
    title: string,
    extra: object = {},
    danger = false,
  ) =>
    owner && (
      <button
        disabled={busy}
        className={danger ? "danger" : ""}
        onClick={() => act(key, title, extra)}
      >
        {title}
      </button>
    );
  return (
    <main className="rc">
      <small>STIFIn Mulia / Pengelolaan</small>
      <div className="line">
        <h1>
          {monitor ? "Kesehatan email" : view ? "Detail member" : "Member"}
        </h1>
        <div>
          {view && <button onClick={() => open("")}>← Daftar member</button>}
          {owner && !monitor && (
            <button className="primary" onClick={() => open("mail")}>
              Mailketing
            </button>
          )}
          <button onClick={() => refresh((x) => x + 1)}>Perbarui</button>
        </div>
      </div>
      <p role="status">
        {busy ? "Memproses…" : message || (!d ? "Memuat…" : "")}
      </p>
      {!view && (
        <form
          key={filters}
          onSubmit={(e) => {
            e.preventDefault();
            const params = new URLSearchParams();
            new FormData(e.currentTarget).forEach((v, k) =>
              params.set(k, String(v)),
            );
            filter(params.toString());
            go(1);
            open("");
          }}
        >
          <label>
            Segmen otomatis
            <select
              name="segment"
              defaultValue={new URLSearchParams(filters).get("segment") || ""}
            >
              <option value="">Semua member</option>
              <option value="access">Lunas tanpa akses</option>
              <option value="review">Aktif, belum verifikasi</option>
              <option value="welcome">Terverifikasi, tanpa akses</option>
              <option value="test">Belum tes · izin email aktif</option>
              <option value="promoter">
                Sudah tes · minat promotor · izin aktif
              </option>
              <option value="inactive">
                Login terakhir lebih dari 30 hari
              </option>
            </select>
          </label>
          <label>
            Cari member
            <input
              name="q"
              defaultValue={new URLSearchParams(filters).get("q") || ""}
              placeholder="Nama, email, atau nomor WhatsApp"
            />
          </label>
          <details>
            <summary>Filter dan urutkan</summary>
            <div className="grid">
              {Object.entries({
                status: ["Status akun", "true:Aktif", "false:Nonaktif"],
                verified: ["Email", "true:Terverifikasi", "false:Belum"],
                access: [
                  "Hak akses",
                  "free:Gratis",
                  "paid:Berbayar",
                  "manual:Manual",
                  "none:Tanpa akses",
                ],
                method: [
                  "Login",
                  "google:Google",
                  "wa:WhatsApp",
                  "password:Sandi tercatat",
                ],
                mail: [
                  "Email promosi",
                  "allowed:Izin aktif",
                  "waiting:Menunggu",
                  "stopped:Berhenti",
                  "none:Tanpa izin",
                ],
                test: [
                  "Tes",
                  "yes:Sudah",
                  "no:Belum",
                  "unknown:Tidak diketahui",
                ],
                interest: [
                  "Minat",
                  "Parenting",
                  "Pendidikan",
                  "Karier",
                  "Bisnis",
                  "Keluarga",
                  "Pengembangan diri",
                  "Promotor",
                ],
                sort: ["Urutkan", "name:Nama", "last:Login terbaru"],
              }).map(([k, [title, ...items]]) => (
                <label key={k}>
                  {title}
                  <select
                    name={k}
                    defaultValue={new URLSearchParams(filters).get(k) || ""}
                  >
                    <option value="">
                      {k === "sort" ? "Registrasi terbaru" : "Semua"}
                    </option>
                    {items.map((x) => (
                      <option key={x} value={x.split(":")[0]}>
                        {x.split(":")[1] || x}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <label>
                Sejak
                <input
                  defaultValue={new URLSearchParams(filters).get("from") || ""}
                  name="from"
                  type="date"
                />
              </label>
              <label>
                Sampai
                <input
                  defaultValue={new URLSearchParams(filters).get("until") || ""}
                  name="until"
                  type="date"
                />
              </label>
              <label>
                Login sejak
                <input
                  defaultValue={new URLSearchParams(filters).get("last") || ""}
                  name="last"
                  type="date"
                />
              </label>
              <label>
                Referral
                <input
                  defaultValue={new URLSearchParams(filters).get("ref") || ""}
                  name="ref"
                />
              </label>
            </div>
          </details>
          <button className="primary">Terapkan pencarian</button>
          <button
            type="button"
            onClick={() => {
              filter("");
              go(1);
              open("");
            }}
          >
            Bersihkan
          </button>
        </form>
      )}
      {d?.rows && (
        <>
          <details>
            <summary>Ringkasan seluruh member · {d.metrics.total}</summary>
            <p>
              Waktu WIB. Aktif berarti akun diizinkan masuk. Akses berbayar
              didahulukan. Status tes berasal dari profil. Izin lokal tidak
              membuktikan langganan di penyedia.
            </p>
            <div className="grid">
              {Object.entries(d.metrics).map(([k, v]) => (
                <div key={k} className="stat">
                  <small>{labels[k]}</small>
                  <b>{v}</b>
                </div>
              ))}
            </div>
          </details>
          <section>
            {new URLSearchParams(filters).get("segment") && (
              <p className={ui.board}>
                {
                  (
                    {
                      access:
                        "Periksa transaksi dan riwayat hak akses sebelum melakukan pemulihan.",
                      review:
                        "Dampingi verifikasi akun. Hindari mengirim promosi.",
                      welcome:
                        "Tawarkan panduan membuka bacaan pertama melalui saluran yang diizinkan.",
                      test: "Status belum tes berasal dari deklarasi. Periksa ulang izin sebelum menawarkan konsultasi.",
                      promoter:
                        "Tanyakan minat mengikuti workshop. Jangan menyimpulkan kehadiran dari riwayat pembelian.",
                      inactive:
                        "Data hanya mencakup akun yang pernah mencatat login sejak migrasi.",
                    } as Record<string, string>
                  )[new URLSearchParams(filters).get("segment") || ""]
                }
              </p>
            )}
            <div className="line">
              <b>{d.rows[0]?.matches || 0} hasil</b>
              {!!d.rows.length && button("export", "Ekspor halaman ini")}
              {!!d.rows.length &&
                button("workbook", "Excel · seluruh hasil filter", { filters })}
            </div>
            {d.rows.map((r) => (
              <div className="line" key={r.id}>
                <div>
                  <b>{r.display_name || r.email}</b>
                  <br />
                  <small>
                    {r.email} · {r.active ? "Aktif" : "Nonaktif"} ·{" "}
                    {labels[r.access_kind]}
                  </small>
                </div>
                <button onClick={() => open(r.id)}>Lihat detail</button>
              </div>
            ))}
            {!d.rows.length && <p>Belum ada member yang sesuai.</p>}
            <button disabled={page <= 1} onClick={() => go(page - 1)}>
              Sebelumnya
            </button>{" "}
            {page}{" "}
            <button
              disabled={page * 20 >= Number(d.rows[0]?.matches || 0)}
              onClick={() => go(page + 1)}
            >
              Berikutnya
            </button>
          </section>
        </>
      )}
      {d && m && (
        <section>
          <h2>{m.display_name || m.email}</h2>
          <p>{m.email}</p>
          {owner && tab === 0 && (
            <section className={ui.board}>
              <small>REKOMENDASI OTOMATIS · EMAIL</small>
              {draft ? (
                <>
                  <h3>
                    {draft.topic} · {draft.subject}
                  </h3>
                  <p>{draft.body}</p>
                  <Link href={draft.path}>Buka halaman tujuan →</Link>
                  <p>
                    <small>
                      Pratinjau untuk ditinjau. Periksa lagi izin dan tautan
                      berhenti berlangganan di penyedia sebelum mengirim.
                    </small>
                  </p>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(
                          [
                            draft.subject,
                            "",
                            draft.body,
                            new URL(draft.path, window.location.origin).href,
                            "",
                            "Atur preferensi email di " +
                              window.location.origin +
                              "/akun/keamanan",
                          ].join("\n"),
                        );
                        say("Draf disalin. Belum ada email yang dikirim.");
                      } catch {
                        say("Salin draf secara manual.");
                      }
                    }}
                  >
                    Salin draf
                  </button>
                </>
              ) : (
                <p>
                  Promosi tidak disiapkan. Akun harus aktif, terverifikasi dan
                  memiliki izin email yang berlaku.
                </p>
              )}
            </section>
          )}
          <nav className="tabs">
            {tabs.map((x, i) => (
              <button
                key={x}
                aria-pressed={tab === i}
                onClick={() => choose(i)}
              >
                {x}
              </button>
            ))}
          </nav>
          <h3>{tabs[tab]}</h3>
          {tab === 0 && (
            <Fields
              row={m}
              keys={[
                "created_at",
                "active",
                "last_login_at",
                "access_kind",
                "verified_at",
                "marketing",
              ]}
            />
          )}
          {tab === 1 && (
            <>
              <Fields
                row={m}
                keys={[
                  "display_name",
                  "whatsapp_phone",
                  "province",
                  "city",
                  "goal",
                  "interests",
                  "test_state",
                  "workshops",
                ]}
              />
              {owner && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void act(
                      "profile",
                      "Simpan profil",
                      Object.fromEntries(new FormData(e.currentTarget)),
                    );
                  }}
                >
                  <label>
                    Nama
                    <input
                      name="name"
                      required
                      defaultValue={m.display_name || ""}
                    />
                  </label>
                  <label>
                    Nomor profil
                    <input name="phone" defaultValue={m.whatsapp_phone || ""} />
                  </label>
                  <button>Simpan profil</button>
                </form>
              )}
            </>
          )}
          {tab === 2 && (
            <>
              <Fields
                row={m}
                keys={[
                  "active",
                  "verified_at",
                  "methods",
                  "password_ready",
                  "roles",
                ]}
              />
              {d.diagnosis.map((x) => (
                <p key={x}>{x}</p>
              ))}
              <p>
                Periksa metode masuk dan alamat situs. Jangan meminta sandi atau
                kode verifikasi.
              </p>
              {m.verified_at
                ? button("reset", "Kirim tautan reset")
                : button("verify", "Kirim verifikasi")}
              {!m.roles.includes("promoter") &&
                (m.active
                  ? button("suspend", "Nonaktifkan akun", {}, true)
                  : button("restore", "Pulihkan akun"))}
            </>
          )}
          {tab === 3 && (
            <>
              {owner && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = new FormData(e.currentTarget).get("item");
                    void act(
                      "grant",
                      "Berikan akses " +
                        d.products.find((p) => String(p.id) === v)?.title,
                      { item: v },
                    );
                  }}
                >
                  <label>
                    Produk
                    <select name="item" required>
                      <option value="">Pilih produk</option>
                      {d.products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button>Berikan akses</button>
                </form>
              )}
              {d.grants.map((g) => (
                <article key={g.id}>
                  <b>{g.title}</b>
                  <p>
                    {g.review} · {g.source} ·{" "}
                    {g.expires_at ? fmt(g.expires_at) : "Tanpa batas waktu"}
                  </p>
                  {g.status === "active" && (
                    <>
                      {button(
                        "revoke",
                        "Cabut akses " + g.title,
                        { item: g.id },
                        true,
                      )}
                      {g.expires_at &&
                        button("extend", "Perpanjang 30 hari " + g.title, {
                          item: g.id,
                          days: 30,
                        })}
                    </>
                  )}
                </article>
              ))}
              {!d.grants.length && <p>Belum ada akses.</p>}
            </>
          )}
          {tab === 4 && <Rows rows={d.classes} />}
          {tab === 5 && (
            <>
              {!d.orders.length && <p>Belum ada transaksi.</p>}
              {d.orders.map((o) => (
                <article key={o.id}>
                  <b>
                    {o.number} · {o.review}
                  </b>
                  <p>
                    Terbayar Rp{fmt(o.paid)} dari Rp{fmt(o.total)}
                  </p>
                  {o.review === "Lunas tanpa akses" &&
                    button(
                      "repair",
                      "Cocokkan pembayaran dan buat akses " + o.number,
                      { item: o.id },
                    )}
                </article>
              ))}
            </>
          )}
          {tab === 6 && (
            <>
              <p>Izin lokal · {labels[m.marketing]}</p>
              <Rows rows={d.consent} />
              <h3>Sinkronisasi</h3>
              {m.marketing==="waiting" && <p>{m.verified_at?"Periksa blokir pengiriman dan status akun.":"Menunggu member memverifikasi email."}</p>}
              <Rows rows={d.sync} />
              {m.marketing === "allowed" &&
                button("sync", "Antrekan kontak yang belum berhasil")}
              <h3>Email terakhir</h3>
              <Rows rows={d.emails} />
            </>
          )}
          {tab === 7 && (
            <>
              <Fields row={m} keys={["alias", "acquisition"]} />
              <h3>Prospek terkait</h3>
              <Rows rows={d.leads} />
              {owner && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const item = new FormData(e.currentTarget).get("item");
                    void act(
                      "linkLead",
                      "Sudah memverifikasi identitas prospek #" +
                        item +
                        " dengan member ini?",
                      { item },
                    );
                  }}
                >
                  <label>
                    ID prospek dari CRM
                    <input name="item" type="number" min="1" required />
                  </label>
                  <button>Tautkan setelah verifikasi</button>
                </form>
              )}
            </>
          )}
          {tab === 8 && (
            <>
              <Fields
                row={m}
                keys={[
                  "tags",
                  "interests",
                  "access_kind",
                  "test_state",
                  "roles",
                ]}
              />
              {owner && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void act(
                      "tags",
                      "Simpan tag",
                      Object.fromEntries(new FormData(e.currentTarget)),
                    );
                  }}
                >
                  <label>
                    Tag dipisahkan koma
                    <input
                      name="tags"
                      defaultValue={
                        fmt(m.tags) === "Tidak ada" || !m.tags
                          ? ""
                          : fmt(m.tags)
                      }
                    />
                  </label>
                  <button>Simpan tag</button>
                </form>
              )}
            </>
          )}
          {tab === 9 && (
            <>
              {button("note", "Tambahkan catatan internal")}
              <Rows rows={d.history.filter((h) => h.event === "note")} />
            </>
          )}
          {tab === 10 && <Rows rows={d.history} />}
          {tab === 11 && <Rows rows={d.audit} />}
        </section>
      )}
      {d?.control && (
        <>
          <section>
            {d.memberMail && <MailSummary report={d.memberMail} enabled={d.enabled} paused={d.control.paused} alive={d.control.alive}/>}
            <h2>Mailketing</h2>
            <Link href="/admin/pengaturan#integrasi">
              Konfigurasi pengirim dan uji koneksi
            </Link>
            <p>
              {d.configured
                ? "Konfigurasi lengkap"
                : "Konfigurasi belum lengkap"}{" "}
              · Verifikasi pengirim dan bukti pengantaran perlu diperiksa di
              Mailketing.
            </p>
            <p>
              Proses email {d.control.alive ? "terpantau" : "belum terpantau"} ·{" "}
              {fmt(d.control.heartbeat)} {d.control.problem}
            </p>
            <p>
              Sinkronisasi{" "}
              {!d.enabled
                ? "terkunci di server"
                : d.control.paused
                  ? "dijeda"
                  : "diizinkan"}
              . Jeda tidak menghentikan kampanye di Mailketing.
            </p>
            {d.enabled &&
              (d.control.paused
                ? button("resume", "Lanjutkan sinkronisasi")
                : button("pause", "Jeda sinkronisasi"))}
            <h3>Antrean email</h3>
            <Rows rows={d.queue} />
            <details><summary>Semua antrean kontak lintas list</summary><Rows rows={d.sync} /></details>
          </section>
          <details>
            <summary>Catat laporan Mailketing</summary>
            <p>
              Gunakan hanya kejadian yang sudah diverifikasi di laporan
              penyedia. Bounce dan keluhan memblokir pengiriman berikutnya.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const entry = Object.fromEntries(new FormData(e.currentTarget));
                void act(
                  "providerEvent",
                  "Catat " + entry.kind + " untuk " + entry.id,
                  entry,
                );
              }}
            >
              <label>
                Email member
                <input type="email" name="id" required />
              </label>
              <label>
                Kejadian
                <select name="kind">
                  <option value="unsubscribe">Berhenti</option>
                  <option value="bounce">Bounce</option>
                  <option value="complaint">Keluhan</option>
                  <option value="delivered">Diterima server tujuan</option>
                </select>
              </label>
              <label>
                Waktu laporan
                <input name="date" type="datetime-local" required />
              </label>
              <label>
                ID pesan untuk pencocokan
                <input name="mid" />
              </label>
              <button>Catat bukti</button>
            </form>
          </details>
          <details>
            <summary>Penghentian perlu konfirmasi ({d.blocked.length})</summary>
            <p>
              Hentikan kontak di semua daftar eksternal sebelum mencatat bukti.
            </p>
            {d.blocked.map((r) => (
              <article key={r.email}>
                {r.email} · {r.reason}
                {button("confirmStop", "Catat bukti penghentian " + r.email, {
                  id: r.email,
                })}
              </article>
            ))}
          </details>
          <details>
            <summary>Gagal atau belum pasti ({d.failures.length})</summary>
            {d.failures.map((r) => (
              <article key={r.id}>
                <Fields row={r} />
                {r.status === "failed" &&
                  /^HTTP 4/.test(r.issue) &&
                  button("retry", "Ulangi pesan ditolak #" + r.id, {
                    item: r.id,
                  })}
              </article>
            ))}
          </details>
          <MailLists onSaved={()=>refresh(x=>x+1)} />
          <section className={ui.board}>
            <small>OTOMATISASI · PEMANTAUAN</small>
            <h2>Perjalanan email member</h2>
            <p>
              Aturan layanan yang aktif diproses oleh worker email. Pesan
              promosi mengikuti izin terpisah. Jumlah kandidat dapat berubah
              sebelum pengiriman.
            </p>
            <div className={ui.grid}>
              {d.journey?.map((row) => (
                <div className={ui.tile} key={row.event}>
                  <b>
                    {
                      (
                        {
                          member: "Pendaftaran",
                          free: "Akses gratis",
                          order: "Pesanan baru",
                          paid: "Pembelian lunas",
                        } as Record<string, string>
                      )[row.event]
                    }
                  </b>
                  <strong>{row.ready}</strong>layanan menunggu antrean
                  <small>
                    {row.state} · jeda {row.delay_minutes} menit
                  </small>
                  <small>{row.eligible} kandidat daftar berizin</small>
                </div>
              ))}
            </div>
            <p>
              Gunakan daftar uji internal dahulu. Periksa penerimaan dan
              penghentian di Mailketing sebelum membuka sinkronisasi.
            </p>
          </section>
          <EmailStudio />
        </>
      )}
    </main>
  );
}
