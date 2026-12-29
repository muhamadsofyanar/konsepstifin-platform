import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { childLevel, findWilayahBySegment, getWilayah, levelLabel, type Wilayah, type WilayahLevel, wilayahChainPath } from '@/lib/wilayah';
import { getPublicPromoters } from '@/lib/promoter-store';
import { canonicalCitySlug, localPagePolicy, resolveLocalPage } from '@/lib/local-seo';
import { getServiceCoverageOverride } from '@/lib/service-coverage-store';
import PublicInterestAction from '@/app/public-interest-action';
import JsonLd from '@/app/json-ld';

const levels: WilayahLevel[] = ['provinces', 'regencies', 'districts', 'villages'];
export const dynamic = 'force-dynamic';

async function resolveSegments(segments: string[]) {
  if (segments.length < 1 || segments.length > 4) return null;
  try {
    const chain: Wilayah[] = [];
    let parent: string | undefined;
    for (let index = 0; index < segments.length; index += 1) {
      const item = await findWilayahBySegment(levels[index], segments[index], parent);
      if (!item) return null;
      chain.push(item); parent = item.code;
    }
    return chain;
  } catch { return null; }
}

export async function generateMetadata({ params }: { params: Promise<{ segments: string[] }> }): Promise<Metadata> {
  const chain = await resolveSegments((await params).segments);
  if (!chain) return {};
  const item = chain.at(-1)!;
  if (chain.length === 2) {
    const local = await resolveLocalPage(canonicalCitySlug(item));
    return { title: `Tes STIFIn ${item.name} | Konsep STIFIn`, description: `Ajukan Tes STIFIn dan bantuan pencarian promotor di ${item.name}.`, alternates: { canonical: `/tes-stifin/${canonicalCitySlug(item)}` }, robots: { index: Boolean(local?.indexable), follow: true } };
  }
  if (chain.length === 3) {
    const [promoters, coverage] = await Promise.all([
      getPublicPromoters(item.code).catch(() => []),
      getServiceCoverageOverride(item.code).catch(() => null),
    ]);
    const robots = localPagePolicy({ level: 'districts', activePromoters: promoters.filter((promoter) => promoter.active).length, manualServiceable: Boolean(coverage?.serviceable && coverage.evidenceNote.trim().length >= 10) });
    return { title: `Tes STIFIn ${item.name} | Konsep STIFIn`, description: `Ajukan Tes STIFIn dan bantuan pencarian promotor di ${item.name}.`, alternates: { canonical: wilayahChainPath(chain) }, robots };
  }
  return { title: `Tes STIFIn ${item.name} | Konsep STIFIn`, description: `Ajukan Tes STIFIn dan bantuan pencarian promotor di ${item.name}.`, alternates: { canonical: wilayahChainPath(chain) }, robots: { index: chain.length === 1, follow: true } };
}

