/** Aggregate only: never expose participant records to the dashboard. */
export function summarizeBranchTests(rows: readonly {certificateId:string}[], skippedRows:number) {
  return { total: new Set(rows.map(row=>row.certificateId)).size, skippedRows };
}
export function validBranchMonth(value: unknown): value is string {
  return typeof value === 'string' && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value);
}

/** User-entered planning target, not an official assigned quota. */
export function parsePlanningTarget(value: unknown): number | null {
  if (typeof value !== 'string' || !/^[1-9]\d{0,5}$/.test(value)) return null;
  return Number(value);
}
export function targetProgress(actual: number, target: number | null) {
  if (!target || target < 0 || !Number.isFinite(target) || !Number.isFinite(actual) || actual < 0) return null;
  const rounded = Math.round(actual / target * 100);
  return actual < target ? Math.min(99, rounded) : rounded;
}
