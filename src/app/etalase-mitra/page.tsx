import {PublicHeader,PublicFooter} from '../public-site-shell';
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
  const products = await
    db`SELECT id::text,title,slug,source_product_key FROM learning_products WHERE state='published' AND attribution_enabled ORDER BY title,id`;
  const campaign=new URLSearchParams();
  const values=await searchParams;
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
    const value=values[key];
    if (typeof value==='string' && value) campaign.set(key,value.slice(0,120));
  }
  const productLink=(p:typeof products[number])=>{
    const url=new URL('/r/'+alias,origin);
    url.search=campaign.toString();
    url.searchParams.set('product',p.source_product_key || p.slug);
    url.searchParams.set('kind',p.source_product_key?'service':'digital');
    return url.href;
  };
  return <div className="public-site journey-site"><PublicHeader active="catalog" announcement="Pilihan produk mitra" ctaHref="/kontak" ctaLabel="Butuh bantuan?"/><main className="visitor-store" id="main-content"><h1>Etalase {member.name || alias}</h1><p>Buka produk untuk melihat detail dan ketentuan sebelum memesan.</p><div>
    {products.map(p=><section key={p.id} className="portal-card"><h2>{p.title}</h2>
      <a href={productLink(p)}>Lihat produk</a></section>)}
    {!products.length && <p>Belum ada produk atau materi promosi.</p>}</div></main><PublicFooter/></div>;
}
