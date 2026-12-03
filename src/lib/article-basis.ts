export type ArticleBasis = {
  question: string;
  claim: string;
  publicUrl: string;
  location: string;
  internalSource: string;
  note: string;
};

export const emptyBasis: ArticleBasis = {
  question: '', claim: '', publicUrl: '', location: '', internalSource: '', note: '',
};

export function readBasis(value: unknown): ArticleBasis {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Dasar artikel tidak valid.');
  const input = value as Record<string, unknown>;
  const result = { ...emptyBasis };
  for (const key of Object.keys(result) as (keyof ArticleBasis)[]) {
    const item = input[key] ?? '';
    if (typeof item !== 'string' || item.length > 2000) throw new Error('Isian dasar artikel maksimal 2.000 karakter per kolom.');
    result[key] = item.trim();
  }
  return result;
}

export function basisIssues(article: { basis?: ArticleBasis; body: string; reviewedAt: string; reviewerName: string }) {
  const basis = article.basis ?? emptyBasis;
  const issues: string[] = [];
  if (!basis.question.trim()) issues.push('Isi pertanyaan pembaca.');
  if (!basis.claim.trim()) issues.push('Pilih kalimat utama dari isi artikel.');
  else if (!article.body.split('\n').some(line => line.includes(basis.claim.trim()) && !line.trim().startsWith('#'))) issues.push('Cocokkan kembali kalimat utama dengan isi artikel.');
  if (!basis.publicUrl && !basis.internalSource.trim()) issues.push('Pilih publikasi atau catat sumber internal.');
  if (!basis.location.trim()) issues.push('Cantumkan halaman atau bagian sumber.');
  if (!article.reviewedAt || !article.reviewerName.trim()) issues.push('Lengkapi nama dan tanggal peninjauan.');
  return issues;
}
