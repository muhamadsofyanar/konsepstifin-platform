import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { randomInt } from 'node:crypto';
import { chooseVariant } from '@/lib/rotator';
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
    AND c.kind IN ('standalone','product','rotator','redirect') AND (c.product_id IS NULL OR p.state='published')
    AND (${!alias} OR c.affiliate_visible)`;
  if (!c) notFound();
  let variation='';
  if (c.kind==='rotator' || c.kind==='redirect') {
    const variants=await db<{slug:string;weight:number}[]>`SELECT dest.slug,v.weight FROM promotion_canvas_variants v
      JOIN promotion_canvases dest ON dest.id=v.variant_id WHERE v.rotator_id=${c.id}
      AND dest.state='published' AND dest.kind IN ('product','standalone')
      AND dest.product_id IS NOT DISTINCT FROM ${c.product_id}::bigint AND (${!alias} OR dest.affiliate_visible)
      ORDER BY v.variant_id`;
    variation=chooseVariant(variants,randomInt);
    if (!variation) notFound();
  }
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
  return {c,target,variation};
});
type Props = {params:Promise<{slug:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>};
export async function generateMetadata({params}:Props) {
  const {c}=await getCanvas((await params).slug);
  return {title:c.seo_title || c.name,description:c.seo_description || undefined};
}
export default async function Page({params,searchParams}:Props) {
  const {c,target,variation}=await getCanvas((await params).slug);
  const query=new URLSearchParams();
  const values=await searchParams;
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
    if (typeof values[key]==='string') query.set(key,values[key].slice(0,120));
  }
  if (variation) redirect('/c/'+variation+(query.size?'?'+query:''));
  const action=target ? new URL(target) : null;
  if (action) for (const [key,value] of query) action.searchParams.set(key,value);
  return <main className="portal-page"><article className="portal-card"><h1>{c.content.headline || c.name}</h1>
    <p style={{whiteSpace:'pre-line'}}>{c.content.body}</p>{action && <a className="portal-primary" href={action.href}>{c.content.cta || 'Lihat produk'}</a>}</article></main>;
}
