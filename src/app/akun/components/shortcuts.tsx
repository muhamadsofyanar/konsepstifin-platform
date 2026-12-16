import Link from 'next/link';
export default function AccountShortcuts({roles}:{roles:readonly string[]}){
 const promoter=roles.includes('promoter'),affiliate=roles.includes('affiliate');
 const links=[['/akun/aktivitas','Aktivitas saya'],['/akun/keranjang','Keranjang'],
 ...(promoter?[['/akun/voucher','Voucher'],['/akun/aktivitas?bantuan=alat#bantuan','Bantuan alat']]:affiliate?[['/akun/mitra','Pusat mitra'],['/akun/tautan','Tautan saya']]:[['/belajar?tab=classes','Produk saya'],['/akun/ebook','Ebook gratis'],['/belajar?tab=orders','Pembelian saya']])];
 return <nav aria-label="Sering digunakan" className="quick17">{links.map(([url,label])=><Link key={url} href={url}>{label}</Link>)}</nav>;
}
