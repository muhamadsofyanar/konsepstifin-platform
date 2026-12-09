/** Only aggregate numeric business data may be sent to the AI provider. */
export function summarizeActivity(rows: readonly Record<string, unknown>[]) {
  if (!rows.length) throw new Error('Data laporan belum tersedia.');
  const totals = { leads: 0, orders: 0, netPayments: 0 };
  for (const row of rows) {
    const values = [row.leads, row.orders, row.amount].map(Number);
    if (values.some(v => !Number.isFinite(v)) || values[0] < 0 || values[1] < 0) throw new Error('Data laporan tidak valid.');
    totals.leads += values[0]; totals.orders += values[1]; totals.netPayments += values[2];
  }
  return { days: rows.length, ...totals, note: 'Pesanan mencakup draf; jumlah lead dan pesanan bukan kohort yang sama. Pembayaran bersih bukan laba.' };
}
