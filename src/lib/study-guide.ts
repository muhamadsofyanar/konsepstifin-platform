import cases from "./study-cases.json";
import preparation from "./service-preparation.json";
export type StudyCase = (typeof cases)["persiapan-wsl-1"];
const casesBySlug = new Map(Object.entries(cases));
const services = new Map(Object.entries(preparation));
export function studyCase(slug: unknown) {
  return casesBySlug.get(String(slug));
}
export function prepareService(key: unknown) {
  return services.get(String(key));
}

// Keep the published sequence, including any repeated module after another block.
export function chapters(rows: readonly Record<string, unknown>[]) {
  const groups: { name: string; lessons: string[] }[] = [];
  for (const row of rows) {
    const name = String(row.module ?? "").trim() || "Materi";
    if (groups.at(-1)?.name !== name) groups.push({ name, lessons: [] });
    groups[groups.length - 1].lessons.push(String(row.title));
  }
  return groups;
}
