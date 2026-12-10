import { requireAdminRequest } from '@/lib/admin-request';
import { readAdminJson } from '@/lib/admin-json';
import { getPublicPromoters, setPromoterRegionMapping } from '@/lib/promoter-store';
import { normalizeRegionCodes } from '@/lib/promoter-domain';
import { wilayahCodeExists } from '@/lib/wilayah';

export async function POST(request: Request) {
  if (!await requireAdminRequest(request)) return Response.json({ message: 'Sesi atau origin tidak valid.' }, { status: 403 });
  try {
    const body = await readAdminJson(request);
    if (typeof body.code !== 'string' || !/^[A-Z0-9][A-Z0-9._-]{0,79}$/i.test(body.code.trim()) || !Array.isArray(body.regionCodes) || body.regionCodes.length > 200 || body.regionCodes.some(code => typeof code !== 'string')) throw new Error('Pemetaan tidak valid.');
    const code = body.code.trim().toUpperCase();
    const regionCodes = normalizeRegionCodes(body.regionCodes);
    if (regionCodes.length !== new Set(body.regionCodes).size) throw new Error('Kode wilayah tidak valid.');
    if (!(await getPublicPromoters()).some(promoter => promoter.code === code)) throw new Error('Kode promotor tidak ditemukan.');
    for (const region of regionCodes) if (!await wilayahCodeExists(region)) throw new Error('Kode wilayah tidak ditemukan.');
    return Response.json({ mapping: await setPromoterRegionMapping(code, regionCodes) });
  } catch {
    return Response.json({ message: 'Pemetaan gagal disimpan. Periksa kode promotor dan wilayah.' }, { status: 400 });
  }
}
