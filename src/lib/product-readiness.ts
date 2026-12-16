export function editorialMarker(body:unknown) {
  return /Draf editorial\s*:|dokumentasikan hasil latihan khusus untuk topik|(?:^|\n)\s*(?:Outline sesi\s*(?:\n|$)|Video sementara untuk uji tampilan|Materi latihan sementara untuk |Lorem ipsum)/i.test(String(body??''));
}
/** Shared editorial readiness rule for admin display and bulk publication. */
export function countReadyCourseLessons(lessons: readonly Record<string, unknown>[]) {
  return new Set(lessons.filter(l => !editorialMarker(l.body) && l.state === 'published' && String(l.kind === 'text' ? l.body ?? '' : l.kind === 'file' ? l.file_path ?? '' : l.url ?? '').trim()).map(l => String(l.title ?? '').trim().toLowerCase()).filter(Boolean)).size;
}
/** Editorial checks only; never changes publication state. */
export function productReadiness(p: Record<string, unknown>, lessons: readonly Record<string, unknown>[], bundles: readonly Record<string, unknown>[]) {
  const issues: string[] = [];
  if (p.state === 'archived') return issues;
  if (!String(p.description ?? '').trim()) issues.push('Deskripsi kosong');
  const active = lessons.filter(l => String(l.product_id) === String(p.id) && l.state === 'published');
  if (p.kind === "course" && active.some(l => /^Latihan tambahan /i.test(String(l.title)))) issues.push("Periksa latihan umum dan sesuaikan dengan topik kelas");
  if (!p.source_product_key && p.kind === 'course' && countReadyCourseLessons(active) < 7) issues.push('Kurang dari 7 judul materi terbit berisi');
  if (!p.source_product_key && p.kind === 'ebook' && !active.some(l => l.kind === 'file' && l.file_path)) issues.push('File ebook terbit belum tercatat');
  if (!p.source_product_key && p.kind === 'bundle' && !bundles.some(b => String(b.bundle_id) === String(p.id))) issues.push('Paket belum berisi kelas');
  return issues;
}
