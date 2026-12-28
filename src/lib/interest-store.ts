import { validateFollowup } from './followup';
import type { ReferralSource } from './referral-service';
import { listCrmLeads, type CrmQuery } from './crm-query';
import { getDatabaseClient } from '@/lib/article-store';
import {
  leadStatuses,
  promoterCandidateStatuses,
  testServiceStatuses,
  type LeadStatus,
  type LeadType,
  type MatchMethod,
  type PaymentStatus,
} from '@/lib/lead-domain';

export {
  leadStatuses,
  promoterCandidateStatuses,
  testServiceStatuses,
  type LeadStatus,
  type LeadType,
  type MatchMethod,
  type PaymentStatus,
  type PromoterCandidateStatus,
  type TestServiceStatus,
} from '@/lib/lead-domain';

const TEST_PRODUCT_KEYS = new Set([
  'tesPersonal', 'tesPasangan', 'paketKeluarga', 'paketKeluargaPlus', 'sekolahKomunitas', 'bantuanTes',
]);
const PROMOTER_PRODUCT_KEYS = new Set([
  'previewPromotor', 'wsl1', 'wsl2', 'wst', 'idDanAlat', 'paketPromotor', 'bantuanPromotor',
]);

const IDEMPOTENCY_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type InterestInput = {
  leadType: LeadType;
  productKey: string;
  name: string;
  phone: string;
  email: string;
  provinceCode: string;
  provinceName: string;
  regencyCode: string;
  regencyName: string;
  city: string;
  service: string;
  notes: string;
  sourcePath: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  referrer: string;
  consentToContact: boolean;
  consentToShare: boolean;
};

export type StoredPromoterCandidate = {
  code: string;
  name: string;
  branchCode: string;
  area: string;
  province: string;
};

export type StoredLead = InterestInput & {
  id: number;
  status: LeadStatus;
  sourcePartnerUserId?: string;
  sourcePartnerCode?: string;
  sourceReferralAlias?: string;
  assignedPromoterCode: string;
  pic: string;
  matchMethod: MatchMethod;
  matchedPromoterName: string;
  matchedBranchCode: string;
  promoterCandidates: StoredPromoterCandidate[];
  paymentStatus: PaymentStatus;
  sejoliOrderId: string;
  saleAmount: number;
  promoterPayout: number;
  otherCost: number;
  margin: number;
  scheduledAt: string | null;
  paymentCheckedAt: string | null;
  contactResult?: string;
  salesResult?: string;
  meetingResult?: string;
  firstContactAt?: string | null;
  followUpAt?: string | null;
  internalNotes: string;
  responseDueAt: string;
  consentAt: string;
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
};

export type LeadHistoryEntry = {
  id: number;
  oldStatus: string | null;
  newStatus: string;
  note: string;
  actor: string;
  eventType: string;
  details: Record<string, unknown>;
  createdAt: string;
};

export type LeadMatchSnapshot = {
  matchMethod: MatchMethod;
  assignedPromoterCode: string;
  matchedPromoterName: string;
  matchedBranchCode: string;
  candidates?: StoredPromoterCandidate[];
};

export type CreateInterestLeadCommand = {
  proposal?: string;
  requestOwner?: string;
  actor?: string;
  interest: InterestInput;
  idempotencyKey: string;
  status?: LeadStatus;
  match?: LeadMatchSnapshot | null;
  source?: ReferralSource | null;
};

export type LeadAdminUpdate = {
  name?: string;
  phone?: string;
  email?: string;
  city?: string;
  leadType: LeadType;
  status: LeadStatus;
  assignedPromoterCode?: string;
  pic?: string;
  scheduledAt?: string | null;
  contactResult?: string;
  salesResult?: string;
  meetingResult?: string;
  firstContactAt?: string | null;
  followUpAt?: string | null;
  expectedUpdatedAt?: string;
  internalNotes?: string;





};

const globalForInterests = globalThis as unknown as { konsepStifinInterestSchema?: Promise<void> };

function compact(value: unknown, max: number) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function isoString(value: unknown) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function nullableIsoString(value: unknown) {
  const result = isoString(value);
  return result || null;
}

