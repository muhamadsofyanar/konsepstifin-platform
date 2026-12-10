/** Read-only operator audit. No migration or publication is performed. */
import postgres from 'postgres';
import { readFile } from 'node:fs/promises';

const required = ['promotion_canvases','promotion_canvas_variants','promotion_homepage_selection','platform_development_plans','platform_report_targets','platform_article_jobs','learning_products','learning_lessons','platform_stifin_sync_runs','platform_stifin_monthly_counts'];
async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  const sql = postgres(process.env.DATABASE_URL, {max:1, connect_timeout:10});
  try {
    await sql.begin('read only', async tx => {
      await tx`SET LOCAL statement_timeout = '15s'`;
      const rows = await tx`SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'`;
      const names = new Set(rows.map(r=>r.table_name));
      const missing = required.filter(n=>!names.has(n));
      console.log('Public tables:', names.size);
      console.log('Missing required tables:', missing.join(', ') || 'none');
      if (missing.length) process.exitCode=1;
      if (!names.has('learning_products') || !names.has('learning_lessons')) return;
      const products = await tx`SELECT state, count(*)::int AS total FROM public.learning_products WHERE slug LIKE 'edukasi-v012-%' GROUP BY state`;
      const lessons = await tx`SELECT l.state, count(*)::int AS total FROM public.learning_lessons l JOIN public.learning_products p ON p.id=l.product_id WHERE p.slug LIKE 'edukasi-v012-%' GROUP BY l.state`;
      console.log('Education products:', JSON.stringify(products));
      console.log('Education lessons:', JSON.stringify(lessons));
      const migration = await readFile(new URL('./migrations/030-education-specific-drafts.sql', import.meta.url),'utf8');
      const expected = [...migration.matchAll(/UPDATE learning_products SET description='((?:[^']|'')*)' WHERE slug='([^']+)' AND state='draft' AND description='((?:[^']|'')*)';/g)];
      const actual = await tx`SELECT slug, description, state FROM public.learning_products WHERE slug LIKE 'edukasi-v012-%'`;
      const bySlug = new Map(actual.map(r=>[r.slug,r]));
      const counts = {matched:0, oldOutline:0, otherOrEdited:0, missing:0};
      for (const [,next,slug,old] of expected) {
        const row=bySlug.get(slug);
        if (!row) counts.missing++;
        else if(row.description===next.replaceAll("''","'")) counts.matched++;
        else if(row.state==='draft' && row.description===old.replaceAll("''","'")) counts.oldOutline++;
        else counts.otherOrEdited++;
      }
      console.log('030 product descriptions (not lesson verification):', JSON.stringify({expected:expected.length,...counts}));
      if(expected.length!==40 || counts.missing || counts.oldOutline) process.exitCode=1;
      const lessonExpected = [...migration.matchAll(/UPDATE learning_lessons l SET body='((?:[^']|'')*)' FROM learning_products p WHERE l\.product_id=p\.id AND p\.slug='([^']+)' AND p\.state='draft' AND l\.state='draft' AND l\.position=(\d+) AND l\.body='((?:[^']|'')*)';/g)];
      const lessonRows = await tx`SELECT p.slug,l.position,l.body,l.state,p.state AS product_state FROM public.learning_lessons l JOIN public.learning_products p ON p.id=l.product_id WHERE p.slug LIKE 'edukasi-v012-%'`;
      const lessonCounts = {matched:0,oldOutline:0,otherOrEdited:0,missing:0,duplicate:0};
      for(const [,next,slug,pos,old] of lessonExpected){
        const rows=lessonRows.filter(r=>r.slug===slug && Number(r.position)===Number(pos));
        if(!rows.length) lessonCounts.missing++;
        else if(rows.length!==1) lessonCounts.duplicate++;
        else if(rows[0].body===next.replaceAll("''","'")) lessonCounts.matched++;
        else if(rows[0].state==='draft' && rows[0].product_state==='draft' && rows[0].body===old.replaceAll("''","'")) lessonCounts.oldOutline++;
        else lessonCounts.otherOrEdited++;
      }
      console.log('030 lesson bodies:',JSON.stringify({expected:lessonExpected.length,...lessonCounts}));
      if(lessonExpected.length!==120 || lessonCounts.missing || lessonCounts.duplicate || lessonCounts.oldOutline) process.exitCode=1;

    });
  } finally { await sql.end(); }
}
main().catch(()=>{console.error('Database audit failed. Check connection, permissions and schema.');process.exitCode=1;});
