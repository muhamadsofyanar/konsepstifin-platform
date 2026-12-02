import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { expect, it, vi } from 'vitest';
import { articles } from '@/app/edukasi/articles';
import { blocksToBody, ensureArticleSchema, getDatabaseClient, getPublishedArticleBySlug } from './article-store';

it('upgrades original copy, preserves CMS edits, and seeds research articles only once', async () => {
  const db = new PGlite();
  const server = new PGLiteSocketServer({ db, host: '127.0.0.1', port: 0 });
  await server.start();
  vi.stubEnv('DATABASE_URL', 'postgres://postgres:postgres@' + server.getServerConn() + '/postgres');
  const cache = globalThis as typeof globalThis & {
    konsepStifinSchema?: Promise<void>;
    konsepStifinSql?: ReturnType<typeof getDatabaseClient>;
  };
  const sql = getDatabaseClient();
  try {
    await ensureArticleSchema();
    const original = articles.find((item) => item.slug === 'alur-tes-stifin-offline')!;
    await sql`UPDATE education_articles SET body = ${blocksToBody(original.blocks)} WHERE slug = ${original.slug}`;
    const edited = 'mendengar-sebelum-menilai-dalam-keluarga';
    await sql`UPDATE education_articles SET body = 'Catatan editor lokal' WHERE slug = ${edited}`;
    delete cache.konsepStifinSchema;
    await ensureArticleSchema();
    expect((await getPublishedArticleBySlug(original.slug))?.body).toContain('## Catatan penelitian');
    expect((await getPublishedArticleBySlug(edited))?.body).toContain('Catatan editor lokal');
    expect((await getPublishedArticleBySlug('thinking-introvert-ti'))?.body).toContain('10.24127/ajpm.v13i2.6249');
    const [{ count }] = await sql`SELECT count(*) AS count FROM education_articles`;
    expect(Number(count)).toBe(articles.length);
  } finally {
    await sql.end({ timeout: 2 });
    delete cache.konsepStifinSchema;
    delete cache.konsepStifinSql;
    vi.unstubAllEnvs();
    await server.stop();
    await db.close();
  }
}, 30000);
