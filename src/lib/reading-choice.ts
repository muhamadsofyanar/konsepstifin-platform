export const choices = [
  "",
  "untested",
  "tested",
  "Si",
  "Se",
  "Ti",
  "Te",
  "Ii",
  "Ie",
  "Fi",
  "Fe",
  "In",
];
export function validChoice(district: string, choice: string) {
  return (
    district.length <= 100 && district.length !== 1 && choices.includes(choice)
  );
}
export function typeMatches(title: string, term: string) {
  const q = term.toLowerCase().trim();
  return choices.slice(3).some((c) => c.toLowerCase() === q)
    ? title.toLowerCase().includes("(" + q + ")")
    : title.toLowerCase().includes(q);
}
