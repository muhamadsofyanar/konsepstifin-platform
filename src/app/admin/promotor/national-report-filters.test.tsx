// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import NationalReportFilters from './national-report-filters';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('clears the previous promoter and loads choices only for the new branch', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({
    promoters: [{ code: 'BKS-HRA-41', name: 'Promotor Bandung' }],
  }));
  vi.stubGlobal('fetch', fetchMock);
  render(<NationalReportFilters branches={['JML-CAB-62', 'BDG-CAB-01']}
    branch="JML-CAB-62" promoter="KHU-ABU-01"
    promoters={[{ code: 'KHU-ABU-01', name: 'Promotor Lama' }]}
    start="2026-11-25" end="2026-12-02" />);
  const promoter = screen.getByLabelText<HTMLSelectElement>('Promotor');
  expect(promoter.value).toBe('KHU-ABU-01');
  fireEvent.change(screen.getByLabelText('Cabang'), { target: { value: 'BDG-CAB-01' } });
  expect(promoter.value).toBe('');
  expect(screen.queryByRole('option', { name: /Promotor Lama/ })).toBeNull();
  await screen.findByRole('option', { name: /Promotor Bandung/ });
  expect(fetchMock).toHaveBeenCalledWith('/api/admin/promotor/report-options?branch=BDG-CAB-01', expect.anything());
  expect(screen.getByLabelText<HTMLInputElement>('Tanggal mulai').value).toBe('2026-11-25');
});
