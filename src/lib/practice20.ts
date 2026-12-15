import data from "./practice20.json";
export function practiceFor(title: unknown) {
  const key = String(title).trim();
  return Object.hasOwn(data, key) ? data[key as keyof typeof data] : null;
}
