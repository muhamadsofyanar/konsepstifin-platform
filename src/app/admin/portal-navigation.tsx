'use client';

import {ordinaryMember} from "@/lib/ordinary-member";
import { rememberWorkspace } from '../akun/tujuan/preference';
import { roleDestinations, workspaceTitle } from '@/lib/role-navigation';
import {MemberTabs,Unread} from "../akun/components/member-tabs";
import MenuIcon from './menu-icon';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { memberLinks } from '@/lib/portal-ui';
import ChatUnreadBadge from '@/app/components/dashboard-chat/unread-badge';

type MenuItem = { href: string; label: string; unread?: boolean };
type MenuGroup = MenuItem & { items?: MenuItem[] };

const groups: MenuGroup[] = [
  { href: '/admin', label: 'Ringkasan' },
  { href: '/admin/leads', label: 'Klien & Promotor', items: [
    { href: '/admin/leads', label: 'CRM Jaringan' },
    { href: '/admin/jaringan', label: 'Promotor Cabang' },
    { href: '/admin/promotor', label: 'Direktori Nasional' },
    { href: '/admin/promotor/cabang', label: 'Daftar Cabang' },
  ] },
  { href: '/admin/pesanan', label: 'Pesanan & Pembayaran', items: [
    { href: '/admin/pesanan', label: 'Pesanan' },
    { href: '/admin/pengaturan#payment-gateway', label: 'Atur pembayaran' },
    { href: '/admin/voucher', label: 'Voucher Mitra' },
  ] },
  { href: '/admin/pesan', label: 'Komunikasi', unread: true, items: [
    { href: '/admin/pesan', label: 'Pesan Akun' },
    { href: '/admin/whatsapp', label: 'WhatsApp' },
    { href: '/admin/marketing', label: 'Kampanye' },
  ] },
  { href: '/admin/konten', label: 'Konten', items: [
    { href: '/admin/konten', label: 'Ringkasan Konten' },
    { href: '/admin/artikel', label: 'Artikel & AI' },
    { href: '/admin/asisten', label: 'Asisten AI Bisnis' },
    { href: '/admin/pustaka', label: 'Pustaka' },
    { href: '/admin/intelligence', label: 'Pemeriksaan SEO' },
  ] },
  { href: '/admin/kelas', label: 'Produk & Mitra', items:[
    {href:'/admin/kelas',label:'Ringkasan produk'},
    {href:'/admin/kelas?section=products',label:'Produk digital'},
    {href:'/admin/produk',label:'Layanan dan harga'},
    {href:'/admin/kelas?section=courses',label:'E-course'},
    {href:'/admin/kelas?section=lessons',label:'Modul dan materi'},
    {href:'/admin/kelas?section=students',label:'Peserta dan akses'},
    {href:'/admin/kelas?section=promotions',label:'Kupon'},
    {href:'/admin/kelas?section=finance',label:'Komisi dan pencairan'},
    {href:'/admin/kelas?section=certificates',label:'Sertifikat'},
    {href:'/admin/kelas?section=system',label:'Status sistem'},
    {href:'/admin/kelas?section=support',label:'Tiket bantuan'},
  ] },
  {href:'/admin/member',label:'Member & email'}, { href: '/admin/pengaturan', label: 'Pengaturan' },
];



const match = (path: string, href: string) => path === href || (!['/admin','/akun'].includes(href) && path.startsWith(href + '/'));

