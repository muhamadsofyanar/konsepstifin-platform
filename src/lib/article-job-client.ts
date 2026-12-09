/** Poll short requests rather than holding a proxy connection during generation. */
export async function requestArticleJob(url: string, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers); headers.set('x-article-job', '1');
  const response = await fetch(url, { ...init, headers, cache: 'no-store' });
  if (response.status !== 202) return response;
  const payload = await response.json().catch(() => null);
  if (typeof payload?.id !== 'string' || !payload.id.trim()) return Response.json({ message: 'Server tidak memberikan ID pekerjaan yang valid.' }, { status: 502 });
  return pollArticleJob(url, payload.id, init.signal);
}
export async function pollArticleJob(url: string, id: string, signal?: AbortSignal | null, interval = 2500, timeout = 360_000): Promise<Response> {
  const deadline = Date.now() + timeout;
  const stopped = () => Response.json({ message: 'Pemantauan dihentikan. Pekerjaan server mungkin masih berjalan.', id }, { status: 499 });
  const expired = () => Response.json({ message: 'Waktu pemantauan habis. Jangan mengirim ulang sebelum proses sebelumnya selesai.', id }, { status: 504 });
  const separator = url.includes('?') ? '&' : '?';
  let delay = interval;
  while (Date.now() < deadline) {
    if (signal?.aborted) return stopped();
    await new Promise<void>(resolve => {
      const finish = () => { clearTimeout(timer); signal?.removeEventListener('abort', finish); resolve(); };
      const timer = setTimeout(finish, Math.min(delay, Math.max(0, deadline-Date.now())));
      signal?.addEventListener('abort', finish, {once:true});
      if(signal?.aborted) finish();
    });
    if (signal?.aborted) return stopped();
    if (Date.now() >= deadline) return expired();
    try {
      const limit = AbortSignal.timeout(Math.max(1, Math.min(15000, deadline-Date.now())));
      const poll = await fetch(`${url}${separator}id=${encodeURIComponent(id)}`, { cache: 'no-store', signal: signal ? AbortSignal.any([signal, limit]) : limit });
      if ([408, 429, 500, 502, 503, 504].includes(poll.status)) {
        const retry = Number(poll.headers.get('Retry-After'));
        delay = Math.min(30000, Math.max(interval, delay*2, Number.isFinite(retry) ? retry*1000 : 0));
        continue;
      }
      if (!poll.ok) return poll;
      const job = await poll.json();
      if (job.state === 'done') return Response.json(job.result);
      if (job.state === 'failed') return Response.json({ message: job.message || 'Pekerjaan AI gagal.', id }, { status: 502 });
      delay = interval;
    } catch {
      if (signal?.aborted) return stopped();
      delay = Math.min(30000, Math.max(interval, delay*2));
    }
  }
  return expired();
}
