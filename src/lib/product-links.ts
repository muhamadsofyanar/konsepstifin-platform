export const serviceKeys = ['tesPersonal','tesPasangan','paketKeluarga','paketKeluargaPlus','sekolahKomunitas','previewPromotor','wsl1','wsl2','wst','idDanAlat','paketPromotor'];
export function productPath(p: { source_product_key?: unknown; slug?: unknown }) {
  return p.source_product_key ? '/produk/layanan/' + encodeURIComponent(String(p.source_product_key)) : '/produk/' + encodeURIComponent(String(p.slug));
}
export function oldProductPath(identifier: string, kind?: string) {
  return productPath(kind !== 'digital' && serviceKeys.includes(identifier) ? {source_product_key:identifier} : {slug:identifier});
}
export function safeReturnPath(value: unknown) {
  if(typeof value !== 'string' || value.length > 600 || /[\\\x00-\x1f\x7f]/.test(value)) return '/akun';
<<<<<<< HEAD
  if (['/','/cek-biaya-tes','/akun','/akun/tujuan','/akun/mitra/agenda','/akun/cabang/pembinaan','/akun/ebook','/akun/keranjang','/akun/aktivitas','/akun/metode-masuk','/akun/keamanan','/akun/profil','/akun/cabang','/tes-stifin','/sudah-tes','/affiliate','/jadi-promotor','/kontak','/edukasi','/belajar'].includes(value)) return value;
=======
  if (['/','/cek-biaya-tes','/akun','/akun/tujuan','/akun/ebook','/akun/keranjang','/akun/aktivitas','/akun/metode-masuk','/akun/keamanan','/akun/profil','/akun/cabang','/tes-stifin','/sudah-tes','/affiliate','/jadi-promotor','/kontak','/edukasi','/belajar'].includes(value)) return value;
>>>>>>> 908009f3a2a6f7b89de5ee8bf8da2a8b09587145
  if(/^\/produk\/(?:layanan\/)?[a-zA-Z0-9-]+(?:\?checkout=1)?$/.test(value)) return value;
  if(/^\/akun\/mitra(?:\?tab=(?:growth|products|commissions|links|activity))?$/.test(value)) return value;
  if(/^\/belajar\/kelas\/[1-9][0-9]*(?:\?materi=[1-9][0-9]*)?$/.test(value)) return value;
  if (/^\/belajar\?jenis=(?:service|course|ebook|webinar|consultation|bundle)$/.test(value)) return value;
  return /^\/belajar(?:\?tab=(?:classes|orders|catalog|support|certificates))?$/.test(value) ? value : '/akun';
}
