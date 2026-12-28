"use client";
import { useState } from "react";
import {
  fieldsFor,
  validateCopy,
  publishedStories,
  storyIds,
} from "@/lib/site-copy";
import type { Revision } from "@/lib/site-store";
import { practiceFor } from "@/lib/practice20";
type Item = {
  id: string;
  title: string;
  kind: string;
  url: string;
  featured: boolean;
};
export default function Editor({
  items,
  pageKey,
  initial,
}: {
  items: Item[];
  pageKey: string;
  initial: Revision;
}) {
  const [rev, setRev] = useState(initial),
    [v, set] = useState(initial.body),
    [notice, say] = useState(""),
    [busy, lock] = useState(false),
    [mobile, narrow] = useState(false);
  const item = items.find((i) => i.id === pageKey),
    kind = item?.kind || "home",
    sample = item && kind === "course" ? practiceFor(item.title) : null;
  const dirty = JSON.stringify(v) !== JSON.stringify(rev.body);
  const update = (k: string, value: string) => {
    set((old) => {
      const next = { ...old, [k]: value };
      if (/^story(Quote|By)/.test(k)) delete next["storyOk" + k.slice(-1)];
      return next;
    });
    say("");
  };
  async function save() {
    if (busy) return;
    try {
      lock(true);
      const body = validateCopy(kind, v);
      const response = await fetch("/api/admin/website", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body, key: pageKey, version: rev.version }),
      });
      const d = await response.json();
      if (!response.ok) throw Error(d.message);
      setRev(d.revision);
      set(d.revision.body);
      say("Tersimpan. Perubahan tampil pada halaman yang diterbitkan.");
    } catch (e) {
      say(e instanceof Error ? e.message : "Gagal menyimpan.");
    } finally {
      lock(false);
    }
  }
  async function upload(k: string, file?: File) {
    if (!file || busy) return;
    if (file.size > 5242880) {
      say("Gambar maksimal 5 MB.");
      return;
    }
    try {
      lock(true);
      const data = new FormData();
      data.set("file", file);
      const r = await fetch("/api/learning/covers", {
        method: "POST",
        body: data,
      });
      const result = await r.json();
      if (!r.ok) throw Error(result.message);
      update(k, result.coverUrl);
    } catch (e) {
      say(e instanceof Error ? e.message : "Unggah gagal.");
    } finally {
      lock(false);
    }
  }
  const groups = Object.entries(fieldsFor(kind));
  const image = mobile ? v.mobile || v.banner : v.banner;
  return (
    <div className="web21">
      <section>
        <label>
          Halaman
          <select
            disabled={busy}
            value={pageKey}
            onChange={(e) => {
              if (
                !dirty ||
                confirm("Tinggalkan perubahan yang belum disimpan?")
              )
                location.assign(
                  "/admin/website" +
                    (e.target.value === "home"
                      ? ""
                      : "?produk=" + e.target.value),
                );
            }}
          >
            <option value="home">Beranda</option>
            {items.map((p) => (
              <option value={p.id} key={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
        <p>
          Kosongkan kolom untuk menggunakan isi bawaan. Harga, status dan file
          dikelola di{" "}
          <a href="/admin/kelas?section=products">Inventaris produk</a>.
        </p>
        <fieldset disabled={busy}>
          {[
            "Isi halaman",
            "Gambar",
            "Latihan kelas",
            "FAQ dan SEO",
            "Testimoni peserta",
          ].map((title, i) => {
            const list = groups.filter(
              ([key]) =>
                (key.startsWith("story")
                  ? 4
                  : ["banner", "mobile", "alt"].includes(key)
                    ? 1
                    : ["work", "goal", "check"].includes(key)
                      ? 2
                      : [
                            "seoTitle",
                            "seoDescription",
                            "question",
                            "answer",
                          ].includes(key)
                        ? 3
                        : 0) === i,
            );
            return list.length ? (
              <details key={i} open={i === 0}>
                <summary>{title}</summary>
                {i === 4 && (
                  <p>
                    Gunakan kutipan asli dengan persetujuan peserta. Pilih
                    inisial bila perlu. Jangan cantumkan kontak atau data hasil
                    tes. Untuk menarik kutipan, kosongkan kutipan dan nama lalu
                    terbitkan kembali.
                  </p>
                )}
                {i === 2 && sample && (
                  <button
                    type="button"
                    onClick={() => {
                      set({ ...v, ...sample });
                      say("Contoh bawaan dimuat. Tinjau sebelum menerbitkan.");
                    }}
                  >
                    Gunakan latihan bawaan
                  </button>
                )}
                {list.map(([k, [label, max]]) =>
                  ["banner", "mobile"].includes(k) ? (
                    <div key={k}>
                      <label>
                        {label} · maksimal 5 MB
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => {
                            void upload(k, e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                      </label>
                      {v[k] && (
                        <button type="button" onClick={() => update(k, "")}>
                          Lepas gambar
                        </button>
                      )}
                    </div>
                  ) : (
                    <label key={k}>
                      {label}
                      {k.startsWith("storyOk") ? (
                        <input
                          type="checkbox"
                          checked={v[k] === "1"}
                          onChange={(e) =>
                            update(k, e.target.checked ? "1" : "")
                          }
                          style={{ width: "auto" }}
                        />
                      ) : k === "featured" ? (
                        <select
                          value={v[k] || ""}
                          onChange={(e) => update(k, e.target.value)}
                        >
                          <option value="">Tanpa sorotan</option>
                          {items
                            .filter((p) => p.featured)
                            .map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.title}
                              </option>
                            ))}
                        </select>
                      ) : max > 200 ? (
                        <textarea
                          rows={4}
                          maxLength={max}
                          value={v[k] || ""}
                          onChange={(e) => update(k, e.target.value)}
                        />
                      ) : (
                        <input
                          maxLength={max}
                          value={v[k] || ""}
                          onChange={(e) => update(k, e.target.value)}
                        />
                      )}
                    </label>
                  ),
                )}
              </details>
            ) : null;
          })}
        </fieldset>
      </section>
      <aside>
        <div>
          <button
            type="button"
            aria-pressed={mobile}
            onClick={() => narrow(!mobile)}
          >
            {mobile ? "Tampilan lebar" : "Tampilan HP"}
          </button>{" "}
          <a href={item?.url || "/"} target="_blank" rel="noreferrer">
            Lihat halaman ↗
          </a>
        </div>
        <article style={{ maxWidth: mobile ? 340 : "100%" }}>
          <small>{v.announcement || "PRATINJAU ISI"}</small>
          <h2>
            {item?.title || v.headline || "Kenali diri,"}{" "}
            {!item && (v.accent || "pahami keluarga.")}
          </h2>
          {image && (
            <RcImage
              unoptimized
              width={640}
              height={400}
              src={image}
              alt={v.alt || ""}
            />
          )}
          <p>{v.intro || v.audience}</p>
          <p>{v.benefits}</p>
          <p>{v.bonus}</p>
          {!item && <strong>{v.cta || "Cek jadwal & lokasi"} →</strong>}
          <p>{items.find((p) => p.id === v.featured)?.title}</p>
          <strong>{v.goal}</strong>
          <p>{v.work}</p>
          <p>{v.check}</p>
          {!item &&
            publishedStories(v).map((s) => (
              <blockquote key={s.id}>
                “{s.quote}” — {s.by}
              </blockquote>
            ))}
          <b>{v.question}</b>
          <p>{v.answer}</p>
        </article>
        <div className="publish">
          <button disabled={busy || !dirty} onClick={save}>
            {busy ? "Memproses…" : "Simpan dan terbitkan"}
          </button>
          <button
            disabled={busy || !dirty}
            onClick={() => {
              set(rev.body);
              say("");
            }}
          >
            Batalkan edit
          </button>
          {rev.previous && (
            <button
              disabled={busy}
              onClick={() => {
                const previous = { ...rev.previous! };
                for (const id of storyIds) delete previous["storyOk" + id];
                set(previous);
                say("Versi sebelumnya dimuat. Terbitkan untuk memulihkan.");
              }}
            >
              Pulihkan versi sebelumnya
            </button>
          )}
        </div>
        <p role="status">
          {notice ||
            (dirty ? "Perubahan belum disimpan" : "Versi " + rev.version)}
        </p>
      </aside>
    </div>
  );
}

import RcImage from "next/image";
