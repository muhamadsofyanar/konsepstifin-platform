"use client";
import { calculatorLink } from "@/lib/conversion-plan";
import Link from "next/link";
import { useRef, useState } from "react";
import ui from "./explore.module.css";

const destinations = [
  [
    "Hitung biaya tes",
    "/cek-biaya-tes",
    "harga tarif paket peserta keluarga pasangan estimasi",
  ],
  ["Cari lokasi tes", "/wilayah", "kota kabupaten terdekat daerah alamat"],
  ["Temukan promotor", "/promotor", "pendamping terdekat konsultasi"],
  [
    "Bandingkan paket tes",
    "/tes-stifin#layanan",
    "personal keluarga pasangan sekolah kelompok jadwal daftar",
  ],
  ["Setelah tes", "/sudah-tes", "sudah hasil membaca pembahasan"],
  [
    "Kelas dan e-book",
    "/belajar?tab=catalog",
    "buku kursus belajar ebook ecourse katalog",
  ],
  ["Artikel edukasi", "/edukasi", "belajar anak orang tua keluarga profil"],
  ["Pustaka penelitian", "/edukasi/riset/pustaka", "riset ilmiah jurnal"],
  [
    "Menjadi promotor",
    "/jadi-promotor",
    "pelatihan workshop wsl bisnis kemitraan biaya",
  ],
  ["Program affiliate", "/affiliate", "afiliasi mitra komisi rekomendasi"],
  ["Hubungi tim", "/kontak", "bantuan tanya kontak konsultasi"],
  ["Daftar akun", "/akun/daftar", "member baru registrasi"],
  ["Masuk ke akun", "/akun", "login pembelian pesanan kelas"],
  ["Tentang kami", "/tentang", "konsepstifin"],
  ["Kebijakan privasi", "/privasi", "data pribadi"],
  ["Ketentuan layanan", "/ketentuan", "pembayaran syarat"],
  ["Beranda", "/", "home awal"],
];
export function findPages(term: string) {
  const words = term.trim().toLowerCase().split(/\s+/);
  return destinations.filter(([name, , tags]) =>
    words.every((word) =>
      (name + " " + tags + " stifin").toLowerCase().includes(word),
    ),
  );
}
export default function Explore() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [costLink, setCostLink] = useState("/cek-biaya-tes");
  const [query, setQuery] = useState("");
  const [sections, setSections] = useState<HTMLElement[]>([]);
  const results = findPages(query);
  const headings = sections.filter((el) =>
    el.innerText.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function open() {
    setQuery("");
    setCostLink(calculatorLink(window.location.search));
    setSections(
      Array.from(document.querySelectorAll<HTMLElement>("main h2")).filter(
        (e) =>
          e.offsetHeight &&
          e.innerText.trim() &&
          !e.closest("dialog,form,[hidden],[aria-hidden=true]"),
      ),
    );
    dialog.current?.showModal();
    input.current?.focus();
  }
  function goTo(el: HTMLElement) {
    dialog.current?.close();
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "start" });
  }
  return (
    <>
      <button
        type="button"
        className={ui.trigger}
        aria-haspopup="dialog"
        aria-label="Cari halaman dan bagian"
        onClick={open}
      >
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 6 6" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            dialog.current?.close();
          }
        }}
        className={ui.panel}
        aria-label="Jelajahi KonsepSTIFIn"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div>
          <div className={ui.top}>
            <strong>Jelajahi KonsepSTIFIn</strong>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Tutup pencarian"
            >
              ×
            </button>
          </div>
          <input
            type="search"
            ref={input}
            aria-label="Cari tujuan"
            placeholder="Coba biaya, kelas, atau lokasi"
            value={query}
            maxLength={80}
            onChange={(e) => setQuery(e.target.value)}
          />
          <small role="status">
            {query.trim()
              ? results.length + headings.length + " hasil"
              : "Pintasan populer"}
          </small>
          <div className={ui.list}>
            {results
              .slice(0, query.trim() ? results.length : 4)
              .map(([name, url]) => (
                <Link
                  prefetch={false}
                  href={url === "/cek-biaya-tes" ? costLink : url}
                  key={url}
                  onClick={() => dialog.current?.close()}
                >
                  {name}
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            {headings.length > 0 && <small>Di halaman ini</small>}
            {headings.map((el, i) => (
              <button key={i} type="button" onClick={() => goTo(el)}>
                {el.innerText}
                <span aria-hidden="true">↓</span>
              </button>
            ))}
            {!query.trim() && (
              <>
                <small>Halaman lainnya</small>
                {results.slice(4).map(([name, url]) => (
                  <Link
                    key={url}
                    href={url === "/cek-biaya-tes" ? costLink : url}
                    prefetch={false}
                    onClick={() => dialog.current?.close()}
                  >
                    {name}
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </>
            )}
            {!headings.length && !results.length && (
              <>
                <p>Coba kata lain atau tanyakan langsung kepada tim.</p>
                <Link href="/kontak" onClick={() => dialog.current?.close()}>
                  Hubungi tim →
                </Link>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
