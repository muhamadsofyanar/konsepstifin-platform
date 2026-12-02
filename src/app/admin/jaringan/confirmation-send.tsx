'use client';

import { useActionState } from 'react';
import type { ConfirmationDevice } from './confirmation-devices';
import { sendConfirmation } from './confirmation-actions';

export default function ConfirmationSend({ start, end, certificateId, devices }: {
  start: string; end: string; certificateId: string; devices: ConfirmationDevice[];
}) {
  const [state, action, pending] = useActionState(sendConfirmation, { status: 'idle' as const, message: '' });
  return <form action={action}>
    <input type="hidden" name="start" value={start} />
    <input type="hidden" name="end" value={end} />
    <input type="hidden" name="certificate" value={certificateId} />
    <label>Nomor pengirim <select name="device" required defaultValue={devices.length === 1 ? devices[0].id : ''}>
      {devices.length > 1 && <option value="" disabled>Pilih nomor</option>}
      {devices.map(device => <option key={device.id} value={device.id}>
        {device.phone ? `${device.label} (+${device.phone})` : device.label}
      </option>)}
    </select></label>
    <button type="submit" disabled={pending || state.status === 'success'}>
      {pending ? 'Mengirim…' : 'Kirim via StarSender'}
    </button>
    {state.message && <span role={state.status === 'error' ? 'alert' : 'status'}>{state.message}</span>}
  </form>;
}
