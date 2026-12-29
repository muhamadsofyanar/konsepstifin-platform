export const goals = [
  "Parenting",
  "Pendidikan",
  "Karier",
  "Keluarga",
  "Bisnis",
  "Pengembangan diri",
  "Promotor",
];
export function dayWib(now = Date.now()) {
  return new Date(now + 25200000).toISOString().slice(0, 10);
}
export type Mark = { kind: string; target: string; value: string };
export function validMark(
  input: Record<string, unknown>,
  day = dayWib(),
): Mark | null {
  const { kind, target, value } = input;
  if (
    Object.keys(input).length !== 3 ||
    typeof kind !== "string" ||
    typeof target !== "string" ||
    typeof value !== "string" ||
    value.includes("\0")
  )
    return null;
  const flag = value === "" || value === "1";
  const numeric = /^[1-9]\d{0,14}$/.test(target);
  const valid =
    kind === "goal"
      ? (target === "primary" && (value === "" || goals.includes(value))) ||
        (["reminder", "metrics"].includes(target) && flag)
      : kind === "daily"
        ? target === day && flag
        : kind === "step"
          ? /^[1-8]$/.test(target) && flag
          : numeric &&
            (kind === "favorite" || kind === "read"
              ? flag
              : kind === "page"
                ? value === "" || /^[1-9]\d{0,4}$/.test(value)
                : kind === "note" && value.length <= 2000);
  return valid ? { kind, target, value } : null;
}
