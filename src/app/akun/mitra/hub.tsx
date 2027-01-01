'use client';
import WorkspaceActions from "../../components/workspace-actions";
import Horizon from '../components/horizon';
import AffiliateSummary from './affiliate-summary';
import { PromoterFocus } from '../components/priority';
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
 growth:'Pilih tujuan promosi dan pantau hasilnya.',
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

export default function PartnerHub({ kit,roles, initialTab = 'growth',pipeline }: { kit?:string;pipeline?:{due:number;fresh:number;today?:number;upcoming?:number;unscheduled?:number}|null; roles: readonly string[]; initialTab?: string }) {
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


    <MemberMenu roles={roles} active={tab==='growth'?'/akun/mitra':'/akun/mitra?tab='+tab}/><Horizon label={roles.includes('promoter') && !(tab==='links' && roles.includes('affiliate'))?'DASHBOARD PROMOTOR':'DASHBOARD AFILIASI'} title={tabs.find(([id])=>id===tab)?.[1]||'Pusat bisnis'} detail={instructions[tab]}>
      {roles.includes("promoter")?tab==="growth"?<Link href="/akun?kontak=semua#my-leads">Kontak saya →</Link>:<Link href="/akun/mitra?tab=growth">← Pusat Bisnis</Link>:<Link href="/belajar?tab=classes">Koleksi saya →</Link>}
    </Horizon>
    {!roles.includes('promoter')&&<section className="lr-card"><h2>Ingin menjadi promotor?</h2><p>Gunakan akun yang sama. Aktivasi promotor memerlukan verifikasi; jangan membuat akun baru.</p><Link href="/akun/jalur-promotor">Lihat tahapan dan akses belajar saya →</Link></section>}
    {tab==='growth'&&roles.includes('promoter') && <>
      <PromoterFocus pipeline={pipeline}/>
      <WorkspaceActions label="Alat promotor" items={[
        ["/akun/voucher","Voucher"],
        ["/admin/whatsapp","Pesan"],
        ["/akun/mitra?tab=products","Produk"],
        ["/akun/mitra?tab=activity","Referral"],
      ]} />
    </>}
    <nav className="partner-nav ks-partner-menu" aria-label="Menu mitra">{tabs.filter(([id])=>(tab==='growth' && roles.includes('promoter') ? ['commissions'] : ['growth','products','activity','commissions']).includes(id)).map(([id,label])=><Link key={id} href={'/akun/mitra?tab='+id} aria-current={id===tab?'page':undefined}>{label}</Link>)}<Link href="/akun/mitra?tab=links" aria-current={tab==='links'?'page':undefined}>Tautan pribadi</Link></nav>
    {tab==='links'&&roles.includes('affiliate')&&<AffiliateSummary/>}

    {tab==='growth'&&<details><summary>Panduan berbagi tautan</summary><ActionGuide mode="kit"/></details>}
    {tab === 'growth' ? <><GrowthCenter kit={kit} roles={roles} />{!roles.includes('promoter')&&<GrowthPaths member partner />}</> : tab === 'products' ? <PromotionList /> : tab === 'activity' ? <ReferralActivity /> : tab === 'commissions' ? <Partner roles={roles} embedded /> : <ReferralPanel />}
  </main>;
}
