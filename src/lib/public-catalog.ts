import { courseCover } from './course-cover';
export type CatalogRow = Record<string, unknown>;
export function catalogTopic(p: CatalogRow) { return courseCover(p.title,p.kind,Boolean(p.source_product_key)).theme; }
export function catalogPrice(p: CatalogRow): number | null {
 const raw=p.price;
 if ((typeof raw !== 'number' && typeof raw !== 'string') || String(raw).trim()==='') return null;
 const n=Number(raw);
 return Number.isSafeInteger(n)&&n>=0&&!(p.source_product_key&&n===0)?n:null;
}
export function catalogSearch(p: CatalogRow, search: string) {
 const normalize=(s:unknown)=>String(s??'').normalize('NFKC').toLocaleLowerCase('id');
 const hay=[p.title,p.description,p.kind,courseCover(p.title,p.kind,Boolean(p.source_product_key)).label].map(normalize).join(' ');
 return normalize(search).trim().split(/\s+/).every(word=>hay.includes(word));
}
