import { randomUUID } from 'node:crypto';
import { generateArticleDraft, type ArticleGenerationRequest } from './openai-content';
type Result = Awaited<ReturnType<typeof generateArticleDraft>>;
type Job = { owner: string; state: 'running'|'done'|'failed'; expires: number; result?: Result; message?: string };
const globalJobs = globalThis as unknown as { konsepArticleJobs?: Map<string, Job> };
const jobs = globalJobs.konsepArticleJobs ??= new Map<string, Job>();
function sweep() { for (const [id, job] of jobs) if (job.state !== 'running' && job.expires < Date.now()) jobs.delete(id); }
export function reserveArticleJob(owner: string) {
  sweep();
  if (jobs.size >= 100 || [...jobs.values()].filter(j => j.state === 'running').length >= 3 || [...jobs.values()].some(j => j.owner === owner && j.state === 'running')) return null;
  const id = randomUUID(); jobs.set(id, { owner, state: 'running', expires: 0 }); return id;
}
export async function runArticleJob(id: string, input: ArticleGenerationRequest) {
  const job = jobs.get(id); if (!job || job.state !== 'running') return;
  try { job.result = await generateArticleDraft(input); job.state = 'done'; }
  catch { job.state = 'failed'; job.message = 'AI gagal menyelesaikan artikel. Periksa pengaturan model dan coba kembali secara manual.'; }
  finally { job.expires = Date.now() + 30 * 60_000; }
}
export function getArticleJob(id: string, owner: string) {
  sweep(); const job = jobs.get(id); if (!job || job.owner !== owner) return null;
  return { state: job.state, result: job.result, message: job.message };
}
