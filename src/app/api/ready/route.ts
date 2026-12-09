import postgres from 'postgres';
export const dynamic = 'force-dynamic';
const state = globalThis as unknown as { konsepReadinessSql?: ReturnType<typeof postgres> };
export async function GET() {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    if (!process.env.DATABASE_URL) throw new Error('Database unavailable');
    const sql = state.konsepReadinessSql ??= postgres(process.env.DATABASE_URL, { max: 1, connect_timeout: 3, idle_timeout: 10, prepare: false, connection: { statement_timeout: 2000 } });
    await sql`select 1`;
    return Response.json({ status: 'ready' }, { headers });
  } catch {
    return Response.json({ status: 'not_ready' }, { status: 503, headers });
  }
}
