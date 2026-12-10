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

export function branchReportMonthRange(month: string) {
  if (!isBranchReportMonth(month)) throw new Error('Periode laporan tidak valid.');
  const [year, number] = month.split('-').map(Number);
  const last = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return { start: `${month}-01`, end: `${month}-${last}` };
}

function validReportDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(value);
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value;
}

export function validReportRange(start: unknown, end: unknown): boolean {
  return validReportDay(start) && validReportDay(end) && start <= end;
}

export async function getBranchTestReport(month: string, fetcher = fetch): Promise<TestResult[]> {
  const { start, end } = branchReportMonthRange(month);
  return getTestReportRange(start, end, NETWORK_BRANCH.code, fetcher);
}

export async function getTestReportRange(start: string, end: string, branch: string = NETWORK_BRANCH.code, fetcher = fetch): Promise<TestResult[]> {
  return (await loadTestReportRange(start, end, branch, fetcher)).rows;
}

export async function loadTestReportRange(start: string, end: string, branch: string = NETWORK_BRANCH.code, fetcher = fetch) {
  if (!validReportRange(start, end)) throw new Error('Rentang tanggal tidak valid.');
  if (!/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(branch) || branch.length > 80) throw new Error('Kode cabang tidak valid.');
  const apiDate = (date: string) => date.split('-').map(Number).join('-');
  const base = (process.env.STIFIN_API_BASE || 'https://apro.stifin.id/api').replace(/\/+$/, '');
  const url = new URL(`${base}/print/repHasCab/1/${apiDate(start)}/${apiDate(end)}/${branch}`);
  if (url.protocol !== 'https:' || url.hostname !== 'apro.stifin.id' || url.port || url.username || url.password || url.search || url.hash) throw new Error('Konfigurasi API STIFIn tidak valid.');

  const headers = new Headers({ Accept: 'application/json' });
  const authHeader = process.env.STIFIN_API_AUTH_HEADER;
  const authValue = process.env.STIFIN_API_AUTH_VALUE;
  if (Boolean(authHeader) !== Boolean(authValue)) throw new Error('Konfigurasi autentikasi STIFIn tidak lengkap.');
  if (authHeader && authValue) headers.set(authHeader, authValue);
  const timeout = Math.max(5000, Math.min(60000, Number(process.env.STIFIN_API_TIMEOUT_MS) || 15000));
  const response = await fetcher(url, { headers, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(timeout) });
  if (!response.ok) throw new Error('API laporan STIFIn tidak tersedia.');
  const payload: unknown = await response.json();
  if (!isRecord(payload) || payload.Pesan !== 'Success' || !Array.isArray(payload.data)) {
    throw new Error('Format laporan STIFIn tidak valid.');
  }

  const results = new Map<string, TestResult>();
  let skippedRows = 0;
  for (const row of payload.data) {
    if (!isRecord(row)) {
      skippedRows++;
      continue;
    }
    const certificateId = field(row, 'KodeID').toUpperCase();
    const name = field(row, 'Nama');
    if (!/^[A-Z]{3}-[A-Z]{3}-\d{2}-\d{4}-\d{4}$/.test(certificateId) || !name) {
      skippedRows++;
      continue;
    }
    const birthDate = field(row, 'TglLahir');
    results.set(certificateId, {
      certificateId, name, phone: field(row, 'Phone'), email: field(row, 'Email'),
      birthDate: birthDate === '0000-00-00' ? '' : birthDate,
      testedOn: field(row, 'TglTes'), result: field(row, 'KetHasil'),
    });
  }
  if (skippedRows > 0 && results.size === 0) {
    throw new Error('Data peserta pada laporan STIFIn tidak valid.');
  }
  return { rows: [...results.values()], skippedRows };
}
