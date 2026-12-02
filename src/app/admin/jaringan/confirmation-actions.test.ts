import { beforeEach, expect, it, vi } from 'vitest';
import { getAdminPrincipal } from '@/lib/admin-auth';
import { getTestReportRange } from '@/lib/stifin-branch-report';
import { sendStarSenderDeviceText } from '@/lib/starsender-client';
import { sendConfirmation } from './confirmation-actions';

const { session, device } = vi.hoisted(() => ({
  session: vi.fn(),
  device: { apiKey: 'selected-test-key', apiUrl: 'https://example.test/send' },
}));
vi.mock('@/lib/admin-auth', () => ({ getAdminPrincipal: vi.fn() }));
vi.mock('@/lib/article-store', () => ({ getDatabaseClient: () => session }));
vi.mock('./confirmation-devices', () => ({ resolveConfirmationDevice: async (id: string) => id === 'selected' ? device : null }));
vi.mock('@/lib/stifin-branch-report', async importOriginal => ({
  ...await importOriginal<typeof import('@/lib/stifin-branch-report')>(),
  getTestReportRange: vi.fn(),
}));
vi.mock('@/lib/starsender-client', async importOriginal => ({
  ...await importOriginal<typeof import('@/lib/starsender-client')>(),
  sendStarSenderDeviceText: vi.fn(),
}));

function submit() {
  const form = new FormData();
  form.set('start', '2026-11-25');
  form.set('end', '2026-12-02');
  form.set('certificate', 'BKS-HRA-40-2611-9999');
  form.set('device', 'selected');
  form.set('phone', '081299999999');
  return sendConfirmation({ status: 'idle', message: '' }, form);
}

beforeEach(() => {
  vi.mocked(getAdminPrincipal).mockResolvedValue({ userId: 'admin', email: 'admin@example.test', roles: ['admin'] });
  vi.mocked(getTestReportRange).mockResolvedValue([{
    certificateId: 'BKS-HRA-40-2611-9999', name: 'Klien Uji', phone: '081234000001',
    email: '', birthDate: '2000-01-03', testedOn: '2026-11-06', result: 'Te',
  }]);
  vi.mocked(sendStarSenderDeviceText).mockResolvedValue({ success: true, status: 200, message: '', response: {}, messageId: 'test' });
});

it('sends the first message to the report recipient using the selected sender key', async () => {
  session.mockResolvedValue([]);
  expect(await submit()).toMatchObject({ status: 'success' });
  expect(sendStarSenderDeviceText).toHaveBeenCalledWith(device, '6281234000001', expect.stringContaining('Klien Uji'));
});

it('blocks a client who requested to stop receiving messages', async () => {
  session.mockResolvedValueOnce([{ opted_out_at: new Date() }]);
  expect((await submit()).message).toContain('penghentian');
  expect(sendStarSenderDeviceText).not.toHaveBeenCalled();
});

it('blocks unauthenticated requests before loading client data', async () => {
  vi.mocked(getAdminPrincipal).mockResolvedValue(null);
  expect(await submit()).toMatchObject({ status: 'error' });
  expect(getTestReportRange).not.toHaveBeenCalled();
  expect(sendStarSenderDeviceText).not.toHaveBeenCalled();
});
