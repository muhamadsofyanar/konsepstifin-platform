import { getArticleAiConfig } from './integration-settings';
import { blocksToBody, normalizeArticleBody, type ArticleContentType, type ArticleInput, type ContentRole, type SearchIntent } from '@/lib/article-store';
import type { ArticleBlock } from '@/app/edukasi/articles';
import { findKnowledgeContext } from '@/lib/knowledge-store';
import { isInternalServiceUrl } from '@/app/site-config';

export type ArticleGenerationRequest = {
  topic: string;
  audience: string;
  objective: string;
  category: string;
  keywords: string;
  sourceNotes: string;
  primaryKeyword: string;
  searchIntent: SearchIntent;
  topicCluster: string;
  contentRole: ContentRole;
  experienceEvidence: string;
  length: 'ringkas' | 'sedang' | 'mendalam';
  tone: 'hangat' | 'praktis' | 'profesional';
  contentType: ArticleContentType;
  productName: string;
  productUrl: string;
  ctaLabel: string;
  variationNumber: number;
  variationTotal: number;
  avoidTitles: string[];
  useKnowledge: boolean;
  knowledgeSourceIds: number[];
  knowledgeContext?: string;
};

type GeneratedArticle = {
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  body: string | Array<{ heading: string; paragraphs: string[]; bullets: string[] }>;
  takeaway: string;
  readTime: string;
  editorialNotes: string;
};

export type AiProvider = 'gemini' | 'openai' | 'premiumportal';

export class AiProviderError extends Error {
  constructor(message: string, public status = 502, public retryAfter?: number) {
    super(message);
    this.name = 'AiProviderError';
  }
}

const allowedLengths = ['ringkas', 'sedang', 'mendalam'] as const;
const allowedTones = ['hangat', 'praktis', 'profesional'] as const;
const allowedContentTypes: ArticleContentType[] = ['education', 'product', 'affiliate'];
const allowedSearchIntents: SearchIntent[] = ['informational', 'commercial', 'transactional', 'navigational'];
const allowedContentRoles: ContentRole[] = ['pillar', 'cluster', 'supporting'];
const articleSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    slug: { type: 'string' },
    category: { type: 'string' },
    excerpt: { type: 'string' },
    body: {
      type: 'array',
      minItems: 5,
      maxItems: 9,
      items: {
        type: 'object',
        properties: {
          heading: { type: 'string' },
          paragraphs: { type: 'array', minItems: 2, maxItems: 4, items: { type: 'string' } },
          bullets: { type: 'array', maxItems: 7, items: { type: 'string' } },
        },
        required: ['heading', 'paragraphs', 'bullets'],
        additionalProperties: false,
      },
    },
    takeaway: { type: 'string' },
    readTime: { type: 'string' },
    editorialNotes: { type: 'string' },
  },
  required: ['title', 'slug', 'category', 'excerpt', 'body', 'takeaway', 'readTime', 'editorialNotes'],
} as const;

export async function getAiConfiguration() {
  const config = await getArticleAiConfig();
  return { provider: config.provider, providerLabel: config.provider === 'premiumportal' ? 'Premium Portal' : config.provider === 'gemini' ? 'Gemini' : 'OpenAI', model: config[config.provider].model, ready: Boolean(config[config.provider].apiKey) };
}

function cleanText(value: unknown, max: number) {
  return String(value ?? '').trim().slice(0, max);
}

