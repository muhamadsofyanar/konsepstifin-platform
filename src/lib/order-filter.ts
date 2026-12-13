export const orderFilters = {
  all: 'Semua pesanan',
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
export function orderListUrl(filter: OrderFilter, leadId: string, page=1) {
  const query = new URLSearchParams({page:String(page)});
  if (leadId) query.set('leadId',leadId);
  if (filter !== 'all') query.set('doit',filter);
  return '/admin/pesanan?'+query;
}
