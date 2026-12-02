import { NextResponse } from 'next/server';

export function publicInterestErrorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : 'Permintaan belum dapat disimpan.';
  const status = /belum|perlu|minimal|valid|lengkap|pilih|persetujuan|sesuai|promo|aktif|skema|berlaku/i.test(message) ? 400 : 500;
  if (status === 500) console.error('Gagal menyimpan formulir minat.', message);
  return NextResponse.json({
    error: status === 400 ? message : 'Permintaan belum dapat disimpan. Silakan coba kembali.',
  }, { status });
}
