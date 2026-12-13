export function digitalOffer(kind: unknown, days: unknown, lessons: number) {
  const access = Number(days)>0 ? 'Akses '+Number(days)+' hari' : 'Durasi mengikuti ketentuan produk';
  switch(kind) {
    case 'course': return ['E-course', lessons ? lessons+' materi pembelajaran' : 'Belajar melalui akun Anda', access];
    case 'ebook': return ['E-book', 'Unduh melalui akun setelah akses aktif', access];
    case 'webinar': return ['Webinar', 'Konfirmasi jadwal dengan tim', access];
    case 'consultation': return ['Konsultasi', 'Sepakati jadwal bersama pengelola', access];
    case 'bundle': return ['Paket kelas', 'Buka materi melalui akun Anda', access];
    default: return ['Produk digital','Akses melalui akun Anda',access];
  }
}
export function promoDate(day:string) {
  return new Date(day+'T00:00:00+07:00').toLocaleDateString('id-ID',{timeZone:'Asia/Jakarta',day:'numeric',month:'long',year:'numeric'});
}
