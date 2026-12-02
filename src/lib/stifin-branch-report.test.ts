import { expect, it, vi } from 'vitest';
import { currentBranchReportMonth, getBranchTestReport, getTestReportRange, loadTestReportRange } from './stifin-branch-report';

it('requests the documented branch report and preserves leading zeroes in client phones', async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
    Pesan: 'Success',
    total: 1,
    data: [{
      KodeID: 'BKS-HRA-40-2611-9999', Nama: 'Peserta Uji', Phone: '081234000001',
      Email: 'peserta@example.test', TglLahir: '2000-01-03', TglTes: '2026-11-06',
      KetHasil: 'Te', VoucherID: 'unused',
    }],
  }));
  expect(await getBranchTestReport('2026-11', fetcher)).toEqual([{
    certificateId: 'BKS-HRA-40-2611-9999', name: 'Peserta Uji', phone: '081234000001',
    email: 'peserta@example.test', birthDate: '2000-01-03', testedOn: '2026-11-06', result: 'Te',
  }]);
  const [url, init] = fetcher.mock.calls[0];
  expect(String(url)).toBe('https://apro.stifin.id/api/print/repHasCab/1/2026-11-1/2026-11-30/JML-CAB-62');
  expect(init).toMatchObject({ cache: 'no-store', redirect: 'error' });
});

it('uses the Jakarta calendar and rejects a promoter list', async () => {
  expect(currentBranchReportMonth(new Date('2026-11-30T18:00:00Z'))).toBe('2026-12');
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
    Pesan: 'Success', data: [{ KodeID: 'BKS-HRA-40', Nama: 'Promotor Uji' }],
  }));
  await expect(getBranchTestReport('2026-11', fetcher)).rejects.toThrow('Data peserta');
});

it('requests one cross-month period for the selected branch and rejects invalid dates before fetching', async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ Pesan: 'Success', data: [] }));
  await expect(getTestReportRange('2026-11-25', '2026-12-02', 'BDG-CAB-01', fetcher)).resolves.toEqual([]);
  expect(String(fetcher.mock.calls[0][0])).toContain('/print/repHasCab/1/2026-11-25/2026-12-2/BDG-CAB-01');
  await expect(getTestReportRange('2026-11-31', '2026-12-02', 'BDG-CAB-01', fetcher)).rejects.toThrow('Rentang tanggal');
  await expect(getTestReportRange('2026-12-02', '2026-11-25', 'BDG-CAB-01', fetcher)).rejects.toThrow('Rentang tanggal');
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it('keeps valid results when individual branch report rows are invalid', async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
    Pesan: 'Success',
    data: [null, { KodeID: 'TGS-GEN-55-2408-0007', Nama: 'Peserta Uji' }, { KodeID: 'invalid' }],
  }));
  await expect(loadTestReportRange('2024-08-01', '2024-08-31', 'TGS-CAB-03', fetcher)).resolves.toMatchObject({
    rows: [{ certificateId: 'TGS-GEN-55-2408-0007', name: 'Peserta Uji' }],
    skippedRows: 2,
  });
});
