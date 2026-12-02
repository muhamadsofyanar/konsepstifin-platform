import { expect, it, vi } from 'vitest';
import { getOfficialBranches } from './stifin-official-branches';

it('reads the grouped official directory and only links the verified operational code', async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ data: [{
    provinsi: 'Jawa Tengah',
    data: [
      { id: '74', nama_cabang: 'STIFIn Cabang Pekalongan', alamat: 'Alamat publik' },
      { id: 61, nama_cabang: 'Cabang lain' },
    ],
  }] }));
  expect(await getOfficialBranches(fetcher)).toEqual([
    { id: '61', name: 'Cabang lain', province: 'Jawa Tengah', address: '', code: null },
    { id: '74', name: 'STIFIn Cabang Pekalongan', province: 'Jawa Tengah', address: 'Alamat publik', code: 'JML-CAB-62' },
  ]);
  expect(fetcher).toHaveBeenCalledWith('https://stifin.com/api/cabang', expect.anything());
});
