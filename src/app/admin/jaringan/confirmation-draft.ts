import 'server-only';
import { normalizeWhatsAppNumber } from '@/lib/starsender-client';

const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'UTC' });
const unrecorded = 'Belum tercatat';

function displayDate(value: string) {
  const date = new Date(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')
    || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return unrecorded;
  return dateFormatter.format(date);
}

export function confirmationDraft({ phone, name, birthDate, email, testedOn }: {
  phone: string; name: string; birthDate: string; email: string; testedOn: string;
}) {
  if (!/^\+?[0-9 ()\s-]+$/.test(phone)) return null;
  let number: string;
  try {
    number = normalizeWhatsAppNumber(phone);
  } catch {
    return null;
  }
  if (!/^[1-9]\d{8,14}$/.test(number)) return null;
  const message = [
    'Halo, kami dari KonsepSTIFIn. Sebelum sertifikat dicetak, mohon cek data berikut.',
    [
      `*Nama lengkap:* ${name}`,
      `*Tanggal lahir:* ${displayDate(birthDate)}`,
      `*Email:* ${/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : unrecorded}`,
      `*Nomor HP:* ${phone}`,
      `*Domisili (kota/kabupaten):* ${unrecorded}`,
      `*Tanggal tes:* ${displayDate(testedOn)}`,
    ].join('\n'),
    'Jika data yang tercantum sudah benar, cukup balas *Sudah benar*. Mohon sertakan domisili (kota/kabupaten) dan tuliskan data lain yang perlu dikoreksi atau dilengkapi.',
    'Terima kasih.',
  ].join('\n\n');
  return { number, message };
}
