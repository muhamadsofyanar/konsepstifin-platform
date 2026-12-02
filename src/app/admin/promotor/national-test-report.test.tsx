import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { loadTestReportRange } from '@/lib/stifin-branch-report';
import NationalTestReport from './national-test-report';

vi.mock('@/lib/promoter-source', () => ({
  loadPromoterSnapshot: async () => ({ promoters: [
    { code: 'BKS-HRA-40', name: 'Promotor Uji', branchCode: 'BDG-CAB-01' },
    { code: 'KHU-ABU-01', name: 'Cabang Lain', branchCode: 'JML-CAB-62' },
  ] }),
}));

vi.mock('@/lib/stifin-branch-report', async importOriginal => ({
  ...await importOriginal<typeof import('@/lib/stifin-branch-report')>(),
  loadTestReportRange: vi.fn(),
}));

it('calls only the selected branch, then filters its results by certificate promoter code', async () => {
  const first = {
    certificateId: 'BKS-HRA-40-2612-0001', name: 'Peserta Satu', phone: '', email: '',
    birthDate: '', testedOn: '2026-12-01', result: 'Te',
  };
  vi.mocked(loadTestReportRange).mockResolvedValue({ skippedRows: 2, rows: [
    first, { ...first, name: 'Peserta Dua', certificateId: 'KHU-ABU-01-2612-0002' },
  ] });
  const html = renderToStaticMarkup(await NationalTestReport({
    branch: 'BDG-CAB-01', promoter: 'BKS-HRA-40', start: '2026-11-25', end: '2026-12-02',
  }));
  expect(loadTestReportRange).toHaveBeenCalledWith('2026-11-25', '2026-12-02', 'BDG-CAB-01');
  expect(html).toContain('2 baris laporan cabang dilewati');
  expect(html).toContain('Peserta Satu');
  expect(html).toContain('JML-CAB-62');
  expect(html).toContain('Promotor Uji');
  expect(html).not.toContain('Cabang Lain');
  expect(html).not.toContain('Peserta Dua');
});

it('renders the requested page with continuous numbering and preserves the branch and dates', async () => {
  const rows = Array.from({ length: 26 }, (_, index) => ({
    certificateId: `BKS-HRA-40-2612-${String(index + 1).padStart(4, '0')}`,
    name: `Peserta ${index + 1}`, phone: '', email: '', birthDate: '', testedOn: '2026-12-01', result: 'Te',
  }));
  vi.mocked(loadTestReportRange).mockResolvedValue({ rows, skippedRows: 0 });
  const html = renderToStaticMarkup(await NationalTestReport({
    branch: 'BDG-CAB-01', promoter: 'BKS-HRA-40', start: '2026-11-25', end: '2026-12-02', page: '2',
  }));
  expect(html).toContain('<td>26</td><td>Peserta 26</td>');
  expect(html).not.toContain('Peserta 25');
  expect(html).toContain('laporanCabang=BDG-CAB-01&amp;laporanPromotor=BKS-HRA-40&amp;mulai=2026-11-25&amp;akhir=2026-12-02&amp;halamanLaporan=1');
});
