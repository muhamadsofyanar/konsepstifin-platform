"use client";
import { catalogPrice } from "@/lib/public-catalog";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { action, query, type DataRow, rupiah } from "./ui";
import { productPath } from "@/lib/product-links";
import { learningAccess } from "@/lib/portal-ui";
import { lessonSummary } from "@/lib/learning-presentation";
import { courseCover } from "@/lib/course-cover";

export function Questions({
  lesson,
  title,
  product,
}: {
  lesson: number;
  title: string;
  product: number;
}) {
  const [items, set] = useState<DataRow[]>([]),
    [message, write] = useState(""),
    [busy, block] = useState(false),
    [notice, tell] = useState(""),
    [loading, wait] = useState(false);
  const prefix = "[Kelas " + product + " / Materi " + lesson + "] ";
  const request = useRef(0);
  async function reload() {
    const id = ++request.current;
    wait(true);
    try {
      const result = await query(
        "view=lesson-questions&product=" + product + "&lesson=" + lesson,
      );
      if (request.current === id)
        set(
          result.tickets.filter((t: DataRow) =>
            String(t.subject).startsWith(prefix),
          ),
        );
    } catch {
      if (request.current === id)
        tell("Riwayat belum termuat. Tutup dan buka kembali diskusi.");
    } finally {
      if (request.current === id) wait(false);
    }
  }
  return (
    <details
      className="ks-questions"
      onToggle={(e) => {
        if (e.currentTarget.open && !busy) {
          tell("");
          void reload();
        }
      }}
    >
      <summary>Diskusi materi dengan admin</summary>
      <p>Hanya Anda dan tim admin yang dapat membaca percakapan ini.</p>
      {loading && <small>Memuat pertanyaan…</small>}
      {items.map((t) => (
        <article key={String(t.id)}>
          <strong>Anda</strong>
          <p>{String(t.message)}</p>
          <strong>{t.reply ? "Jawaban admin" : "Menunggu jawaban"}</strong>
          {!!t.reply && <p>{String(t.reply)}</p>}
        </article>
      ))}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!message.trim() || busy) return;
          block(true);
          tell("");
          try {
            await action({
              action: "ticket",
              subject: (prefix + title).slice(0, 190),
              message: message.trim(),
            });
            write("");
            tell(
              "Pertanyaan terkirim. Buka kembali diskusi untuk melihat balasan.",
            );
            await reload();
          } catch {
            tell(
              "Pengiriman belum terkonfirmasi. Periksa Bantuan sebelum mengirim ulang.",
            );
          } finally {
            block(false);
          }
        }}
      >
        <label>
          Pertanyaan Anda
          <textarea
            rows={3}
            required
            maxLength={3000}
            value={message}
            disabled={busy}
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <button disabled={busy || !message.trim()}>
          {busy ? "Mengirim…" : "Kirim pertanyaan"}
        </button>{" "}
        <Link href="/belajar?tab=support">Buka Bantuan</Link>
        {notice && <p role="status">{notice}</p>}
      </form>
    </details>
  );
}
export function ReadingSuggestion(props: { title: string; product: number }) {
  const [show, setShow] = useState(false);
  return (
    <details onToggle={(e) => setShow(e.currentTarget.open)}>
      <summary>Kelas yang sesuai dengan bacaan ini</summary>
      {show && (
        <NextCourse
          {...props}
          fallback={
            <Link href="/akun/ebook#lanjut">
              Pilih kelas sesuai kebutuhan →
            </Link>
          }
        />
      )}
    </details>
  );
}
export function NextCourse({
  fallback = null,
  product,
  title,
}: {
  product: number;
  title: string;
  fallback?: React.ReactNode;
}) {
  const [choice, set] = useState<{
    href: string;
    label: string;
    name: string;
  }>();
  useEffect(() => {
    let active = true;
    query("view=dashboard&section=classes")
      .then(async (data) => {
        if (!active) return;
        const theme = courseCover(title, "course").theme;
        const related = (p: DataRow) =>
          Number(p.product_id ?? p.id) !== product &&
          p.kind === "course" &&
          !p.source_product_key &&
          courseCover(String(p.title), "course").theme === theme;
        const owned = data.grants.find(
          (g: DataRow) =>
            related(g) &&
            learningAccess(g).active &&
            !lessonSummary(
              g.required_lessons,
              data.progress.filter(
                (r: DataRow) => Number(r.product_id) === Number(g.product_id),
              ),
            ).finished,
        );
        if (owned) {
          set({
            href: "/belajar/kelas/" + owned.product_id,
            name: String(owned.title),
            label: "Buka kelas saya",
          });
          return;
        }
        const catalog = await query("view=catalog");
        const item = catalog.products
          .filter(
            (p: DataRow) =>
              related(p) &&
              p.slug &&
              catalogPrice(p) !== null &&
              !data.grants.some(
                (g: DataRow) => Number(g.product_id) === Number(p.id),
              ),
          )
          .sort(
            (a: DataRow, b: DataRow) => Number(a.price) - Number(b.price),
          )[0];
        if (!active) return;
        if (item)
          set({
            href: productPath(item),
            name: String(item.title),
            label:
              Number(item.price) === 0
                ? "Lihat kelas gratis"
                : "Lihat kelas · " + rupiah(item.price),
          });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [product, title]);
  return choice ? (
    <div className="ks-next-course">
      <div>
        <small>Kelas setopik</small>
        <h3>{choice.name}</h3>
      </div>
      <Link className="lr-button" href={choice.href}>
        {choice.label} →
      </Link>
    </div>
  ) : (
    fallback
  );
}
