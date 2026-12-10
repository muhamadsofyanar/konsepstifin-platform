import { requireAdminRequest } from '@/lib/admin-request';
import { readAdminJson } from '@/lib/admin-json';
import { setServiceCoverageOverride } from '@/lib/service-coverage-store';

export async function POST(request: Request) {
  if (!await requireAdminRequest(request)) {
    return Response.json({ message: 'Sesi tidak valid.' }, { status: 401 });
  }

  try {
    const body = await readAdminJson(request) as {
      regionCode?: unknown;
      serviceable?: unknown;
      evidenceNote?: unknown;
    };
    if (typeof body.serviceable !== 'boolean' || typeof body.regionCode !== 'string' || typeof body.evidenceNote !== 'string') {
      return Response.json({ message: 'Data cakupan tidak valid.' }, { status: 400 });
    }
    const coverage = await setServiceCoverageOverride({
      regionCode: String(body.regionCode ?? ''),
      serviceable: body.serviceable,
      evidenceNote: String(body.evidenceNote ?? ''),
    });
    return Response.json({ coverage });
  } catch (error) {
    return Response.json({
      message: error instanceof Error ? error.message : 'Cakupan layanan gagal disimpan.',
    }, { status: 400 });
  }
}
