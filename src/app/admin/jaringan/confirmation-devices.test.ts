import { expect, it, vi } from 'vitest';
import { listConfirmationDevices, resolveConfirmationDevice } from './confirmation-devices';

vi.mock('@/lib/integration-settings', () => ({
  getIntegrationConfig: async () => ({
    starsender: {
      apiKey: 'primary-secret', businessNumber: '6281234000001', apiUrl: 'https://api.starsender.online/api/send',
      confirmationDevices: [{ id: 'branch', label: 'WA Cabang', phone: '6281234000002', apiKey: 'branch-secret' }],
    },
  }),
}));

it('lists stored senders without exposing keys and resolves only the chosen credential', async () => {
  const devices = await listConfirmationDevices();
  expect(devices).toEqual([
    { id: 'default', label: 'WhatsApp utama', phone: '6281234000001' },
    { id: 'branch', label: 'WA Cabang', phone: '6281234000002' },
  ]);
  expect(await resolveConfirmationDevice('branch')).toMatchObject({ apiKey: 'branch-secret' });
  expect(await resolveConfirmationDevice('unlisted')).toBeNull();
});
