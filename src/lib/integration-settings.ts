import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import postgres from 'postgres';
const globalForIntegrationDatabase = globalThis as unknown as { konsepIntegrationSql?: ReturnType<typeof postgres> };
const databaseConfigured = () => Boolean(process.env.DATABASE_URL);
function getDatabaseClient() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL belum dikonfigurasi.');
  if (!globalForIntegrationDatabase.konsepIntegrationSql) globalForIntegrationDatabase.konsepIntegrationSql = postgres(process.env.DATABASE_URL, { max: 2, idle_timeout: 20, connect_timeout: 10, prepare: false });
  return globalForIntegrationDatabase.konsepIntegrationSql!;
}

type MootaConfig = { baseUrl: string; apiToken: string; webhookSecret: string; bankAccountId: string; receiveMoneyCreatePath: string; bankAccountField: string; timeoutMs: number };
type StarSenderDevice = { id: string; label: string; phone: string; apiKey: string };
type StarSenderConfig = { confirmationDevices: StarSenderDevice[]; apiKey: string; apiUrl: string; webhookSecret: string; businessNumber: string };
type MailketingConfig = { apiToken: string; apiUrl: string; fromName: string; fromEmail: string };
type OpenAIConfig = { apiKey: string; model: string };
export type PaymentOptions={primary:'moota'|'doit';mootaEnabled:boolean;doitEnabled:boolean;mode:string;apiKey:string;signingSecret:string};
export type IntegrationConfig = { payments:PaymentOptions; moota: MootaConfig; starsender: StarSenderConfig; mailketing: MailketingConfig; openai: OpenAIConfig };
export type PublicIntegrationSettings = {
  payments?:Omit<PaymentOptions,'apiKey'|'signingSecret'> & {keySet:boolean;secretSet:boolean;paused:boolean};
  moota: { baseUrl: string; apiTokenConfigured: boolean; webhookSecretConfigured: boolean; bankAccountId: string; receiveMoneyCreatePath: string; bankAccountField: string; timeoutMs: number };
  starsender: { confirmationDevices: Omit<StarSenderDevice, 'apiKey'>[]; apiKeyConfigured: boolean; apiUrl: string; webhookSecretConfigured: boolean; businessNumber: string };
  mailketing: { apiTokenConfigured: boolean; apiUrl: string; fromName: string; fromEmail: string };
  openai: { apiKeyConfigured: boolean; model: string };
};

const envConfig = (): IntegrationConfig => ({
  payments:{primary:'moota',mootaEnabled:true,doitEnabled:true,mode:process.env.DOIT_MODE==='off'?'':process.env.DOIT_MODE||'',apiKey:process.env.DOIT_API_KEY||'',signingSecret:process.env.DOIT_SIGNING_SECRET||''},
  moota: {
    baseUrl: (process.env.MOOTA_API_BASE_URL || 'https://app.moota.co').trim(),
    apiToken: (process.env.MOOTA_API_TOKEN || '').trim(),
    webhookSecret: (process.env.MOOTA_WEBHOOK_SECRET || '').trim(),
    bankAccountId: (process.env.MOOTA_BANK_ACCOUNT_ID || '').trim(),
    receiveMoneyCreatePath: (process.env.MOOTA_RECEIVE_MONEY_CREATE_PATH || '/api/v2/create-transaction').trim(),
    bankAccountField: (process.env.MOOTA_BANK_ACCOUNT_FIELD || 'bank_id').trim(),
    timeoutMs: Math.min(30000, Math.max(3000, Number(process.env.MOOTA_API_TIMEOUT_MS) || 12000)),
  },
  starsender: {
    confirmationDevices: [],
    apiKey: (process.env.STARSENDER_API_KEY || '').trim(),
    apiUrl: (process.env.STARSENDER_API_URL || 'https://api.starsender.online/api/send').trim(),
    webhookSecret: (process.env.STARSENDER_WEBHOOK_SECRET || '').trim(),
    businessNumber: (process.env.STARSENDER_BUSINESS_NUMBER || '').trim(),
  },
  mailketing: {
    apiToken: (process.env.MAILKETING_API_TOKEN || '').trim(),
    apiUrl: (process.env.MAILKETING_API_URL || 'https://api.mailketing.co.id/api/v2/send').trim(),
    fromName: (process.env.MAILKETING_FROM_NAME || 'KonsepSTIFIn').trim(),
    fromEmail: (process.env.MAILKETING_FROM_EMAIL || '').trim(),
  },
  openai: { apiKey: (process.env.OPENAI_API_KEY || '').trim(), model: (process.env.OPENAI_MODEL || 'gpt-4.1-mini').trim() },
});

