/** Bound actual bytes, including requests without Content-Length. */
export async function readBoundedText(request: Request, maxBytes: number): Promise<string> {
  const declared = request.headers.get('content-length');
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > maxBytes)) throw new Error('Data terlalu besar atau ukuran tidak valid.');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Data kosong.');
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) { await reader.cancel(); throw new Error('Data terlalu besar.'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return new TextDecoder('utf-8', {fatal: true}).decode(Buffer.concat(chunks));
}
