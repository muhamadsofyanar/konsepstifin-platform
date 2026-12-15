import { mkdir, realpath, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { learningGuard, learningJson, learningFailure } from '@/lib/learning-http';
import { LearningError } from '@/lib/learning-service';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const MAX = 5 * 1024 * 1024;
export async function POST(request: Request) {
  try {
    const guard = await learningGuard(request, true, true);
    if (guard.response) return guard.response;
    if (!request.headers.get('content-type')?.startsWith('multipart/form-data')) throw new LearningError('Gunakan formulir unggah file.');
    if (Number(request.headers.get('content-length')) > MAX + 65536) return learningJson({ message: 'Ukuran file maksimal 5 MB.' }, 413);
    const reader = request.body?.getReader(); if (!reader) throw new LearningError('File belum dipilih.');
    const chunks: Uint8Array[] = []; let size = 0;
    while (true) {
      const { done, value } = await reader.read(); if (done) break;
      size += value.byteLength;
      if (size > MAX + 65536) { await reader.cancel(); return learningJson({ message: 'Ukuran file maksimal 5 MB.' }, 413); }
      chunks.push(value);
    }
    const form = await new Request(request.url, { method: 'POST', headers: request.headers, body: Buffer.concat(chunks) }).formData();
    const file = form.get('file'); if (!(file instanceof File) || !file.size || file.size > MAX) throw new LearningError('Pilih file JPG, PNG atau WebP, maksimal 5 MB.');
    const ext = path.extname(file.name).toLowerCase(), bytes = Buffer.from(await file.arrayBuffer());
    if (!((['.jpg', '.jpeg'].includes(ext) && bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) || (ext === '.png' && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) || (ext === '.webp' && bytes.subarray(0,4).toString() === 'RIFF' && bytes.subarray(8,12).toString() === 'WEBP'))) throw new LearningError('Format gambar tidak valid.');
    const configured = process.env.LEARNING_STORAGE_PATH || path.join(process.cwd(), 'storage/learning');
    const covers = path.join(configured, 'public-covers');
    const relative=randomUUID()+ext;
    try{
    await mkdir(/* turbopackIgnore: true */ covers, { recursive: true });
    const root = await realpath(/* turbopackIgnore: true */ covers);
    await writeFile(/* turbopackIgnore: true */ path.join(root, relative), bytes, { flag: 'wx', mode: 0o600 });
    }catch(e){
     if(!['EROFS','EPERM','EACCES','ENOENT','ENOSPC'].includes(String((e as NodeJS.ErrnoException).code)))throw e;
     const sql=(await import('@/lib/article-store')).getDatabaseClient();
     await sql`CREATE TABLE IF NOT EXISTS ks_public_images(name text PRIMARY KEY,content bytea NOT NULL,created_at timestamptz DEFAULT now())`;
     await sql`INSERT INTO ks_public_images(name,content) VALUES(${relative},${bytes})`;
    }
    return learningJson({ coverUrl: `/api/learning/covers/${relative}`, name: file.name, size: file.size });
  } catch (e) { return learningFailure(e); }
}
