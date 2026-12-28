"use client";
import { Daily, steps } from "../study/coach";
import { useMarks } from "../study/use-marks";
import { goals } from "@/lib/member-study";
import { recommend, type Course } from "../study/recommend";
import { choices } from "@/lib/reading-choice";
import Link from "next/link";
import { useState } from "react";
import { purchaseState, statusLabel } from "@/lib/portal-ui";
import { Priority } from "./priority";
import { useStudyShelf } from "./use-study-shelf";

import dynamic from "next/dynamic";
const Dock = dynamic(() => import("./dock"));
const Practice = dynamic(() => import("./practice"));
const DevelopmentPlan = dynamic(() => import("./development-plan"));
import { readingProfile } from "../study/profile";
import ui from "./member-home.module.css";

type Row = ReturnType<typeof useStudyShelf>["rows"][number];
function target({ g }: Row) {
  const lesson = Number(g.last_lesson_id);
  return (
    "/belajar/kelas/" +
    Number(g.product_id) +
    (lesson > 0 ? "?materi=" + lesson : "")
  );
}
function expiry(row: Row) {
  return Number.isFinite(row.expiry)
    ? "Akses hingga " +
        new Date(row.expiry).toLocaleString("id-ID", {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: "Asia/Jakarta",
        }) +
        " WIB"
    : "Tanpa batas waktu";
}