export function validateGenerationRequest(value: unknown): ArticleGenerationRequest {
  if (!value || typeof value !== 'object') throw new Error('Permintaan artikel tidak valid.');
  const data = value as Record<string, unknown>;
  const topic = cleanText(data.topic, 240);
  const audience = cleanText(data.audience, 160);
  const objective = cleanText(data.objective, 240);
  const category = cleanText(data.category, 80) || 'Pengembangan Diri';
  const keywords = cleanText(data.keywords, 300);
  const sourceNotes = cleanText(data.sourceNotes, 6000);
  const primaryKeyword = cleanText(data.primaryKeyword, 160) || topic;
  const searchIntent = allowedSearchIntents.includes(data.searchIntent as SearchIntent)
    ? data.searchIntent as SearchIntent : 'informational';
  const topicCluster = cleanText(data.topicCluster, 120) || category;
  const contentRole = allowedContentRoles.includes(data.contentRole as ContentRole)
    ? data.contentRole as ContentRole : 'supporting';
  const experienceEvidence = cleanText(data.experienceEvidence, 4000);
  const length = allowedLengths.includes(data.length as typeof allowedLengths[number])
    ? data.length as ArticleGenerationRequest['length'] : 'sedang';
  const tone = allowedTones.includes(data.tone as typeof allowedTones[number])
    ? data.tone as ArticleGenerationRequest['tone'] : 'hangat';
  const contentType = allowedContentTypes.includes(data.contentType as ArticleContentType)
    ? data.contentType as ArticleContentType : 'education';
  const productName = cleanText(data.productName, 160);
  const productUrl = cleanText(data.productUrl, 1000);
  const ctaLabel = cleanText(data.ctaLabel, 80) || 'Lihat pilihan layanan';
  const variationTotal = Math.min(5, Math.max(1, Number(data.variationTotal) || 1));
  const variationNumber = Math.min(variationTotal, Math.max(1, Number(data.variationNumber) || 1));
  const avoidTitles = Array.isArray(data.avoidTitles)
    ? data.avoidTitles.map((title) => cleanText(title, 180)).filter(Boolean).slice(0, 20) : [];
  const useKnowledge = data.useKnowledge !== false;
  const knowledgeSourceIds = Array.isArray(data.knowledgeSourceIds)
    ? [...new Set(data.knowledgeSourceIds.map(Number).filter((id) => Number.isInteger(id) && id > 0))].slice(0, 30)
    : [];

  if (topic.length < 8) throw new Error('Topik minimal 8 karakter.');
  if (audience.length < 3) throw new Error('Tentukan pembaca sasaran.');
  if (objective.length < 8) throw new Error('Tujuan artikel minimal 8 karakter.');
  if (contentType !== 'education' && (!productName || !productUrl)) {
    throw new Error('Nama dan alamat produk wajib diisi untuk artikel produk atau affiliate.');
  }
  if (productUrl && !isInternalServiceUrl(productUrl)) {
    throw new Error('Alamat produk wajib menuju halaman layanan internal yang tersedia.');
  }
  return {
    topic, audience, objective, category, keywords, sourceNotes, primaryKeyword, searchIntent,
    topicCluster, contentRole, experienceEvidence, length, tone,
    contentType, productName, productUrl, ctaLabel, variationNumber, variationTotal, avoidTitles,
    useKnowledge, knowledgeSourceIds,
  };
}