export default function PortalNavigation({ email, roles, accountMode = false, activeHref }: { activeHref?:string; email: string; roles: readonly string[]; accountMode?: boolean }) {
  const path = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) return;
    const panel = document.querySelector('.ks-overview, .study-hub, .commerce-shell, .lead-admin');
    const motion = panel?.animate?.([{transform:'translateY(5px)'},{transform:'translateY(0)'}], {duration:180,easing:'ease-out'});
    return () => motion?.cancel();
  }, [path]);
  const search = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    function shortcut(e:KeyboardEvent){
      if(!search.current) return;
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
        e.preventDefault();
        setOpenedPath(path);
        requestAnimationFrame(()=>search.current?.focus());
      } else if(e.key==='Escape' && search.current.closest('header')?.contains(document.activeElement)){
        setQuery('');
        setOpenedPath(null);
        if(toggle.current?.offsetWidth) toggle.current.focus();
        else search.current.focus();
      }
    }
    window.addEventListener('keydown',shortcut);
    return ()=>window.removeEventListener('keydown',shortcut);
  },[path]);
  const admin = roles.some(role => role === 'admin' || role === 'super_admin');
  const promoterOnly = !admin && roles.includes('promoter');
  if (!accountMode && (path === '/admin/login' || !email || (!admin && !promoterOnly))) return null;

  const memberMode = accountMode || !admin;
  const workRole=roles.some(r=>['promoter','branch_manager','affiliate'].includes(r));
  const home = admin || workRole ? '/akun?ruang=pribadi' : '/akun';
  const inPromoter = roles.includes('promoter') && (activeHref==='/akun?kontak=semua' || path.startsWith('/akun/mitra') || path==='/akun/voucher' || (promoterOnly && path==='/admin/whatsapp'));
  const workLinks = memberLinks(roles).filter(item =>
    !(roles.includes('promoter') && item.href==='/akun/mitra') && ['/akun/voucher','/admin/whatsapp','/akun/cabang','/akun/mitra','/admin'].includes(item.href)
  );
  if (roles.includes('promoter')) {
    if (!inPromoter) workLinks.unshift({href:'/akun/mitra?tab=growth',label:'Dashboard kerja'});
    workLinks.push({href:'/akun?kontak=semua',label:'Kontak saya'}, {href:'/akun/mitra/agenda',label:'Agenda'});
  } else if (!admin && roles.includes('affiliate')) workLinks.unshift({href:'/akun',label:'Dashboard kerja'});
  if (roles.some(r=>r==='promoter'||r==='affiliate')) workLinks.push(
    {href:'/akun/mitra?tab=products',label:'Produk promosi'},
    {href:'/akun/mitra?tab=activity',label:'Hasil referral'},
    {href:'/akun/mitra?tab=commissions',label:'Penghasilan & komisi'});
  const menu: MenuGroup[] = memberMode ? [
    ...(inPromoter ? [{href:'/akun/mitra?tab=growth',label:'Pusat Bisnis'}] : []),
    {href:home,label:admin?'Ringkasan pribadi':workRole?'Ruang pribadi':'Beranda'},
    {href:'/belajar?tab=classes',label:'Koleksi saya'},
    {href:'/akun/ebook',label:'Rak buku'},
    {href:'/belajar?tab=catalog',label:'Jelajahi'},
    {href:'/akun/perjalanan',label:'Progres belajar',items:[
      {href:'/akun/perjalanan',label:'Perjalanan saya'},
      {href:'/belajar?tab=certificates',label:'Sertifikat'}]},
    {href:'/belajar?tab=orders',label:'Transaksi',items:[
      {href:'/belajar?tab=orders',label:'Pembelian'},
      {href:'/akun/keranjang',label:'Keranjang'}]},
    {href:'/akun/aktivitas',label:'Kabar saya'},
    {href:'/akun/pesan',label:'Pesan & bantuan',unread:true,items:[
      {href:'/akun/pesan',label:'Ruang ngobrol'},
      {href:'/belajar?tab=support',label:'Tiket bantuan'}]},
    {href:'/akun/profil',label:'Akun saya',items:[
      {href:'/akun/profil',label:'Profil saya'},
      {href:'/akun/keamanan',label:'Keamanan & preferensi'},
      {href:'/akun/metode-masuk',label:'Metode masuk'},
      {href:'/akun/jalur-promotor',label:'Kenali peluang promotor'}]},
    ...(workLinks.length?[{href:'work',label:'Ruang kerja',items:workLinks}]:[])
  ] : [...groups.slice(0,1),...(roles.includes('super_admin')?[{href:'/admin/pertumbuhan',label:'Pusat Pertumbuhan'}]:[]),...groups.slice(1),{href:'/belajar?tab=classes',label:'Beralih ke ruang belajar'}];
  const destinationsByRole = roleDestinations(roles);
  if (destinationsByRole.length > 1) {
    const switcher={ href: '/akun/tujuan', label: 'Beralih Peran', items: destinationsByRole };
    if(memberMode) menu.push(switcher);
    else menu.unshift(switcher);
  }
  const title = inPromoter && path!=='/akun/mitra' ? 'Promotor' : accountMode && !workRole && !admin ? "Ruang belajar" : workspaceTitle(roles, path, activeHref);
  const choose = (href: string) => async (event: { preventDefault(): void }) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const target = await rememberWorkspace(href);
      window.location.assign(target);
    } catch {
      setBusy(false);
      setError('Pilihan belum tersimpan. Coba lagi atau muat ulang halaman.');
    }
  };
  const section = params.get('section');
  const tab = params.get('tab');
  const selected = path === '/admin/kelas' && section
    ? path + '?section=' + section
    : tab ? path + '?tab=' + tab : activeHref;
  const current = menu.find(item=>item.href===selected || (memberMode && item.href!=='/akun/tujuan' && item.items?.some(child=>child.href===selected))) ?? menu.find(item=>item.href===activeHref) ?? menu.find(group => group.href !== '/akun/tujuan' && (match(path, group.href) || group.items?.some(item => match(path, item.href))));
  const currentItem = current?.items?.find(item => item.href === selected) ?? current?.items?.filter(item => match(path, item.href))
    .sort((a, b) => b.href.length - a.href.length)[0];
  const expanded = openedPath === path;
  const closeMenu = () => { setOpenedPath(null); setQuery(''); };
  const term = query.trim().toLocaleLowerCase('id');
  const destinations = menu.flatMap(group => group.items?.map(item => ({...item,label:group.label+' · '+item.label})) ?? [group]);
  const results = destinations.filter(item => (item.label + (item.href === '/admin/kelas' ? ' kelas' : '')).toLocaleLowerCase('id').includes(term));

  async function logout() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(accountMode ? '/api/account/logout' : '/api/admin/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Keluar belum berhasil. Coba lagi.');
      closeMenu();
      router.replace('/login');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Keluar gagal.');
    } finally {
      setBusy(false);
    }
  }

  return <>{!accountMode&&<MemberTabs roles={roles} active={path}/>}<header className="portal-bar unified-portal-bar ks-rail">
    <div className="crm-portal-nav">
      <Link href={inPromoter ? '/akun/mitra?tab=growth' : accountMode ? home : (admin ? '/admin' : '/akun')} onClick={closeMenu} className="portal-brand">
        Konsep<span>STIFIn</span><small>{title.toUpperCase()}</small>
      </Link>
      <button ref={toggle} type="button" className="portal-menu-toggle" aria-expanded={expanded} aria-controls="admin-primary-menu"
        onClick={() => setOpenedPath(expanded ? null : path)}>{expanded ? 'Tutup menu' : 'Menu'}</button>
      <nav id="admin-primary-menu" className={`portal-links${expanded ? ' is-open' : ''}`} aria-label="Menu utama">
        <input ref={search} aria-keyshortcuts="Control+k Meta+k" className="workspace-search" type="search" aria-label="Cari menu" placeholder="Cari menu  ·  Ctrl K" value={query} onChange={e => setQuery(e.target.value)} />
        {term && !results.length && <p role="status">Menu tidak ditemukan.</p>}
        {term ? results.map(item => <Link key={item.href + item.label} href={item.href} onClick={closeMenu} onNavigate={item.label.startsWith('Beralih Peran · ') ? choose(item.href) : undefined}>{item.label}</Link>) : menu.map(item => item.items ?
          <details className="ks-group" key={item.href} open={current===item}>
            <summary><MenuIcon href={item.href}/><span>{item.label}</span>{item.unread && <ChatUnreadBadge />}</summary>
            {item.items.map(child=><Link key={child.href} href={child.href} onClick={closeMenu}
              onNavigate={item.href === '/akun/tujuan' ? choose(child.href) : undefined}
              aria-current={currentItem===child?'page':undefined}>{child.label}</Link>)}
          </details> :
          <Link key={item.href} href={item.href} onClick={closeMenu} aria-current={current===item?'page':undefined}>
            <MenuIcon href={item.href}/><span>{item.label}</span>{item.unread && <ChatUnreadBadge />}{item.href==="/akun/aktivitas"&&accountMode&&ordinaryMember(roles)&&<Unread/>}
          </Link>)}
      </nav>
      <div className="portal-account">{email&&<span title={email}>{email}</span>}
        <button type="button" onClick={logout} disabled={busy}>{busy ? 'Keluar…' : 'Keluar'}</button>
      </div>
    </div>
    {error && <p className="portal-error" role="alert">{error}</p>}
  </header></>;
}
