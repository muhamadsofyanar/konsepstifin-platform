"use client";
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
  const visible = books.filter(
    (b) =>
      (filter === "all" || (filter === "mine" ? b.owned : b.price === 0)) &&
      typeMatches(b.title, q),
  );
  const match =
    preference.length === 2 &&
    books.some((b) => typeMatches(b.title, preference));
  return (
    <section className="shelf20">
      <small>RUANG BELAJAR</small>
      <h1>Perpustakaan ebook</h1>
      <p>
        {books.filter((b) => b.owned).length} buku aktif · Untuk membaca hasil
        tes, cari kode seperti Ti atau pilih edisi lengkap.
      </p>
      {match && (
        <button
          type="button"
          className="lr-button"
          onClick={() => {
            select("all");
            search(preference);
          }}
        >
          Lihat rekomendasi tipe {preference}
        </button>
      )}
      <p>
        <Link href="/akun/profil">Ubah pilihan tipe di profil</Link>
      </p>
      <div className="tools">
        <input
          type="search"
          aria-label="Cari ebook"
          placeholder="Judul atau kode tipe"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          value={filter}
          aria-label="Filter ebook"
          onChange={(e) => select(e.target.value)}
        >
          <option value="all">Semua ebook</option>
          <option value="mine">Buku saya</option>
          <option value="free">Gratis</option>
        </select>
      </div>
      <p role="status">
        {visible.length
          ? visible.length + " buku ditemukan"
          : "Belum ada buku yang sesuai. Coba lihat semua ebook."}
      </p>
      <div className="shelf-grid">
        {visible.map((b) => (
          <article key={b.id}>
            {b.cover && <RcImage unoptimized width={640} height={400} src={b.cover} alt="" loading="lazy" />}
            <small>
              {b.owned
                ? "AKSES AKTIF"
                : b.price === 0
                  ? "GRATIS"
                  : "Rp" + b.price.toLocaleString("id-ID")}
            </small>
            <h2>
              <Link href={productPath(b)}>{b.title}</Link>
            </h2>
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
          </article>
        ))}
      </div>
      <p>
        <Link href="/belajar?tab=classes">Semua akses saya</Link> ·{" "}
        <Link href="/tes-stifin">Belum tes? Lihat jadwal dan biaya</Link>
      </p>
    </section>
  );
}

import RcImage from 'next/image';
