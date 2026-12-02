import 'server-only';
import { NETWORK_BRANCH } from './network-domain';

type OfficialBranch = {
  id: string;
  name: string;
  province: string;
  address: string;
  code: string | null;
};

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : {};
}

function field(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

export async function getOfficialBranches(fetcher = fetch): Promise<OfficialBranch[]> {
  const response = await fetcher('https://stifin.com/api/cabang', {
    headers: { Accept: 'application/json' },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error('Direktori cabang STIFIn tidak tersedia.');
  const source = record(await response.json()).data;
  if (!Array.isArray(source)) throw new Error('Format direktori cabang STIFIn tidak valid.');

  const branches = new Map<string, OfficialBranch>();
  for (const entry of source) {
    const group = record(entry);
    if (!Array.isArray(group.data)) continue;
    for (const item of group.data) {
      const row = record(item);
      const id = typeof row.id === 'number' ? String(row.id) : field(row.id);
      const name = field(row.nama_cabang);
      if (!id || !name) continue;
      const province = field(row.provinsi) || field(group.provinsi);
      // The public directory ID and operational branch code are separate identifiers.
      const code = id === '74' && /^stifin cabang pekalongan$/i.test(name) ? NETWORK_BRANCH.code : null;
      branches.set(id, { id, name, province, address: field(row.alamat), code });
    }
  }
  if (source.length && !branches.size) throw new Error('Format direktori cabang STIFIn tidak valid.');
  return [...branches.values()].sort((a, b) => a.province.localeCompare(b.province, 'id') || a.name.localeCompare(b.name, 'id'));
}
