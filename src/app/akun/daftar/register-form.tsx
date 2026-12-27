"use client";
import { acquisition } from "@/lib/acquisition";
import Preferences from "../components/preferences";
import AlternativeLogin, { type Options } from "../alternative-login";
import Link from "next/link";
import { useState } from "react";
import { Notice } from "../../belajar/ui";
import "../../belajar/learning.css";
export default function RegisterForm({
  next,
  options,
  region = false,
  preferences = false,
  mailReady = false,
}: {
  mailReady?: boolean;
  preferences?: boolean;
  region?: boolean;
  next: string;
  options?: Options;
}) {
  const [busy, setBusy] = useState(false),
    [success, setSuccess] = useState(false),
    [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const login = "/akun/login?next=" + encodeURIComponent(next);
  return (
    <main className="learning-app">
      <header className="lr-topbar">
        <Link className="lr-brand" href="/">
          KonsepSTIFIn
        </Link>
        <Link href={login}>Sudah punya akun? Masuk</Link>
      </header>
      <section className="lr-card lr-auth-card">
        <div className="ks-welcome" aria-hidden="true" />
        <span className="lr-eyebrow">SATU AKUN KONSEP STIFIN</span>
        <h1>{success ? "Akun Anda sudah dibuat." : "Buat akun peserta"}</h1>
        <p>
          {success
            ? "Masuk untuk melanjutkan. Periksa email verifikasi atau kirim ulang melalui Keamanan dan preferensi."
            : "Satu akun untuk kelas, pembelian, dan layanan tes."}
        </p>
        {!success && (
          <AlternativeLogin options={options} intent="register" next={next} />
        )}
        <Notice message={message} error={!success} />
        {success ? (
          <>
            <Link className="lr-button" href={login}>
              Masuk dan lanjutkan →
            </Link>
            <p>
              Setelah masuk, buka Produk saya untuk melanjutkan kelas atau
              Perpustakaan ebook untuk memilih bacaan gratis.
            </p>
          </>
        ) : (
          <form
            aria-busy={busy}
            onSubmit={async (e) => {
              e.preventDefault();
              if (busy) return;
              const d = Object.fromEntries(new FormData(e.currentTarget));
              if (d.confirm !== d.password) {
                setMessage("Konfirmasi kata sandi belum cocok.");
                return;
              }
              delete d.confirm;
              setBusy(true);
              setMessage("");
              try {
                const response = await fetch("/api/account/register", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ...d,
                    utm: acquisition(
                      Object.fromEntries(new URLSearchParams(location.search)),
                    ),
                  }),
                });
                const result = await response.json().catch(() => null);
                if (!result)
                  throw new Error(
                    "Status pendaftaran belum dapat dipastikan. Coba masuk sebelum mendaftar ulang.",
                  );
                if (!response.ok)
                  throw new Error(
                    result.message || "Pendaftaran belum berhasil.",
                  );
                setSuccess(true);
                setMessage(result.message);
              } catch (error) {
                setMessage(
                  error instanceof TypeError
                    ? "Koneksi terputus. Periksa akun sebelum mencoba lagi."
                    : error instanceof Error
                      ? error.message
                      : "Pendaftaran belum berhasil. Coba lagi.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              Nama lengkap
              <input
                name="name"
                autoComplete="name"
                minLength={2}
                maxLength={120}
                required
              />
            </label>
            <details>
              <summary>Kontak dan domisili (opsional)</summary>
              <label>
                Nomor WhatsApp
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="0812… atau +62812…"
                  maxLength={40}
                />
              </label>
              <p className="lr-muted">
                Nama dan WhatsApp otomatis terisi saat checkout. Anda bisa
                mengubah data peserta saat memesan.
              </p>
              {region && (
                <>
                  <p className="lr-muted">
                    Jika mengisi domisili, lengkapi provinsi dan kabupaten atau
                    kota.
                  </p>
                  <label>
                    Provinsi
                    <input
                      name="province"
                      autoComplete="address-level1"
                      minLength={2}
                      maxLength={100}
                    />
                  </label>
                  <label>
                    Kabupaten atau kota
                    <input
                      name="city"
                      autoComplete="address-level2"
                      minLength={2}
                      maxLength={100}
                    />
                  </label>
                </>
              )}
              {preferences && <Preferences />}
            </details>
            <label>
              Email aktif
              <input
                name="email"
                type="email"
                maxLength={254}
                autoComplete="email"
                required
              />
            </label>
            <label>
              Kata sandi (minimal 12 karakter)
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                minLength={12}
                maxLength={1024}
                required
                autoComplete="new-password"
              />
            </label>
            <label>
              Konfirmasi kata sandi
              <input
                name="confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
              />
            </label>
            <button
              className="register-password-toggle"
              type="button"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            </button>
            {mailReady && (
              <label
                style={{ display: "flex", alignItems: "flex-start", gap: 10 }}
              >
                <input
                  style={{ width: 18, minWidth: 18 }}
                  type="checkbox"
                  name="mailOpt"
                  value="yes"
                />
                <span>
                  Saya setuju email saya disinkronkan ke Mailketing untuk
                  menerima edukasi dan promosi STIFIn Mulia sesuai aktivitas
                  akun dan pembelian. Opsional. Anda bisa berhenti di preferensi
                  akun.
                </span>
              </label>
            )}
            <p className="lr-muted">
              Jika Anda datang melalui tautan mitra, asal referral yang valid
              dicatat bersama pendaftaran. Baca{" "}
              <Link href="/privasi">kebijakan privasi</Link> untuk penggunaan
              data Anda.
            </p>
            <button disabled={busy} type="submit">
              {busy ? "Menyimpan…" : "Buat akun peserta"}
            </button>
          </form>
        )}
        <p className="lr-muted" style={{ marginTop: 22 }}>
          Sudah memiliki akun peserta atau promotor?{" "}
          <Link href={login}>Masuk dengan akun yang sama</Link>.
        </p>
      </section>
    </main>
  );
}
