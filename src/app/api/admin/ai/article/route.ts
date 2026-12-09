import { after } from 'next/server';
import { reserveArticleJob, runArticleJob, getArticleJob } from '@/lib/article-jobs';
import { getAdminPrincipal } from '@/lib/admin-auth';
import { readAdminJson } from '@/lib/admin-json';
import { requireAdminRequest } from '@/lib/admin-request';
import { AiProviderError, generateArticleDraft, validateGenerationRequest } from '@/lib/openai-content';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  const principal = await requireAdminRequest(request);
  if (!principal) return Response.json({ message: 'Sesi atau asal permintaan tidak valid.' }, { status: 403 });
  const rate = checkRateLimit(request, 'admin-ai-article', 12, 60 * 60 * 1000);
  if (!rate.allowed) {
    return Response.json({ message: 'Batas pembuatan artikel AI tercapai. Coba lagi nanti.' }, {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfter) },
    });
  }
  try {
    const input = validateGenerationRequest(await readAdminJson(request, 65536));
    if (request.headers.get('x-article-job') === '1') {
      const id = await reserveArticleJob(principal.userId);
      if (!id) return Response.json({ message: 'Antrean AI penuh atau Anda masih memiliki proses aktif.' }, { status: 429 });
      after(() => runArticleJob(id, input));
      return Response.json({ id }, { status: 202, headers: { 'Cache-Control': 'no-store' } });
    }
    const generated = await generateArticleDraft(input);
    return Response.json(generated, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof Error && ['TimeoutError', 'AbortError'].includes(error.name)) {
      return Response.json({ message: 'Waktu tunggu AI habis. Coba model lebih cepat atau ringkas materi, lalu ulangi secara manual.' }, { status: 504 });
    }
    const message = error instanceof Error ? error.message : 'Artikel AI gagal dibuat.';
    if (error instanceof AiProviderError) {
      const headers = error.retryAfter ? { 'Retry-After': String(error.retryAfter) } : undefined;
      return Response.json({ message }, { status: error.status, headers });
    }
    return Response.json({ message }, { status: 400 });
  }
}

export async function GET(request: Request) {
  const principal = await getAdminPrincipal();
  const headers = { 'Cache-Control': 'no-store' };
  if (!principal) return Response.json({ message: 'Sesi berakhir.' }, { status: 401, headers });
  try {
  const job = await getArticleJob(new URL(request.url).searchParams.get('id') || '', principal.userId);
  return job ? Response.json(job, { headers }) : Response.json({ message: 'Proses tidak ditemukan atau masa penyimpanan hasil telah habis.' }, { status: 404, headers });
  } catch { return Response.json({ message: 'Status AI sementara tidak tersedia.' }, { status: 503, headers }); }
}
