/** Server-side SQL adapter. SQL values are bound parameters, never interpolated. */
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { verifyPassword } from './password.ts';
import type { SessionReader, SessionRecord } from './session.ts';
import { NETWORK_BRANCH } from '../network-domain.ts';
export type Query = (text: string, values: (string | number | null)[]) => Promise<Record<string, unknown>[]>;
const digest = (token: string) => createHash('sha256').update(token).digest('hex');
const normalizeEmail = (email: string) => email.trim().toLowerCase();
const rolesAllowed = new Set(['super_admin', 'admin', 'promoter', 'member', 'affiliate', 'instructor']);
// Fixed valid encoding ensures unknown accounts still incur password verification cost.
const dummyHash = `scrypt$32768$8$1$${'00'.repeat(16)}$${'00'.repeat(64)}`;
export class IdentityStore implements SessionReader {
  private query: Query;
  constructor(query: Query) { this.query = query; }

  /** Read only branches explicitly assigned to the active manager. */
  async branchDashboard(userId: string) {
    return this.query(`SELECT b.code,b.name,b.regency_name,
      count(p.user_id)::int AS promoter_count,
      count(p.user_id) FILTER (WHERE u.active=true)::int AS active_count
      FROM platform_branch_manager_assignments a
      JOIN platform_branches b ON b.code=a.branch_code
      JOIN platform_users manager ON manager.id=a.user_id AND manager.active=true
      JOIN platform_user_roles r ON r.user_id=manager.id AND r.role='branch_manager'
      LEFT JOIN platform_promoter_profiles p ON p.branch_code=b.code
      LEFT JOIN platform_users u ON u.id=p.user_id
      WHERE a.user_id=$1 AND a.active=true
      GROUP BY b.code,b.name,b.regency_name ORDER BY b.name,b.code`, [userId]);
  }

  /** Current branch mapping; not historical attribution. No customer identifiers returned. */
  async branchPartnerActivity(userId: string, start: string, end: string) {
    return this.query(`WITH scoped AS (
      SELECT p.user_id,p.name,p.branch_code,pa.promoter_code,u.active
      FROM platform_branch_manager_assignments a
      JOIN platform_users manager ON manager.id=a.user_id AND manager.active=true
      JOIN platform_user_roles r ON r.user_id=manager.id AND r.role='branch_manager'
      JOIN platform_promoter_profiles p ON p.branch_code=a.branch_code
      JOIN platform_promoter_accounts pa ON pa.user_id=p.user_id
      JOIN platform_users u ON u.id=p.user_id
      WHERE a.user_id=$1 AND a.active=true
    ), registrations AS (
      SELECT s.user_id,count(*)::int AS registrations FROM scoped s
      JOIN platform_referral_registrations rr ON rr.partner_user_id=s.user_id
      WHERE rr.created_at >= ($2::date::timestamp AT TIME ZONE 'Asia/Jakarta')
        AND rr.created_at < (($3::date+1)::timestamp AT TIME ZONE 'Asia/Jakarta') GROUP BY s.user_id
    ), receipts AS (
      SELECT s.user_id,count(DISTINCT o.id) FILTER (WHERE l.kind='receipt')::int AS receipt_orders,
        sum(l.amount)::text AS net_receipts FROM scoped s
      JOIN learning_purchases lp ON lp.partner_user_id=s.user_id
      JOIN commerce_orders o ON o.id=lp.order_id AND NOT o.is_simulation
      JOIN commerce_ledger l ON l.order_id=o.id
      WHERE l.created_at >= ($2::date::timestamp AT TIME ZONE 'Asia/Jakarta')
        AND l.created_at < (($3::date+1)::timestamp AT TIME ZONE 'Asia/Jakarta') GROUP BY s.user_id
    ) SELECT s.name,s.branch_code,s.promoter_code,s.active,
      coalesce(r.registrations,0) AS registrations,coalesce(c.receipt_orders,0) AS receipt_orders,
      coalesce(c.net_receipts,'0') AS net_receipts FROM scoped s
      LEFT JOIN registrations r ON r.user_id=s.user_id LEFT JOIN receipts c ON c.user_id=s.user_id
      ORDER BY registrations DESC,s.promoter_code`, [userId,start,end]);
  }

