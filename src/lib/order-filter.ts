export const orderFilters = {
  all: 'Semua pesanan',
  operational:'Tanpa simulasi',
  simulation:'Hanya simulasi',
  outstanding:'Belum lunas · tanpa simulasi',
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
  else if(Array.isArray(params.q)||!/^[A-Za-z0-9._-]{0,128}$/.test(q))
    error='Gunakan satu nomor pesanan atau ID Doit.id dengan maksimal 128 karakter berupa huruf, angka, titik, garis bawah atau tanda hubung.';
  return {page,filter:filter??'all',leadId:validLead?lead:'',q:error?'':q,error};
}
