export const canvasKinds = {
  product: 'Halaman produk', lead_magnet: 'Lead magnet', standalone: 'Halaman mandiri',
  redirect: 'Redirect', rotator: 'Rotator / A/B', homepage: 'Halaman utama',
};
export const emptyCanvas = {
  id: '', revision: '', slug: '', name: '', kind: 'product', product: '', state: 'draft',
  visible: false, headline: '', body: '', cta: 'Lihat produk', seoTitle: '', seoDescription: '',
};
export type CanvasForm = typeof emptyCanvas;

export function validateCanvas(f: CanvasForm) {
  if (!f || Object.keys(emptyCanvas).some(k => typeof f[k as keyof CanvasForm] !== typeof emptyCanvas[k as keyof CanvasForm])) return 'Format Canvas tidak valid.';
  if (!Object.hasOwn(canvasKinds, f.kind) || !['draft','published'].includes(f.state)) return 'Jenis atau status tidak valid.';
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(f.slug) || f.slug.length > 100) return 'Slug harus berupa huruf kecil, angka, dan tanda hubung.';
  if (!f.name.trim() || f.name.length > 160 || f.headline.length > 240 || f.body.length > 24000 || f.cta.length > 100 || f.seoTitle.length > 200 || f.seoDescription.length > 500) return 'Periksa nama dan panjang konten.';
  if ([f.id,f.product].some(id => id && !/^[1-9][0-9]{0,17}$/.test(id))) return 'ID tidak valid.';
  if (f.kind === 'product' && !f.product) return 'Pilih produk yang dipromosikan.';
  if (f.state === 'published' && !['product','standalone'].includes(f.kind)) return 'Jenis Canvas ini baru tersedia sebagai draf.';
  return '';
}
