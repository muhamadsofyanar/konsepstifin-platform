'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { RegisteredMember } from '@/lib/operations-service';

const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' });

export default function MemberDirectory({ members, isOwner }: {
  members: RegisteredMember[] | null; isOwner: boolean;
}) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null);
  const query = search.trim().toLowerCase();
  const matches = members?.filter(member => member.email.toLowerCase().includes(query)
    || member.alias?.toLowerCase().includes(query));

  async function activate(member: RegisteredMember) {
    setBusy(member.id);
    setNotice(null);
    try {
      const response = await fetch('/api/admin/accounts/affiliate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId: member.id }),
      });
      const { message } = await response.json();
      setNotice({ message, error: !response.ok });
      if (response.ok) router.refresh();
    } catch {
      setNotice({ message: 'Status aktivasi belum dapat dipastikan. Muat ulang daftar member.', error: true });
    } finally {
      setBusy('');
    }
  }

  return <section className="portal-card" id="member-terdaftar">
    <h2>Member terdaftar</h2>
    {members === null ? <p role="alert">Daftar member belum dapat dimuat.</p> : <>
      <p>{members.length} akun peserta dan affiliate.</p>
      <label>Cari email atau alias <input type="search" value={search} onChange={event => setSearch(event.target.value)} /></label>
      {notice && <p role={notice.error ? 'alert' : 'status'}>{notice.message}</p>}
      {matches?.length ? <ul className="portal-accounts">
        {matches.map(member => {
          const affiliate = member.roles.includes('affiliate');
          return <li key={member.id}>
            <div><b>{member.email}</b>
              <span>{affiliate ? 'Affiliate' : 'Peserta'} · {member.active ? 'Aktif' : 'Nonaktif'} · Daftar {date.format(new Date(member.createdAt))}</span>
              {affiliate && <span>Alias {member.alias ?? 'belum diatur'}</span>}
            </div>
            {isOwner && member.active && !affiliate && <div className="portal-actions">
              <button type="button" disabled={Boolean(busy)} onClick={() => void activate(member)}>
                {busy === member.id ? 'Mengaktifkan…' : 'Aktifkan affiliate'}
              </button>
            </div>}
          </li>;
        })}
      </ul> : <p>{query ? 'Tidak ada member yang cocok.' : 'Belum ada member terdaftar.'}</p>}
    </>}
  </section>;
}
