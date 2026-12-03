import { getDatabaseClient } from '@/lib/article-store';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { validateCanvas, type CanvasForm } from '@/lib/canvas-model';

const reply = (message: string, status: number) => Response.json({message}, {status});
export async function GET() {
  if (!await isAdminAuthenticated()) return reply('Sesi admin diperlukan.',403);
  const db = getDatabaseClient();
  const [canvases, products] = await Promise.all([
    db`SELECT id::text, updated_at::text AS revision, slug,name,kind,coalesce(product_id::text,'') AS product,
      state,affiliate_visible AS visible,coalesce(content->>'headline','') AS headline,
      coalesce(content->>'body','') AS body,coalesce(content->>'cta','') AS cta,
      seo_title AS "seoTitle",seo_description AS "seoDescription" FROM promotion_canvases ORDER BY name,id`,
    db`SELECT id::text,title FROM learning_products ORDER BY title,id`,
  ]);
  return Response.json({canvases,products},{headers:{'Cache-Control':'no-store'}});
}
export async function POST(req: Request) {
  if (!await isAdminAuthenticated()) return reply('Sesi admin diperlukan.',403);
  const f: CanvasForm = await req.json().catch(() => null);
  const error = validateCanvas(f);
  if (error) return reply(error,400);
  const db = getDatabaseClient();
  const content = JSON.stringify({headline:f.headline,body:f.body,cta:f.cta});
  try {
    const rows = f.id
      ? await db`UPDATE promotion_canvases SET name=${f.name.trim()},kind=${f.kind},product_id=${f.product || null},
        state=${f.state},affiliate_visible=${f.visible},content=content || ${content}::jsonb,
        seo_title=${f.seoTitle},seo_description=${f.seoDescription},updated_at=clock_timestamp()
        WHERE id=${f.id} AND updated_at::text=${f.revision} AND slug=${f.slug} RETURNING id::text`
      : await db`INSERT INTO promotion_canvases(name,slug,kind,product_id,state,affiliate_visible,content,seo_title,seo_description)
        VALUES(${f.name.trim()},${f.slug},${f.kind},${f.product || null},${f.state},${f.visible},${content}::jsonb,${f.seoTitle},${f.seoDescription}) RETURNING id::text`;
    if (!rows.length) return reply('Canvas sudah berubah. Muat ulang sebelum mengedit.',409);
    return Response.json({id:rows[0].id});
  } catch (e) {
    const code = (e as {code?:string}).code;
    if (code === '23505') return reply('Slug sudah dipakai.',409);
    if (code === '23503') return reply('Produk sudah tidak tersedia.',409);
    return reply('Penyimpanan belum berhasil.',503);
  }
}
