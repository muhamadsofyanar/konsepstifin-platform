export const orderFilters = {
  all: 'Semua pesanan',
  operational:'Tanpa simulasi',
  simulation:'Hanya simulasi',
  outstanding:'Belum lunas · tanpa simulasi',
  settled:'Lunas terverifikasi · tanpa simulasi',
  doit: 'Semua Doit.id',
  new: 'Menyiapkan tagihan',
  pending: 'Menunggu pembayaran',
  expired: 'Kedaluwarsa',
  paid: 'Lunas di Doit.id',
  review: 'Lunas di Doit.id dengan selisih saldo',
};
export type OrderFilter = keyof typeof orderFilters;
export function parseOrderFilter(value: unknown): OrderFilter | null {
  if (value === undefined) return 'all';
  return typeof value === 'string' && Object.hasOwn(orderFilters,value) ? value as OrderFilter : null;
}
export function orderListUrl(filter: OrderFilter, leadId: string, page=1, q='') {
  const query = new URLSearchParams({page:String(page)});
  if (leadId) query.set('leadId',leadId);
  if (filter !== 'all') query.set('doit',filter);
  if (q) query.set('q',q);
  return '/admin/pesanan?'+query;
}

// Bounded literal search; no wildcard operators or control characters.
export function validOrderSearch(q: string) {
  return q.length <= 128 && /^[\p{L}\p{M}\p{N} @+()._'\u2019-]*$/u.test(q);
}

export type OrderParams = Record<string,string|string[]|undefined>;
export function parseOrderList(params:OrderParams) {
  const filter=parseOrderFilter(params.doit);
  const lead=params.leadId;
  const validLead=typeof lead==='string' && /^[1-9]\d*$/.test(lead) && Number.isSafeInteger(Number(lead));
  const q=typeof params.q==='string'?params.q.trim():'';
  const raw=typeof params.page==='string'?Number(params.page):1;
  const page=Number.isSafeInteger(raw)&&raw>0?Math.min(raw,100000):1;
  let error='';
  if(!filter) error='Filter Doit.id tidak valid. Pilih ulang status tagihan.';
  else if(lead!==undefined&&!validLead) error='ID lead tidak valid. Buka kembali pesanan melalui CRM.';
  else if(Array.isArray(params.q)||!validOrderSearch(q))
    error='Masukkan satu nomor pesanan, nama, email, nomor WhatsApp atau nama produk (maksimal 128 karakter, tanpa wildcard).';
  return {page,filter:filter??'all',leadId:validLead?lead:'',q:error?'':q,error};
}
