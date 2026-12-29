"use client";
import { useState } from "react";
import Link from "next/link";
import { useMarks } from "./use-marks";
import { steps, SaveStatus } from "./coach";
import css from "./study.module.css";
export default function StudyPath() {
  const store = useMarks();
  const [pending, setPending] = useState<{ id: number; done: boolean } | null>(
    null,
  );
  const count = store.marks.filter((m) => m.kind === "step").length;
  const next = steps.findIndex((_, i) => !store.get("step", i + 1));
  return (
    <section className={css.panel} id="jalur">
      <small>JALUR BELAJAR</small>
      <h2>Delapan langkah pilihan</h2>
      <p>
        Mulai dari mana saja. Centang setelah mempelajari langkahnya. Catatan
        ini hanya untuk Anda dan tidak mengubah status tes, sertifikat, atau
        peran.
      </p>
      {store.state === "ready" && (
        <>
          <progress
            aria-label="Progres jalur"
            value={count}
            max={steps.length}
          />{" "}
          {count} dari 8 dipelajari
          {next >= 0 ? (
            <p>
              <Link href={"#langkah-" + next} onClick={()=>document.getElementById("langkah-"+next)?.setAttribute("open","")}>
                Lanjut ke {steps[next][0]} →
              </Link>
            </p>
          ) : (
            <p>
              Semua langkah sudah Anda pelajari.{" "}
              <Link href="/belajar?tab=catalog">Pilih topik lanjutan →</Link>
            </p>
          )}
        </>
      )}
      <SaveStatus store={store} />
      {steps.map(([title, description, href], i) => (
        <details key={title} id={"langkah-" + i} className={css.step} open={i===next}>
          <summary><strong>{i + 1}. {title}</strong>{store.get("step", i+1) ? " · Selesai" : ""}</summary>
          <p>{description}</p>
          <div className={css.actions}>
            <Link href={href}>Buka materi →</Link>
            <label>
              <input
                type="checkbox"
                aria-label={"Sudah dipelajari · " + title}
                checked={
                  pending?.id === i + 1
                    ? pending.done
                    : !!store.get("step", i + 1)
                }
                disabled={store.state !== "ready" || store.busy}
                onChange={async (e) => {
                  const done = e.target.checked;
                  setPending({ id: i + 1, done });
                  await store.save("step", i + 1, done ? "1" : "");
                  setPending(null);
                }}
              />{" "}
              Sudah dipelajari
            </label>
          </div>
        </details>
      ))}
    </section>
  );
}
