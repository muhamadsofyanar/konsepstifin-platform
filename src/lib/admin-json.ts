import { readBoundedText } from './bounded-body.ts';

export async function readAdminJson(request: Request, maxBytes = 16384): Promise<Record<string, unknown>> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') throw new Error('Gunakan JSON.');
  const value = JSON.parse(await readBoundedText(request, maxBytes));
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Data tidak valid.');
  return value;
}