function buildArticlePrompt(input: ArticleGenerationRequest) {
  const wordTargets = { ringkas: '1.000–1.300', sedang: '1.500–2.100', mendalam: '2.300–3.000' };
  const sectionTargets = { ringkas: '5 bagian', sedang: '6–7 bagian', mendalam: '7–9 bagian' };
  const knowledgeInstruction = input.knowledgeContext
    ? `Gunakan potongan Pustaka STIFIn berikut sebagai landasan utama, bukan sekadar pelengkap. Temukan konsep STIFIn yang benar-benar menjelaskan topik, lalu terjemahkan menjadi contoh yang dekat dengan pembaca. Jika potongan memuat Mesin Kecerdasan, Drive Kecerdasan, Personaliti Genetik, atau karakter Sensing, Thinking, Intuiting, Feeling, dan Insting, gunakan istilah tersebut secara tepat sesuai konteks sumber. Nomor halaman hanya untuk jejak pemeriksaan admin dan tidak boleh ditulis dalam artikel. Jangan mengarang isi yang tidak terdapat di dalam potongan, jangan membuat daftar sumber di dalam artikel, dan jangan menyalin panjang secara verbatim.\n\n${input.knowledgeContext}`
    : input.useKnowledge
      ? 'Tidak ditemukan potongan Pustaka STIFIn yang relevan. Jangan membuat klaim khusus tentang STIFIn yang tidak diberikan oleh admin.'
      : 'Pustaka STIFIn tidak dipakai pada permintaan ini.';
  const sourceInstruction = input.sourceNotes
    ? `Catatan tambahan admin:\n${input.sourceNotes}`
    : 'Tidak ada catatan tambahan admin. Hindari angka, riset, kutipan, atau klaim ilmiah spesifik yang tidak dapat diverifikasi.';
  const contentInstruction = input.contentType === 'education'
    ? 'Jenis konten: edukasi umum. Fokus pada manfaat pembaca dan jangan memaksakan penjualan.'
    : input.contentType === 'product'
      ? `Jenis konten: edukasi dengan rekomendasi produk “${input.productName}”. Jelaskan konteks kebutuhan secara wajar tanpa janji hasil atau klaim berlebihan.`
      : `Jenis konten: artikel affiliate transparan untuk produk “${input.productName}”. Tetap utamakan edukasi, jangan berpura-pura memiliki pengalaman pribadi, dan jangan menyembunyikan sifat promosinya.`;
  const variationInstruction = input.variationTotal > 1
    ? `Ini artikel ${input.variationNumber} dari ${input.variationTotal}. Pilih sudut pandang, judul, pembuka, dan struktur yang berbeda dari artikel lain dalam paket.`
    : 'Buat satu artikel dengan sudut pandang yang spesifik dan tidak generik.';
  const avoidInstruction = input.avoidTitles.length
    ? `Jangan memakai atau mendekati judul berikut:\n- ${input.avoidTitles.join('\n- ')}`
    : 'Tidak ada daftar judul yang perlu dihindari.';

  return {
    systemInstruction: [
      'Anda adalah editor senior berbahasa Indonesia untuk pusat edukasi umum Konsep STIFIn.',
      'Tulis artikel yang terasa lahir dari pemahaman materi STIFIn, bukan artikel pengembangan diri generik yang hanya ditempeli nama STIFIn.',
      'Mulai dari situasi nyata yang dialami pembaca, lalu jelaskan mengapa situasi itu dapat dipahami melalui konsep STIFIn yang terdapat di Pustaka.',
      'Dalam dua bagian pertama, sebutkan lensa STIFIn yang akan dipakai. Dalam sedikitnya tiga bagian, hubungkan konsep itu dengan topik, contoh perilaku, dan langkah penerapan.',
      'Istilah STIFIn harus dijelaskan dengan bahasa sehari-hari. Jangan menumpuk jargon dan jangan membuat daftar lima Mesin Kecerdasan bila tidak membantu topik.',
      'Tulis artikel yang ringan, praktis, menghargai perbedaan, dan tidak memberi diagnosis atau janji hasil.',
      'Jangan mengarang kutipan, penelitian, statistik, kredensial, atau sumber.',
      'Jangan menyatakan STIFIn sebagai pengganti layanan medis, psikologis, pendidikan, atau profesional.',
      'Field body wajib berupa array berisi 5–9 bagian yang runtut. Setiap bagian memiliki heading, paragraphs, dan bullets.',
      'Setiap bagian wajib memiliki 2–4 paragraf. Setiap paragraf berisi satu gagasan utama, 3–5 kalimat, dan tidak boleh digabung dengan heading.',
      'Gunakan bullets hanya untuk langkah, daftar periksa, atau rangkuman praktis; isi dengan array kosong bila tidak diperlukan.',
      'Jangan menulis penanda Markdown seperti ##, ###, tanda bintang, atau tanda minus di dalam heading maupun paragraphs karena format sudah dibentuk oleh sistem.',
      'Bangun alur: pembuka yang dekat dengan situasi pembaca, konteks utama, pembahasan bertahap, contoh penerapan, batasan, langkah praktis, lalu penutup yang memberi arah.',
      'Gunakan variasi panjang kalimat dan transisi yang alami. Tulis seperti editor manusia Indonesia, bukan seperti brosur atau keluaran mesin.',
      'Gunakan sapaan dan pilihan kata yang wajar bagi pembaca Indonesia. Hindari kalimat abstrak seperti “setiap individu unik” bila tidak segera diikuti penjelasan STIFIn yang konkret.',
      'Hindari pembuka klise, pengulangan definisi, kalimat terlalu panjang, nada menggurui, paragraf seragam, dan kesimpulan yang sekadar mengulang pembuka.',
      'Jangan menampilkan nama workbook, nomor halaman, kode PUSTAKA, atau bagian daftar rujukan di body karena jejak sumber hanya untuk editor.',
      'Slug hanya huruf kecil, angka, dan tanda hubung. Hasil selalu draf yang perlu ditinjau manusia.',
    ].join(' '),
    userInput: [
      `Topik: ${input.topic}`,
      `Pembaca: ${input.audience}`,
      `Tujuan: ${input.objective}`,
      `Kategori: ${input.category}`,
      `Kata kunci: ${input.keywords || '-'}`,
      `Keyword utama: ${input.primaryKeyword}`,
      `Search intent: ${input.searchIntent}`,
      `Cluster topik: ${input.topicCluster}`,
      `Peran konten: ${input.contentRole}`,
      `Nada: ${input.tone}`,
      `Panjang target: ${wordTargets[input.length]} kata`,
      `Struktur target: ${sectionTargets[input.length]}`,
      contentInstruction,
      variationInstruction,
      avoidInstruction,
      knowledgeInstruction,
      sourceInstruction,
      input.experienceEvidence
        ? `Bukti/pengalaman nyata dari admin: ${input.experienceEvidence}\nGunakan hanya sebagai konteks yang benar-benar diberikan. Jangan menambah nama, angka, tempat, tanggal, atau hasil yang tidak tertulis.`
        : 'Tidak ada bukti pengalaman nyata yang diberikan. Jangan berpura-pura memiliki pengalaman pribadi atau studi kasus.',
      'Pada editorialNotes, tuliskan singkat bagian faktual yang tetap perlu dicek admin sebelum diterbitkan.',
    ].join('\n'),
  };
}

