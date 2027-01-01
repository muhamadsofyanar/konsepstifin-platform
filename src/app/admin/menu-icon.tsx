const paths = {
  link:'M10 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2 M14 10a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
  wallet:'M3 6h18v14H3z M3 6l14-4v4 M21 11h-7v5h7',
  home:'M3 10 12 3l9 7v11H3z M9 21v-7h6v7',
  people:'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M3 21v-2a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v2',
  order:'M5 3h14v18l-3-2-4 2-4-2-3 2z M9 8h6 M9 12h5',
  chat:'M3 4h18v13H9l-6 4z M8 9h8 M8 13h4',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  bag:'M4 8h16l1 13H3z M8 10V6a4 4 0 1 1 8 0v4',
  tune:'M3 7h4m4 0h10M3 17h10m4 0h4 M7 5h4v4H7z M13 15h4v4h-4z',
  award:'M18 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M8 14l-1 8 5-3 5 3-1-8',
  bell:'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5z M10 20q2 2 4 0',
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'
};
const icons:Record<string,keyof typeof paths>={
 '/akun/mitra?tab=growth':'home','/akun/mitra?tab=products':'bag','/akun/mitra?tab=activity':'people','/akun/mitra?tab=commissions':'wallet','/akun/mitra?tab=links':'link',
 '/akun?kontak=semua':'people','/akun/mitra/agenda':'order','/admin/member':'people','/akun/ebook':'book','/akun/perjalanan':'award','/akun/voucher':'wallet','/admin/whatsapp':'chat',
 '/akun/profil':'people','/akun/aktivitas':'bell',
 '/admin':'home','/akun':'home','/akun?ruang=pribadi':'home','/admin/leads':'people',
 '/admin/pesanan':'order','/admin/pesan':'chat','/admin/konten':'book','/admin/kelas':'bag',
 '/admin/pengaturan':'tune','/akun/pesan':'chat','/belajar?tab=classes':'book',
 '/belajar?tab=orders':'order','/belajar?tab=certificates':'award','/belajar?tab=catalog':'bag'
};
export default function MenuIcon({href}:{href:string}){
 return <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={paths[icons[href]??'grid']}/></svg>
}
