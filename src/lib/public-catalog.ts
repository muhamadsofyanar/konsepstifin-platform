import { courseCover } from './course-cover';
export type CatalogRow = Record<string, unknown>;
export function catalogKind(value: unknown): string {
 return typeof value === 'string' && ['service','course','ebook','webinar','consultation','bundle'].includes(value) ? value : 'all';
}
export function catalogTopic(p: CatalogRow) { return courseCover(p.title,p.kind,Boolean(p.source_product_key)).theme; }
export function catalogPrice(p: CatalogRow): number | null {
 const raw=p.price;
 if ((typeof raw !== 'number' && typeof raw !== 'string') || String(raw).trim()==='') return null;
 if (typeof raw === 'string' && !/^\d+$/.test(raw.trim())) return null;
 const n=Number(raw);
 return Number.isSafeInteger(n)&&n<=999_999_999_999&&n>=0&&!(p.source_product_key&&n===0)?n:null;
}
export function catalogSearch(p: CatalogRow, search: string) {
 const normalize=(s:unknown)=>String(s??'').normalize('NFKC').toLocaleLowerCase('id');
 const aliases = p.source_product_key ? "layanan tes stifin" : p.kind === "course" ? "kelas e-course kursus" : p.kind === "ebook" ? "ebook e-book buku digital" : p.kind === "webinar" ? "webinar seminar online" : p.kind === "consultation" ? "konsultasi konseling" : p.kind === "bundle" ? "bundel paket" : "";
 const hay=[p.title,p.description,p.kind,aliases,courseCover(p.title,p.kind,Boolean(p.source_product_key)).label].map(normalize).join(' ');
 return normalize(search).trim().split(/\s+/).every(word=>hay.includes(word));
}

// Recommendations are editorial navigation, not a personality assessment.
export function relatedDigitalProducts(current: CatalogRow, rows: CatalogRow[], limit = 3) {
 const topic = catalogTopic(current);
 const candidates = homeDigitalProducts(rows, rows.length).filter(p => String(p.id) !== String(current.id) && p.slug !== current.slug);
 return candidates
  .map((p,index)=>({p,index,score: (catalogTopic(p)===topic?2:0)+(p.kind===current.kind?1:0)}))
  .sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,limit).map(x=>x.p);
}

// Homepage uses the existing published catalog; no draft or service products.
export function homeDigitalProducts(rows: CatalogRow[], limit = 6) {
 const seen = new Set<string>();
 const ids = new Set<string>();
 return rows.filter(p => {
  if (p.state !== 'published' || p.source_product_key || p.id == null || typeof p.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) || typeof p.title !== 'string' || !p.title.trim() || catalogPrice(p) === null || seen.has(p.slug) || ids.has(String(p.id))) return false;
  seen.add(p.slug); ids.add(String(p.id)); return true;
 }).slice(0, limit);
}

// Unknown prices always follow known prices, in either direction.
export function sortCatalogProducts<T extends CatalogRow>(rows: readonly T[], sort: string): T[] {
 const result = [...rows];
 if (sort === 'title') return result.sort((a,b)=>String(a.title??'').localeCompare(String(b.title??''),'id'));
 if (sort !== 'price' && sort !== 'price-desc') return result;
 return result.sort((a,b)=>{
  const x=catalogPrice(a), y=catalogPrice(b);
  if (x===null) return y===null?0:1;
  if (y===null) return -1;
  return sort==='price' ? x-y : y-x;
 });
}
