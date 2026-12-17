'use client';

import { useEffect, useRef } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';

const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
const validPixelId = pixelId && /^\d+$/.test(pixelId) ? pixelId : '';

export default function MetaPixel() {
  const pathname = usePathname();
  const firstPageView = useRef(true);
  const privatePage = pathname === '/login' || pathname === '/admin' || pathname.startsWith('/admin/')
    || pathname === '/akun' || pathname.startsWith('/akun/');

  useEffect(() => {
    if (privatePage) return;
    if (firstPageView.current) {
      firstPageView.current = false;
      return;
    }
    window.fbq?.('track', 'PageView');
  }, [pathname, privatePage]);

  if (!validPixelId || privatePage) return null;

  return <>
    <Script id="meta-pixel" strategy="afterInteractive">{`
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
      (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '${validPixelId}');
      fbq('track', 'PageView');
    `}</Script>
    <noscript>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img height="1" width="1" style={{ display: 'none' }} src={`https://www.facebook.com/tr?id=${validPixelId}&ev=PageView&noscript=1`} alt="" />
    </noscript>
  </>;
}

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}
