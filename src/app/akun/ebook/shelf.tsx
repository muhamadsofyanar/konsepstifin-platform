"use client";
import {ShareFree} from "../study/engage";
import { useMarks } from "../study/use-marks";
import { SaveStatus } from "../study/coach";
import { courseCover } from "@/lib/course-cover";
import { typeMatches } from "@/lib/reading-choice";
import { useState } from "react";
import Link from "next/link";
import { productPath } from "@/lib/product-links";
import FreeAccess from "../../produk/free-access";
type Book = {
  id: number;
  slug: string;
  title: string;
  price: number;
  cover: string;
  owned: boolean;
};
export default function Shelf({
  freeOnly = false,
  books,
  contact,
  preference,
}: {
  freeOnly?: boolean;
  preference: string;
  books: Book[];
  contact?: { name: string; phone: string };
}) {
  const [q, search] = useState(""),
    [filter, select] = useState(freeOnly ? "free" : "all");
  const [sort,sortBy]=useState("default");
  const [limit,more]=useState(12);
  const store = useMarks();
  const history = store.marks
    .filter((m) => m.kind === "read")
    .map((m) => m.target);
  const [theme, pick] = useState("all");
  const category = (b: Book) => courseCover(b.title, "ebook");
  const themes = new Map(
    books.map((b) => [category(b).theme, category(b).label]),
  );
  const visible = books.filter(
    (b) =>
      (filter === "all" ||
        (filter === "mine"
          ? b.owned
          : filter === "saved"
            ? !!store.get("favorite", b.id)
            : filter === "recent"
              ? history.includes(String(b.id))
              : b.price === 0)) &&
      (theme === "all" || category(b).theme === theme) &&
      typeMatches(b.title, q),
  );
  if (filter === "recent")
    visible.sort(
      (a, b) => history.indexOf(String(a.id)) - history.indexOf(String(b.id)),
    );
  else if(sort==="default" && preference.length===2)visible.sort((a,b)=>Number(typeMatches(b.title,preference))-Number(typeMatches(a.title,preference)));
  else if(sort==="title")visible.sort((a,b)=>a.title.localeCompare(b.title,"id"));
  else if(sort==="price")visible.sort((a,b)=>Number(b.owned)-Number(a.owned)||a.price-b.price);
  const last = history
    .map((id) => books.find((b) => String(b.id) === id))
    .find((b) => !!b);
  const resume =
    filter === "all" && !q && theme === "all" && last?.owned ? last : null;
  const related = last
    ? books
        .filter(
          (b) =>
            !history.includes(String(b.id)) &&
            category(b).theme === category(last).theme &&
            (!freeOnly || b.price === 0),
        )
        .sort((a, b) => Number(b.owned) - Number(a.owned) || a.price - b.price)
        .slice(0, 2)
    : [];
  const match =
    preference.length === 2 &&
    books.some((b) => typeMatches(b.title, preference));
  return (
    <section className="shelf20" onChangeCapture={()=>more(12)}>
      <small>RUANG BELAJAR</small>
      <h1>Perpustakaan ebook</h1>
      <div className="book-shortcuts">
      <button type="button" aria-pressed={filter==="free"} onClick={()=>{select(filter==="free"?"all":"free");pick("all");search("");more(12)}}>Gratis · {books.filter(b=>b.price===0).length}</button>
      <button type="button" aria-pressed={filter==="mine"} onClick={()=>{select(filter==="mine"?"all":"mine");pick("all");search("");more(12)}}>Buku saya · {books.filter(b=>b.owned).length}</button>
        <button
          type="button"
          aria-pressed={filter === "saved"}
          onClick={() => {
            more(12);select(filter === "saved" ? "all" : "saved");
            pick("all");
            search("");
          }}
        >
          ★ Favorit saya
        </button>
        {match && (
          <button
            type="button"
            onClick={() => {
              select("all");
              pick("all");
              more(12);search(preference);
            }}
          >
            Bacaan untuk {preference}
          </button>
        )}
        <Link href="/akun/profil">Atur pilihan tipe</Link>
      </div>
      {resume && (
        <Link className="book-resume" href={"/belajar/kelas/" + resume.id}>
          <span>
            <small>TERAKHIR DIBACA</small>
            <strong>{resume.title}</strong>
          </span>
          <b>Lanjut membaca →</b>
        </Link>
      )}
      <div className="tools ks-book-tools">
        <input
          type="search"
          aria-label="Cari ebook"
          placeholder="Judul atau kode tipe"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <details><summary>Filter dan urutan{filter!=="all"||theme!=="all"||sort!=="default"?" · aktif":""}</summary>
        <div className="ks-filter-options"><select
          value={filter}
          aria-label="Filter ebook"
          onChange={(e) => select(e.target.value)}
        >
          <option value="all">Semua ebook</option>
          <option value="mine">Buku saya</option>
          <option value="free">Gratis</option>
          <option value="saved">Favorit saya</option>
          <option value="recent">Terakhir dibaca</option>
        </select>
        <select
          aria-label="Topik bacaan"
          value={theme}
          onChange={(e) => pick(e.target.value)}
        >
          <option value="all">Semua topik</option>
          {Array.from(themes, ([key, label]) => (
            <option key={key} value={key}>
              {key === "personal" ? "Umum dan pengembangan diri" : label}
            </option>
          ))}
        </select>
       <select aria-label="Urutkan buku" disabled={filter==="recent"} value={filter==="recent"?"recent":sort} onChange={e=>sortBy(e.target.value)}>
       {filter==="recent"&&<option value="recent">Baru dibaca</option>}
       <option value="default">Urutan awal</option><option value="title">Judul A–Z</option><option value="price">Milik saya, lalu termurah</option></select>
      </div></details></div>
      <SaveStatus store={store} />
      <p role="status">
        {visible.length
          ? visible.length + " buku ditemukan"
          : "Belum ada buku yang sesuai. Coba lihat semua ebook."}
      </p>
      {(!visible.length || q || theme !== "all" || filter !== "all"||sort!=="default") && (
        <button
          type="button"
          className="ks-fav"
          onClick={() => {
            search("");sortBy("default");more(12);
            pick("all");
            select("all");
          }}
        >
          Atur ulang filter
        </button>
      )}
      <div className="shelf-grid">
        {visible
          .filter((b) => b.id !== resume?.id).slice(0,limit)
          .map((b) => (
            <article key={b.id}>
              {b.cover ? (
                <RcImage
                  unoptimized
                  width={640}
                  height={400}
                  src={b.cover}
                  alt=""
                  loading="lazy"
                />
              ) : <div aria-hidden="true" className="ks-book-art"><span>KonsepSTIFIn</span><b>{category(b).label}</b><span>E-BOOK</span></div>}
              <small>
                {b.owned
                  ? "AKSES AKTIF"
                  : b.price === 0
                    ? "GRATIS"
                    : "Rp" + b.price.toLocaleString("id-ID")}
              </small>
              <h2>
                <Link
                  href={b.owned ? "/belajar/kelas/" + b.id : productPath(b)}
                >
                  {b.title}
                </Link>
              </h2>
              <button
                className="ks-fav ks-book-star"
                title="Simpan ke favorit"
                type="button"
                disabled={store.busy || store.state !== "ready"}
                aria-pressed={!!store.get("favorite", b.id)}
                aria-label={"Favorit · " + b.title}
                onClick={() =>
                  void store.save(
                    "favorite",
                    b.id,
                    store.get("favorite", b.id) ? "" : "1",
                  )
                }
              >
                {store.get("favorite", b.id) ? "★" : "☆"}
              </button>
              {b.owned ? (
                <Link className="lr-button" href={"/belajar/kelas/" + b.id}>
                  Baca ebook →
                </Link>
              ) : b.price === 0 ? (
                <FreeAccess id={b.id} contact={contact} path={productPath(b)} />
              ) : (
                <Link className="lr-button" href={productPath(b)}>
                  Lihat rincian
                </Link>
              )}
              {b.price===0&&b.slug&&<ShareFree path={productPath(b)} title={b.title} store={store}/>}
              {filter === "recent" && (
                <button
                  type="button"
                  className="ks-fav"
                  disabled={store.busy}
                  onClick={() => void store.save("read", b.id, "")}
                >
                  Hapus dari riwayat
                </button>
              )}
            </article>
          ))}
      </div>
      {last &&
        related.length > 0 &&
        filter === (freeOnly ? "free" : "all") &&
        !q &&
        theme === "all" && (
          <details>
            <summary>Bacaan serupa</summary>
            {related.map((b) => (
              <p key={b.id}>
                <Link
                  href={b.owned ? "/belajar/kelas/" + b.id : productPath(b)}
                >
                  {b.title} ·{" "}
                  {b.owned
                    ? "Buka buku"
                    : b.price === 0
                      ? "Gratis"
                      : "Rp" + b.price.toLocaleString("id-ID")}{" "}
                  →
                </Link>
              </p>
            ))}
          </details>
        )}
      {visible.length-(resume?1:0)>limit&&<button className="lr-button" type="button" onClick={()=>more(n=>n+12)}>Lihat buku lainnya</button>}
      <p>
        <Link href="/belajar?tab=classes">Semua akses saya</Link> ·{" "}
        <Link href="/tes-stifin">Belum tes? Lihat jadwal dan biaya</Link>
      </p>
    </section>
  );
}

import RcImage from "next/image";
