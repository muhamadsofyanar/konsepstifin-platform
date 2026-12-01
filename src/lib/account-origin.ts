import { getDatabaseClient } from '@/lib/article-store';
import { NETWORK_BRANCH } from '@/lib/network-domain';

export async function resolveAccountOrigin(request: Request): Promise<string | null> {
  const origin = request.headers.get('origin');
  if (!origin) return null;

  try {
    const url = new URL(origin);
    if (url.origin !== origin) return null;

    // Traefik preserves the public Host. Next.js may use an internal URL.
    const host = request.headers.get('host') ?? new URL(request.url).host;
    if (host.toLowerCase() !== url.host) return null;
    if (origin === process.env.PLATFORM_ORIGIN) return origin;

    const base = process.env.PLATFORM_PARTNER_DOMAIN;
    if (!base || url.protocol !== 'https:' || url.port) return null;
    const suffix = '.' + base;
    if (!url.hostname.endsWith(suffix)) return null;
    const alias = url.hostname.slice(0, -suffix.length);
    if (alias.length < 2 || alias.length > 63 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(alias)) return null;

    const sql = getDatabaseClient();
    const [partner] = await sql`
      SELECT 1
      FROM platform_referral_aliases a
      JOIN platform_users u ON u.id = a.user_id
      JOIN platform_user_roles r ON r.user_id = u.id
      LEFT JOIN platform_promoter_profiles p ON p.user_id = u.id
      WHERE a.alias = ${alias} AND a.is_current AND u.active
        AND (r.role = 'affiliate' OR (r.role = 'promoter' AND p.branch_code = ${NETWORK_BRANCH.code}))
      LIMIT 1
    `;
    return partner ? origin : null;
  } catch {
    return null;
  }
}
