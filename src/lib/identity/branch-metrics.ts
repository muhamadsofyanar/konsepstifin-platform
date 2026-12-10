/** Aggregate only: never expose participant records to the dashboard. */
export function summarizeBranchTests(rows: readonly {certificateId:string}[], skippedRows:number) {
  return { total: new Set(rows.map(row=>row.certificateId)).size, skippedRows };
}
export function validBranchMonth(value: unknown): value is string {
  return typeof value === 'string' && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value);
}
