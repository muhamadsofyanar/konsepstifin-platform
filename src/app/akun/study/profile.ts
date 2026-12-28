const profiles = new Map([
  ["Si", "Sensing Introvert"],
  ["Se", "Sensing Extrovert"],
  ["Ti", "Thinking Introvert"],
  ["Te", "Thinking Extrovert"],
  ["Ii", "Intuiting Introvert"],
  ["Ie", "Intuiting Extrovert"],
  ["Fi", "Feeling Introvert"],
  ["Fe", "Feeling Extrovert"],
  ["In", "Insting"],
]);
export function readingProfile(code: string) {
  return profiles.get(code);
}