function openAiOutputText(result: Record<string, unknown>) {
  const outputs = Array.isArray(result.output) ? result.output : [];
  for (const output of outputs) {
    if (!output || typeof output !== 'object') continue;
    const content = Array.isArray((output as { content?: unknown[] }).content)
      ? (output as { content: unknown[] }).content : [];
    for (const item of content) {
      if (item && typeof item === 'object' && (item as { type?: string }).type === 'output_text') {
        return String((item as { text?: unknown }).text ?? '');
      }
    }
  }
  return '';
}

function geminiOutputText(result: Record<string, unknown>) {
  if (typeof result.text === 'string') return result.text;
  const candidates = Array.isArray(result.candidates) ? result.candidates : [];
  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== 'object') continue;
    const content = (candidate as { content?: unknown }).content;
    if (!content || typeof content !== 'object') continue;
    const parts = Array.isArray((content as { parts?: unknown[] }).parts)
      ? (content as { parts: unknown[] }).parts : [];
    const text = parts.map((part) => part && typeof part === 'object'
      ? String((part as { text?: unknown }).text ?? '') : '').join('');
    if (text) return text;
  }
  if (typeof result.title === 'string' && typeof result.body === 'string') return JSON.stringify(result);
  return '';
}

async function responseJson(response: Response) {
  const text = await response.text();
  if (!text) return {} as Record<string, unknown>;
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { raw: text } as Record<string, unknown>;
  }
}

function apiErrorMessage(result: Record<string, unknown>) {
  return result.error && typeof result.error === 'object'
    ? String((result.error as { message?: unknown }).message ?? '') : '';
}

async function generateWithGemini(input: ArticleGenerationRequest, model: string, apiKey: string) {
  const prompt = buildArticlePrompt(input);
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: prompt.systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: prompt.userInput }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseJsonSchema: articleSchema,
        temperature: 0.7,
        maxOutputTokens: 12288,
      },
    }),
    signal: AbortSignal.timeout(300_000),
  });
  const result = await responseJson(response);
  if (!response.ok) {
    const detail = apiErrorMessage(result);
    console.error('Gemini article generation failed', response.status, detail);
    const retryAfter = Number(response.headers.get('retry-after')) || undefined;
    if (response.status === 429) {
      throw new AiProviderError('Batas gratis Gemini sedang tercapai. Tunggu sebentar lalu coba kembali, atau cek Rate Limits di Google AI Studio.', 429, retryAfter);
    }
    if (response.status === 401 || response.status === 403) {
      throw new AiProviderError('API key Gemini tidak valid atau belum diizinkan. Periksa API key di Pengaturan → AI artikel.', 503);
    }
    if (response.status === 400 || response.status === 404) {
      throw new AiProviderError('Model Gemini tidak tersedia untuk API key ini. Periksa model di Pengaturan → AI artikel.', 400);
    }
    throw new AiProviderError('Gemini belum dapat membuat artikel. Coba lagi atau periksa status layanan Google AI.', 502);
  }
  return geminiOutputText(result);
}

