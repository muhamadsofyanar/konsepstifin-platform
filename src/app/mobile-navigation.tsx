'use client';

import Link from 'next/link';
import type { LinkProps } from 'next/link';
import { useRef, useEffect } from 'react';

export type MobileNavigationLink = {
  href: LinkProps['href'];
  label: string;
  active?: boolean;
};

type MobileNavigationProps = {
  links: MobileNavigationLink[];
  ctaHref?: LinkProps['href'];
  ctaLabel?: string;
};

export default function MobileNavigation({
  links,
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
        {links.map((item) => <Link className={item.active ? 'active' : ''} aria-current={item.active ? 'page' : undefined} href={item.href} key={item.label} onClick={closeMenu}>{item.label}<span>→</span></Link>)}
      </nav>
      <div><Link href="/akun" onClick={closeMenu}>Akun saya</Link><Link className="mobile-menu-cta" href={ctaHref} onClick={closeMenu}>{ctaLabel}</Link></div>
    </div>
  </details>;
}
