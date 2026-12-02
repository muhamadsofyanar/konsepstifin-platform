import { afterEach, expect, it, vi } from 'vitest';
import { getIntegrationConfig, saveIntegrationSettings } from './integration-settings';

const database = vi.hoisted(() => ({ row: null as null | Record<string, string> }));
vi.mock('postgres', () => ({
  default: () => {
    const sql = async (query: TemplateStringsArray, ...args: string[]) => {
      if (query[0].startsWith('SELECT iv')) return database.row ? [database.row] : [];
      if (query[0].includes('INSERT INTO platform_integrations')) {
        const [iv, ciphertext, auth_tag] = args;
        database.row = { iv, ciphertext, auth_tag };
      }
      return [];
    };
    return Object.assign(sql, { begin: (work: (tx: typeof sql) => Promise<void>) => work(sql) });
  },
}));

afterEach(() => { database.row = null; vi.unstubAllEnvs(); });

const actor = '00000000-0000-4000-8000-000000000001';
const device = { id: '00000000-0000-4000-8000-000000000002', label: 'WA Cabang', phone: '081234000002' };

it('encrypts device keys, redacts them from settings, preserves blank edits, and rotates on replacement', async () => {
  vi.stubEnv('DATABASE_URL', 'postgres://test@localhost/test');
  const save = (entry: object) => saveIntegrationSettings(actor, { starsender: { confirmationDevices: [entry] } });
  const saved = await save({ ...device, apiKey: 'first-secret' });
  expect(saved.starsender.confirmationDevices).toEqual([{ ...device, phone: '6281234000002' }]);
  expect(JSON.stringify(database.row)).not.toContain('first-secret');
  await save({ ...device, label: 'WA Cabang Baru' });
  expect((await getIntegrationConfig()).starsender.confirmationDevices[0].apiKey).toBe('first-secret');
  await save({ ...device, apiKey: 'second-secret' });
  expect((await getIntegrationConfig()).starsender.confirmationDevices[0].apiKey).toBe('second-secret');
  await saveIntegrationSettings(actor, { starsender: { confirmationDevices: [] } });
  expect((await getIntegrationConfig()).starsender.confirmationDevices).toEqual([]);
});

it('counts the main device toward the limit of 20', async () => {
  vi.stubEnv('DATABASE_URL', 'postgres://test@localhost/test');
  vi.stubEnv('STARSENDER_API_KEY', 'main-secret');
  const confirmationDevices = Array.from({ length: 20 }, (_, i) => ({
    ...device, id: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
    phone: String(6281234000010 + i), apiKey: `secret-${i}`,
  }));
  await expect(saveIntegrationSettings(actor, { starsender: { confirmationDevices } })).rejects.toThrow('Maksimal 20');
});
