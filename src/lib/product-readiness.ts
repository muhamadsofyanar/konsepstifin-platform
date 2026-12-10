/** Editorial checks only; never changes publication state. */
export function productReadiness(p: Record<string, unknown>, lessons: readonly Record<string, unknown>[], bundles: readonly Record<string, unknown>[]) {
  const issues: string[] = [];
  if (p.state === 'archived') return issues;
  if (!String(p.description ?? '').trim()) issues.push('Deskripsi kosong');
  const active = lessons.filter(l => String(l.product_id) === String(p.id) && l.state === 'published');
  if (!p.source_product_key && p.kind === 'course' && new Set(active.filter(l => l.kind === 'text' ? String(l.body ?? '').trim() : l.kind === 'file' ? l.file_path : l.url).map(l => String(l.title).trim().toLowerCase()).filter(Boolean)).size < 7) issues.push('Kurang dari 7 judul materi terbit berisi');
  if (!p.source_product_key && p.kind === 'ebook' && !active.some(l => l.kind === 'file' && l.file_path)) issues.push('File ebook terbit belum tercatat');
  if (!p.source_product_key && p.kind === 'bundle' && !bundles.some(b => String(b.bundle_id) === String(p.id))) issues.push('Paket belum berisi kelas');
  return issues;
}
