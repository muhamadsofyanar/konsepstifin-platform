'use client';

import MobileNavigation, {type MobileNavigationProps} from './mobile-navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type AccountLinkState = { href: string; label: string };
const guest: AccountLinkState = { href: '/login', label: 'Masuk' };

export default function PublicAccountLink({navigation,compact=false}:{navigation?:MobileNavigationProps;compact?:boolean}) {
  const [account, setAccount] = useState<AccountLinkState>(guest);

  useEffect(() => {
    let active = true;
    fetch('/api/account/me', { cache: 'no-store' }).then(async response => {
      if (!response.ok) return null;
      return await response.json() as { accountType?: string };
    }).then(data => {
      if (!active || !data?.accountType) return;
      const next = data.accountType === 'admin'
        ? { href: '/admin', label: 'Ruang admin' }
        : data.accountType === 'branch_manager'
          ? { href: '/akun', label: 'Pusat cabang' }
          : data.accountType === 'promoter'
            ? { href: '/akun', label: 'Pusat promotor' }
            : data.accountType === 'affiliate'
              ? { href: '/akun/mitra', label: 'Pusat mitra' }
              : data.accountType === 'instructor'
                ? { href: '/akun', label: 'Akun pengajar' }
                : { href: '/akun', label: 'Ruang belajar' };
      setAccount(next);
    }).catch(() => {
      // Keep the guest link if the optional account endpoint is temporarily unavailable.
    });
    return () => { active = false; };
  }, []);

  const signedIn = account.href !== guest.href;
  return <>
    {navigation && <MobileNavigation {...navigation} account={signedIn ? account : undefined} />}
    <Link className={signedIn && compact ? "public-cta" : "text-button"} href={account.href}>{account.label}</Link>
    {!signedIn && <Link className={compact ? "public-cta" : "text-button public-register-link"} href="/akun/daftar">Daftar akun</Link>}
    {!compact && navigation?.ctaHref && <Link className="public-cta" href={navigation.ctaHref}>{navigation.ctaLabel}</Link>}
  </>;
}
