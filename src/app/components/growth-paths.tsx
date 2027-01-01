import Link from 'next/link';
import './growth-paths.css';

const publicPaths = [
  ['Calon klien','Kenali layanan, pilih kebutuhan dan ajukan jadwal tes.','/tes-stifin','Kenali layanan'],
  ['Calon promotor','Pelajari profesi, persyaratan dan tahapan menjadi promotor.','/jadi-promotor','Pelajari profesi'],
  ['Jalur edukasi','Mulai dari artikel, lalu pilih kelas atau ebook sesuai kebutuhan.','/edukasi','Mulai belajar'],
  ['Jalur afiliasi','Kenali cara merekomendasikan produk dan layanan yang memenuhi syarat.','/affiliate','Kenali afiliasi'],
];
export default function GrowthPaths({member=false, partner=false, promoter=false}:{member?:boolean;partner?:boolean;promoter?:boolean}) {
 const paths = member ? [
  ['Area belajar','Lanjutkan pembelajaran dan akses produk milik Anda.','/belajar?tab=classes','Buka akses saya'],
  ['Katalog','Temukan kelas, ebook dan layanan sesuai kebutuhan.','/belajar?tab=catalog','Jelajahi katalog'],
  ...(partner ? [
   ['Get Klien & Get Promotor','Gunakan pusat bisnis untuk memilih jalur akuisisi dan materi promosi.','/akun/mitra?tab=growth','Buka pusat bisnis'],
   ['Afiliasi produk','Pilih produk yang dapat dipromosikan dan salin tautan referral.','/akun/mitra?tab=products','Pilih produk'],
   ['Aktivitas referral','Pantau hasil referral yang tercatat.','/akun/mitra?tab=activity','Lihat aktivitas'],
   ['Penghasilan afiliasi','Periksa komisi dan status pencairan.','/akun/mitra?tab=commissions','Lihat komisi'],
  ] : publicPaths.filter((_,i)=>i!==2)),
  ...(promoter ? [['Kontak klien','Tindak lanjuti kontak yang ditugaskan kepada Anda.','/akun?kontak=semua#my-leads','Lihat kontak']] : []),
 ] : publicPaths;
 return <section className="ks-growth-paths" aria-label="Jalur pengembangan"><h2>{member?'Langkah berikutnya':'Pilih jalur pengembangan Anda'}</h2><div className="ks-growth-grid">{paths.map(([title,description,href,action])=><article key={href}><h3>{title}</h3><p>{description}</p><Link href={href}>{action} →</Link></article>)}</div><p className="ks-growth-note">Akses promotor dan afiliasi mengikuti verifikasi serta ketentuan program. Penghasilan bergantung pada transaksi yang memenuhi syarat, bukan jaminan pendapatan.</p></section>;
}
