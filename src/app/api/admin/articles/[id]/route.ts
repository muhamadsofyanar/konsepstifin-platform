import { readAdminJson } from '@/lib/admin-json';
import { requireAdminRequest } from '@/lib/admin-request';
import { deleteArticle, updateArticle, validateArticleInput } from '@/lib/article-store';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await requireAdminRequest(request)) return Response.json({ message: 'Sesi atau asal permintaan tidak valid.' }, { status: 403 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return Response.json({ message: 'ID artikel tidak valid.' }, { status: 400 });
  try {
    const article = await updateArticle(id, validateArticleInput(await readAdminJson(request, 2097152)));
    if (!article) return Response.json({ message: 'Artikel tidak ditemukan.' }, { status: 404 });
    return Response.json({ article });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Artikel gagal diperbarui.';
    const status = message.includes('duplicate key') ? 409 : 400;
    return Response.json({ message: status === 409 ? 'Slug sudah digunakan artikel lain.' : message }, { status });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await requireAdminRequest(request)) return Response.json({ message: 'Sesi atau asal permintaan tidak valid.' }, { status: 403 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return Response.json({ message: 'ID artikel tidak valid.' }, { status: 400 });
  try {
    if (!await deleteArticle(id)) return Response.json({ message: 'Artikel tidak ditemukan.' }, { status: 404 });
    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);
    return Response.json({ message: 'Artikel gagal dihapus.' }, { status: 500 });
  }
}

