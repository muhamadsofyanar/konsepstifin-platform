'use client';
import AffiliateSummary from './affiliate-summary';
import ui from '../../components/growth.module.css';
import {ActionGuide} from '@/app/components/action-guide';
import MemberMenu from '../components/member-menu';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import ReferralActivity from './activity';
import PromotionList from '../produk/promotion-list';
import Partner from '../komisi/partner';
import ReferralForm from '../tautan/referral-form';

import GrowthCenter from './growth-center';
import GrowthPaths from '../../components/growth-paths';
import { Notice } from '../../belajar/ui';

type ReferralPortal = { alias: string; url: string; aliases: string[] };
const TAB_IDS = ['growth', 'products', 'activity', 'commissions', 'links'];

const instructions:Record<string,string>={
 growth:'Pilih produk, bagikan tautan pribadi, lalu pantau hasil referral Anda.',
 products:'Pilih produk yang sesuai dengan kebutuhan calon peserta dan salin tautan promosinya.',
 activity:'Periksa pendaftaran dan transaksi yang tercatat melalui referral Anda.',
 commissions:'Periksa komisi yang tersedia dan riwayat pencairan sebelum mengajukan pembayaran.',
 links:'Gunakan tautan pribadi agar sistem dapat mengaitkan pendaftaran dengan akun Anda.'
};

function ReferralPanel() {
  const [data, setData] = useState<ReferralPortal | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    fetch('/api/account/referral', { cache: 'no-store' }).then(async response => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      if (active) setData(result);
    }).catch(reason => {
      if (active) setError(reason instanceof Error ? reason.message : 'Tautan belum dapat dimuat.');
    });
    return () => { active = false; };
  }, []);
  return <section className="lr-card"><h2>Tautan & identitas affiliate</h2><p>Alias pribadi menghubungkan tautan promosi dengan akun Anda. Gunakan tautan per produk pada tab Produk promosi.</p><Notice message={error} error />{data ? <ReferralForm initial={data} /> : !error && <p role="status">Memuat tautan…</p>}</section>;
}

export default function PartnerHub({ roles, initialTab = 'growth',pipeline }: { pipeline?:{due:number;fresh:number}|null; roles: readonly string[]; initialTab?: string }) {
  const tabs = [
    ['growth', 'Pusat bisnis'],
    ['products', 'Produk promosi'],
    ['activity', 'Hasil referral'],
    ['commissions', 'Komisi'],
    ['links', 'Tautan affiliate'],
  ];
  const [tab, setTab] = useState(TAB_IDS.includes(initialTab) ? initialTab : 'growth');
  useEffect(() => {
    const sync = () => {
      const current = new URL(window.location.href).searchParams.get('tab') ?? 'growth';
      setTab(TAB_IDS.includes(current) ? current : 'growth');
    };
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  return <main className="learning-app">
    <header className="lr-topbar"><Link className="lr-brand" href="/">KonsepSTIFIn</Link><Link href="/akun?ruang=pribadi">Akun saya</Link></header>

    <MemberMenu roles={roles} active={tab==='growth'?'/akun/mitra':'/akun/mitra?tab='+tab}/><header className="lr-heading v3-study-title"><div><span className="lr-eyebrow">{roles.includes('promoter') && !(tab==='links' && roles.includes('affiliate'))?'DASHBOARD PROMOTOR':'DASHBOARD AFILIASI'}</span><h1>{tabs.find(([id])=>id===tab)?.[1]}</h1><p>{instructions[tab]}</p></div><Link className="lr-button" href="/belajar?tab=classes">Kelas dan e-book saya →</Link></header>
    {!roles.includes('promoter')&&<section className="lr-card"><h2>Ingin menjadi promotor?</h2><p>Gunakan akun yang sama. Aktivasi promotor memerlukan verifikasi; jangan membuat akun baru.</p><Link href="/akun/jalur-promotor">Lihat tahapan dan akses belajar saya →</Link></section>}
    <nav className="partner-nav ks-partner-menu" aria-label="Menu mitra">{tabs.filter(([id])=>['growth','products','activity','commissions'].includes(id)).map(([id,label])=><Link key={id} href={'/akun/mitra?tab='+id} aria-current={id===tab?'page':undefined}>{label}</Link>)}<Link href="/akun/mitra?tab=links" aria-current={tab==='links'?'page':undefined}>Tautan pribadi</Link></nav>
    {tab==='links'&&roles.includes('affiliate')&&<AffiliateSummary/>}
    {tab==='growth'&&roles.includes('promoter')&&<section className={ui.board}><small>PRIORITAS HARI INI</small><h2>Kontak yang perlu ditangani</h2>
    {pipeline?<div className={ui.grid}><Link className={ui.tile} href="/akun?ruang=pribadi&kontak=due#my-leads"><strong>{pipeline.due}</strong>Jatuh tempo →</Link><Link className={ui.tile} href="/akun?ruang=pribadi&kontak=new#my-leads"><strong>{pipeline.fresh}</strong>Belum dihubungi →</Link></div>:<Link href="/akun?ruang=pribadi#my-leads">Periksa daftar kontak</Link>}
    <Link href="/akun/mitra/agenda">Lihat agenda tujuh hari →</Link><small>Hanya penugasan dengan izin berbagi. Satu kontak dapat masuk kedua kelompok.</small></section>}
    {tab==='growth'&&<ActionGuide mode="kit"/>}
    {tab === 'growth' ? <><GrowthCenter roles={roles} /><GrowthPaths member partner /></> : tab === 'products' ? <PromotionList /> : tab === 'activity' ? <ReferralActivity /> : tab === 'commissions' ? <Partner roles={roles} embedded /> : <ReferralPanel />}
  </main>;
}
