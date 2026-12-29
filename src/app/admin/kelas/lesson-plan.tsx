"use client";
import { useState } from "react";
import { action, type DataRow } from "../../belajar/ui";
import { learningVideo } from "@/lib/learning-video";
import { editorialMarker } from "@/lib/product-readiness";
import VideoPlayer from "../../belajar/video-player";
export function issue(row: DataRow) {
  if (editorialMarker(row.body)) return "Ganti teks contoh";
  if (row.kind === "video" && !learningVideo(row.url))
    return "Periksa URL video";
  if (row.kind === "file" && !row.file_path) return "Unggah file";
  if (row.kind === "text" && !String(row.body ?? "").trim())
    return "Lengkapi isi";
  if (row.kind === "link" && !row.url) return "Lengkapi tautan";
  return "";
}
export default function LessonPlan({
  lessons,
  productId,
  refresh,
}: {
  lessons: DataRow[];
  productId: number;
  refresh: () => void;
}) {
  const rows = [...lessons].sort(
    (a, b) =>
      Number(a.position) - Number(b.position) || Number(a.id) - Number(b.id),
  );
  const before = rows.map((r) => Number(r.id));
  const [ids, set] = useState(before),
    [busy, block] = useState(false),
    [error, say] = useState("");
  const [preview, show] = useState<number | null>(null);
  const changed = ids.some((id, i) => id !== before[i]);
  function move(id: number, index: number) {
    if (busy || index < 0 || index >= ids.length || !ids.includes(id)) return;
    const next = ids.filter((n) => n !== id);
    next.splice(index, 0, id);
    set(next);
  }
  const issues = rows.filter(issue).length;
  return (
    <details className="lr-card ks-plan-editor">
      <summary>
        Susun dan pratinjau materi · {rows.length} materi · {issues} perlu
        diperiksa
      </summary>
      <p>
        Geser materi atau gunakan panah. Buka judul untuk meninjau isi.
        Pemeriksaan ini tidak menguji apakah video eksternal dapat diputar.
      </p>
      {ids.map((id, i) => {
        const row = rows.find((r) => Number(r.id) === id)!;
        return (
          <div
            className="ks-plan-row"
            key={id}
            draggable={!busy}
            onDragStart={(e) =>
              e.dataTransfer.setData("application/x-lesson", String(id))
            }
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              move(Number(e.dataTransfer.getData("application/x-lesson")), i);
            }}
          >
            <details
              onToggle={(e) => {
                const open = e.currentTarget.open;
                show((old) => (open ? id : old === id ? null : old));
              }}
            >
              <summary>
                {i + 1}. {String(row.title)}
              </summary>
              <small>
                {String(row.module)} ·{" "}
                {row.state === "published" ? "Terbit" : "Draf"} ·{" "}
                {row.required ? "Wajib" : "Pilihan"}
              </small>
              {preview === id &&
                row.kind === "video" &&
                learningVideo(row.url) && (
                  <VideoPlayer
                    title={String(row.title)}
                    url={String(row.url)}
                  />
                )}
              {row.kind === "file" && row.file_path ? (
                <p>File privat terpasang</p>
              ) : null}
              <p style={{ whiteSpace: "pre-wrap" }}>{String(row.body ?? "")}</p>
            </details>
            {issue(row) && <strong>{issue(row)}</strong>}
            <button
              type="button"
              disabled={busy || !i}
              aria-label={"Naikkan " + row.title}
              onClick={() => move(id, i - 1)}
            >
              ↑
            </button>
            <button
              type="button"
              disabled={busy || i === ids.length - 1}
              aria-label={"Turunkan " + row.title}
              onClick={() => move(id, i + 1)}
            >
              ↓
            </button>
          </div>
        );
      })}
      {changed && (
        <div className="lr-actions">
          <button
            disabled={busy}
            type="button"
            onClick={async () => {
              block(true);
              say("");
              try {
                await action({
                  action: "lesson.reorder",
                  productId,
                  before,
                  after: ids,
                });
                await refresh();
              } catch (e) {
                say(e instanceof Error ? e.message : "Urutan gagal disimpan.");
              } finally {
                block(false);
              }
            }}
          >
            Simpan urutan
          </button>
          <button type="button" disabled={busy} onClick={() => set(before)}>
            Batalkan
          </button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </details>
  );
}