function Collection({ rows }: { rows: Row[] }) {
  const [format, changeFormat] = useState("all");
  const [filter, select] = useState("Semua"),
    [search, find] = useState(""),
    [limit, show] = useState(3);
  const filters: Record<string, (r: Row) => boolean> = {
    Semua: () => true,
    Berjalan: (r) => r.started && !r.finished,
    "Belum mulai": (r) => !r.started,
    Selesai: (r) => r.finished,
    "Segera berakhir": (r) => r.soon,
  };
  const visible = rows.filter(
    (r) =>
      filters[filter](r) &&
      (format === "all" || r.g.kind === format) &&
      String(r.g.title).toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <section id="koleksi" aria-label="Koleksi aktif">
      {rows.length > 0 && (
        <>
          <input
            aria-label="Cari di koleksi saya"
            type="search"
            value={search}
            placeholder="Cari judul kelas atau buku"
            onChange={(e) => {
              find(e.target.value);
              show(3);
            }}
          />
          <select
            aria-label="Jenis materi"
            value={format}
            onChange={(e) => {
              changeFormat(e.target.value);
              show(3);
            }}
          >
            <option value="all">Semua jenis materi</option>
            <option value="course">Kelas</option>
            <option value="ebook">E-book</option>
          </select>
          <div className={ui.filters}>
            {Object.keys(filters).map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={filter === label}
                onClick={() => {
                  select(label);
                  show(3);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {!visible.length && (
            <p role="status">
              Tidak ada materi yang cocok.{" "}
              <button
                type="button"
                onClick={() => {
                  select("Semua");
                  changeFormat("all");
                  find("");
                  show(3);
                }}
              >
                Atur ulang
              </button>
            </p>
          )}
          {visible.slice(0, limit).map((r) => (
            <Link
              className={ui.item}
              key={String(r.g.product_id)}
              href={target(r)}
            >
              <small>
                {r.g.kind === "ebook"
                  ? "E-book"
                  : r.g.kind === "course"
                    ? "Kelas"
                    : "Program"}{" "}
                ·{" "}
                {r.finished
                  ? "Selesai"
                  : r.started
                    ? "Sedang dipelajari"
                    : "Belum mulai"}
              </small>
              <strong>{String(r.g.title)} ↗</strong>
              {r.stats.total > 0 && (
                <span>
                  <progress
                    aria-label={"Progres " + r.g.title}
                    value={r.stats.done}
                    max={r.stats.total}
                  />{" "}
                  {r.stats.percent}%
                </span>
              )}
              <small>
                {r.soon && <b>Segera berakhir · </b>}
                {expiry(r)}
              </small>
            </Link>
          ))}
          {visible.length > limit && (
            <button type="button" onClick={() => show(limit + 6)}>
              Lihat lebih banyak ({visible.length - limit})
            </button>
          )}
        </>
      )}
      <Link className={ui.more} href="/belajar?tab=classes">
        Lihat seluruh koleksi →
      </Link>
    </section>
  );
}
type Props = {
  firstName?: string;
  partner?: boolean;
  attended?: boolean;
  code?: string;
  interests?: string[];
  courses?: Course[];
  next: { service: string; when: string } | null;
  verify: boolean;
  tested: boolean;
  wantsPromotion: boolean;
};
export default function MemberHome({
  next,
  firstName,
  partner = false,
  attended = false,
  code = "",
  interests = [],
  courses = [],
  verify,
  tested,
  wantsPromotion,
}: Props) {
  const { rows, data, failed, retry, urgent } = useStudyShelf();
  const [shortcuts, showShortcuts] = useState(false);
  const [practice, setPractice] = useState(false);
  const [opened, setOpened] = useState(false);
  const store = useMarks();
  const chosen = store.get("goal", "primary");
  const goal = goals.includes(chosen)
    ? chosen
    : interests.find((x) => goals.includes(x)) || "Pengembangan diri";
  const recent = store.marks
    .filter((m) => m.kind === "read")
    .map((m) => rows.find((r) => String(r.g.product_id) === m.target))
    .filter((r) => !!r);
  const lastBook = recent.find((r) => r.g.kind === "ebook");
  const hasTest = tested || choices.slice(2).includes(code);
  const focus =
    recent.find((r) => !r.finished) ??
    rows.find((r) => r.started && !r.finished) ??
    rows.find((r) => !r.finished);
  const suggestion = recommend({
    goal,
    code,
    tested: hasTest,
    book: String(lastBook?.g.title ?? ""),
    courses: courses.filter(
      (c) =>
        c.id !== Number(focus?.g.product_id) &&
        (!c.owned || rows.some((r) => Number(r.g.product_id) === c.id)),
    ),
    attended,
    finished: rows.filter((r) => r.finished).map((r) => Number(r.g.product_id)),
  });
  const unpaid = Number(data?.summary?.[0]?.unpaid);
  const profile = readingProfile(code);
  const offer =
    !data || failed || next || unpaid > 0
      ? null
      : !partner &&
          hasTest &&
          (goal === "Promotor" || (!chosen && wantsPromotion))
        ? [
            "Ingin mendampingi orang lain?",
            "Kenali tahapan, workshop, dan persiapan menjadi promotor.",
            "Pelajari jalurnya",
            "/akun/jalur-promotor",
          ]
        : (suggestion ??
          (hasTest
            ? [
                "Terapkan hasil tes Anda",
                "Pilih satu bacaan untuk dicoba di rumah atau saat belajar.",
                "Pilih bacaan pendamping",
                "/akun/ebook",
              ]
            : [
                "Ingin mengenal diri atau keluarga?",
                "Bandingkan biaya tes sesuai jumlah peserta sebelum menentukan pilihan.",
                "Hitung biaya tes",
                "/cek-biaya-tes",
              ]));
  return (
    <div className={ui.home} id="ruang-belajar">
      <header className={ui.heading}>
        <div>
          <span>RUANG BELAJAR</span>
          <h1>{firstName ? "Halo, " + firstName + "!" : "Belajar hari ini"}</h1>
          <Link href="/akun/profil" className={ui.profile}>
            {profile
              ? profile + " (" + code + ") · Pilihan bacaan"
              : "Atur profil belajar"}{" "}
            ↗
          </Link>
        </div>
        {data && (
          <div className={ui.stats}>
            <b>{rows.length} aktif</b> · {rows.filter((r) => r.finished).length}{" "}
            selesai
          </div>
        )}
      </header>
      {next && (
        <Link className={ui.notice} href="/akun/aktivitas#permintaan">
          <strong>
            {next.service} · {next.when} WIB
          </strong>{" "}
          Periksa lokasi dan jadwal →
        </Link>
      )}
      {unpaid > 0 && (
        <Link className={ui.notice} href="/belajar?tab=orders">
          {unpaid} pesanan menunggu pembayaran · Periksa pesanan →
        </Link>
      )}
      <div className={ui.hero}>
        {failed ? (
          <p role="alert">
            Akses belajar belum termuat.{" "}
            <button type="button" onClick={retry}>
              Coba lagi
            </button>
          </p>
        ) : !data ? (
          <p role="status">Memuat koleksi Anda…</p>
        ) : focus ? (
          <Priority
            key={String(focus.g.product_id)}
            label={focus.started ? "Lanjutkan belajar" : "Siap dipelajari"}
            title={String(focus.g.title)}
            detail={
              focus.stats.total
                ? focus.stats.percent +
                  "% selesai · " +
                  focus.stats.done +
                  " dari " +
                  focus.stats.total +
                  " materi wajib"
                : focus.started
                  ? "Lanjutkan dari materi yang sudah Anda buka."
                  : "Mulai dari materi pertama."
            }
            action={focus.started ? "study_resume" : "study_start"}
            cta={
              focus.g.kind === "ebook"
                ? focus.started
                  ? "Lanjutkan membaca"
                  : "Buka e-book"
                : focus.started
                  ? "Kembali ke materi"
                  : "Mulai belajar"
            }
            href={target(focus)}
          >
            {focus.stats.total > 0 && (
              <progress
                max={focus.stats.total}
                value={focus.stats.done}
                aria-label="Progres materi utama"
              />
            )}
            {focus.soon && <small>{expiry(focus)}</small>}
          </Priority>
        ) : (
          <Priority
            key="guide"
            label={rows.length ? "Koleksi selesai" : "Mulai di sini"}
            title={
              rows.length
                ? "Semua materi wajib selesai"
                : "Kenali STIFIn lewat bacaan gratis"
            }
            detail={
              rows.length
                ? "Pilih topik baru atau ulangi materi dari koleksi Anda."
                : "Pilih satu e-book. Setelah akses aktif, Anda bisa membukanya lagi dari halaman ini."
            }
            action="study_guide"
            cta={rows.length ? "Jelajahi kelas" : "Pilih e-book gratis"}
            href={
              rows.length
                ? "/belajar?tab=catalog&jenis=course"
                : "/akun/ebook?filter=gratis"
            }
          />
        )}
      </div>
      <div className={ui.grid}>
        <div>
          {rows.length > 0 && (
            <details className={ui.card}>
              <summary>
                Kelas dan e-book saya
                {urgent.length > 0 &&
                  " · " + urgent.length + " segera berakhir"}
              </summary>
              <Collection rows={rows} />
            </details>
          )}
          {!rows.length && (
            <Link className={ui.more} href="/belajar?tab=classes">
              Kelas dan e-book saya →
            </Link>
          )}
          <div id="latihan">
            <Daily store={store} code={code} goal={goal} />
          </div>
          <details
            className={ui.card}
            onToggle={(e) => {
              if (e.currentTarget.open) setPractice(true);
            }}
          >
            <summary>Latihan sehari-hari</summary>
            {practice && <Practice />}
          </details>
          <details
            className={ui.card}
            onToggle={(e) => {
              if (e.currentTarget.open) setOpened(true);
            }}
          >
            <summary>Jurnal dan rencana 30 hari</summary>
            {opened && <DevelopmentPlan />}
          </details>
          <Link className={ui.more} href="/akun/perjalanan#jalur">
            Jalur belajar{" "}
            {store.state === "ready" &&
              "· " +
                store.marks.filter((m) => m.kind === "step").length +
                " dari " +
                steps.length}{" "}
            →
          </Link>
        </div>
        <aside>
          {offer && (
            <Priority
              key={offer[3]}
              label="Untuk Anda"
              title={offer[0]}
              detail={offer[1]}
              cta={offer[2]}
              href={offer[3]}
              action="study_recommend"
            />
          )}
          <details className={ui.card}>
            <summary>Kelas, tes dan pendampingan</summary>
            <nav aria-label="Jelajahi layanan">
              {[
                ["/belajar?tab=catalog", "Katalog kelas dan buku"],
                ["/produk/layanan/tesPersonal", "Tes personal"],
                ["/tes-stifin", "Paket tes keluarga"],
                ["/promotor", "Cari promotor"],
                ["/kontak", "Hubungi tim layanan"],
                ["/affiliate#program", "Program affiliate"],
              ].map(([url, label]) => (
                <Link key={url} href={url}>
                  {label} →
                </Link>
              ))}
            </nav>
          </details>
          {unpaid === 0 && !!data?.purchases?.length && (
            <details className={ui.card}>
              <summary>Pembelian terbaru</summary>
              {data.purchases.slice(0, 3).map((p) => (
                <Link
                  className={ui.item}
                  href="/belajar?tab=orders"
                  key={String(p.id)}
                >
                  <strong>
                    {String(
                      (p.snapshot as { title?: string })?.title ||
                        p.number ||
                        "Produk",
                    )}
                  </strong>
                  <small>{statusLabel(purchaseState(p))}</small>
                </Link>
              ))}
              <Link className={ui.more} href="/belajar?tab=orders">
                Semua pembelian →
              </Link>
            </details>
          )}
          <details
            className={ui.card}
            onToggle={(e) => {
              if (e.currentTarget.open) showShortcuts(true);
            }}
          >
            <summary>Pintasan pilihan saya</summary>
            {shortcuts && (
              <Dock
                scope="peserta"
                items={[
                  ["Kelas", "/belajar?tab=classes", "book"],
                  ["Jadwal", "/akun/aktivitas#permintaan", "calendar"],
                  ["E-book", "/akun/ebook", "book"],
                  ["Tagihan", "/akun/aktivitas#tagihan", "wallet"],
                  ["Aktivitas", "/akun/aktivitas", "chart"],
                  ["Bantuan", "/akun/aktivitas#bantuan", "chat"],
                  ["Profil", "/akun/profil", "person"],
                  ["Keranjang", "/akun/keranjang", "ticket"],
                  ["Perjalanan", "/akun/perjalanan", "chart"],
                  ["Sertifikat", "/belajar?tab=certificates", "ticket"],
                ]}
              />
            )}
          </details>
          {verify && (
            <Link className={ui.more} href="/akun/keamanan">
              Verifikasi email untuk pemulihan akun →
            </Link>
          )}
          <Link className={ui.more} href="/belajar?tab=support">
            Butuh bantuan akses?
          </Link>
        </aside>
      </div>
    </div>
  );
}