  /** Trusted provisioning only; never expose this directly to public registration. */
  async checkoutContact(userId:string) {
    const [row]=await this.query('SELECT display_name, whatsapp_phone FROM platform_contact_profiles WHERE user_id=$1',[userId]);
    return {name:String(row?.display_name??''),phone:String(row?.whatsapp_phone??'')};
  }
  async createAccount(email: string, passwordHash: string, roles: string[], promoterCode: string | null = null, referralToken: string | null = null, contact?:{name:string;phone:string}) {
    email = normalizeEmail(email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254
      || !/^scrypt\$32768\$8\$1\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(passwordHash)
      || !roles.length || roles.some(role => !rolesAllowed.has(role))
      || (promoterCode !== null && !promoterCode.trim())) throw new Error('Invalid account');
    const id = randomUUID();
    // One statement: duplicate role/mapping/email failure rolls back the entire account.
    // Cast serialized JSON through text so postgres.js does not JSON-encode the string again.
    const referralHash = referralToken && /^[a-f0-9]{64}$/.test(referralToken) ? digest(referralToken) : null;
    await this.query(`WITH account AS (
      INSERT INTO platform_users(id,email,password_hash) VALUES($1,$2,$3) RETURNING id
    ), roles AS (
      INSERT INTO platform_user_roles(user_id,role)
      SELECT id,jsonb_array_elements_text($4::text::jsonb) FROM account
    ) ${contact ? `, profile AS (
      INSERT INTO platform_contact_profiles(user_id,display_name,whatsapp_phone)
      SELECT id,$${referralHash?8:6},$${referralHash?9:7} FROM account
    )` : ''} ${referralHash ? `, referral AS (
      INSERT INTO platform_referral_registrations(user_id,partner_user_id,alias,attribution_expires_at)
      SELECT account.id,u.id,v.alias,v.expires_at FROM account
      CROSS JOIN platform_referral_visits v JOIN platform_referral_aliases a ON a.alias=v.alias
      JOIN platform_users u ON u.id=a.user_id
      WHERE v.token_hash=$6 AND v.expires_at>now() AND u.active=true
      AND u.id<>account.id AND lower(u.email)<>$2
      AND EXISTS(SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND r.role IN ('promoter','affiliate'))
      AND (EXISTS(SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND r.role='affiliate')
        OR EXISTS(SELECT 1 FROM platform_promoter_profiles p WHERE p.user_id=u.id AND p.branch_code=$7))
    )` : ''} INSERT INTO platform_promoter_accounts(user_id,promoter_code)
      SELECT id,$5 FROM account WHERE $5::text IS NOT NULL`,
      [id, email, passwordHash, JSON.stringify([...new Set(roles)]), promoterCode, ...(referralHash ? [referralHash, NETWORK_BRANCH.code] : []), ...(contact?[contact.name,contact.phone]:[])]);
    return id;
  }
  async consumeLoginAttempt(email: string): Promise<boolean> {
    const rows = await this.query(`INSERT INTO platform_login_attempts(key_hash,attempts,reset_at)
      VALUES($1,1,now()+interval '15 minutes') ON CONFLICT(key_hash) DO UPDATE SET
      attempts=CASE WHEN platform_login_attempts.reset_at<=now() THEN 1 ELSE platform_login_attempts.attempts+1 END,
      reset_at=CASE WHEN platform_login_attempts.reset_at<=now() THEN now()+interval '15 minutes' ELSE platform_login_attempts.reset_at END
      RETURNING attempts`, [digest(normalizeEmail(email))]);
    return Number(rows[0].attempts) <= 6;
  }
  async login(email: string, password: string, adminOnly = false): Promise<{token: string; expiresAt: number} | null> {
    if (typeof email !== 'string' || typeof password !== 'string' || email.length > 254 || password.length > 1024) return null;
    email = normalizeEmail(email);
    if (!await this.consumeLoginAttempt(email)) throw new Error('RATE_LIMITED');
    const [user] = await this.query(`SELECT id,password_hash,active FROM platform_users u WHERE email=$1
      AND ($2=0 OR EXISTS (SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND r.role IN ('admin','super_admin')))`, [email, adminOnly ? 1 : 0]);
    const valid = await verifyPassword(password, user ? String(user.password_hash) : dummyHash);
    if (!valid || !user || user.active !== true) return null;
    const token = randomBytes(32).toString('hex');
    const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
    // Serialize issuance with account resets: both lock the user before touching sessions.
    // If a reset wins, READ COMMITTED rechecks active/hash after waiting for its row lock;
    // if issuance wins, the later reset sees this committed session and revokes it.
    // Keep the lock and INSERT in one statement, without holding a lock during scrypt.
    const rows = await this.query(`WITH locked_user AS MATERIALIZED (
      SELECT id FROM platform_users
      WHERE id=$3 AND active=true AND password_hash=$4
      AND ($5=0 OR EXISTS (SELECT 1 FROM platform_user_roles r WHERE r.user_id=platform_users.id AND r.role IN ('admin','super_admin')))
      FOR UPDATE
    ) INSERT INTO platform_sessions(token_hash,user_id,expires_at)
      SELECT $1,id,$2::timestamptz FROM locked_user RETURNING token_hash`,
      [digest(token), new Date(expiresAt).toISOString(), String(user.id), String(user.password_hash), adminOnly ? 1 : 0]);
    return rows.length ? { token, expiresAt } : null;
  }
  /** Operator credential check: applies the shared throttle, never issues a session. */
  async verifyCredentials(email: string, password: string, adminOnly = false): Promise<string | null> {
    if (typeof email !== 'string' || typeof password !== 'string' || email.length > 254 || password.length > 1024) return null;
    email = normalizeEmail(email);
    if (!await this.consumeLoginAttempt(email)) throw new Error('RATE_LIMITED');
    const [user] = await this.query(`SELECT id,password_hash,active FROM platform_users u WHERE email=$1
      AND ($2=0 OR EXISTS (SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND r.role IN ('admin','super_admin')))`, [email, adminOnly ? 1 : 0]);
    const valid = await verifyPassword(password, user ? String(user.password_hash) : dummyHash);
    return valid && user?.active === true ? String(user.id) : null;
  }
  /** Repeated deploy/provision never resets a password, reactivates, or elevates an existing user. */
  async provisionAccount(email: string, passwordHash: string, roles: string[], promoterCode: string | null = null) {
    email = normalizeEmail(email);
    const [existing] = await this.query('SELECT id FROM platform_users WHERE email=$1', [email]);
    if (existing) return { userId: String(existing.id), created: false };
    try { return { userId: await this.createAccount(email, passwordHash, roles, promoterCode), created: true }; }
    catch (error) {
      const [concurrent] = await this.query('SELECT id FROM platform_users WHERE email=$1', [email]);
      if (concurrent) return { userId: String(concurrent.id), created: false };
      throw error;
    }
  }
  async logout(token: string): Promise<void> {
    if (!/^[a-f0-9]{64}$/.test(token)) return;
    await this.query('UPDATE platform_sessions SET revoked_at=COALESCE(revoked_at,now()) WHERE token_hash=$1', [digest(token)]);
  }
  async findSession(tokenHash: string): Promise<SessionRecord | null> {
    const [row] = await this.query(`SELECT s.token_hash,s.user_id,s.expires_at,s.revoked_at,u.active,u.email,
      p.promoter_code, COALESCE((SELECT json_agg(r.role ORDER BY r.role)
      FROM platform_user_roles r WHERE r.user_id=u.id),'[]'::json) AS roles
      FROM platform_sessions s JOIN platform_users u ON u.id=s.user_id
      LEFT JOIN platform_promoter_accounts p ON p.user_id=u.id WHERE s.token_hash=$1`, [tokenHash]);
    if (!row) return null;
    return { tokenHash: String(row.token_hash), userId: String(row.user_id),
      expiresAt: new Date(row.expires_at as string).getTime(),
      revokedAt: row.revoked_at === null ? null : new Date(row.revoked_at as string).getTime(),
      account: { userId: String(row.user_id), email: String(row.email), active: row.active === true,
        roles: row.roles as string[], promoterCode: row.promoter_code === null ? null : String(row.promoter_code) } };
  }
}
