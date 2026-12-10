// A successful HTTP status alone does not confirm a learning mutation.
export function learningResponse(body: unknown, ok: boolean, mutation = false): Record<string, unknown> {
 const data = body && typeof body === 'object' && !Array.isArray(body) ? body as Record<string, unknown> : null;
 if (!ok || !data || (mutation && (!Object.hasOwn(data, 'result') || data.result == null))) {
  throw new Error(typeof data?.message === 'string' && data.message.trim() ? data.message : mutation ? 'Hasil permintaan belum dapat dikonfirmasi. Periksa status sebelum mengulang.' : 'Layanan belum dapat diakses. Silakan coba kembali.');
 }
 return data;
}
