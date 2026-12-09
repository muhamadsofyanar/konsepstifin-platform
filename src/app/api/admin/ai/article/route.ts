import { requireAdminRequest } from '@/lib/admin-request';
import { AiProviderError, generateArticleDraft, validateGenerationRequest } from '@/lib/openai-content';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  if (!await requireAdminRequest(request)) return Response.json({ message: 'Sesi atau asal permintaan tidak valid.' }, { status: 403 });
  const rate = checkRateLimit(request, 'admin-ai-article', 12, 60 * 60 * 1000);
  if (!rate.allowed) {
    return Response.json({ message: 'Batas pembuatan artikel AI tercapai. Coba lagi nanti.' }, {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfter) },
    });
  }
  try {
    const generated = await generateArticleDraft(validateGenerationRequest(await request.json()));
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