async function generateWithOpenAi(input: ArticleGenerationRequest, model: string, apiKey: string) {
  const prompt = buildArticlePrompt(input);
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      store: false,
      instructions: prompt.systemInstruction,
      input: prompt.userInput,
      text: {
        format: {
          type: 'json_schema',
          name: 'konsepstifin_article_draft',
          strict: true,
          schema: { ...articleSchema, additionalProperties: false },
        },
      },
    }),
    signal: AbortSignal.timeout(300_000),
  });
  const result = await responseJson(response);
  if (!response.ok) {
    const detail = apiErrorMessage(result);
    console.error('OpenAI article generation failed', response.status, detail);
    const retryAfter = Number(response.headers.get('retry-after')) || undefined;
    if (response.status === 429) {
      throw new AiProviderError('Kuota atau saldo OpenAI habis. Isi billing OpenAI atau ubah AI_PROVIDER ke gemini.', 429, retryAfter);
    }
    if (response.status === 401 || response.status === 403) {
      throw new AiProviderError('API key OpenAI tidak valid atau tidak memiliki izin.', 503);
    }
    throw new AiProviderError('OpenAI belum dapat membuat artikel. Periksa API key, model, dan saldo API.', 502);
  }
  return openAiOutputText(result);
}

async function generateWithPremiumPortal(input: ArticleGenerationRequest, model: string, apiKey: string) {
  const prompt = buildArticlePrompt(input);
  const response = await fetch('https://coding-portal.premiumportal.id/api/v1/chat/completions', {
    method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages: [
      { role: 'system', content: prompt.systemInstruction + '\nKembalikan hanya JSON valid sesuai skema berikut. Jangan gunakan markdown. Batasi artikel sekitar 1000–1500 kata agar JSON tidak terpotong. ' + JSON.stringify(articleSchema) },
      { role: 'user', content: prompt.userInput + '\nBatas panjang Premium Portal: maksimal sekitar 1500 kata.' },
    ] }), signal: AbortSignal.timeout(300_000), cache: 'no-store', redirect: 'error',
  });
  if (!response.ok) throw new AiProviderError(`Premium Portal HTTP ${response.status}. Periksa API key, model, dan kuota di Pengaturan.`, response.status === 429 ? 429 : 502);
  const result = await response.json() as { choices?: Array<{ message?: { content?: string }; finish_reason?: string }> };
  if (result.choices?.[0]?.finish_reason === 'length') throw new AiProviderError('Artikel terpotong oleh batas token Premium Portal. Coba topik lebih ringkas.');
  return result.choices?.[0]?.message?.content || '';
}

function parseGeneratedArticle(raw: string) {
  if (!raw) throw new AiProviderError('AI tidak mengembalikan isi artikel. Silakan coba lagi.', 502);
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  try {
    return JSON.parse(cleaned) as GeneratedArticle;
  } catch {
    throw new AiProviderError('Format hasil AI tidak valid. Silakan coba lagi.', 502);
  }
}

function generatedBodyToText(value: GeneratedArticle['body']) {
  if (!Array.isArray(value)) return normalizeArticleBody(cleanText(value, 50_000));
  const blocks: ArticleBlock[] = value.flatMap((section) => {
    if (!section || typeof section !== 'object') return [];
    const heading = cleanText(section.heading, 160) || 'Pembahasan';
    const paragraphs = Array.isArray(section.paragraphs)
      ? section.paragraphs.map((paragraph) => cleanText(paragraph, 3000)).filter(Boolean).slice(0, 12)
      : [];
    const bullets = Array.isArray(section.bullets)
      ? section.bullets.map((bullet) => cleanText(bullet, 600)).filter(Boolean).slice(0, 12)
      : [];
    if (!paragraphs.length && !bullets.length) return [];
    return [{ heading, paragraphs, bullets: bullets.length ? bullets : undefined }];
  });
  return normalizeArticleBody(blocksToBody(blocks));
}

