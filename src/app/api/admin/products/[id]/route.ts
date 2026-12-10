import { requireAdminRequest } from '@/lib/admin-request';
import { readAdminJson } from '@/lib/admin-json';
import { updateManagedProduct } from '@/lib/product-store';

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!await requireAdminRequest(request)) return Response.json({ message: 'Sesi tidak valid.' }, { status: 401 });
  try {
    const { id } = await context.params;
    if (!Number.isSafeInteger(Number(id)) || Number(id) <= 0) throw new Error('ID produk tidak valid.');
    return Response.json({ product: await updateManagedProduct(Number(id), await readAdminJson(request, 262144)) });
  } catch (error) {
    return Response.json({ message: error instanceof Error ? error.message : 'Produk gagal disimpan.' }, { status: 400 });
  }
}