function encryptionKey(seed=process.env.INTEGRATION_ENCRYPTION_KEY || process.env.DATABASE_URL) {
  // DATABASE_URL is server-only and stable across normal redeploys. If it changes,
  // re-enter the integration secrets from the admin settings screen.
  if(seed===process.env.INTEGRATION_ENCRYPTION_KEY && seed && seed.length<32) throw Error('Kunci integrasi terlalu pendek');
  if (!seed) throw new Error('DATABASE_URL wajib tersedia untuk menyimpan secret integrasi secara terenkripsi.');
  return scryptSync(seed, 'konsepstifin-platform-integrations-v1', 32);
}
function encrypt(value: object) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return { iv: iv.toString('base64'), ciphertext: ciphertext.toString('base64'), tag: cipher.getAuthTag().toString('base64') };
}
function decryptJson(row: Record<string, unknown>): unknown {
  for(const seed of new Set([process.env.INTEGRATION_ENCRYPTION_KEY,process.env.LEGACY_INTEGRATION_SEED,process.env.DATABASE_URL])){
  if(!seed)continue;
  try{
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(seed), Buffer.from(String(row.iv), 'base64'));
  decipher.setAuthTag(Buffer.from(String(row.auth_tag), 'base64'));
  const raw = Buffer.concat([decipher.update(Buffer.from(String(row.ciphertext), 'base64')), decipher.final()]).toString('utf8');
  return JSON.parse(raw);
  }catch{continue}
  }
  throw Error('Tidak dapat membuka konfigurasi integrasi');
}
function decrypt(row: Record<string, unknown>): IntegrationConfig {
  const value = decryptJson(row) as Partial<IntegrationConfig>;
  const fallback = envConfig();
  const moota = { ...fallback.moota, ...(value.moota || {}) };
  // Current Moota API V2 create operation; preserve a saved custom path when provided.
  if (!moota.receiveMoneyCreatePath.trim()) moota.receiveMoneyCreatePath = '/api/v2/create-transaction';
  return {
    payments:{...fallback.payments,...value.payments},
    moota,
    starsender: { ...fallback.starsender, ...(value.starsender || {}) },
    mailketing: { ...fallback.mailketing, ...(value.mailketing || {}) },
    openai: { ...fallback.openai, ...(value.openai || {}) },
  };
}
async function storedConfig(): Promise<IntegrationConfig | null> {
  if (!databaseConfigured()) return null;
  try {
    const sql = getDatabaseClient();
    const [row] = await sql`SELECT iv,ciphertext,auth_tag FROM platform_integrations WHERE provider='all' LIMIT 1`;
    if (!row) return null;
    return decrypt(row as Record<string, unknown>);
  } catch (error) {
    // Keep compatibility with deployments before migration 012; never log secret values.
    if (error instanceof Error && /platform_integrations|relation .* does not exist/i.test(error.message)) return null;
    throw error;
  }
}
export async function getIntegrationConfig(): Promise<IntegrationConfig> {
  return (await storedConfig()) || envConfig();
}
export async function getPublicIntegrationSettings(): Promise<PublicIntegrationSettings> {
  const c = await getIntegrationConfig();
  return {
    payments:{primary:c.payments.primary,mootaEnabled:c.payments.mootaEnabled,doitEnabled:c.payments.doitEnabled,mode:c.payments.mode,keySet:!!c.payments.apiKey,secretSet:!!c.payments.signingSecret,paused:process.env.DOIT_PAUSE==='true'},
    moota: { baseUrl: c.moota.baseUrl, apiTokenConfigured: Boolean(c.moota.apiToken), webhookSecretConfigured: Boolean(c.moota.webhookSecret), bankAccountId: c.moota.bankAccountId, receiveMoneyCreatePath: c.moota.receiveMoneyCreatePath, bankAccountField: c.moota.bankAccountField, timeoutMs: c.moota.timeoutMs },
    starsender: { confirmationDevices: c.starsender.confirmationDevices.map(({ id, label, phone }) => ({ id, label, phone })), apiKeyConfigured: Boolean(c.starsender.apiKey), apiUrl: c.starsender.apiUrl, webhookSecretConfigured: Boolean(c.starsender.webhookSecret), businessNumber: c.starsender.businessNumber },
    mailketing: { apiTokenConfigured: Boolean(c.mailketing.apiToken), apiUrl: c.mailketing.apiUrl, fromName: c.mailketing.fromName, fromEmail: c.mailketing.fromEmail },
    openai: { apiKeyConfigured: Boolean(c.openai.apiKey), model: c.openai.model },
  };
}
function safeUrl(value: unknown, label: string) {
  const raw = String(value ?? '').trim();
  let url: URL;
  try { url = new URL(raw); } catch { throw new Error(`${label} harus berupa URL yang valid.`); }
  if (url.protocol !== 'https:' || url.username || url.password || url.hash) throw new Error(`${label} harus menggunakan HTTPS dan tidak boleh berisi kredensial.`);
  return url.toString().replace(/\/$/, '');
}
function normalizeBusinessNumber(value: unknown) {
  let number = String(value ?? '').replace(/[^0-9]/g, '');
  if (!number) return '';
  if (number.startsWith('00')) number = number.slice(2);
  if (number.startsWith('0')) number = `62${number.slice(1)}`;
  else if (number.startsWith('8')) number = `62${number}`;
  if (!/^62[0-9]{8,13}$/.test(number)) throw new Error('Nomor WhatsApp resmi harus memakai format Indonesia, misalnya 6281234567890.');
  return number;
}

