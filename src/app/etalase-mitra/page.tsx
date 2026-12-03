import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getDatabaseClient } from '@/lib/article-store';
import { NETWORK_BRANCH } from '@/lib/network-domain';
import { storefrontAlias } from '@/lib/partner-domain';

export const metadata = { title: 'Etalase mitra KonsepSTIFIn', robots: {index:false} };
type Query = Record<string,string|string[]|undefined>;
export default async function Storefront({searchParams}:{searchParams:Promise<Query>}) {
  const origin = process.env.PLATFORM_ORIGIN;
  const host = (await headers()).get('host')?.toLowerCase();
  const alias = host && origin && storefrontAlias(host,origin);
  if (!alias || !origin) notFound();
  const db = getDatabaseClient();
  const [member] = await db`SELECT p.name FROM platform_referral_aliases a JOIN platform_users u ON u.id=a.user_id
    LEFT JOIN platform_promoter_profiles p ON p.user_id=u.id WHERE a.alias=${alias} AND u.active AND EXISTS (
    SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND (r.role='affiliate' OR (r.role='promoter' AND p.branch_code=${NETWORK_BRANCH.code})))`;
  if (!member) notFound();
  const [products,pages] = await Promise.all([
    db`SELECT id::text,title,slug,source_product_key FROM learning_products WHERE state='published' AND attribution_enabled ORDER BY title,id`,
    db`SELECT name,slug,product_id::text FROM promotion_affiliate_canvases WHERE kind IN ('product','standalone','rotator','redirect') ORDER BY name,id`,
  ]);
  const campaign=new URLSearchParams();
  const values=await searchParams;
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
    const value=values[key];
    if (typeof value==='string' && value) campaign.set(key,value.slice(0,120));
  }
  const canvasLink=(slug:string)=>'/c/'+slug+(campaign.size?'?'+campaign:'');
  const productLink=(p:typeof products[number])=>{
    const url=new URL('/r/'+alias,origin);
    url.search=campaign.toString();
    url.searchParams.set('product',p.source_product_key || p.slug);
    url.searchParams.set('kind',p.source_product_key?'service':'digital');
    return url.href;
  };
  return <main className="portal-page"><h1>Etalase {member.name || alias}</h1>
    {products.map(p=><section key={p.id} className="portal-card"><h2>{p.title}</h2>
      <ul>{pages.filter(c=>c.product_id===p.id).map(c=><li key={c.slug}><a href={canvasLink(c.slug)}>{c.name}</a></li>)}</ul>
      <a href={productLink(p)}>Lihat produk</a></section>)}
    {pages.filter(c=>!products.some(p=>p.id===c.product_id)).map(c=><p key={c.slug}><a href={canvasLink(c.slug)}>{c.name}</a></p>)}
    {!products.length && !pages.length && <p>Belum ada produk atau materi promosi.</p>}</main>;
}
