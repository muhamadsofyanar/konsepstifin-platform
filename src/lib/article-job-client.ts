/** Poll short requests rather than holding a proxy connection during generation. */
export async function requestArticleJob(url: string, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers); headers.set('x-article-job', '1');
  const response = await fetch(url, { ...init, headers });
  if (response.status !== 202) return response;
  const { id } = await response.json() as { id: string };
  return pollArticleJob(url, id, init.signal);
}
export async function pollArticleJob(url: string, id: string, signal?: AbortSignal | null, interval = 2500, timeout = 360_000): Promise<Response> {
  const deadline = Date.now() + timeout;
  const stopped = () => Response.json({ message: 'Pemantauan dihentikan. Pekerjaan server mungkin masih berjalan.', id }, { status: 499 });
  while (Date.now() < deadline) {
    if (signal?.aborted) return stopped();
    await new Promise(resolve => setTimeout(resolve, interval));
    if (signal?.aborted) return stopped();
    try {
      const poll = await fetch(`${url}?id=${encodeURIComponent(id)}`, { cache: 'no-store', signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000) });
      if ([408, 429, 500, 502, 503, 504].includes(poll.status)) continue;
      if (!poll.ok) return poll;
      const job = await poll.json();
      if (job.state === 'done') return Response.json(job.result);
      if (job.state === 'failed') return Response.json({ message: job.message }, { status: 502 });
    } catch {
      if (signal?.aborted) return stopped();
      // Retry only the status request, never the generation POST.
    }
  }
  return Response.json({ message: 'Waktu pemantauan habis. Jangan mengirim ulang sebelum proses sebelumnya selesai.', id }, { status: 504 });
}