function readConfirmationDevices(value: unknown, previous: StarSenderDevice[]) {
  if (value === undefined) return previous;
  if (!Array.isArray(value) || value.length > 20) throw new Error('Maksimal 20 perangkat StarSender.');
  const ids = new Set<string>();
  const phones = new Set<string>();
  const keys = new Set<string>();
  return value.map((entry): StarSenderDevice => {
    if (!entry || typeof entry !== 'object') throw new Error('Data perangkat StarSender tidak valid.');
    const id = typeof entry.id === 'string' ? entry.id : '';
    const label = typeof entry.label === 'string' ? entry.label.trim() : '';
    const phone = normalizeBusinessNumber(entry.phone);
    const old = previous.find(device => device.id === id);
    const apiKey = (typeof entry.apiKey === 'string' ? entry.apiKey.trim() : '') || old?.apiKey || '';
    if (!/^[0-9a-f-]{36}$/i.test(id) || !label || label.length > 80 || !phone
      || !apiKey || apiKey.length > 300 || /[\r\n]/.test(apiKey)) {
      throw new Error('Isi nama, nomor WhatsApp, dan Device API key untuk setiap perangkat StarSender baru.');
    }
    if (ids.has(id) || phones.has(phone) || keys.has(apiKey)) throw new Error('Perangkat, nomor, dan API key StarSender harus unik.');
    ids.add(id);
    phones.add(phone);
    keys.add(apiKey);
    return { id, label, phone, apiKey };
  });
}

