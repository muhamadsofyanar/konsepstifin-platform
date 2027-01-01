"use client";
import { InviteFriend } from "../study/engage";
import LearningSetup from "./learning-setup";
import { productPath } from "@/lib/product-links";
import { Daily, steps, useWibDay } from "../study/coach";
import { useMarks } from "../study/use-marks";
import { goals } from "@/lib/member-study";
import { recommend, type Course } from "../study/recommend";
import WorkspaceActions from "../../components/workspace-actions";
import { choices, typeMatches } from "@/lib/reading-choice";
import Link from "next/link";
import { useState } from "react";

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
  personalSetup?: boolean;
  firstName?: string;
  hourWib?: number;
  partner?: boolean;
  attended?: boolean;
  code?: string;
  interests?: string[];
  courses?: Course[];
  books?: {title: string; slug: string}[];
  next: { service: string; when: string } | null;
  verify: boolean;
  tested: boolean;
  wantsPromotion: boolean;
};
export default function MemberHome({
  next,
  firstName,hourWib,
  partner = false,
  attended = false,
  code: initialCode = "",
  personalSetup = false,
  interests = [],
  courses = [],
  books = [],
  verify,
  tested,
  wantsPromotion,
}: Props) {
  const { rows: activeRows, data, failed, retry } = useStudyShelf();
  const [searchRequested, toggleSearch] = useState(false);
  const [shortcuts, showShortcuts] = useState(false);
  const [practice, setPractice] = useState(false);
  const [opened, setOpened] = useState(false);
  const store = useMarks();
  const [code,setCode] = useState(initialCode);
  const [saved,setSaved] = useState("");
  const greeting=hourWib===undefined?"Halo":hourWib<4||hourWib>=18?"Selamat malam":hourWib<11?"Selamat pagi":hourWib<15?"Selamat siang":"Selamat sore";
  const chosen = store.get("goal", "primary");
  const goal = goals.includes(chosen)
    ? chosen
    : interests.find((x) => goals.includes(x)) || "Pengembangan diri";
  const history = new Set(
    store.marks.filter((m) => m.kind === "read").map((m) => m.target),
  );
  const rows = activeRows.map((r) =>
    history.has(String(r.g.product_id)) ? { ...r, started: true } : r,
  );
  const urgent = rows.filter((r) => r.soon).sort((a, b) => a.expiry - b.expiry);
  const byId = new Map(rows.map((r) => [String(r.g.product_id), r]));
  const recent = [...history.keys()]
    .map((id) => byId.get(id))
    .filter((r) => !!r);
  const lastBook = recent.find((r) => r.g.kind === "ebook");
  const hasTest = code ? choices.slice(2).includes(code) : tested;
  const day = useWibDay();
  const practiced = !!store.get("daily", day);
  const milestones = [goals.includes(chosen),rows.some(r=>r.started||r.finished),store.marks.some(m=>m.kind==="daily")];
  const focus =
    recent.find((r) => !r.finished) ??
    rows.find((r) => r.started && !r.finished) ??
    urgent.find(r=>!r.finished) ??
    rows.find(r=>!r.finished && choices.slice(3).includes(code) && typeMatches(String(r.g.title),code)) ??
    rows.find((r) => !r.finished);
  const other = rows.filter((r) => r !== focus);
  const preview = [...new Set([...urgent, ...recent, ...other])]
    .filter((r) => r !== focus && !r.finished)
    .slice(0, 2);
  const searching = searchRequested && (preview.length > 0 || rows.length > 1);
  const suggestion = recommend({
    goal,
    code,
    tested: hasTest,
    book: String(lastBook?.g.title ?? ""),
    courses: courses.filter(
      (c) =>
        c.id !== Number(focus?.g.product_id) &&
        !preview.some((r) => Number(r.g.product_id) === c.id) &&
        (!c.owned || rows.some((r) => Number(r.g.product_id) === c.id)),
    ),
    attended,
    finished: rows.filter((r) => r.finished).map((r) => Number(r.g.product_id)),
  });
  const unpaid = Number(data?.summary?.[0]?.unpaid ?? 0);
  const needsAttention = !!next || unpaid > 0;
  const starter = personalSetup && data && !failed && !needsAttention && store.state==="ready" && !rows.some(r=>r.finished) && !(milestones[1] && milestones[2]);
  const review = recent.find(r => r.finished) ?? rows.find(r => r.finished);
  const firstBook = personalSetup && !rows.length && !needsAttention
    ? books.find(b => choices.slice(3).includes(code) && typeMatches(b.title, code))
      ?? books.find(b => /\b9\s+personaliti\s+genetik\b/i.test(b.title) &&
        !choices.slice(3).some(c => typeMatches(b.title, c)))
    : undefined;

  const profile = readingProfile(code);
  const offer =
    !data || failed || needsAttention || (personalSetup && store.state !== "ready")
      ? null
      : !partner &&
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
      <header className={ui.heading} data-dashboard-title="">
        <div>
          <span className={ui.kicker}>RUANG BELAJAR</span>
          <h1>{firstName ? greeting+", " + firstName + "!" : "Yuk, belajar hari ini!"}</h1>
          <Link href="/akun/profil" className={ui.profile}>
            {profile
              ? profile + " (" + code + ") · Pilihan bacaan"
              : "Atur profil belajar"}{" "}
            ↗
          </Link>
        </div>
        {rows.length > 1 && (
          <div className={ui.stats}>
            <b>{rows.filter(r => r.finished).length} dari {rows.length} selesai</b>
          </div>
        )}
      </header>
      {starter && !milestones[0] && !rows.length && !milestones[2] &&
        <p className={ui.welcome}>Senang bisa belajar bersama Anda. Mulai dari satu bacaan singkat, yuk.</p>}
      {saved&&<p role="status">{saved}</p>}
      <div className={ui.grid}>
        <div>
          {needsAttention && (
            <section className={ui.alerts} aria-label="Perlu perhatian">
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
            </section>
          )}
          {!searching && <div className={ui.hero}>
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
                      "tersisa " + (focus.stats.total - focus.stats.done) + " materi wajib"
                    : focus.started
                      ? "Yuk, lanjutkan dari bagian terakhir."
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
                {focus.soon && <small>Segera berakhir · {expiry(focus)}</small>}
              </Priority>
            ) : needsAttention && !rows.length ? null : (
              <Priority
                key="guide"
                label={rows.length ? "Koleksi selesai" : "Mulai di sini"}
                title={
                  rows.length
                    ? "Semua materi wajib selesai"
                    : firstBook ? firstBook.title : hasTest ? "Pahami hasil tes Anda" : "Kenali STIFIn lewat bacaan gratis"
                }
                detail={
                  rows.length
                    ? "Apa satu hal yang ingin Anda praktikkan? Buka kembali materinya atau pilih kelas berikutnya."
                    : firstBook ? "Baca bagian pembuka. Apa yang terasa akrab dalam keseharian Anda?"
                    : choices.slice(3).includes(code) ? "Cari bacaan untuk tipe "+code+" atau pilih topik lain yang Anda sukai." : hasTest ? "Pilih buku sesuai hasil tes Anda. Coba satu saran dalam kegiatan sehari-hari." : "Pilih buku yang menarik bagi Anda. Nanti, kita lanjutkan dari halaman terakhir."
                }
                action="study_guide"
                cta={rows.length ? "Jelajahi kelas" : firstBook ? "Lihat e-book gratis" : "Pilih e-book gratis"}
                href={
                  rows.length
                    ? "/belajar?tab=catalog&jenis=course"
                    : firstBook ? productPath(firstBook) : "/akun/ebook?filter=gratis"
                }
              >
                {review && <Link className={ui.review} href={target(review)} aria-label={"Ulangi materi " + String(review.g.title)}>Ulangi materi</Link>}
              </Priority>
            )}
          </div>}

          {!searching && data && (
            <WorkspaceActions label="Pintasan belajar" items={[
              ["/belajar?tab=classes", "Kelas saya"],
              ["/akun/ebook", "Rak buku"],
              unpaid > 0 ? ["/akun/keranjang", "Keranjang", "/belajar?tab=catalog"] : ["/belajar?tab=orders", "Pesanan"],
              ["/akun/pesan", "Bantuan"],
            ]} />
          )}
          {!searching && starter && milestones.some(Boolean) && (
            <details className="ks-start-guide">
              <summary>Mulai belajar · {milestones.filter(Boolean).length} dari 3 langkah</summary>
              <ol>
                <li>{milestones[0] ? "✓ Fokus belajar dipilih" : <a href="#fokus-belajar">Pilih fokus belajar (opsional)</a>}</li>
                <li>{milestones[1] ? "✓ Materi pertama dibuka" : focus ? "Buka materi pertama dari kartu utama." : "Pilih bacaan dari rak buku gratis."}</li>
                <li>{milestones[2] ? "✓ Latihan pertama dicoba" : "Coba latihan lima menit dan tandai setelah selesai."}</li>
              </ol>
            </details>
          )}
          {!searching&&personalSetup&&(!starter||milestones.some(Boolean))&&!needsAttention&&store.state==="ready"&&<a className={ui.quickPractice} href="#latihan">{practiced ? "✓ Latihan hari ini selesai" : "Latihan hari ini"} <span>{practiced ? "Lihat ↓" : "5 menit ↓"}</span></a>}
          {(preview.length > 0 || rows.length>1) && (
            <section className={ui.library} aria-label="Koleksi belajar">
              <button
                type="button"
                className={ui.toggle}
                aria-expanded={searching}
                onClick={() => toggleSearch(!searching)}
              >
                <span>Koleksi saya</span>
                <span className={ui.search}>
                  {searching ? "Tutup pencarian" : "Cari & filter"}
                </span>
              </button>
              {searching ? (
                <div className={ui.card}>
                  <Collection rows={rows} />
                </div>
              ) : (
                <div className={ui.preview}>
                  {preview.map((r) => (
                    <Link key={String(r.g.product_id)} href={target(r)}>
                      <span className={ui.icon} aria-hidden="true">
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinejoin="round"
                        >
                          {r.g.kind === "ebook" ? (
                            <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" />
                          ) : (
                            <path d="M3 4h18v16H3zM10 9l5 3-5 3z" />
                          )}
                        </svg>
                      </span>
                      <span>
                        <strong>{String(r.g.title)}</strong>
                        <small>
                          {r.g.kind === "ebook"
                            ? "E-book"
                            : r.g.kind === "course"
                              ? "Kelas"
                              : "Program"}{" "}
                          ·{" "}
                          {r.soon
                            ? expiry(r)
                            : r.finished
                              ? "Selesai"
                              : r.started
                                ? "Sedang dipelajari"
                                : "Belum mulai"}
                        </small>
                      </span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  ))}
                  {urgent.length > 0 && <small>{urgent.length} akses segera berakhir</small>}
                </div>
              )}
            </section>
          )}
          <div className={ui.tools}>
            <Link className={ui.path} href="/akun/perjalanan#jalur">
              <span>Jalur belajar</span>
              {store.state === "ready" && (
                <span>
                  {store.marks.filter((m) => m.kind === "step").length} dari{" "}
                  {steps.length} langkah
                </span>
              )}{" "}
              →
            </Link>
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
          </div>
        </div>
        <aside id="fokus-belajar">
      {personalSetup && !!data && !failed && store.state==="ready" &&
        <LearningSetup key={goal+code+store.get("goal","weekly")} initialOpen={false} goal={goal} code={code} weekly={store.get("goal","weekly")}
          onSaved={choice=>{if(choice!==undefined)setCode(choice);setSaved(choice===undefined?"Pengaturan bisa dibuka lagi lewat Ubah.":"Pilihan belajar tersimpan.");store.again()}}/>}
          <div id="latihan" className={ui.training} tabIndex={-1}>
            <Daily day={day} personal={personalSetup} tested={hasTest} store={store} code={code} goal={goal} />
          </div>
          {!searching && offer && offer[3] !== "/akun/ebook" && !(starter&&!milestones[0]&&!rows.length) && (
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
          <details className={ui.card} name="member-options">
            <summary>Kelas, tes dan pendampingan</summary>
            <nav aria-label="Jelajahi layanan">
              {[
                ["/belajar?tab=catalog", "Katalog kelas dan buku"],
                ["/produk/layanan/tesPersonal", "Tes personal"],
                ["/tes-stifin", "Paket tes keluarga"],
                ["/promotor", "Cari promotor"],
                ["/kontak", "Hubungi tim layanan"],
                ["/akun/jalur-promotor", "Kenali profesi promotor"],
                ["/affiliate#program", "Program affiliate"],
                ["/belajar?tab=support", "Bantuan akses"],
              ].filter(([url])=>url!==offer?.[3]?.split("#")[0]).map(([url, label]) => (
                <Link key={url} href={url}>
                  {label} →
                </Link>
              ))}
            </nav>
            {personalSetup&&<InviteFriend/>}
          </details>
          <details
            className={ui.card} name="member-options"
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
                  ["Kabar", "/akun/aktivitas", "chart"],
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
        </aside>
      </div>
    </div>
  );
}
