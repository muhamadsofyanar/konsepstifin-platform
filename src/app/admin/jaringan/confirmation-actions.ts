'use server';

import { getAdminPrincipal } from '@/lib/admin-auth';
import { getDatabaseClient } from '@/lib/article-store';
import { getBranchTestReport, isBranchReportMonth } from '@/lib/stifin-branch-report';
import { sendStarSenderDeviceText } from '@/lib/starsender-client';
import { resolveConfirmationDevice } from './confirmation-devices';
import { confirmationDraft } from './confirmation-draft';

type SendState = { status: 'idle' | 'success' | 'error'; message: string };

export async function sendConfirmation(_previous: SendState, form: FormData): Promise<SendState> {
  const error = (message: string): SendState => ({ status: 'error', message });
  if (!await getAdminPrincipal()) return error('Masuk sebagai admin untuk mengirim pesan.');
  const month = form.get('month');
  const certificate = form.get('certificate');
  const deviceId = form.get('device');
  if (!isBranchReportMonth(month) || typeof certificate !== 'string'
    || !/^[A-Z]{3}-[A-Z]{3}-\d{2}-\d{4}-\d{4}$/.test(certificate) || typeof deviceId !== 'string') {
    return error('Periksa periode, kode sertifikat, dan nomor pengirim.');
  }
  try {
    const device = await resolveConfirmationDevice(deviceId);
    if (!device) return error('Nomor pengirim tidak tersedia.');
    const row = (await getBranchTestReport(month)).find(item => item.certificateId === certificate);
    const draft = row && confirmationDraft(row);
    if (!draft) return error('Hasil tes atau nomor klien tidak tersedia.');
    const sql = getDatabaseClient();
    const [session] = await sql`
      SELECT opted_out_at, last_inbound_at >= now() - interval '24 hours' AS active
      FROM whatsapp_inbound_sessions WHERE phone_e164 = ${draft.number}
    `;
    if (session?.opted_out_at) return error('Klien meminta penghentian pesan.');
    if (!session?.active) return error('Klien perlu mengirim pesan dalam 24 jam terakhir.');
    const result = await sendStarSenderDeviceText(device, draft.number, draft.message);
    return result.success
      ? { status: 'success', message: 'Pesan diterima StarSender.' }
      : error('StarSender tidak menerima pesan. Periksa status perangkat pengirim.');
  } catch {
    return error('Status pengiriman tidak dapat dipastikan. Periksa riwayat StarSender sebelum mencoba lagi.');
  }
}
