"use client";
import {MemberTabs} from "./components/member-tabs";
import { useEffect, useState } from "react";
import Link from "next/link";
import "../rc.css";
type Me = {
  email: string;
  verified_at: string;
  methods: string[];
  roles: string[];
  marketing: string;
  password_ready: boolean | null;
  goal: string;
  workshops: string;
  test_state: string;
  interests: string[];
  alias: string;
};
export default function SecurityPanel({
  publicMode = false,
}: {
  publicMode?: boolean;
}) {
  const [me, setMe] = useState<Me>(),
    [action, setAction] = useState("request"),
    [token, setToken] = useState(""),
    [msg, setMsg] = useState(""),
    [busy, setBusy] = useState(false),
    [url, setUrl] = useState(""),
    [refresh, update] = useState(0);
  useEffect(() => {
    if (publicMode) {
      function readFragment() {
        const [kind, key] = location.hash.slice(1).split("/");
        if (["stop", "verify", "reset"].includes(kind) && key) {
          history.replaceState(null, "", location.pathname);
          queueMicrotask(() => {
            setMsg("");
            setAction(kind);
            setToken(key);
          });
        }
      }
      readFragment();
      window.addEventListener("hashchange", readFragment);
      return () => window.removeEventListener("hashchange", readFragment);
    }
    let live = true;
    fetch("/api/account/security", { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json();
        if (live) {
          if (r.ok) setMe(d.me);
          else setMsg(d.message);
        }
      })
      .catch(() => {
        if (live) setMsg("Tidak dapat memuat akun.");
      });
    return () => {
      live = false;
    };
  }, [publicMode, refresh]);
  async function send(action: string, data: object = {}) {
    if (busy) return;
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/account/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, token, ...data }),
      });
      const d = await r.json();
      setMsg(d.message);
      if (r.ok) {
        if (d.url) setUrl(d.url);
        if (publicMode && action !== "request") setAction("done");
        if (action === "password") setMe(undefined);
        else if (!publicMode) update((x) => x + 1);
      }
    } catch {
      setMsg("Koneksi terputus. Periksa status sebelum mengulang.");
    } finally {
      setBusy(false);
    }
  }
  const title: Record<string, string> = {
    request: "Pulihkan akun melalui email",
    stop: "Berhenti menerima promosi",
    verify: "Verifikasi alamat email",
    reset: "Buat kata sandi baru",
    done: "Konfirmasi akun",
  };
  const password = (
    <label>
      Kata sandi baru
      <input
        required
        minLength={12}
        maxLength={1024}
        type="password"
        autoComplete="new-password"
        name="password"
        placeholder="Minimal 12 karakter"
      />
    </label>
  );
  return (
    <main className={publicMode ? "rc compact" : "rc compact ks-member-settings"}>
      {!publicMode&&me&&<MemberTabs roles={me.roles} active="/akun/keamanan"/>}
      <Link href={publicMode ? "/akun/login" : "/akun"}>
        ← {publicMode ? "Masuk" : "Beranda"}
      </Link>
      <h1>{publicMode ? title[action] : "Keamanan & preferensi"}</h1>
      <p role="status">{busy ? "Memproses…" : msg}</p>
      {publicMode ? (
        action !== "done" && (
          <section>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(
                  action,
                  Object.fromEntries(new FormData(e.currentTarget)),
                );
              }}
            >
              {action === "request" && (
                <label>
                  Email akun
                  <input
                    name="email"
                    autoComplete="email"
                    type="email"
                    required
                  />
                </label>
              )}
              {action === "reset" && password}
              {action === "stop" && (
                <p>Email yang diperlukan untuk layanan akun tetap tersedia.</p>
              )}
              <button className="primary" disabled={busy}>
                {action === "request" ? "Minta tautan" : title[action]}
              </button>
            </form>
          </section>
        )
      ) : !me ? (
        <Link href="/akun/login">{msg ? "Masuk kembali" : "Memuat akun…"}</Link>
      ) : (
        <>
          <section>
            <h2>{me.email}</h2>
            <p>
              {me.verified_at
                ? "Email terverifikasi"
                : "Email belum terverifikasi"}
            </p>
            {!me.verified_at && (
              <button disabled={busy} onClick={() => send("resend")}>
                Kirim ulang verifikasi
              </button>
            )}
            <p>
              Google{" "}
              {me.methods.includes("google") ? "terhubung" : "belum terhubung"}{" "}
              · WhatsApp{" "}
              {me.methods.includes("wa")
                ? "terverifikasi dan tertaut"
                : "belum tertaut"}
            </p>
            <p>
              Kata sandi{" "}
              {me.password_ready === null
                ? "perlu dikonfirmasi"
                : me.password_ready
                  ? "sudah dibuat"
                  : "belum dibuat"}
            </p>
            <Link href="/akun/metode-masuk">Kelola metode masuk</Link> ·{" "}
            <Link href="/akun/konfirmasi">Pulihkan sandi</Link>
          </section>
          <details>
            <summary>Ganti kata sandi</summary>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(
                  "password",
                  Object.fromEntries(new FormData(e.currentTarget)),
                );
                e.currentTarget.reset();
              }}
            >
              <label>
                Kata sandi saat ini
                <input
                  type="password"
                  name="current"
                  required
                  autoComplete="current-password"
                />
              </label>
              {password}
              <button disabled={busy}>Ganti dan akhiri semua sesi</button>
            </form>
          </details>
          <section>
            <h2>Email STIFIn Mulia</h2>
            <p>
              Email keamanan dan transaksi tetap tersedia. Izin promosi bersifat
              opsional.
            </p>
            {["allowed", "waiting"].includes(me.marketing) ? (
              <>
                <p>
                  {me.marketing === "allowed"
                    ? "Izin edukasi dan promosi tercatat."
                    : !me.verified_at
                      ? "Izin tersimpan. Buka tautan verifikasi di email Anda atau kirim ulang lewat tombol di atas."
                      : "Izin tersimpan, tetapi pengiriman tertahan. Hubungi admin untuk memeriksa alamat ini."}
                </p>
                <button disabled={busy} onClick={() => send("optout")}>
                  Berhenti berlangganan
                </button>
                <button disabled={busy} onClick={() => send("link")}>
                  Buat tautan berhenti tanpa login
                </button>
                {url && <a href={url}>Tautan berhenti pribadi</a>}
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void send("optin", { agree: true });
                }}
              >
                <label>
                  <input type="checkbox" required /> Saya setuju email
                  disinkronkan ke Mailketing untuk edukasi dan promosi STIFIn
                  Mulia sesuai aktivitas saya.
                </label>
                <button disabled={busy}>Berikan persetujuan</button>
              </form>
            )}
          </section>
          <section>
            <h2>Tujuan belajar</h2>
            <Link href="/akun/profil">Edit profil dan domisili</Link>
            <p>
              Referral {me.alias || "belum tercatat"} ·{" "}
              {me.roles.includes("promoter") ? "Promotor" : "Member"}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                void send("preferences", {
                  ...Object.fromEntries(data),
                  interests: data.getAll("interests"),
                });
              }}
            >
              <div className="grid">
                {[
                  "Parenting",
                  "Pendidikan",
                  "Karier",
                  "Keluarga",
                  "Bisnis",
                  "Pengembangan diri",
                  "Promotor",
                ].map((x) => (
                  <label key={x}>
                    <input
                      type="checkbox"
                      name="interests"
                      value={x}
                      defaultChecked={me.interests?.includes(x)}
                    />{" "}
                    {x}
                  </label>
                ))}
              </div>
              <label>
                Tujuan (opsional)
                <textarea
                  name="goal"
                  maxLength={300}
                  defaultValue={me.goal || ""}
                />
              </label>
              <label>
                Sudah mengikuti tes?
                <select name="test" defaultValue={me.test_state}>
                  <option value="unknown">Tidak menjawab</option>
                  <option value="yes">Sudah</option>
                  <option value="no">Belum</option>
                </select>
              </label>
              <label>
                Workshop yang pernah diikuti (opsional)
                <input
                  name="workshops"
                  maxLength={300}
                  defaultValue={me.workshops || ""}
                />
              </label>
              <button className="primary" disabled={busy}>
                Simpan profil belajar
              </button>
            </form>
            <p>
              <Link
                href={
                  me.test_state === "yes"
                    ? "/akun/jalur-promotor"
                    : "/tes-stifin"
                }
              >
                {me.test_state === "yes"
                  ? "Pelajari jalur promotor"
                  : "Informasi Tes STIFIn"}
              </Link>{" "}
              · <Link href="/akun/aktivitas">Aktivitas saya</Link>
            </p>
          </section>
        </>
      )}
    </main>
  );
}
