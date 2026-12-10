export const landingHeadings = ['Manfaat', 'Untuk siapa', 'Cara mengikuti', 'Pertanyaan umum'] as const;
export function splitLandingCopy(copy: string) {
  const sections: { heading: string; body: string }[] = [{ heading: '', body: '' }];
  for (const line of copy.split(/\r?\n/)) {
    const heading = landingHeadings.find(h => line.trim() === `${h}:`);
    if (heading) sections.push({ heading, body: '' });
    else { const current = sections[sections.length - 1]; current.body += (current.body ? '\n' : '') + line; }
  }
  return sections.map(s => ({ ...s, body: s.body.trim() })).filter(s => s.body);
}
