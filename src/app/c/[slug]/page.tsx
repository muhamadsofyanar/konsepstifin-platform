import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getDatabaseClient } from '@/lib/article-store';
import { partnerDomain, partnerShareUrl } from '@/lib/partner-domain';
import { productPath } from '@/lib/product-links';
import { NETWORK_BRANCH } from '@/lib/network-domain';

const getCanvas = cache(async (slug:string) => {
  const origin = process.env.PLATFORM_ORIGIN;
  if (!origin) throw Error('PLATFORM_ORIGIN diperlukan.');
  const host = (await headers()).get('host')?.toLowerCase();
  const primary = new URL(origin);
  const base = partnerDomain(origin);
  let alias = '';
  const db = getDatabaseClient();
  if (host !== primary.host) {
    if (!base || !host?.endsWith('.'+base)) notFound();
    alias = host.slice(0,-base.length-1);
    if (partnerShareUrl(origin,alias) !== 'https://'+host+'/') notFound();
    const members = await db`SELECT 1 FROM platform_referral_aliases a JOIN platform_users u ON u.id=a.user_id
      JOIN platform_user_roles r ON r.user_id=u.id LEFT JOIN platform_promoter_profiles p ON p.user_id=u.id
      WHERE a.alias=${alias} AND u.active AND (r.role='affiliate' OR (r.role='promoter' AND p.branch_code=${NETWORK_BRANCH.code})) LIMIT 1`;
    if (!members.length) notFound();
  }
  const [c] = await db`SELECT c.*,p.slug AS product_slug,p.source_product_key FROM promotion_canvases c
    LEFT JOIN learning_products p ON p.id=c.product_id WHERE c.slug=${slug} AND c.state='published'
    AND c.kind IN ('standalone','product') AND (c.product_id IS NULL OR p.state='published')
    AND (${!alias} OR c.affiliate_visible)`;
  if (!c) notFound();
  let target = '';
  if (c.product_id) {
    const link = new URL(productPath({slug:c.product_slug,source_product_key:c.source_product_key}),primary);
    if (alias) {
      link.pathname='/r/'+alias;
      link.searchParams.set('product',c.source_product_key || c.product_slug);
      link.searchParams.set('kind',c.source_product_key ? 'service' : 'digital');
      link.searchParams.set('utm_content',slug);
    }
    target=link.href;
  }
  return {c,target};
});
type Props = {params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props) {
  const {c}=await getCanvas((await params).slug);
  return {title:c.seo_title || c.name,description:c.seo_description || undefined};
}
export default async function Page({params}:Props) {
  const {c,target}=await getCanvas((await params).slug);
  return <main className="portal-page"><article className="portal-card"><h1>{c.content.headline || c.name}</h1>
    <p style={{whiteSpace:'pre-line'}}>{c.content.body}</p>{target && <a className="portal-primary" href={target}>{c.content.cta || 'Lihat produk'}</a>}</article></main>;
}