function nonNegativeNumber(value: unknown, label: string) {
  const number = Number(value ?? 0);
  if (!Number.isFinite(number) || number < 0) throw new Error(`${label} tidak boleh negatif.`);
  return Math.round(number);
}

function inferProductKey(service: string) {
  const normalized = service.toLocaleLowerCase('id-ID');
  if (normalized.includes('preview')) return 'previewPromotor';
  if (normalized.includes('wsl 1')) return 'wsl1';
  if (normalized.includes('wsl 2')) return 'wsl2';
  if (normalized === 'wst' || normalized.includes(' wst')) return 'wst';
  if (normalized.includes('id') && normalized.includes('alat')) return 'idDanAlat';
  if (normalized.includes('paket promotor')) return 'paketPromotor';
  if (normalized.includes('pasangan')) return 'tesPasangan';
  if (normalized.includes('keluarga')) return 'paketKeluarga';
  if (normalized.includes('sekolah') || normalized.includes('komunitas')) return 'sekolahKomunitas';
  if (normalized.includes('tes')) return 'tesPersonal';
  return 'bantuanTes';
}

function inferLeadType(productKey: string): LeadType {
  return PROMOTER_PRODUCT_KEYS.has(productKey) ? 'promoter_candidate' : 'test_service';
}

function validStatuses(leadType: LeadType): readonly LeadStatus[] {
  return leadType === 'test_service' ? testServiceStatuses : promoterCandidateStatuses;
}

