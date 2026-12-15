import { uploadedCoverName } from '@/lib/product-cover-url';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!uploadedCoverName.test(name)) return new Response(null, { status: 404 });
  try {
    let bytes:Buffer;
    try{
    const root = await realpath(/* turbopackIgnore: true */ path.join(process.env.LEARNING_STORAGE_PATH || path.join(process.cwd(), 'storage/learning'), 'public-covers'));
    const file = await realpath(/* turbopackIgnore: true */ path.join(root, name));
    if (path.dirname(file) !== root) return new Response(null, { status: 404 });
    bytes = await readFile(/* turbopackIgnore: true */ file);
    }catch{
     const [row]=await (await import('@/lib/article-store')).getDatabaseClient()`SELECT content FROM ks_public_images WHERE name=${name}`;
     if(!row)return new Response(null,{status:404});
     bytes=row.content;
    }
    const mime = name.endsWith('.png') ? 'image/png' : name.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
    return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': mime, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" } });
  } catch { return new Response(null, { status: 404 }); }
}
