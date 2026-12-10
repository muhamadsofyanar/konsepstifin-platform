import Link from 'next/link';
import ChatUnreadBadge from '@/app/components/dashboard-chat/unread-badge';
import { memberLinks } from '@/lib/portal-ui';
export default function MemberMenu({ roles, active, compact = false }: { roles: readonly string[]; active?: string; compact?: boolean }) {
 const partner=roles.some(r=>r==='promoter'||r==='affiliate');
 const links=memberLinks(roles).filter(l=>!compact||!l.href.startsWith('/belajar'));
 const groups=[{title:'Akun & edukasi',links:[...links.filter(l=>l.href==='/akun'||l.href.startsWith('/belajar')&&!l.href.includes('support')), {href:'/belajar?tab=catalog',label:'Katalog'},{href:'/belajar?tab=certificates',label:'Sertifikat'}]}, {title:'Bisnis & penghasilan',links:[...links.filter(l=>l.href==='/akun/mitra'||l.href==='/akun/cabang'||l.href==='/akun/voucher'||l.href==='/admin/whatsapp'), ...(partner?[{href:'/akun/mitra?tab=products',label:'Produk promosi'},{href:'/akun/mitra?tab=activity',label:'Hasil referral'},{href:'/akun/mitra?tab=commissions',label:'Penghasilan & komisi'}]:[])]}, {title:'Bantuan & pengaturan',links:links.filter(l=>l.href==='/akun/pesan'||l.href.includes('support')||l.href==='/admin')}];
 return <nav className="lr-member-menu growth-member-menu" aria-label="Menu akun">{groups.filter(g=>g.links.length).map(g=><div className="growth-menu-group" key={g.title}><strong>{g.title}</strong><div>{g.links.map(l=><Link key={l.href} href={l.href} aria-current={l.href===active?'page':undefined}>{l.label}{l.href==='/akun/pesan'&&<ChatUnreadBadge/>}</Link>)}</div></div>)}</nav>;
}
