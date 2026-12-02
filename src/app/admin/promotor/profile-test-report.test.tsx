import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { loadTestReportRange } from '@/lib/stifin-branch-report';
import ProfileTestReport from './profile-test-report';

vi.mock('@/lib/stifin-branch-report', async importOriginal => ({
  ...await importOriginal<typeof import('@/lib/stifin-branch-report')>(),
  loadTestReportRange: vi.fn(),
}));

const profile = { path: '/admin/promotor/profil/BKS-HRA-40', branch: 'JML-CAB-62', promoter: 'BKS-HRA-40' };

it('loads a profile without requesting test records until dates are submitted', async () => {
  const html = renderToStaticMarkup(await ProfileTestReport({ ...profile, params: {} }));
  expect(html).toContain('Tanggal mulai');
  expect(loadTestReportRange).not.toHaveBeenCalled();
});

it('pages results for the selected promoter and preserves the chosen period', async () => {
  const records = Array.from({ length: 26 }, (_, index) => ({
    certificateId: `BKS-HRA-40-2612-${String(index + 1).padStart(4, '0')}`,
    name: `Peserta ${index + 1}`, phone: '', email: '', birthDate: '', testedOn: '2026-12-01', result: 'Te',
  }));
  vi.mocked(loadTestReportRange).mockResolvedValue({ skippedRows: 2, rows: [
    ...records, { ...records[0], certificateId: 'KHU-ABU-01-2612-0001', name: 'Peserta Cabang Lain' },
  ] });
  const html = renderToStaticMarkup(await ProfileTestReport({
    ...profile, params: { mulai: '2026-11-25', akhir: '2026-12-02', halaman: '2' },
  }));
  expect(loadTestReportRange).toHaveBeenCalledWith('2026-11-25', '2026-12-02', 'JML-CAB-62');
  expect(html).toContain('2 baris laporan cabang dilewati');
  expect(html).toContain('<td>26</td><td>Peserta 26</td>');
  expect(html).not.toContain('Peserta 25');
  expect(html).not.toContain('Peserta Cabang Lain');
  expect(html).toContain('mulai=2026-11-25&amp;akhir=2026-12-02&amp;halaman=1');
});
