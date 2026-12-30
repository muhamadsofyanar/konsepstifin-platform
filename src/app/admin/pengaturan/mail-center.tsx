"use client";
import { useEffect, useState } from "react";
import { renderLetter, validLetter, type Letter } from "@/lib/email-studio";
import css from "./email-studio.module.css";

type History = {
  campaign: string;
  subject: string;
  scheduled: string;
  total: number;
  pending: number;
  sending: number;
  accepted: number;
  review: number;
  skipped: number;
};
type Info = {
  series: boolean;
  study: boolean;
  sync: boolean;
  links: boolean;
  configured: boolean;
  summary: { accepted: number; pending: number; review: number };
  contacts: number;
  history: History[];
};
type Review = { at: string; proof: string; count: number };
const endpoint = "/api/admin/mail-center";
const stamp = (at: string) =>
  new Date(at).toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  }) + " WIB";
const blank = { subject: "", title: "", body: "", cta: "Buka ruang belajar" };
const fields = {
  subject: "Subjek",
  title: "Judul",
  body: "Isi pesan",
  cta: "Teks tombol",
};
export default function MailCenter({ contact }: { contact?: boolean } = {}) {
  const [info, setInfo] = useState<Info>(),
    [letter, edit] = useState<Letter>(blank),
    [when, schedule] = useState(""),
    [review, setReview] = useState<Review>(),
    [message, say] = useState(""),
    [busy, lock] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    fetch(endpoint, { cache: "no-store", signal: c.signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
        if (!c.signal.aborted) setInfo(data);
      })
      .catch(() => {
        if (!c.signal.aborted) say("Ringkasan belum tersedia.");
      });
    return () => c.abort();
  }, []);
  async function run(
    action: string,
    extra: Record<string, unknown> = {},
    question?: string,
  ) {
    if (busy || (question && !confirm(question))) return;
    lock(true);
    say("");
    try {
      if (action !== "refresh") {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, confirmed: !!question, ...extra }),
        });
        const data = await res.json();
        say(data.message);
        if (action === "preview" || action === "queue")
          setReview(res.ok && action === "preview" ? data : undefined);
        if (!res.ok || action === "preview" || action === "test") return;
        if (action === "queue") {
          edit(blank);
          schedule("");
        }
      }
      const r = await fetch(endpoint, { cache: "no-store" });
      if (!r.ok) throw Error();
      setInfo(await r.json());
    } catch {
      setInfo(undefined);
      setReview(undefined);
      say(
        "Status belum pasti. Perbarui ringkasan dan periksa riwayat sebelum mengulang.",
      );
    } finally {
      lock(false);
    }
  }
  const valid = validLetter(letter);
  return (
    <section className={css.studio}>
      <div className={css.head}>
        <h3>Pusat email</h3>
        <button type="button" disabled={busy} onClick={() => run("refresh")}>
          Perbarui
        </button>
      </div>
      {info && (
        <>
          <p>
            Kontak yang pernah diterima API · <b>{info.contacts}</b>
          </p>
          <div className={css.stats}>
            {Object.entries({
              "Diterima API": info.summary.accepted,
              "Dalam antrean": info.summary.pending,
              "Perlu dicek": info.summary.review,
            }).map(([label, n]) => (
              <div key={label}>
                <strong>{n}</strong>
                {label}
              </div>
            ))}
          </div>
          <small>
            Semua email aplikasi dalam 30 hari terakhir. Penerimaan API belum
            memastikan email masuk ke inbox.
          </small>
          {!info.configured && <p>Lengkapi token dan pengirim di Integrasi.</p>}
          {!info.links && (
            <p>
              Tautan berhenti berlangganan belum siap. Seri dan broadcast belum
              bisa dikirim.
            </p>
          )}
          <fieldset disabled={busy}>
            {(["study", "series"] as const).map((key) => {
              const label =
                key === "study" ? "Pengingat mingguan" : "Seri edukasi 90 hari";
              const active = info[key];
              return (
                <div className={css.head} key={key}>
                  <div>
                    <b>
                      {label} ·{" "}
                      {active
                        ? !info.configured ||
                          (key === "series" &&
                            (!(contact ?? info.sync) || !info.links))
                          ? "Tertahan"
                          : "Aktif"
                        : "Nonaktif"}
                    </b>
                    {key === "study" ? (
                      <div>
                        Senin pukul 19.00 WIB untuk member yang memilih
                        pengingat.
                      </div>
                    ) : (
                      <div>
                        <a href="/admin/pertumbuhan/seri">Sunting 20 email →</a>
                        {!(contact ?? info.sync) &&
                          " · Menunggu sinkronisasi kontak"}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={(active ? "Jeda " : "Aktifkan ") + label}
                    onClick={() =>
                      run(
                        key,
                        { enabled: !active },
                        active
                          ? "Jeda " +
                              label +
                              " dan batalkan antrean yang belum diproses?"
                          : key === "study"
                            ? "Aktifkan pengingat untuk member yang memilihnya?"
                            : "Aktifkan seri untuk member baru yang memenuhi syarat? Pastikan seri serupa di Mailketing tidak aktif.",
                      )
                    }
                  >
                    {active ? "Jeda" : "Aktifkan"}
                  </button>
                </div>
              );
            })}
            <details>
              <summary>Buat broadcast</summary>
              <p>
                Untuk semua member aktif dengan email terverifikasi dan izin
                pemasaran. Ada jeda 72 jam dengan seri dan pengingat. Penerima
                diperiksa ulang saat pengiriman.
              </p>
              <div className={css.grid}>
                <div>
                  {(Object.keys(fields) as (keyof Letter)[]).map((k) => (
                    <label key={k}>
                      {fields[k]}
                      <textarea
                        rows={k === "body" ? 7 : 2}
                        maxLength={
                          { subject: 150, title: 110, body: 3500, cta: 60 }[k]
                        }
                        value={letter[k]}
                        onChange={(e) => {
                          edit({ ...letter, [k]: e.target.value });
                          setReview(undefined);
                          say("");
                        }}
                      />
                    </label>
                  ))}
                  <small>Tombol menuju halaman Belajar.</small>
                  <label>
                    Jadwal WIB · kosongkan untuk kirim sekarang
                    <input
                      type="datetime-local"
                      value={when}
                      onChange={(e) => {
                        schedule(e.target.value);
                        setReview(undefined);
                        say("");
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    disabled={!valid}
                    onClick={() =>
                      run(
                        "test",
                        { letter, event: "broadcast" },
                        "Kirim satu contoh ke email akun Anda?",
                      )
                    }
                  >
                    Uji ke email saya
                  </button>
                  <button
                    type="button"
                    className={css.save}
                    disabled={!valid}
                    onClick={() =>
                      run("preview", {
                        letter,
                        at: when ? when + ":00+07:00" : "",
                      })
                    }
                  >
                    Tinjau penerima
                  </button>
                  {review && review.count > 0 && (
                    <div>
                      <p>
                        <b>{review.count} penerima</b> · {stamp(review.at)}
                      </p>
                      <button
                        type="button"
                        className={css.save}
                        onClick={() =>
                          run(
                            "queue",
                            { letter, ...review },
                            "Masukkan “" +
                              letter.subject +
                              "” ke antrean untuk " +
                              review.count +
                              " member pada " +
                              stamp(review.at) +
                              "?",
                          )
                        }
                      >
                        {when ? "Jadwalkan" : "Kirim sekarang"}
                      </button>
                    </div>
                  )}
                </div>
                {valid ? (
                  <iframe
                    sandbox=""
                    title="Pratinjau broadcast"
                    srcDoc={renderLetter("member", letter, true)}
                  />
                ) : (
                  <p>Pratinjau muncul setelah semua kolom naskah lengkap.</p>
                )}
              </div>
            </details>
            <details>
              <summary>Riwayat broadcast ({info.history.length})</summary>
              {!info.history.length && <p>Belum ada broadcast.</p>}
              {info.history.map((h) => (
                <div key={h.campaign} className={css.head}>
                  <div>
                    <b>{h.subject}</b> · {stamp(h.scheduled)}
                    <br />
                    {h.total} penerima · {h.accepted} diterima API · {h.pending}{" "}
                    menunggu · {h.sending} diproses · {h.skipped} dilewati ·{" "}
                    {h.review} perlu dicek
                  </div>
                  {h.pending > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        run(
                          "cancel",
                          { campaign: h.campaign },
                          "Batalkan sisa antrean untuk “" +
                            h.subject +
                            "”? Pesan yang sedang diproses tetap berjalan.",
                        )
                      }
                    >
                      Batalkan antrean
                    </button>
                  )}
                </div>
              ))}
            </details>
          </fieldset>
        </>
      )}
      <p role="status">{busy ? "Memproses…" : message}</p>
    </section>
  );
}
