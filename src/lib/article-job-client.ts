/** Poll short requests rather than holding a proxy connection during generation. */
export async function requestArticleJob(url: string, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers); headers.set('x-article-job', '1');
  const response = await fetch(url, { ...init, headers });
  if (response.status !== 202) return response;
  const { id } = await response.json() as { id: string };
  const deadline = Date.now() + 360_000;
  while (Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 2500));
    const poll = await fetch(`${url}?id=${encodeURIComponent(id)}`, { cache: 'no-store' });
    if (!poll.ok) return poll;
    const job = await poll.json();
    if (job.state === 'done') return Response.json(job.result);
    if (job.state === 'failed') return Response.json({ message: job.message }, { status: 502 });
  }
  return Response.json({ message: 'Waktu pemantauan habis. Jangan mengirim ulang sebelum proses sebelumnya selesai.' }, { status: 504 });
}