export async function saveIntegrationSettings(actor: string, input: Record<string, unknown>) {
  const current = await getIntegrationConfig();
  const clear = Array.isArray(input.clearSecrets) ? input.clearSecrets.map(String) : [];
  const mootaInput = input.moota && typeof input.moota === 'object' ? input.moota as Record<string, unknown> : {};
  const senderInput = input.starsender && typeof input.starsender === 'object' ? input.starsender as Record<string, unknown> : {};
  const mailketingInput = input.mailketing && typeof input.mailketing === 'object' ? input.mailketing as Record<string, unknown> : {};
  const openaiInput = input.openai && typeof input.openai === 'object' ? input.openai as Record<string, unknown> : {};
  const secret = (next: unknown, old: string, key: string) => clear.includes(key) ? '' : String(next ?? '').trim() || old;
  const moota: MootaConfig = {
    baseUrl: safeUrl(mootaInput.baseUrl ?? current.moota.baseUrl, 'URL dasar Moota'),
    apiToken: secret(mootaInput.apiToken, current.moota.apiToken, 'moota.apiToken'),
    webhookSecret: secret(mootaInput.webhookSecret, current.moota.webhookSecret, 'moota.webhookSecret'),
    bankAccountId: String(mootaInput.bankAccountId ?? current.moota.bankAccountId).trim().slice(0, 200),
    receiveMoneyCreatePath: String(mootaInput.receiveMoneyCreatePath ?? current.moota.receiveMoneyCreatePath).trim().slice(0, 300),
    bankAccountField: String(mootaInput.bankAccountField ?? current.moota.bankAccountField).trim().slice(0, 80),
    timeoutMs: Math.min(30000, Math.max(3000, Number(mootaInput.timeoutMs ?? current.moota.timeoutMs) || 12000)),
  };
  if (moota.receiveMoneyCreatePath && (!moota.receiveMoneyCreatePath.startsWith('/') || moota.receiveMoneyCreatePath.startsWith('//') || /[\r\n]/.test(moota.receiveMoneyCreatePath))) throw new Error('Path Create Terima Uang harus berupa path internal yang dimulai dengan satu garis miring.');
  if (!/^[a-zA-Z][a-zA-Z0-9_]{0,79}$/.test(moota.bankAccountField)) throw new Error('Nama field rekening Moota tidak valid.');
  const starsender: StarSenderConfig = {
    confirmationDevices: readConfirmationDevices(senderInput.confirmationDevices, current.starsender.confirmationDevices),
    apiKey: secret(senderInput.apiKey, current.starsender.apiKey, 'starsender.apiKey'),
    apiUrl: safeUrl(senderInput.apiUrl ?? current.starsender.apiUrl, 'URL API StarSender'),
    webhookSecret: secret(senderInput.webhookSecret, current.starsender.webhookSecret, 'starsender.webhookSecret'),
    businessNumber: normalizeBusinessNumber(senderInput.businessNumber ?? current.starsender.businessNumber),
  };
  if (starsender.apiKey && starsender.confirmationDevices.some(device =>
    device.apiKey === starsender.apiKey || device.phone === starsender.businessNumber)) {
    throw new Error('Nomor atau API key perangkat tambahan sama dengan perangkat utama.');
  }
  if (starsender.confirmationDevices.length + Number(Boolean(starsender.apiKey)) > 20) {
    throw new Error('Maksimal 20 perangkat StarSender termasuk perangkat utama.');
  }
  if (starsender.webhookSecret && starsender.webhookSecret.length < 32) throw new Error('Secret webhook StarSender minimal 32 karakter.');
  const mailketing: MailketingConfig = {
    apiToken: secret(mailketingInput.apiToken, current.mailketing.apiToken, 'mailketing.apiToken'),
    apiUrl: safeUrl(mailketingInput.apiUrl ?? current.mailketing.apiUrl, 'URL API Mailketing'),
    fromName: String(mailketingInput.fromName ?? current.mailketing.fromName).trim().slice(0, 255),
    fromEmail: String(mailketingInput.fromEmail ?? current.mailketing.fromEmail).trim().slice(0, 255).toLowerCase(),
  };
  if (mailketing.fromEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mailketing.fromEmail)) throw new Error('Email pengirim Mailketing tidak valid.');
  const mailketingUrl = new URL(mailketing.apiUrl);
  if (mailketingUrl.hostname !== 'api.mailketing.co.id' || mailketingUrl.pathname !== '/api/v2/send') throw new Error('Endpoint Mailketing harus https://api.mailketing.co.id/api/v2/send.');
  if (mailketing.apiToken && (!mailketing.fromName || !mailketing.fromEmail)) throw new Error('Nama dan email pengirim Mailketing wajib diisi jika API token diaktifkan.');
  const openai: OpenAIConfig = { apiKey: secret(openaiInput.apiKey, current.openai.apiKey, 'openai.apiKey'), model: String(openaiInput.model ?? current.openai.model).trim().slice(0, 100) || 'gpt-4.1-mini' };
  if (!/^[a-zA-Z0-9._-]{2,100}$/.test(openai.model)) throw new Error('Nama model AI tidak valid.');
  const changes=(input.payments??{}) as Record<string,unknown>;
  const old=current.payments;
  const payments:PaymentOptions={
    primary:changes.primary==='doit'||changes.primary==='moota'?changes.primary:old.primary,
    mootaEnabled:typeof changes.mootaEnabled==='boolean'?changes.mootaEnabled:old.mootaEnabled,
    doitEnabled:typeof changes.doitEnabled==='boolean'?changes.doitEnabled:old.doitEnabled,
    mode:String(changes.mode??old.mode),
    apiKey:String(changes.apiKey??'').trim()||old.apiKey,
    signingSecret:String(changes.signingSecret??'').trim()||old.signingSecret
  };
  if(payments.mode&&!['sandbox','live'].includes(payments.mode))throw Error('Mode Doit tidak valid.');
  if(payments.mode&&payments.doitEnabled&&(!payments.signingSecret||!(payments.mode==='live'?/^pb_live_\S+$/:/^pb_test_\S+$/).test(payments.apiKey)))throw Error('Lengkapi kunci dan secret sesuai mode Doit.');
  if(payments.primary==='doit'&&(!payments.doitEnabled||!payments.mode)&&payments.mootaEnabled)payments.primary='moota';
  if(!payments.mootaEnabled&&payments.doitEnabled&&payments.mode)payments.primary='doit';
  const config: IntegrationConfig = { payments, moota, starsender, mailketing, openai };
  const encrypted = encrypt(config);
  const sql = getDatabaseClient();
  await sql.begin(async tx => {
    await tx`INSERT INTO platform_integrations(provider,iv,ciphertext,auth_tag,updated_by,updated_at)
      VALUES ('all',${encrypted.iv},${encrypted.ciphertext},${encrypted.tag},${actor}::uuid,now())
      ON CONFLICT(provider) DO UPDATE SET iv=EXCLUDED.iv,ciphertext=EXCLUDED.ciphertext,auth_tag=EXCLUDED.auth_tag,updated_by=EXCLUDED.updated_by,updated_at=now()`;
    await tx`INSERT INTO platform_admin_audit(actor_id,action,target,details)
      VALUES (${actor}::uuid,'integration.settings.updated','external-integrations',${JSON.stringify({primary:payments.primary,mootaEnabled:payments.mootaEnabled,doitEnabled:payments.doitEnabled,mode:payments.mode,mootaApiTokenConfigured:Boolean(moota.apiToken),mootaWebhookConfigured:Boolean(moota.webhookSecret),starsenderConfigured:Boolean(starsender.apiKey),starsenderWebhookConfigured:Boolean(starsender.webhookSecret),starsenderBusinessNumberConfigured:Boolean(starsender.businessNumber),mailketingConfigured:Boolean(mailketing.apiToken),mailketingSenderConfigured:Boolean(mailketing.fromEmail),openaiConfigured:Boolean(openai.apiKey),openaiModel:openai.model,clearedSecrets:clear})}::jsonb)`;
  });
  return getPublicIntegrationSettings();
}

