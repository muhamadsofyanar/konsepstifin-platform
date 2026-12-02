import 'server-only';
import { NETWORK_BRANCH } from './network-domain';

type TestResult = {
  certificateId: string;
  name: string;
  phone: string;
  email: string;
  birthDate: string;
  testedOn: string;
  result: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function field(row: Record<string, unknown>, key: string) {
  return typeof row[key] === 'string' ? row[key].trim() : '';
}

export function currentBranchReportMonth(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit',
  }).format(now);
}

export const isBranchReportMonth = (value: unknown): value is string =>
  typeof value === 'string' && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value);

export async function getBranchTestReport(month: string, fetcher = fetch): Promise<TestResult[]> {
  if (!isBranchReportMonth(month)) throw new Error('Periode laporan tidak valid.');
  const [year, monthNumber] = month.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const base = (process.env.STIFIN_API_BASE || 'https://apro.stifin.id/api').replace(/\/+$/, '');
  const url = new URL(`${base}/print/repHasCab/1/${year}-${monthNumber}-1/${year}-${monthNumber}-${lastDay}/${NETWORK_BRANCH.code}`);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Konfigurasi API STIFIn tidak valid.');

  const headers = new Headers({ Accept: 'application/json' });
  const authHeader = process.env.STIFIN_API_AUTH_HEADER;
  const authValue = process.env.STIFIN_API_AUTH_VALUE;
  if (authHeader && authValue) headers.set(authHeader, authValue);
  const timeout = Math.max(5000, Math.min(60000, Number(process.env.STIFIN_API_TIMEOUT_MS) || 15000));
  const response = await fetcher(url, { headers, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(timeout) });
  if (!response.ok) throw new Error('API laporan STIFIn tidak tersedia.');
  const payload: unknown = await response.json();
  if (!isRecord(payload) || payload.Pesan !== 'Success' || !Array.isArray(payload.data)) {
    throw new Error('Format laporan STIFIn tidak valid.');
  }

  const results = new Map<string, TestResult>();
  for (const row of payload.data) {
    if (!isRecord(row)) throw new Error('Baris laporan STIFIn tidak valid.');
    const certificateId = field(row, 'KodeID').toUpperCase();
    const name = field(row, 'Nama');
    if (!/^[A-Z]{3}-[A-Z]{3}-\d{2}-\d{4}-\d{4}$/.test(certificateId) || !name) {
      throw new Error('Data peserta pada laporan STIFIn tidak valid.');
    }
    const birthDate = field(row, 'TglLahir');
    results.set(certificateId, {
      certificateId, name, phone: field(row, 'Phone'), email: field(row, 'Email'),
      birthDate: birthDate === '0000-00-00' ? '' : birthDate,
      testedOn: field(row, 'TglTes'), result: field(row, 'KetHasil'),
    });
  }
  return [...results.values()];
}