export function sanitizeCampaignValue(value: unknown, max = 120) {
  return compact(value, max).replace(/[<>{}"'`]/g, '');
}

function sanitizeSourcePath(value: unknown) {
  const path = compact(value, 240).replace(/[<>"'`]/g, '');
  return path.startsWith('/') && !path.startsWith('//') ? path : '/';
}

export function normalizePhone(value: unknown) {
  const digits = compact(value, 32).replace(/\D/g, '');
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits;
}

export function validateIdempotencyKey(value: unknown) {
  const key = compact(value, 64).toLowerCase();
  if (!IDEMPOTENCY_PATTERN.test(key)) throw new Error('Identitas formulir tidak valid.');
  return key;
}

export function validateInterestInput(value: unknown): InterestInput {
  if (!value || typeof value !== 'object') throw new Error('Data formulir tidak valid.');
  const data = value as Record<string, unknown>;
  const name = compact(data.name, 120);
  const phone = normalizePhone(data.phone);
  const email = compact(data.email, 160).toLocaleLowerCase('id-ID');
  const provinceCode = compact(data.provinceCode, 16);
  const provinceName = compact(data.provinceName, 100);
  const regencyCode = compact(data.regencyCode, 16);
  const regencyName = compact(data.regencyName, 100);
  const city = compact(data.city || regencyName, 100);
  const service = compact(data.service, 120);
  const productKey = compact(data.productKey, 80) || inferProductKey(service);
  const rawLeadType = compact(data.leadType, 40);
  const leadType: LeadType = rawLeadType === 'promoter_candidate' || rawLeadType === 'test_service'
    ? rawLeadType
    : inferLeadType(productKey);
  const notes = compact(data.notes, 600);
  const sourcePath = sanitizeSourcePath(data.sourcePath);
  const consentToContact = data.consentToContact === true || data.consentToContact === 'on';
  const consentToShare = data.consentToShare === true || data.consentToShare === 'on';

  if (name.length < 3) throw new Error('Nama lengkap minimal 3 karakter.');
  if (phone.length < 10 || phone.length > 15) throw new Error('Nomor WhatsApp belum valid.');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Email belum valid.');
  if (city.length < 2) throw new Error('Kabupaten/kota atau domisili perlu diisi.');
  if (service.length < 3) throw new Error('Pilih layanan yang diminati.');
  const allowedProducts = leadType === 'test_service' ? TEST_PRODUCT_KEYS : PROMOTER_PRODUCT_KEYS;
  if (!allowedProducts.has(productKey)) throw new Error('Layanan tidak sesuai dengan jenis lead.');
  if (!consentToContact) throw new Error('Persetujuan kontak oleh tim wajib diberikan.');
  if (leadType === 'test_service' && !consentToShare) {
    throw new Error('Persetujuan pembagian terbatas kepada promotor yang ditugaskan wajib diberikan.');
  }

  return {
    leadType,
    productKey,
    name,
    phone,
    email,
    provinceCode,
    provinceName,
    regencyCode,
    regencyName,
    city,
    service,
    notes,
    sourcePath,
    utmSource: sanitizeCampaignValue(data.utmSource ?? data.utm_source),
    utmMedium: sanitizeCampaignValue(data.utmMedium ?? data.utm_medium),
    utmCampaign: sanitizeCampaignValue(data.utmCampaign ?? data.utm_campaign),
    utmContent: sanitizeCampaignValue(data.utmContent ?? data.utm_content),
    utmTerm: sanitizeCampaignValue(data.utmTerm ?? data.utm_term),
    referrer: sanitizeCampaignValue(data.referrer, 240),
    consentToContact,
    consentToShare,
  };
}

export function calculateMargin(input: { saleAmount?: unknown; promoterPayout?: unknown; otherCost?: unknown }) {
  return nonNegativeNumber(input.saleAmount, 'Nilai penjualan')
    - nonNegativeNumber(input.promoterPayout, 'Bagian promotor')
    - nonNegativeNumber(input.otherCost, 'Biaya lain');
}

export function validateLeadAdminUpdate(value: unknown): LeadAdminUpdate {
  if (!value || typeof value !== 'object') throw new Error('Perubahan lead tidak valid.');
  const data = value as Record<string, unknown>;
  const leadType = compact(data.leadType, 40) as LeadType;
  const status = compact(data.status, 40) as LeadStatus;
  if (leadType !== 'test_service' && leadType !== 'promoter_candidate') throw new Error('Jenis lead tidak valid.');
  if (!validStatuses(leadType).includes(status)) throw new Error('Status tidak sesuai dengan jenis lead.');
  assertCrmContactFields(data);
  const scheduledAt = data.scheduledAt ? nullableIsoString(data.scheduledAt) : null;
  if (data.scheduledAt && !scheduledAt) throw new Error('Jadwal tidak valid.');
  return {
    leadType,
    status,
    ...validateContactUpdate(data),
    assignedPromoterCode: compact(data.assignedPromoterCode, 80),
    pic: compact(data.pic, 120),
    scheduledAt,
    ...validateFollowup(data),
    internalNotes: compact(data.internalNotes, 2000),

};
}

export function validateContactUpdate(data: Record<string, unknown>) {
  const contact: { name?: string; phone?: string; email?: string; city?: string } = {};
  if (data.name !== undefined) {
    contact.name = compact(data.name, 120);
    if (contact.name.length < 3) throw new Error('Nama lengkap minimal 3 karakter.');
  }
  if (data.phone !== undefined) {
    contact.phone = normalizePhone(data.phone);
    if (!/^\d{10,15}$/.test(contact.phone)) throw new Error('Nomor WhatsApp belum valid.');
  }
  if (data.email !== undefined) {
    contact.email = compact(data.email, 160).toLowerCase();
    if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) throw new Error('Email belum valid.');
  }
  if (data.city !== undefined) {
    contact.city = compact(data.city, 100);
    if (contact.city.length < 2) throw new Error('Domisili perlu diisi.');
  }
  return contact;
}

export async function initializeInterestSchema() {
  if (!globalForInterests.konsepStifinInterestSchema) {
    globalForInterests.konsepStifinInterestSchema = (async () => {
      const sql = getDatabaseClient();
      await sql`CREATE TABLE IF NOT EXISTS public_interest_leads (
        id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, city TEXT NOT NULL DEFAULT '',
        service TEXT NOT NULL, notes TEXT NOT NULL DEFAULT '', source_path TEXT NOT NULL DEFAULT '/',
        status TEXT NOT NULL DEFAULT 'baru', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS source_partner_user_id UUID`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS source_partner_code TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS source_referral_alias TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS email TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS lead_type TEXT NOT NULL DEFAULT 'test_service'`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS product_key TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS province_code TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS province_name TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS regency_code TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS regency_name TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS utm_source TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS utm_medium TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS utm_campaign TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS utm_content TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS utm_term TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS referrer TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS consent_to_contact BOOLEAN NOT NULL DEFAULT FALSE`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS consent_to_share BOOLEAN NOT NULL DEFAULT FALSE`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS consent_at TIMESTAMPTZ`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS response_due_at TIMESTAMPTZ`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS assigned_promoter_code TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS pic TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS match_method TEXT NOT NULL DEFAULT 'none'`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS matched_promoter_name TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS matched_branch_code TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS promoter_candidates JSONB NOT NULL DEFAULT '[]'::jsonb`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'belum_dicek'`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS sejoli_order_id TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS sale_amount BIGINT NOT NULL DEFAULT 0`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS promoter_payout BIGINT NOT NULL DEFAULT 0`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS other_cost BIGINT NOT NULL DEFAULT 0`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMPTZ`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS payment_checked_at TIMESTAMPTZ`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS internal_notes TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS idempotency_key TEXT`;
      await sql`ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`;
      await sql`UPDATE public_interest_leads SET status='baru' WHERE status='new'`;
      await sql`UPDATE public_interest_leads SET product_key=CASE
        WHEN LOWER(service) LIKE '%preview%' THEN 'previewPromotor'
        WHEN LOWER(service) LIKE '%wsl 1%' THEN 'wsl1'
        WHEN LOWER(service) LIKE '%wsl 2%' THEN 'wsl2'
        WHEN LOWER(service) = 'wst' OR LOWER(service) LIKE '% wst%' THEN 'wst'
        WHEN LOWER(service) LIKE '%id%alat%' THEN 'idDanAlat'
        WHEN LOWER(service) LIKE '%paket promotor%' THEN 'paketPromotor'
        WHEN LOWER(service) LIKE '%pasangan%' THEN 'tesPasangan'
        WHEN LOWER(service) LIKE '%keluarga%' THEN 'paketKeluarga'
        WHEN LOWER(service) LIKE '%sekolah%' OR LOWER(service) LIKE '%komunitas%' THEN 'sekolahKomunitas'
        WHEN LOWER(service) LIKE '%tes%' THEN 'tesPersonal'
        ELSE 'bantuanTes' END WHERE product_key=''`;
      await sql`UPDATE public_interest_leads SET lead_type=CASE
        WHEN product_key IN ('previewPromotor','wsl1','wsl2','wst','idDanAlat','paketPromotor','bantuanPromotor') THEN 'promoter_candidate'
        ELSE 'test_service' END`;
      await sql`UPDATE public_interest_leads SET internal_notes=TRIM(internal_notes || ' Backfill: layanan lama diklasifikasikan sebagai test_service.')
        WHERE product_key='bantuanTes' AND internal_notes NOT LIKE '%Backfill: layanan lama%'`;
      await sql`CREATE UNIQUE INDEX IF NOT EXISTS public_interest_leads_idempotency_idx ON public_interest_leads(idempotency_key) WHERE idempotency_key IS NOT NULL`;
      await sql`CREATE INDEX IF NOT EXISTS public_interest_leads_created_idx ON public_interest_leads(created_at DESC)`;
      await sql`CREATE INDEX IF NOT EXISTS public_interest_leads_pipeline_idx ON public_interest_leads(lead_type, status, created_at DESC)`;
      await sql`CREATE TABLE IF NOT EXISTS lead_status_history (
        id BIGSERIAL PRIMARY KEY, lead_id BIGINT NOT NULL REFERENCES public_interest_leads(id) ON DELETE CASCADE,
        old_status TEXT, new_status TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', actor TEXT NOT NULL DEFAULT 'system',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await sql`ALTER TABLE lead_status_history ADD COLUMN IF NOT EXISTS event_type TEXT NOT NULL DEFAULT 'status_change'`;
      await sql`ALTER TABLE lead_status_history ADD COLUMN IF NOT EXISTS details JSONB NOT NULL DEFAULT '{}'::jsonb`;
    })().catch((error) => {
      globalForInterests.konsepStifinInterestSchema = undefined;
      throw error;
    });
  }
  await globalForInterests.konsepStifinInterestSchema;
}

function mapCandidates(value: unknown): StoredPromoterCandidate[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 3).flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const row = item as Record<string, unknown>;
    const code = compact(row.code, 80);
    const name = compact(row.name, 120);
    return code && name ? [{
      code,
      name,
      branchCode: compact(row.branchCode, 80),
      area: compact(row.area, 100),
      province: compact(row.province, 100),
    }] : [];
  });
}

export function mapLead(row: Record<string, unknown>): StoredLead {
  const saleAmount = Number(row.sale_amount ?? 0);
  const promoterPayout = Number(row.promoter_payout ?? 0);
  const otherCost = Number(row.other_cost ?? 0);
  return {
    id: Number(row.id),
    leadType: (row.lead_type === 'promoter_candidate' ? 'promoter_candidate' : 'test_service'),
    productKey: String(row.product_key ?? ''),
    name: String(row.name ?? ''),
    phone: String(row.phone ?? ''),
    email: String(row.email ?? ''),
    provinceCode: String(row.province_code ?? ''),
    provinceName: String(row.province_name ?? ''),
    regencyCode: String(row.regency_code ?? ''),
    regencyName: String(row.regency_name ?? ''),
    city: String(row.city ?? ''),
    service: String(row.service ?? ''),
    notes: String(row.notes ?? ''),
    sourcePath: String(row.source_path ?? '/'),
    utmSource: String(row.utm_source ?? ''),
    utmMedium: String(row.utm_medium ?? ''),
    utmCampaign: String(row.utm_campaign ?? ''),
    utmContent: String(row.utm_content ?? ''),
    utmTerm: String(row.utm_term ?? ''),
    referrer: String(row.referrer ?? ''),
    consentToContact: Boolean(row.consent_to_contact),
    consentToShare: Boolean(row.consent_to_share),
    status: String(row.status ?? 'baru') as LeadStatus,
    sourcePartnerUserId: String(row.source_partner_user_id ?? ''),
    sourcePartnerCode: String(row.source_partner_code ?? ''),
    sourceReferralAlias: String(row.source_referral_alias ?? ''),
    assignedPromoterCode: String(row.assigned_promoter_code ?? ''),
    pic: String(row.pic ?? ''),
    matchMethod: String(row.match_method ?? 'none') as MatchMethod,
    matchedPromoterName: String(row.matched_promoter_name ?? ''),
    matchedBranchCode: String(row.matched_branch_code ?? ''),
    promoterCandidates: mapCandidates(row.promoter_candidates),
    paymentStatus: String(row.payment_status ?? 'belum_dicek') as PaymentStatus,
    sejoliOrderId: String(row.sejoli_order_id ?? ''),
    saleAmount,
    promoterPayout,
    otherCost,
    margin: saleAmount - promoterPayout - otherCost,
    scheduledAt: nullableIsoString(row.scheduled_at),
    paymentCheckedAt: nullableIsoString(row.payment_checked_at),
    contactResult: String(row.contact_result ?? ''),
    salesResult: String(row.sales_result ?? ''),
    meetingResult: String(row.meeting_result ?? ''),
    firstContactAt: nullableIsoString(row.first_contact_at),
    followUpAt: nullableIsoString(row.follow_up_at),
    internalNotes: String(row.internal_notes ?? ''),
    responseDueAt: isoString(row.response_due_at),
    consentAt: isoString(row.consent_at),
    idempotencyKey: String(row.idempotency_key ?? ''),
    createdAt: isoString(row.created_at),
    updatedAt: isoString(row.updated_at),
  };
}

function defaultStatus(command: CreateInterestLeadCommand): LeadStatus {
  if (command.status && validStatuses(command.interest.leadType).includes(command.status)) return command.status;
  if (command.interest.leadType === 'promoter_candidate') return 'baru';
  return command.match?.assignedPromoterCode ? 'ditawarkan' : 'mencari_promotor';
}

async function createInterestLeadFromCommand(command: CreateInterestLeadCommand): Promise<StoredLead> {
  await initializeInterestSchema();
  const interest = validateInterestInput(command.interest);
  const idempotencyKey = validateIdempotencyKey(command.idempotencyKey);
  const status = defaultStatus({ ...command, interest });
  if (!validStatuses(interest.leadType).includes(status)) throw new Error('Status tidak sesuai dengan jenis lead.');
  const source = command.source;
  const match = interest.consentToShare ? command.match : null;
  const candidates = mapCandidates(match?.candidates ?? []);
  const sql = getDatabaseClient();

  return sql.begin(async (transaction) => {
    const inserted = await transaction`INSERT INTO public_interest_leads (
      lead_type, product_key, name, phone, email, province_code, province_name, regency_code, regency_name,
      city, service, notes, source_path, utm_source, utm_medium, utm_campaign, utm_content, utm_term, referrer,
      status, consent_to_contact, consent_to_share, consent_at, response_due_at, assigned_promoter_code,
      pic, match_method, matched_promoter_name, matched_branch_code, promoter_candidates, idempotency_key,
      source_partner_user_id, source_partner_code, source_referral_alias
    ) VALUES (
      ${interest.leadType}, ${interest.productKey}, ${interest.name}, ${interest.phone}, ${interest.email},
      ${interest.provinceCode}, ${interest.provinceName}, ${interest.regencyCode}, ${interest.regencyName},
      ${interest.city}, ${interest.service}, ${interest.notes}, ${interest.sourcePath}, ${interest.utmSource},
      ${interest.utmMedium}, ${interest.utmCampaign}, ${interest.utmContent}, ${interest.utmTerm}, ${interest.referrer},
      ${status}, ${interest.consentToContact}, ${interest.consentToShare}, NOW(), NOW() + INTERVAL '2 hours',
      ${match?.assignedPromoterCode ?? ''}, ${interest.leadType === 'promoter_candidate' ? '' : ''},
      ${match?.matchMethod ?? 'none'}, ${match?.matchedPromoterName ?? ''}, ${match?.matchedBranchCode ?? ''},
      ${transaction.json(candidates)}, ${idempotencyKey},
      ${source?.userId ?? null}, ${source?.promoterCode ?? ''}, ${source?.alias ?? ''}
    ) ON CONFLICT (idempotency_key) WHERE idempotency_key IS NOT NULL DO NOTHING RETURNING *`;
    const rows = inserted.length
      ? inserted
      : await transaction`SELECT * FROM public_interest_leads WHERE idempotency_key=${idempotencyKey} LIMIT 1`;
    if (!rows.length) throw new Error('Lead belum dapat disimpan.');
    if (inserted.length) {
      await transaction`INSERT INTO lead_status_history (
        lead_id, old_status, new_status, note, actor, event_type, details
      ) VALUES (${rows[0].id}, NULL, ${status}, ${command.actor ? 'Data dibuat manual oleh admin; persetujuan dikonfirmasi admin' : 'Lead dibuat dari formulir publik'}, ${command.actor ? compact(command.actor, 160) : 'system'}, 'created', ${transaction.json({ leadType: interest.leadType, productKey: interest.productKey, ...(command.proposal?{proposal:command.proposal}:{}), ...(command.requestOwner?{requestOwner:command.requestOwner}:{}) })})`;
      // Attach a conversation that started before the public form was submitted.
      const [whatsappSchema] = await transaction`SELECT to_regclass('public.whatsapp_conversations') AS table_name`;
      if (whatsappSchema?.table_name) {
        const digits = interest.phone.replace(/[^0-9]/g, '');
        const normalized = digits.startsWith('00') ? digits.slice(2) : digits.startsWith('0') ? `62${digits.slice(1)}` : digits.startsWith('8') ? `62${digits}` : digits;
        const variants = [normalized, normalized.slice(2), `0${normalized.slice(2)}`];
        await transaction`UPDATE whatsapp_conversations c SET lead_id=${rows[0].id},assigned_promoter_code=${match?.assignedPromoterCode ?? ''},updated_at=now()
          WHERE regexp_replace(c.phone_e164,'[^0-9]','','g')=ANY(${variants}::text[]) AND c.lead_id IS NULL`;
      }
    }
    return mapLead(rows[0] as Record<string, unknown>);
  });
}

export function createInterestLead(command: CreateInterestLeadCommand): Promise<StoredLead>;
export function createInterestLead(input: InterestInput, status?: LeadStatus): Promise<number>;
export async function createInterestLead(
  input: CreateInterestLeadCommand | InterestInput,
  legacyStatus?: LeadStatus,
): Promise<StoredLead | number> {
  if ('interest' in input) return createInterestLeadFromCommand(input);
  const lead = await createInterestLeadFromCommand({
    interest: input,
    idempotencyKey: crypto.randomUUID(),
    status: legacyStatus,
  });
  return lead.id;
}

export async function getLeadByIdempotencyKey(key: string) {
  await initializeInterestSchema();
  const idempotencyKey = validateIdempotencyKey(key);
  const rows = await getDatabaseClient()`SELECT * FROM public_interest_leads WHERE idempotency_key=${idempotencyKey} LIMIT 1`;
  return rows[0] ? mapLead(rows[0] as Record<string, unknown>) : null;
}

export async function getLeadById(id: number) {
  await initializeInterestSchema();
  if (!Number.isInteger(id) || id < 1) return null;
  const rows = await getDatabaseClient()`SELECT * FROM public_interest_leads WHERE id=${id} LIMIT 1`;
  return rows[0] ? mapLead(rows[0] as Record<string, unknown>) : null;
}

export async function getLeads(filter: { leadType?: LeadType; status?: LeadStatus; limit?: number } | string = {}) {
  await initializeInterestSchema();
  const sql = getDatabaseClient();
  const normalized = typeof filter === 'string' ? { status: filter as LeadStatus } : filter;
  const limit = Math.min(500, Math.max(1, Number(normalized.limit) || 500));
  let rows;
  if (normalized.leadType && normalized.status && validStatuses(normalized.leadType).includes(normalized.status)) {
    rows = await sql`SELECT * FROM public_interest_leads WHERE lead_type=${normalized.leadType} AND status=${normalized.status} ORDER BY created_at DESC LIMIT ${limit}`;
  } else if (normalized.leadType) {
    rows = await sql`SELECT * FROM public_interest_leads WHERE lead_type=${normalized.leadType} ORDER BY created_at DESC LIMIT ${limit}`;
  } else if (normalized.status && leadStatuses.includes(normalized.status)) {
    rows = await sql`SELECT * FROM public_interest_leads WHERE status=${normalized.status} ORDER BY created_at DESC LIMIT ${limit}`;
  } else {
    rows = await sql`SELECT * FROM public_interest_leads ORDER BY created_at DESC LIMIT ${limit}`;
  }
  return rows.map((row) => mapLead(row as Record<string, unknown>));
}

function changed<T>(from: T, to: T) {
  return Object.is(from, to) ? undefined : { from, to };
}

export function assertCrmContactFields(input: Record<string, unknown>) {
  if (['sourcePartnerUserId','sourcePartnerCode','sourceReferralAlias','source_partner_user_id','source_partner_code','source_referral_alias'].some(key => Object.hasOwn(input,key))) throw new Error('Asal referral tidak dapat diubah.');
  if (['paymentStatus','sejoliOrderId','saleAmount','promoterPayout','otherCost','payment_status','sejoli_order_id','sale_amount','promoter_payout','other_cost'].some(key => Object.prototype.hasOwnProperty.call(input,key))) {
    throw new Error('Pembayaran dikelola melalui pesanan.');
  }
}

export async function getCrmLeads(input: CrmQuery = {}, dashboard = false) {
  await initializeInterestSchema();
  const sql = getDatabaseClient();
  const result = await listCrmLeads(async (text, values) => await sql.unsafe(text, values as string[]), input, dashboard);
  return { ...result, items: result.items.map(mapLead) };
}

export async function updateLead(id: number, input: Omit<LeadAdminUpdate, 'leadType'> & { leadType?: LeadType }, actor: string) {
  assertCrmContactFields(input as Record<string, unknown>);
  await initializeInterestSchema();
  if (!Number.isSafeInteger(id) || id < 1 || !actor.trim()) throw new Error('Perubahan lead tidak valid.');
  const sql = getDatabaseClient();
  return sql.begin(async (transaction) => {
    const rows = await transaction`SELECT * FROM public_interest_leads WHERE id=${id} FOR UPDATE`;
    if (!rows[0]) throw new Error('Lead tidak ditemukan.');
    const current = mapLead(rows[0] as Record<string, unknown>);
    if (input.expectedUpdatedAt && current.updatedAt!==input.expectedUpdatedAt) throw new Error('Data berubah. Buka kembali detail pelanggan.');
    const merged = Object.fromEntries(['contactResult', 'salesResult', 'meetingResult', 'firstContactAt', 'followUpAt','name','phone','email','city','status','assignedPromoterCode','pic','scheduledAt','internalNotes'].map(key => [key,(input as Record<string,unknown>)[key] === undefined ? (current as unknown as Record<string,unknown>)[key] : (input as Record<string,unknown>)[key]]));
    const update = validateLeadAdminUpdate({ ...merged, leadType: current.leadType });
    const details = Object.fromEntries(Object.entries(update).filter(([key]) => key !== 'leadType').map(([key,value]) => [key,changed((current as unknown as Record<string,unknown>)[key],value)]).filter(([,value])=>value !== undefined));
    // Repeating the same save does not create duplicate history entries.
    if (!Object.keys(details).length) return current;
    const updated = await transaction`UPDATE public_interest_leads SET
      name=${update.name ?? current.name}, phone=${update.phone ?? current.phone}, email=${update.email ?? current.email},city=${update.city ?? current.city},
      province_code=${update.city !== current.city ? '' : current.provinceCode}, province_name=${update.city !== current.city ? '' : current.provinceName},
      regency_code=${update.city !== current.city ? '' : current.regencyCode}, regency_name=${update.city !== current.city ? '' : current.regencyName},
      status=${update.status}, assigned_promoter_code=${update.assignedPromoterCode || ''}, pic=${update.pic || ''},
      contact_result=${update.contactResult ?? ''},
      sales_result=${update.salesResult ?? ''},
      meeting_result=${update.meetingResult ?? ''},
      first_contact_at=${update.firstContactAt ?? null},
      follow_up_at=${update.followUpAt ?? null},
      scheduled_at=${update.scheduledAt || null}, internal_notes=${update.internalNotes || ''},updated_at=NOW() WHERE id=${id} RETURNING *`;
    await transaction`INSERT INTO lead_status_history (lead_id,old_status,new_status,note,actor,event_type,details)
      VALUES (${id},${current.status},${update.status}, ${[update.contactResult,update.salesResult,update.meetingResult,update.followUpAt ? 'Tindak lanjut '+update.followUpAt : ''].filter(Boolean).join(' · ') || 'Lead diperbarui dari dashboard'},${compact(actor,160)},'admin_update',${transaction.json(details)})`;
    return mapLead(updated[0] as Record<string,unknown>);
  });
}

export async function getLeadHistory(id: number): Promise<LeadHistoryEntry[]> {
  await initializeInterestSchema();
  if (!Number.isInteger(id) || id < 1) return [];
  const rows = await getDatabaseClient()`SELECT id, old_status, new_status, note, actor, event_type, details, created_at
    FROM lead_status_history WHERE lead_id=${id} ORDER BY created_at DESC, id DESC LIMIT 200`;
  return rows.map((row) => ({
    id: Number(row.id),
    oldStatus: row.old_status ? String(row.old_status) : null,
    newStatus: String(row.new_status),
    note: String(row.note ?? ''),
    actor: String(row.actor ?? ''),
    eventType: String(row.event_type ?? 'status_change'),
    details: row.details && typeof row.details === 'object' ? row.details as Record<string, unknown> : {},
    createdAt: isoString(row.created_at),
  }));
}