type ArticleProvider = 'gemini' | 'openai' | 'premiumportal';
type ArticleAiConfig = { provider: ArticleProvider; gemini: OpenAIConfig; openai: OpenAIConfig; premiumportal: OpenAIConfig };

function articleDefaults(): ArticleAiConfig {
  const requested = process.env.AI_PROVIDER?.trim().toLowerCase();
  const provider = requested === 'openai' || (requested !== 'gemini' && !process.env.GEMINI_API_KEY && process.env.OPENAI_API_KEY) ? 'openai' : 'gemini';
  return {
    provider,
    premiumportal: { apiKey: '', model: '' },
    gemini: { apiKey: process.env.GEMINI_API_KEY?.trim() || '', model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.1-flash-lite' },
    openai: { apiKey: process.env.OPENAI_API_KEY?.trim() || '', model: process.env.OPENAI_MODEL?.trim() || process.env.AI_MODEL?.trim() || 'gpt-5.6-luna' },
  };
}

export async function getArticleAiConfig(): Promise<ArticleAiConfig> {
  if (databaseConfigured()) {
    try {
      const [row] = await getDatabaseClient()`SELECT iv,ciphertext,auth_tag FROM platform_article_ai WHERE id=1`;
      if (row) return { ...articleDefaults(), ...decryptJson(row) as ArticleAiConfig };
    } catch (error) {
      if ((error as { code?: string }).code !== '42P01') throw error;
    }
  }
  return articleDefaults();
}

export function articleAiStatus(config: ArticleAiConfig) {
  const status = (item: OpenAIConfig) => ({ model: item.model, configured: Boolean(item.apiKey) });
  return { provider: config.provider, gemini: status(config.gemini), openai: status(config.openai), premiumportal: status(config.premiumportal) };
}

export async function saveArticleAi(actor: string, input: Record<string, unknown>) {
  const { provider, model, apiKey } = input;
  if (provider !== 'gemini' && provider !== 'openai' && provider !== 'premiumportal') throw new Error('Pilih penyedia AI.');
  if (typeof model !== 'string' || !(provider === 'premiumportal' ? /^[a-zA-Z0-9 ._:/()+-]{1,100}$/ : /^[a-zA-Z0-9._-]{1,100}$/).test(model.trim())) throw new Error('Nama model tidak valid.');
  if (typeof apiKey !== 'string' || apiKey.length > 1024 || /[\r\n]/.test(apiKey)) throw new Error('API key tidak valid.');
  return getDatabaseClient().begin(async tx => {
    await tx`SELECT pg_advisory_xact_lock(904282211)`;
    await tx`CREATE TABLE IF NOT EXISTS platform_article_ai (id INTEGER PRIMARY KEY CHECK(id=1), iv TEXT NOT NULL, ciphertext TEXT NOT NULL, auth_tag TEXT NOT NULL)`;
    const [row] = await tx`SELECT iv,ciphertext,auth_tag FROM platform_article_ai WHERE id=1`;
    const config = row ? { ...articleDefaults(), ...decryptJson(row) as ArticleAiConfig } : articleDefaults();
    const key = apiKey.trim() || config[provider].apiKey;
    if (!key) throw new Error('Masukkan API key untuk penyedia ini.');
    if (provider === 'premiumportal' && !/^ppe-sk-[^\s]+$/.test(key)) throw new Error('API key Premium Portal tidak valid.');
    config.provider = provider;
    config[provider] = { model: model.trim(), apiKey: key };
    const encrypted = encrypt(config);
    await tx`INSERT INTO platform_article_ai VALUES (1,${encrypted.iv},${encrypted.ciphertext},${encrypted.tag})
      ON CONFLICT(id) DO UPDATE SET iv=excluded.iv,ciphertext=excluded.ciphertext,auth_tag=excluded.auth_tag`;
    await tx`INSERT INTO platform_admin_audit(actor_id,action,target,details) VALUES (${actor}::uuid,'article.ai.updated','article-ai',${JSON.stringify({provider,model})}::jsonb)`;
    return articleAiStatus(config);
  });
}
