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

/** Service purchases are tracked through CRM/orders, never classroom grants. */
export function servicePurchaseGuidance(snapshot: unknown, state: string) {
 if (!snapshot || typeof snapshot !== 'object' || !('kind' in snapshot) || snapshot.kind !== 'service') return null;
 const key = 'productKey' in snapshot ? snapshot.productKey : undefined;
 const recruitment = ['previewPromotor','wsl1','wsl2','wst','idDanAlat','paketPromotor'].some(k => k === key);
 const settled = state === 'paid' || state === 'active';
 const stopped = ['cancelled','refunded','partial_refund'].includes(state);
 return { heading: recruitment ? 'Layanan persiapan promotor' : 'Layanan STIFIn', message: stopped ? 'Hubungi pengelola untuk memeriksa status pesanan.' : settled ? 'Pembayaran tercatat. Konfirmasikan jadwal dan tahapan layanan kepada pengelola. Status pembayaran bukan bukti layanan selesai.' : 'Selesaikan pembayaran melalui instruksi resmi pada pesanan ini.', href: '/belajar?tab=support', action: 'Hubungi pengelola' };
}