export default async function WilayahPage({ params }: { params: Promise<{ segments: string[] }> }) {
  const chain = await resolveSegments((await params).segments);
  if (!chain) notFound();
  const current = chain.at(-1)!;
  const next = childLevel[current.level];
  let promoters = [] as Awaited<ReturnType<typeof getPublicPromoters>>;
  try { promoters = await getPublicPromoters(current.code); } catch { promoters = []; }
  const activePromoters = promoters.filter((promoter) => promoter.active);
  const canonical = chain.length === 2
    ? `https://konsepstifin.com/tes-stifin/${canonicalCitySlug(current)}`
    : `https://konsepstifin.com${wilayahChainPath(chain)}`;
  const faqs = [
    { question: `Bagaimana mencari promotor STIFIn di ${current.name}?`, answer: activePromoters.length ? `Pilih promotor yang tercantum, lalu kirim kebutuhan melalui formulir agar jadwal layanan di ${current.name} dapat dikonfirmasi.` : `Kirim lokasi dan kebutuhan melalui formulir. Tim Konsep STIFIn akan membantu mencari jalur layanan yang tersedia untuk ${current.name}.` },
    { question: `Apakah Tes STIFIn di ${current.name} dilakukan secara tatap muka?`, answer: 'Proses pemindaian sidik jari dilakukan secara tatap muka bersama promotor. Jadwal dan lokasi perlu dikonfirmasi sebelum layanan.' },
    { question: 'Apakah nomor promotor ditampilkan kepada publik?', answer: 'Tidak. Permintaan awal dikoordinasikan melalui Konsep STIFIn untuk menjaga persetujuan dan keamanan data kontak.' },
  ];
  return <main id="main-content" className="region-page">
    <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'Service', name: `Tes STIFIn di ${current.name}`, areaServed: { '@type': 'AdministrativeArea', name: current.name }, url: canonical, provider: { '@type': 'Organization', name: 'Konsep STIFIn', url: 'https://konsepstifin.com' } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Beranda', item: 'https://konsepstifin.com/' }, { '@type': 'ListItem', position: 2, name: 'Wilayah', item: 'https://konsepstifin.com/wilayah' }, ...chain.map((item, index) => ({ '@type': 'ListItem', position: index + 3, name: item.name, item: `https://konsepstifin.com${wilayahChainPath(chain.slice(0, index + 1))}` }))] },
      { '@type': 'FAQPage', mainEntity: faqs.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) },
    ] }} />
    <nav className="region-breadcrumb"><Link href="/">Beranda</Link>{chain.map((item) => <span key={item.code}> / {item.name}</span>)}</nav>
    <header className="region-hero"><span>{levelLabel(current.level).toUpperCase()}</span><h1>Tes STIFIn di {current.name}</h1><p>Tim akan mengonfirmasi promotor, jadwal, dan lokasi sebelum Anda datang.</p><Link href="/wilayah">Pilih wilayah lain →</Link></header>
    <section className="region-section"><h2>Promotor di wilayah ini</h2>{activePromoters.length > 0 ? <><p>Sampaikan kebutuhan Anda untuk mengatur pertemuan.</p><div className="region-promoters">{activePromoters.map((promoter) => <article key={promoter.code}><h3>{promoter.name}</h3><p>Kode promotor: {promoter.code}</p></article>)}</div></> : <p>Belum ada promotor aktif yang terdata di area Anda. Anda tetap dapat menjadi konsumen Konsep STIFIn. Tim akan membantu mencari jadwal atau jalur layanan yang memungkinkan.</p>}<PublicInterestAction leadType="test_service" captureLead linkKey="tesPersonal" label="Kirim kebutuhan layanan →" service="Tes STIFIn Personal" className="public-cta big" provinceCode={chain[0]?.code} provinceName={chain[0]?.name} regencyCode={chain[1]?.code ?? ''} regencyName={chain[1]?.name ?? current.name} /></section>
    {next && <section className="region-section"><h2>{levelLabel(next)} di {current.name}</h2>
      <Suspense fallback={<p role="status">Memuat daftar wilayah…</p>}>
        <RegionLinks chain={chain} level={next} parentCode={current.code}/>
      </Suspense>
    </section>}
    <section className="region-section region-faq"><span>PERTANYAAN UMUM</span><h2>Informasi layanan di {current.name}</h2><div>{faqs.map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div></section>
    <section className="region-section region-cta"><h2>Sudah mengetahui layanan yang dibutuhkan?</h2><p>Pilih paket, sampaikan lokasi, lalu tunggu konfirmasi promotor dan jadwal sebelum hadir.</p><Link className="dark-button" href="/tes-stifin#layanan">Bandingkan layanan tes →</Link></section>
  </main>;
}

async function RegionLinks({chain,level,parentCode}:{chain:Wilayah[];level:WilayahLevel;parentCode:string}) {
  const children = await getWilayah(level,parentCode).catch(()=>null);
  if (!children?.length) return <p>Daftar wilayah belum tersedia. <Link href="/wilayah">Kembali ke pencarian lokasi →</Link></p>;
  return <div className="region-links">{children.map((child) =>
    <Link href={wilayahChainPath([...chain,child])} key={child.code}>{child.name} <span>→</span></Link>
  )}</div>;
}
