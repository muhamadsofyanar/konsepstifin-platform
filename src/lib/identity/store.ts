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

  /** Only the existing branch's registered manager can be enabled. */
  async officialManagers(actor:string, edit?:{code:string,manager:string,enable:boolean}) {
    const eligible=`SELECT b.code,b.name,b.manager_code,p.user_id,u.active,
        COALESCE(a.active,false) assigned,EXISTS(SELECT 1 FROM platform_user_roles x
        WHERE x.user_id=p.user_id AND x.role='branch_manager') has_role
      FROM platform_branches b
      JOIN platform_promoter_accounts p ON p.promoter_code=b.manager_code
      JOIN platform_promoter_profiles pr ON pr.user_id=p.user_id AND pr.branch_code=b.code
      JOIN platform_users u ON u.id=p.user_id
      LEFT JOIN platform_branch_manager_assignments a ON a.user_id=p.user_id AND a.branch_code=b.code
      WHERE EXISTS(SELECT 1 FROM platform_user_roles r JOIN platform_users admin ON admin.id=r.user_id
        WHERE r.user_id=$1 AND admin.active AND r.role='super_admin')`;
    if(!edit)return this.query(eligible+' ORDER BY b.name',[actor]);
    return this.query(`WITH official AS (${eligible} AND b.code=$2 AND b.manager_code=$3 AND (u.active OR NOT $4::text::boolean)),
      grant_role AS (
        INSERT INTO platform_user_roles(user_id,role)
        SELECT user_id,'branch_manager' FROM official WHERE $4::text::boolean ON CONFLICT DO NOTHING
      ), changed AS (
        INSERT INTO platform_branch_manager_assignments(user_id,branch_code,active)
        SELECT user_id,code,$4::text::boolean FROM official
        ON CONFLICT(user_id,branch_code) DO UPDATE SET active=excluded.active RETURNING user_id,branch_code,active
      ) INSERT INTO platform_admin_audit(actor_id,action,target,details)
        SELECT $1,CASE WHEN active THEN 'branch.enabled' ELSE 'branch.disabled' END,branch_code,
        jsonb_build_object('user_id',user_id) FROM changed RETURNING id`,
        [actor,edit.code,edit.manager,String(edit.enable)]);
  }

  async branchGoals(user:string, month:string, change?:{code:string,tests:number,promoters:number,learners:number}) {
    const scope = `SELECT a.branch_code FROM platform_branch_manager_assignments a
      JOIN platform_users u ON u.id=a.user_id AND u.active
      JOIN platform_user_roles r ON r.user_id=u.id AND r.role='branch_manager'
      WHERE a.user_id=$1 AND a.active`;
    if(change) return this.query(`INSERT INTO platform_branch_goals(branch_code,period,tests,promoters,learners,author)
      SELECT branch_code,$2,$4,$5,$6,$1 FROM (${scope}) s WHERE branch_code=$3 RETURNING id`,
      [user,month,change.code,change.tests,change.promoters,change.learners]);
    return this.query(`SELECT DISTINCT ON (branch_code) branch_code,tests,promoters,learners,created_at
      FROM platform_branch_goals WHERE period=$2 AND branch_code IN (${scope}) ORDER BY branch_code,id DESC`,[user,month]);
  }

  // The current period comes from branchGrowth or the explicitly requested report.
  async branchHistory(user:string,month:string) {
    return this.query(`WITH periods AS (
      SELECT to_char(($2||'-01')::date - n * interval '1 month','YYYY-MM') AS period
      FROM generate_series(1,5) AS months(n)
    )
    SELECT a.branch_code,m.period,c.total,g.tests
    FROM platform_branch_manager_assignments a
    JOIN platform_users u ON u.id=a.user_id AND u.active
    JOIN platform_user_roles r ON r.user_id=u.id AND r.role='branch_manager'
    CROSS JOIN periods m
    LEFT JOIN platform_stifin_monthly_counts c ON c.branch=a.branch_code AND c.month=m.period
    LEFT JOIN LATERAL (
      SELECT tests FROM platform_branch_goals
      WHERE branch_code=a.branch_code AND period=m.period ORDER BY id DESC LIMIT 1
    ) g ON true
    WHERE a.user_id=$1 AND a.active ORDER BY a.branch_code,m.period`,[user,month]);
  }

  async branchGrowth(user:string,month:string) {
    return this.query(`WITH period AS (
      SELECT ($2||'-01')::date::timestamp AT TIME ZONE 'Asia/Jakarta' AS lo,
        (($2||'-01')::date+interval '1 month') AT TIME ZONE 'Asia/Jakarta' AS hi
    ), scope AS (
      SELECT a.branch_code FROM platform_branch_manager_assignments a
      JOIN platform_users u ON u.id=a.user_id AND u.active
      JOIN platform_user_roles r ON r.user_id=u.id AND r.role='branch_manager'
      WHERE a.user_id=$1 AND a.active
    ), partners AS (
      SELECT p.* FROM platform_promoter_profiles p JOIN scope USING(branch_code)
    )
    SELECT s.branch_code,c.total,c.updated_at,
      (SELECT count(*) FROM partners p WHERE p.branch_code=s.branch_code AND p.created_at>=lo AND p.created_at<hi)::int AS promoters,
      (SELECT count(DISTINCT rr.user_id) FROM partners p JOIN platform_referral_registrations rr ON rr.partner_user_id=p.user_id
       JOIN learning_progress lp ON lp.user_id=rr.user_id
       WHERE p.branch_code=s.branch_code AND lp.completed_at>=lo AND lp.completed_at<hi AND lp.completed_at>=rr.created_at)::int AS learners
    FROM scope s CROSS JOIN period LEFT JOIN platform_stifin_monthly_counts c ON c.branch=s.branch_code AND c.month=$2`,[user,month]);
  }

  async branchInterests(user:string,start:string,end:string) {
    return this.query(`SELECT a.branch_code,
      count(*) FILTER(WHERE l.lead_type='test_service')::int AS requests,
      count(*) FILTER(WHERE l.lead_type='promoter_candidate')::int AS candidates,
      count(DISTINCT p.user_id)::int AS profiles,
      count(DISTINCT p.user_id) FILTER(WHERE l.id IS NOT NULL)::int AS productive,
      count(*) FILTER(WHERE l.status='baru')::int AS fresh,
      count(*) FILTER(WHERE l.lead_type='test_service' AND l.first_contact_at IS NOT NULL)::int AS contacted,
      count(*) FILTER(WHERE l.lead_type='test_service' AND l.status='dijadwalkan')::int AS scheduled,
      count(*) FILTER(WHERE l.lead_type='test_service' AND l.sales_result='Closing')::int AS closed_sales,
      count(*) FILTER(WHERE l.lead_type='test_service' AND l.follow_up_at<=now()
        AND l.status NOT IN ('ditutup','selesai') AND l.sales_result NOT IN ('Tidak berminat','Closing')
        AND l.contact_result NOT IN ('Jangan hubungi','Nomor tidak aktif'))::int AS overdue
      FROM platform_branch_manager_assignments a
      JOIN platform_users u ON u.id=a.user_id AND u.active
      JOIN platform_user_roles r ON r.user_id=u.id AND r.role='branch_manager'
      LEFT JOIN platform_promoter_profiles p ON p.branch_code=a.branch_code
      LEFT JOIN public_interest_leads l ON l.source_partner_user_id=p.user_id
        AND l.created_at>=($2::date::timestamp AT TIME ZONE 'Asia/Jakarta')
        AND l.created_at<(($3::date+1)::timestamp AT TIME ZONE 'Asia/Jakarta')
      WHERE a.user_id=$1 AND a.active GROUP BY a.branch_code`,[user,start,end]);
  }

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
  async supportsRegion(){
    const [row]=await this.query("SELECT count(*)=2 AS ready FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='platform_contact_profiles' AND column_name IN ('province','city')",[]);
    return row?.ready===true;
  }
  async supportsPreferences(){
    const [row]=await this.query("SELECT count(*)=2 AS ready FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='platform_contact_profiles' AND column_name IN ('district','reading_type')",[]);
    return !!row?.ready;
  }
  async checkoutContact(userId:string) {
    const [row]=await this.query('SELECT display_name, whatsapp_phone FROM platform_contact_profiles WHERE user_id=$1',[userId]);
    return {name:String(row?.display_name??''),phone:String(row?.whatsapp_phone??'')};
  }
  async mailOptReady(){
    const [row]=await this.query("SELECT to_regclass('ks_mail_opt') IS NOT NULL AS ready",[]);
    return row?.ready===true;
  }
  async createAccount(email: string, passwordHash: string, roles: string[], promoterCode: string | null = null, referralToken: string | null = null, contact?:{name:string;phone:string;mailOpt?:boolean;province?:string;city?:string;district?:string;readingType?:string}) {
    email = normalizeEmail(email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254
      || !/^scrypt\$32768\$8\$1\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(passwordHash)
      || !roles.length || roles.some(role => !rolesAllowed.has(role))
      || (promoterCode !== null && !promoterCode.trim())) throw new Error('Invalid account');
    const id = randomUUID();
    // One statement: duplicate role/mapping/email failure rolls back the entire account.
    // Cast serialized JSON through text so postgres.js does not JSON-encode the string again.
    const referralHash = referralToken && /^[a-f0-9]{64}$/.test(referralToken) ? digest(referralToken) : null;
    const profile = contact ? [contact.name, contact.phone] : [];
    const hasPreferences = contact?.district !== undefined || contact?.readingType !== undefined;
    if (contact?.province) profile.push(contact.province, contact.city ?? '');
    if (hasPreferences) profile.push(contact?.district ?? '', contact?.readingType ?? '');
    const profileParams = profile.map((_, i) => '$' + (i + (referralHash ? 8 : 6)));
    await this.query(`WITH account AS (
      INSERT INTO platform_users(id,email,password_hash) VALUES($1,$2,$3) RETURNING id
    ), roles AS (
      INSERT INTO platform_user_roles(user_id,role)
      SELECT id,jsonb_array_elements_text($4::text::jsonb) FROM account
    ) ${contact?.mailOpt===true?`, mail_opt AS (
      INSERT INTO ks_mail_opt(user_id,email) SELECT id,$2 FROM account
    )`:''} ${contact ? `, profile AS (
      INSERT INTO platform_contact_profiles(user_id,display_name,whatsapp_phone${contact.province?',province,city':''}${hasPreferences?',district,reading_type':''})
      SELECT id,${profileParams.join(',')} FROM account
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
      [id, email, passwordHash, JSON.stringify([...new Set(roles)]), promoterCode, ...(referralHash ? [referralHash, NETWORK_BRANCH.code] : []), ...profile]);
    return id;
  }
  async acquisition(id:string,data:Record<string,string>){
    await this.query("UPDATE platform_users SET acquisition=$2::text::jsonb WHERE id=$1 AND acquisition='{}'::jsonb" ,[id,JSON.stringify(data)])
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
    if(rows.length) await this.query('DELETE FROM platform_login_attempts WHERE key_hash=$1',[digest(email)]).catch(()=>[]);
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
    if(valid && user?.active === true){
      await this.query('DELETE FROM platform_login_attempts WHERE key_hash=$1',[digest(email)]).catch(()=>[]);
      return String(user.id);
    }
    return null;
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
