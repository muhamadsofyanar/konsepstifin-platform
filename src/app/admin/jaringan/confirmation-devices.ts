import 'server-only';
import { getIntegrationConfig } from '@/lib/integration-settings';

export type ConfirmationDevice = { id: string; label: string; phone: string };

async function confirmationDevices() {
  const { starsender } = await getIntegrationConfig();
  const devices = [...starsender.confirmationDevices];
  if (starsender.apiKey) {
    devices.unshift({ id: 'default', label: 'WhatsApp utama', phone: starsender.businessNumber, apiKey: starsender.apiKey });
  }
  return { devices, apiUrl: starsender.apiUrl };
}

export async function listConfirmationDevices(): Promise<ConfirmationDevice[]> {
  const { devices } = await confirmationDevices();
  return devices.map(({ id, label, phone }) => ({ id, label, phone }));
}

export async function resolveConfirmationDevice(id: string) {
  const { devices, apiUrl } = await confirmationDevices();
  const device = devices.find(item => item.id === id);
  return device ? { apiUrl, apiKey: device.apiKey } : null;
}
