"use client";
import { useRef, useState } from "react";
import ui from "./activity-gallery.module.css";
import Image from "next/image";

const activities = [
  {
    src: "/images/dokumentasi/tes-keluarga.webp",
    width: 1280,
    height: 960,
    title: "Pendampingan keluarga",
    caption:
      "Pembahasan bersama peserta dilakukan secara langsung dan personal.",
    alt: "Promotor mendampingi keluarga melihat penjelasan melalui laptop",
  },
  {
    src: "/images/dokumentasi/pemindaian-sidik-jari.webp",
    width: 960,
    height: 1280,
    title: "Tes dilakukan offline",
    caption:
      "Pemindaian sidik jari menggunakan perangkat dan aplikasi pendukung.",
    alt: "Proses pemindaian sidik jari secara langsung menggunakan scanner dan laptop",
  },
  {
    src: "/images/dokumentasi/pendampingan-peserta.webp",
    width: 1280,
    height: 963,
    title: "Hasil dibahas bersama",
    caption: "Peserta mendapat ruang untuk bertanya dan memahami hasilnya.",
    alt: "Promotor menjelaskan hasil kepada peserta secara tatap muka",
  },
  {
    src: "/images/dokumentasi/kegiatan-kelompok.webp",
    width: 1296,
    height: 728,
    title: "Kegiatan kelompok",
    caption: "Pelaksanaan dapat disesuaikan untuk komunitas dan kelompok.",
    alt: "Pendampingan peserta dalam kegiatan kelompok STIFIn",
  },
  {
    src: "/images/dokumentasi/workshop-edukasi.webp",
    width: 1800,
    height: 1011,
    title: "Workshop dan edukasi",
    caption: "Pembelajaran dilakukan melalui diskusi dan aktivitas terarah.",
    alt: "Peserta mengikuti kegiatan workshop dan diskusi kelompok",
  },
  {
    src: "/images/dokumentasi/jejaring-promotor.webp",
    width: 1800,
    height: 1011,
    title: "Jejaring promotor",
    caption:
      "Kegiatan belajar mempertemukan peserta dalam jejaring yang nyata.",
    alt: "Foto bersama peserta kegiatan dan jejaring promotor",
  },
] as const;

const groups = [
  { name: "Semua", ids: [0, 1, 2, 3, 4, 5] },
  { name: "Tes dan hasil", ids: [0, 1, 2] },
  { name: "Kelompok dan workshop", ids: [3, 4, 5] },
];
export default function ActivityGallery() {
  const [group, change] = useState(0);
  const [index, select] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const photos = groups[group].ids.map((i) => activities[i]);
  const current = photos[index];
  function step(delta: number) {
    select((i) => (i + delta + photos.length) % photos.length);
  }
  return (
    <section
      className={ui.gallery}
      id="kegiatan"
      aria-labelledby="real-activity-title"
    >
      <small>DOKUMENTASI KEGIATAN</small>
      <h2 id="real-activity-title">Seperti apa sesi STIFIn?</h2>
      <p>
        Lihat proses pemindaian, pembahasan hasil bersama keluarga, dan suasana
        workshop.
      </p>
      <div className={ui.filters} role="group" aria-label="Jenis kegiatan">
        {groups.map((g, i) => (
          <button
            type="button"
            key={g.name}
            aria-pressed={group === i}
            onClick={() => {
              select(0);
              change(i);
            }}
          >
            {g.name}
          </button>
        ))}
      </div>
      <div className={ui.grid}>
        {photos.map((photo, i) => (
          <button
            type="button"
            key={photo.src}
            aria-label={"Perbesar foto " + photo.title}
            aria-haspopup="dialog"
            onClick={() => {
              select(i);
              dialog.current?.showModal();
            }}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="(max-width:680px) 46vw, (max-width:1100px) 34vw, 410px"
            />
            <span>{photo.title}</span>
          </button>
        ))}
      </div>
      <dialog
        className={ui.viewer}
        aria-label="Foto kegiatan"
        ref={dialog}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <div className={ui.bar}>
            <span>
              {index + 1} / {photos.length}
            </span>
            <button type="button" onClick={() => dialog.current?.close()}>
              Tutup ×
            </button>
          </div>
          <Image
            src={current.src}
            key={current.src}
            alt={current.alt}
            width={current.width}
            height={current.height}
            sizes="(max-width:980px) 94vw, 960px"
          />
          <div aria-live="polite">
            <b>{current.title}</b>
            <p>{current.caption}</p>
          </div>
          <div className={ui.bar}>
            <button type="button" onClick={() => step(-1)}>
              ← Sebelumnya
            </button>
            <button type="button" onClick={() => step(1)}>
              Berikutnya →
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
