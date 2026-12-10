/** Display only; entitlement and lesson authorization remain server-side. */
export function lessonSummary(required: unknown, progress: readonly Record<string, unknown>[]) {
 const ids = Array.isArray(required) ? [...new Set(required.filter(v => typeof v === 'number' || (typeof v === 'string' && /^\d+$/.test(v))).map(Number).filter(n => Number.isSafeInteger(n) && n > 0))] : [];
 const done = new Set(progress.map(p => typeof p.lesson_id === 'number' || (typeof p.lesson_id === 'string' && /^\d+$/.test(p.lesson_id)) ? Number(p.lesson_id) : NaN).filter(id => ids.includes(id))).size;
 return { total: ids.length, done, percent: ids.length ? Math.round(done * 100 / ids.length) : 0, finished: ids.length > 0 && done === ids.length };
}
export function accessPresentation(kind: unknown) {
 if (kind === 'ebook') return { heading: 'PUSTAKA EBOOK', action: 'Buka ebook', noun: 'unduhan' };
 if (kind === 'course') return { heading: 'RUANG BELAJAR', action: 'Mulai belajar', noun: 'materi' };
 if (kind === 'webinar') return { heading: 'RUANG WEBINAR', action: 'Buka webinar', noun: 'materi webinar' };
 if (kind === 'consultation') return { heading: 'RUANG KONSULTASI', action: 'Buka konsultasi', noun: 'materi konsultasi' };
 if (kind === 'bundle') return { heading: 'AKSES PAKET', action: 'Buka paket', noun: 'materi paket' };
 return { heading: 'AKSES PRODUK', action: 'Buka akses', noun: 'materi' };
}
