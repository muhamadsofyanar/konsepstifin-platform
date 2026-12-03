import './reading.css';
import bibliography from '../bibliografi.json';
import { basisIssues } from '@/lib/article-basis';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { bodyToBlocks, getPublishedArticleBySlug, getPublishedArticles, type StoredArticle } from '@/lib/article-store';
import ArticleEngagement from './article-engagement';
import ArticleProductCta from './article-product-cta';
import JsonLd from '../../json-ld';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) return {};
  return {
    title: `${article.title} | Konsep STIFIn`,
    description: article.excerpt,
    alternates: { canonical: `/edukasi/${article.slug}` },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: 'article',
      publishedTime: article.publishedAt,
      url: `/edukasi/${article.slug}`,
      siteName: 'Konsep STIFIn',
      locale: 'id_ID',
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
    },
  };
}

// Authors can place a bibliographic link on its own paragraph in the existing editor.
function ArticleParagraph({ text }: { text: string }) {
  const link = /^\[([^\]]+)\]\((https:\/\/[^\s]+|\/edukasi\/[a-z0-9-]+)\)$/.exec(text);
  return <p>{link ? <a href={link[2]}>{link[1]}</a> : text}</p>;
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) notFound();
  const allPublished = await getPublishedArticles();
  const selectedRelated = article.relatedSlugs
    .map((relatedSlug) => allPublished.find((item) => item.slug === relatedSlug))
    .filter((item): item is StoredArticle => Boolean(item && item.slug !== article.slug));
  const related = [...selectedRelated, ...allPublished.filter((item) => item.slug !== article.slug
    && !selectedRelated.some((selected) => selected.slug === item.slug))].slice(0, 3);
  const basis = article.basis;
  const citation = basis && !basisIssues(article).length ? bibliography.find(entry => entry.url === basis.publicUrl) : undefined;
  const publicSources = article.sourceReferences.filter((source) => source.accessLevel === 'reference');
  const blocks = bodyToBlocks(article.body);
  const articleUrl = `https://konsepstifin.com/edukasi/${article.slug}`;
  const articleSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${articleUrl}#article`,
        headline: article.title,
        description: article.excerpt,
        keywords: [article.primaryKeyword, ...article.secondaryKeywords].filter(Boolean).join(', '),
        articleSection: article.topicCluster || article.category,
        datePublished: article.publishedAt,
        dateModified: article.updatedAt || article.publishedAt,
        inLanguage: 'id-ID',
        mainEntityOfPage: articleUrl,
        image: `${articleUrl}/opengraph-image`,
        author: { '@id': 'https://konsepstifin.com/#organization' },
        publisher: { '@id': 'https://konsepstifin.com/#organization' },
        ...(article.reviewerName && article.reviewedAt ? { reviewedBy: {
          '@type': 'Person',
          name: article.reviewerName,
          jobTitle: article.reviewerRole || undefined,
        } } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Beranda', item: 'https://konsepstifin.com/' },
          { '@type': 'ListItem', position: 2, name: 'Edukasi', item: 'https://konsepstifin.com/edukasi' },
          { '@type': 'ListItem', position: 3, name: article.title, item: articleUrl },
        ],
      },
    ],
  };

  return <main id="main-content" className="article-main">
    <JsonLd data={articleSchema} />
    <header className="article-heading reading-heading">
      <Link href="/edukasi">← Pusat edukasi</Link>
      <div className="reading-meta"><span>{article.category}</span><span>{article.readTime}</span><time dateTime={article.publishedAt}>{article.publishedLabel}</time></div>
      <section className="reading-cover"><h1>{article.title}</h1><p>{article.excerpt}</p></section>
    </header>
    <div className="article-layout reading-layout">
      <nav className="reading-nav" aria-label="Daftar isi artikel"><strong>Dalam artikel ini</strong>
        {blocks.map((block, index) => <a key={index} href={`#bagian-${index + 1}`}>{block.heading}</a>)}
        <Link href="/edukasi/riset/pustaka">Pustaka penelitian ↗</Link>
      </nav>
      <article className="article-body reading-body">
        {blocks.map((block, index) => <section key={index} id={`bagian-${index + 1}`}>
          <h2>{block.heading}</h2>
          {block.paragraphs.map((paragraph, n) => <ArticleParagraph key={n} text={paragraph} />)}
          {block.bullets && <ul>{block.bullets.map((bullet, n) => <li key={n}>{bullet}</li>)}</ul>}
          {basis && citation && [...block.paragraphs, ...(block.bullets ?? [])].some(text => text.includes(basis.claim)) && <p><small>Rujukan untuk “{basis.claim}” · <a href={citation.url}>{citation.title}</a> · {basis.location}</small></p>}
        </section>)}
        {article.experienceEvidence && <aside className="article-experience-evidence"><span>BUKTI & KONTEKS PENGALAMAN</span><p>{article.experienceEvidence}</p></aside>}
        <aside className="article-takeaway"><span>INTI ARTIKEL</span><p>{article.takeaway}</p></aside>
        {((article.reviewerName && article.reviewedAt) || article.sourceReferences.length > 0) && <section className="article-trust-panel"><header><span>PEMERIKSAAN KONTEN</span><h2>Sumber dan informasi peninjauan</h2></header>{article.reviewerName && article.reviewedAt && <div className="article-reviewer"><b>{article.reviewerName}</b><span>{article.reviewerRole || 'Reviewer konten'}{article.reviewedAt ? ` · Ditinjau ${new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${article.reviewedAt}T00:00:00Z`))}` : ''}</span></div>}{publicSources.length > 0 ? <ul>{publicSources.map((source) => <li key={`${source.sourceId}-${source.pageNumber}`}><b>{source.title}</b><span>Halaman {source.pageNumber} · {source.category}</span></li>)}</ul> : article.sourceReferences.length > 0 && <p>Materi artikel diperiksa menggunakan Pustaka STIFIn internal. Dokumen terbatas tidak dipublikasikan melalui website.</p>}</section>}
        {article.contentType !== 'education' && article.productName && article.productUrl && <ArticleProductCta slug={article.slug} contentType={article.contentType} productName={article.productName} productUrl={article.productUrl} ctaLabel={article.ctaLabel} />}
        <div className="article-disclaimer"><b>Catatan edukasi</b><p>Artikel ini bersifat umum dan tidak dimaksudkan sebagai diagnosis atau pengganti layanan medis, psikologis, pendidikan, maupun profesional lainnya.</p></div>
        <Link href="/tes-stifin#layanan">Bandingkan layanan tes →</Link>
        <ArticleEngagement slug={article.slug} title={article.title} />
      </article>
    </div>

    <section className="related-articles"><div className="education-section-head"><div><span>BACA SELANJUTNYA</span><h2>Artikel terkait.</h2></div><Link href="/edukasi">Lihat semua artikel →</Link></div><div className="related-grid">{related.map((item) => <Link href={`/edukasi/${item.slug}`} key={item.slug}><span>{item.category}</span><h3>{item.title}</h3><small>{item.readTime} →</small></Link>)}</div></section>
  </main>;
}