function calculateReadTime(body: string) {
  const words = body.replace(/^##?\s+/gm, '').replace(/^[-*]\s+/gm, '').trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(4, Math.ceil(words / 200))} menit baca`;
}

export async function generateArticleDraft(input: ArticleGenerationRequest) {
  const configuration = await getArticleAiConfig();
  const { model, apiKey } = configuration[configuration.provider];
  if (!apiKey) throw new AiProviderError('Lengkapi API key di Pengaturan → AI artikel.', 503);

  let knowledge = { context: '', references: [] as Awaited<ReturnType<typeof findKnowledgeContext>>['references'] };
  if (input.useKnowledge) {
    try {
      const result = await findKnowledgeContext({
        query: `${input.topic} ${input.category} ${input.keywords}`,
        sourceIds: input.knowledgeSourceIds,
      });
      if (!result.context.trim()) {
        throw new AiProviderError(
          'Belum ada materi Pustaka STIFIn yang cocok untuk topik ini. Pilih workbook secara manual atau aktifkan sumber yang relevan sebelum membuat artikel.',
          422,
        );
      }
      knowledge = { context: result.context, references: result.references };
    } catch (error) {
      if (error instanceof AiProviderError) throw error;
      console.error('Pustaka STIFIn tidak dapat dicari.', error);
      throw new AiProviderError('Pustaka STIFIn tidak dapat dibaca. Periksa database lalu coba kembali.', 503);
    }
  }
  const groundedInput = { ...input, knowledgeContext: knowledge.context };
  const raw = configuration.provider === 'gemini'
    ? await generateWithGemini(groundedInput, model, apiKey)
    : configuration.provider === 'premiumportal' ? await generateWithPremiumPortal(groundedInput, model, apiKey) : await generateWithOpenAi(groundedInput, model, apiKey);
  const generated = parseGeneratedArticle(raw);
  const slugSource = generated.slug || generated.title;
  const slug = cleanText(slugSource, 180).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 120);
  const body = generatedBodyToText(generated.body);
  const article: ArticleInput = {
    title: cleanText(generated.title, 180),
    slug,
    category: cleanText(generated.category, 80) || input.category,
    excerpt: cleanText(generated.excerpt, 400),
    body,
    takeaway: cleanText(generated.takeaway, 500),
    readTime: calculateReadTime(body),
    publishedAt: new Date().toISOString().slice(0, 10),
    tone: 'forest',
    featured: false,
    status: 'draft',
    contentType: input.contentType,
    productName: input.productName,
    productUrl: input.productUrl,
    ctaLabel: input.ctaLabel,
    scheduledAt: '',
    sourceReferences: knowledge.references,
    primaryKeyword: input.primaryKeyword,
    secondaryKeywords: input.keywords.split(',').map((keyword) => keyword.trim()).filter(Boolean).slice(0, 20),
    searchIntent: input.searchIntent,
    topicCluster: input.topicCluster,
    contentRole: input.contentRole,
    experienceEvidence: input.experienceEvidence,
    reviewerName: '',
    reviewerRole: '',
    reviewedAt: '',
    relatedSlugs: [],
  };
  if (!article.title || !article.slug || !article.excerpt || !article.body) {
    throw new AiProviderError('Hasil AI belum lengkap. Silakan coba lagi.', 502);
  }
  return {
    article,
    editorialNotes: cleanText(generated.editorialNotes, 1000),
    model: model,
    provider: configuration.provider,
    sources: knowledge.references,
  };
}

export async function moderateComment(text: string) {
  try {
    const config = await getArticleAiConfig();
    if (config.provider === 'premiumportal') {
      // No dedicated moderation endpoint: retain manual review for every comment.
      return { flagged: false, checked: false };
    }
    if (config.provider !== 'openai' || !config.openai.apiKey) return { flagged: false, checked: false };
    const response = await fetch('https://api.openai.com/v1/moderations', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.openai.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model: 'omni-moderation-latest', input: text }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) return { flagged: false, checked: false };
    const result = await response.json() as { results?: Array<{ flagged?: boolean }> };
    return { flagged: Boolean(result.results?.[0]?.flagged), checked: true };
  } catch (error) {
    console.error('Moderasi komentar tidak tersedia.', error);
    return { flagged: false, checked: false };
  }
}
