export const acquisitionFields = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
];
export function acquisition(value: unknown) {
  const raw = (typeof value === "object" && value ? value : {}) as Record<
    string,
    unknown
  >;
  return Object.fromEntries(
    acquisitionFields
      .map((key) => [
        key,
        String(raw[key] || "")
          .replace(/[^\p{L}\p{N} ._-]/gu, "")
          .slice(0, 72),
      ])
      .filter(([, v]) => v),
  );
}
export function readAcquisition(cookie?: string) {
  try {
    return acquisition(JSON.parse(cookie || "{}"));
  } catch {
    return {};
  }
}
