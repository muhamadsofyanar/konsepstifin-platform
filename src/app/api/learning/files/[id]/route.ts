import {privateVideoResponse} from '@/lib/private-video';
import {readPrivate} from '@/lib/pg-store';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { getLearningService } from '@/lib/learning-store';
import { learningGuard, learningFailure, learningJson } from '@/lib/learning-http';
import { safePrivatePath, positive } from '@/lib/learning-service';
import { productSlug } from '@/lib/slug';
export const dynamic = 'force-dynamic';
export async function GET(request: Request, { params }: {
    params: Promise<{
        id: string;
    }>;
}) { try {
    const g = await learningGuard(request);
    if (g.response)
        return g.response;
    const id = positive((await params).id), s = getLearningService(), l = await s.material(g.principal!.userId, id);
    if (l.kind !== 'file' || !l.file_path)
        return learningJson({ message: 'File tidak ditemukan.' }, 404);
    const relative = safePrivatePath(l.file_path);
    let bytes:Buffer;
    if(relative.startsWith('pg19/')||relative.startsWith('db19/'))bytes=await readPrivate(relative);
    else{
    const root = await realpath(/* turbopackIgnore: true */ process.env.LEARNING_STORAGE_PATH || path.join(process.cwd(), 'storage/learning'));
    const file = await realpath(/* turbopackIgnore: true */ path.join(root, relative));
    if (!file.startsWith(root + path.sep))
        return learningJson({ message: 'File tidak tersedia.' }, 403);
    bytes = await readFile(/* turbopackIgnore: true */ file);
    }
    if(/\.mp4$/i.test(relative)&&new URL(request.url).searchParams.get('view')==='inline'){
      return privateVideoResponse(bytes,request.headers.get('range'));
    }
    await s.logDownload(g.principal!.userId, id);
    const extension = path.extname(relative).toLowerCase();
    const inline = extension === '.pdf' && new URL(request.url).searchParams.get('view') === 'inline';
    const filename = productSlug(String(l.title)) + extension;
    return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': extension === '.pdf' ? 'application/pdf' : extension === '.epub' ? 'application/epub+zip' : 'application/octet-stream', 'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${filename}"`, 'Cache-Control': 'private, no-store', 'X-Frame-Options': 'SAMEORIGIN', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" } });
}
catch (e) {
    return learningFailure(e);
} }
