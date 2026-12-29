'use client';

import CalculatorLink from './components/calculator-link';
import Link from 'next/link';
import type { LinkProps } from 'next/link';
import { useRef, useEffect } from 'react';

export type MobileNavigationLink = {
  href: LinkProps['href'];
  label: string;
  active?: boolean;
};

export type MobileNavigationProps = {
  account?: MobileNavigationLink;
  links: MobileNavigationLink[];
  ctaHref?: LinkProps['href'];
  ctaLabel?: string;
};

export default function MobileNavigation({
  links, account,
  ctaHref = '/tes-stifin#layanan',
  ctaLabel = 'Pilih layanan',
}: MobileNavigationProps) {
  const details = useRef<HTMLDetailsElement>(null);

  function closeMenu() {
    details.current?.removeAttribute('open');
  }

  useEffect(() => {
    function onEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && details.current?.open) {
        closeMenu();
        details.current?.querySelector('summary')?.focus();
      }
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !details.current?.contains(event.target)) closeMenu();
    }
    document.addEventListener('keydown', onEscape);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', onEscape);
      document.removeEventListener('pointerdown', outside);
    };
  }, []);

  return <details className="mobile-navigation" ref={details}>
    <summary aria-label="Menu navigasi"><span/><span/><span/></summary>
    <div className="mobile-navigation-panel">
      <nav aria-label="Navigasi mobile">
        <Link href="/" onClick={closeMenu}>Beranda<span>→</span></Link>
        <CalculatorLink onClick={closeMenu}>Hitung biaya tes<span>→</span></CalculatorLink>
        <Link href="/promotor" onClick={closeMenu}>Cari promotor<span>→</span></Link>
        {links.map((item) => <Link className={item.active ? 'active' : ''} aria-current={item.active ? 'page' : undefined} href={item.href} key={item.label} onClick={closeMenu}>{item.label}<span>→</span></Link>)}
        <Link href="/kontak" onClick={closeMenu}>Bantuan<span>→</span></Link>
        {!account && <Link href="/akun/daftar" onClick={closeMenu}>Daftar akun<span>→</span></Link>}
      </nav>
      <div><Link href={account?.href??"/login"} onClick={closeMenu}>{account?.label??"Masuk"}</Link><Link className="mobile-menu-cta" href={ctaHref} onClick={closeMenu}>{ctaLabel}</Link></div>
    </div>
  </details>;
}
