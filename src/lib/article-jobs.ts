import { randomUUID } from 'node:crypto';
import postgres from 'postgres';
import { generateArticleDraft, type ArticleGenerationRequest } from './openai-content';
const globalState = globalThis as unknown as { konsepArticleJobSql?: ReturnType<typeof postgres> };
function database() {
  if (!process.env.DATABASE_URL) throw new Error('Database AI belum dikonfigurasi.');
  return globalState.konsepArticleJobSql ??= postgres(process.env.DATABASE_URL, { max: 3, connect_timeout: 10, idle_timeout: 30, connection: { statement_timeout: 10000 } });
}
const interrupted = 'Proses AI terputus atau melewati batas waktu. Silakan coba kembali secara manual.';
export async function reserveArticleJob(owner: string) {
  const id = randomUUID();
  return database().begin(async sql => {
    await sql`select pg_advisory_xact_lock(271104)`;
    await sql`update platform_article_jobs set state='failed', message=${interrupted}, expires_at=now()+interval '30 minutes' where state='running' and expires_at<=now()`;
    await sql`delete from platform_article_jobs where state<>'running' and expires_at<=now()`;
    const [counts] = await sql`select count(*)::int as total, count(*) filter (where state='running')::int as active, count(*) filter (where state='running' and owner=${owner})::int as owned from platform_article_jobs`;
    if (counts.total >= 100 || counts.active >= 3 || counts.owned > 0) return null;
    await sql`insert into platform_article_jobs(id,owner,state,expires_at) values(${id},${owner},'running',now()+interval '15 minutes')`;
    return id;
  });
}
export async function runArticleJob(id: string, input: ArticleGenerationRequest) {
  const sql = database();
  try {
    const result = await generateArticleDraft(input);
    await sql`update platform_article_jobs set state='done',result=${JSON.stringify(result)}::jsonb,expires_at=now()+interval '30 minutes' where id=${id} and state='running'`;
  } catch {
    await sql`update platform_article_jobs set state='failed',message='AI gagal menyelesaikan artikel. Periksa pengaturan model dan coba kembali secara manual.',expires_at=now()+interval '30 minutes' where id=${id} and state='running'`;
  }
}
export async function getArticleJob(id: string, owner: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
  const sql = database();
  const [job] = await sql`select state,result,message,expires_at<=now() as expired from platform_article_jobs where id=${id} and owner=${owner}`;
  if (!job) return null;
  if (job.expired) return job.state==='running' ? {state:'failed',message:interrupted} : null;
  return {state:job.state,result:job.result,message:job.message};
}
